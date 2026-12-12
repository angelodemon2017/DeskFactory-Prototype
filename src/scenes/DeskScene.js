// ГЛАВНАЯ СЦЕНА: один день за столом (приёмка).
// Поток: правила на CRT -> [посетитель подходит -> говорит -> документы на стол -> решение -> штамп -> уходит] x N -> итоги.
// Логика решений — src/game/inspection.js, смена — src/game/shift.js. Здесь только показ и ввод.
import { DAYS } from '../game/rules.js';
import { makeDayQueue } from '../game/visitors.js';
import { decide, canReplace, endDay } from '../game/engine.js';
import { activeRules } from '../game/rules.js';
import { Character } from '../view/Character.js';
import { Document } from '../view/Document.js';
import { Hud } from '../view/Hud.js';
import { fx } from '../view/fx.js';
import { attachFullscreenButton } from '../view/FullscreenButton.js';
import { Monitor } from '../view/Monitor.js';
import { THEME } from '../view/theme.js';
import { dayConfig } from '../game/progression.js';
import { makeQueueP2 } from '../game/queue2.js';
import { endDayP2 } from '../game/day2.js';
import { attachDebugLayer } from '../view/DebugLayer.js';
import { tip } from '../game/tutorial.js';
import { markSeen } from '../game/inspection.js';
import { popup, hint } from '../view/Popup.js';
import { FINALE } from '../game/rooms/finale.js';

// DEPTH / слоты / кнопки читаются из manifest.layout — править там, не здесь.
const FALLBACK_DEPTH = { wall: 0, characters: 5, booth: 20, desk: 20, docs: 100, buttons: 600, bubble: 700, stamp: 950, banner: 1500, hud: 1600, overlay: 2000 };

export class DeskScene extends Phaser.Scene {
  constructor() { super('Desk'); }

  init(data) { this.state = data.state; this.finale = !!data.finale; }

  create() {
    if (this.finale) return this.createFinale();
    const s = this.state;
    // часть 2 (?management=1): день — плавные функции, очередь знает штат; иначе таблица части 1
    this.dayCfg = s.p2 ? dayConfig(s) : DAYS[s.day - 1];
    this.queue = s.p2 ? makeQueueP2(s) : makeDayQueue(s.seed, s.day);
    this.total = this.queue.length;
    this.phase = 'rules';
    this.shiftClosed = false;
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // --- сцена: стена -> персонажи -> будка с прозрачным окном ---
    // TODO(art): координаты слоёв и точки персонажа — manifest.layout (depths, charSlot*, window).
    const layout = this.registry.get('manifest').layout;
    this.layout = layout;
    this.DEPTH = { ...FALLBACK_DEPTH, ...(layout.depths || {}) };
    this.slot = { x: layout.charSlotX, y: layout.charBottomY };
    const D = this.DEPTH;
    if (this.textures.exists('bg_wall')) this.add.image(0, 0, 'bg_wall').setOrigin(0).setDepth(D.wall);
    if (this.textures.exists('bg_booth')) {
      this.add.image(0, 0, 'bg_booth').setOrigin(0).setDepth(D.booth);
    } else {
      this.add.image(0, 0, 'bg_room').setOrigin(0).setDepth(D.wall);
      this.add.image(0, 380, 'desk_top').setOrigin(0).setDepth(D.desk);
    }

    // --- интерфейс ---
    this.hud = new Hud(this, this.dayCfg);
    this.hud.update(s, this.queue.length, this.total);
    this.buttons = {};
    const BUTTONS = layout.buttons || { approve: [1188, 500], reject: [1188, 575], replace: [1188, 650] };
    for (const [kind, [x, y]] of Object.entries(BUTTONS)) this.buttons[kind] = this.makeStampButton(kind, x, y);
    this.lockedNote = this.add.text(BUTTONS.replace[0], BUTTONS.replace[1] - 36, '', { fontFamily: 'sans-serif', fontSize: '12px', color: '#d9c9a8' }).setOrigin(0.5).setDepth(D.buttons);

    // Правила дня — на CRT слева (см. layout.monitor). Клавиша R листает экран.
    this.monitor = new Monitor(this, this.dayCfg, s, this.total);
    this.input.keyboard.on('keydown-A', () => this.decide('approve'));
    this.input.keyboard.on('keydown-D', () => this.decide('reject'));

    // pt251u: баннер решения опущен до y=150 (он до 3 строк ≈ 88 px → верх ≥ 106), а предупреждение о долге занимает y 64…92 — пересечься не могут
    this.banner = this.add.text(740, 150, '', { fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#fff', align: 'center', wordWrap: { width: 700 }, padding: { x: 16, y: 8 } })
      .setOrigin(0.5).setDepth(D.banner).setAlpha(0);

    this.docs = [];
    this.setButtons(false);
    attachFullscreenButton(this);
    if (s.p2) this.setupPart2();
    if (s.p2) this.announceRules();
    this.nextVisitor();
  }

  // pt249u: каждое новое для игрока правило — окошко «НОВОЕ ПРАВИЛО» над монитором до «ОК» (стартовые — так же)
  announceRules() {
    const s = this.state;
    s.knownRules = s.knownRules || [];
    const mon = { x: 172, w: 240, ...(this.layout.monitor || {}) };
    const fresh = (this.dayCfg.rules || []).filter((r) => !s.knownRules.includes(r.id));
    for (const r of fresh) {
      s.knownRules.push(r.id);
      popup(this, { title: 'НОВОЕ ПРАВИЛО', text: r.text, x: mon.x + mon.w / 2, y: 64, width: 280 });
    }
    if (s.day === 1) hint(this, 'howTo', { x: 740, y: 150 });
  }

  // pt249u: особый финал — один робот без документов на половине скорости, одно правило, одна кнопка
  createFinale() {
    const layout = this.registry.get('manifest').layout;
    this.layout = layout;
    this.DEPTH = { ...FALLBACK_DEPTH, ...(layout.depths || {}) };
    this.slot = { x: layout.charSlotX, y: layout.charBottomY };
    const D = this.DEPTH;
    this.cameras.main.fadeIn(600, 0, 0, 0);
    if (this.textures.exists('bg_wall')) this.add.image(0, 0, 'bg_wall').setOrigin(0).setDepth(D.wall);
    if (this.textures.exists('bg_booth')) this.add.image(0, 0, 'bg_booth').setOrigin(0).setDepth(D.booth);
    else { this.add.image(0, 0, 'bg_room').setOrigin(0).setDepth(D.wall); this.add.image(0, 380, 'desk_top').setOrigin(0).setDepth(D.desk); }
    const cfg = { day: this.state.day, title: 'ПОСЛЕДНИЙ ДЕНЬ · ', date: '', quota: '—', memo: null, rulesText: [FINALE.rule] };
    this.monitor = new Monitor(this, cfg, this.state, 0);
    this.monitor.hit.disableInteractive(); // только одна кнопка во всём интерфейсе
    this.character = new Character(this, -220, this.slot.y, { kind: 'robot', sprite: 'robot', head: 'robot_0', clothes: 'robot_0' }).setDepth(D.characters);
    fx.visitorArrive(this, this.character, this.slot.x, () => {
      this.say(FINALE.robotLine);
      const btn = this.add.text(1188, 560, `[ ${FINALE.button} ]`, { fontFamily: THEME.fontHud, fontSize: '26px', fontStyle: 'bold', color: '#1d1a12', backgroundColor: '#9ecb7a', padding: { x: 14, y: 8 } })
        .setOrigin(0.5).setDepth(D.buttons).setInteractive({ useHandCursor: true });
      btn.once('pointerdown', () => {
        btn.disableInteractive();
        const black = this.add.rectangle(0, 0, 1280, 720, 0x000000).setOrigin(0).setDepth(9000).setAlpha(0);
        const thanks = this.add.text(640, 360, FINALE.thanks, { fontFamily: THEME.fontHud, fontSize: '48px', fontStyle: 'bold', color: '#e6d7b0' }).setOrigin(0.5).setDepth(9001).setAlpha(0);
        this.tweens.add({ targets: black, alpha: 1, duration: 4000, ease: 'Sine.easeIn',
          onComplete: () => this.tweens.add({ targets: thanks, alpha: 1, duration: 2500 }) });
      });
    }, { speed: 0.5 });
  }

  // ---------- часть 2: кнопки «ЦЕХ» и «ЗАВЕРШИТЬ СМЕНУ», возврат из цеха ----------
  // TODO(view): кнопки — заглушки-текст; место и вид — сюда (layout.part2Buttons в манифесте).
  setupPart2() {
    const D = this.DEPTH;
    const pos = (this.layout.part2Buttons || {});
    const [fx0, fy0] = pos.floor || [1110, 86];
    const [ex0, ey0] = pos.endShift || [740, 300];
    this.floorBtn = this.add.text(fx0, fy0, '[ ЦЕХ ]', { fontFamily: THEME.fontHud, fontSize: '22px', fontStyle: 'bold', color: '#ffd166', backgroundColor: '#1c1a16', padding: { x: 10, y: 4 } })
      .setOrigin(0.5).setDepth(D.hud).setInteractive({ useHandCursor: true });
    this.floorBtn.on('pointerdown', () => this.openFloor());
    this.input.keyboard.on('keydown-F', () => this.openFloor());
    this.endBtn = this.add.text(ex0, ey0, '[ ЗАВЕРШИТЬ СМЕНУ ]', { fontFamily: THEME.fontHud, fontSize: '26px', fontStyle: 'bold', color: '#ffd166', backgroundColor: '#3a2a1a', padding: { x: 14, y: 8 } })
      .setOrigin(0.5).setDepth(D.banner).setInteractive({ useHandCursor: true }).setVisible(false);
    this.endBtn.on('pointerdown', () => this.endShiftP2());
    const onWake = () => {
      this.hud.update(this.state, this.queueLeftNow(), this.total);
      this.monitor.update(this.state, this.queueLeftNow(), this.total);
    };
    this.events.on('wake', onWake);
    this.events.once('shutdown', () => this.events.off('wake', onWake));
    attachDebugLayer(this);
  }
  queueLeftNow() { return this.queue.length + (this.phase === 'deciding' || this.phase === 'arriving' ? 1 : 0); }
  openFloor() {
    if (this.phase === 'resolving') return; // дождаться ухода посетителя
    const data = { state: this.state, queueDone: this.phase === 'done' };
    if (this.scene.isSleeping('Floor')) { this.scene.wake('Floor', data); this.scene.sleep(); }
    else { this.scene.launch('Floor', data); this.scene.sleep(); }
  }
  endShiftP2() {
    if (this.phase !== 'done' || this.shiftClosed) return;
    this.shiftClosed = true;
    const report = endDayP2(this.state);
    this.scene.stop('Floor');
    fx.dayEnd(this, () => this.scene.start('Report', { state: this.state, report }));
  }

  // ---------- кнопки-штампы ----------
  makeStampButton(kind, x, y) {
    const img = this.add.image(x, y, `stamp_${kind}`).setDepth(this.DEPTH.buttons).setScale(0.9).setInteractive({ useHandCursor: true });
    img.on('pointerover', () => img.enabled && img.setScale(0.96));
    img.on('pointerout', () => img.setScale(0.9));
    img.on('pointerdown', () => img.enabled && this.decide(kind));
    img.enabled = false;
    return img;
  }
  setButtons(on) {
    const v = this.visitor;
    for (const [kind, img] of Object.entries(this.buttons)) {
      let enabled = on;
      if (kind === 'replace') enabled = on && canReplace(this.state, v);
      img.enabled = enabled;
      img.setAlpha(enabled ? 1 : 0.35);
      // кнопка «заменить» есть только у просителей; до дня 2 — закрыта
      img.setVisible(kind !== 'replace' || v?.kind === 'request');
    }
    this.lockedNote.setText(on && v?.kind === 'request' && !canReplace(this.state, v) ? 'откроется с дня 2' : '');
  }


  // ---------- очередь ----------
  nextVisitor() {
    if (!this.queue.length) return this.finishDay();
    this.visitor = this.queue.shift();
    if (this.state.p2) markSeen(this.state, this.visitor); // для правила «не показывать типы, которых ещё не было»
    this.phase = 'arriving';
    this.hud.update(this.state, this.queue.length + 1, this.total);
    this.monitor.update(this.state, this.queue.length + 1, this.total);
    // pt249u: проситель прибавки входит справа и всегда уходит направо
    const fromRight = this.visitor.kind === 'request';
    this.character = new Character(this, fromRight ? 1500 : -220, this.slot.y, this.visitor.look).setDepth(this.DEPTH.characters);
    fx.visitorArrive(this, this.character, this.slot.x, () => {
      this.say(this.visitor.line);
      this.dealDocs();
      this.phase = 'deciding';
      this.setButtons(true);
    });
  }

  say(line) {
    const x = this.layout.bubbleX ?? (this.slot.x + (this.layout.bubbleOffsetX ?? 160)), y = this.layout.bubbleY ?? 145;
    const txt = this.add.text(0, 0, line, { fontFamily: THEME.fontDoc, fontSize: '16px', color: THEME.ink, wordWrap: { width: 280 } }).setOrigin(0, 0.5);
    const w = txt.width + 28, h = txt.height + 22;
    const paper = this.add.graphics();
    paper.fillStyle(0xe4d2ae, 1);
    paper.lineStyle(3, 0x4a3a28, 1);
    paper.fillRoundedRect(0, -h / 2, w, h, 3);
    paper.strokeRoundedRect(0, -h / 2, w, h, 3);
    paper.lineStyle(1, 0xb89a5a, 0.7);
    paper.strokeRoundedRect(3, -h / 2 + 3, w - 6, h - 6, 2);
    // хвостик к персонажу
    paper.fillStyle(0xe4d2ae, 1);
    paper.lineStyle(3, 0x4a3a28, 1);
    paper.beginPath();
    paper.moveTo(8, h / 2 - 2);
    paper.lineTo(2, h / 2 + 12);
    paper.lineTo(28, h / 2 - 2);
    paper.closePath();
    paper.fillPath();
    paper.strokePath();
    txt.setX(14);
    this.bubble = this.add.container(x, y, [paper, txt]).setDepth(this.DEPTH.bubble);
    this.character.talk(Math.min(2200, line.length * 60));
  }

  dealDocs() {
    const entries = Object.entries(this.visitor.docs);
    const slots = (this.layout.docSlots || {})[String(entries.length)] || [[540, 590], [800, 600], [900, 575]];
    this.topDepth = this.DEPTH.docs;
    this.docs = entries.map(([type, data], i) => {
      const d = new Document(this, this.slot.x, 440, type, data, this.visitor.look);
      d.setScale(0.3).setAlpha(0);
      d.baseDepth = this.topDepth++;
      d.setDepth(d.baseDepth);
      const [tx, ty] = slots[i];
      fx.docDeal(this, d, tx + Phaser.Math.Between(-12, 12), ty + Phaser.Math.Between(-8, 8), Phaser.Math.Between(-3, 3), i * 120);
      return d;
    });
  }

  // ---------- решение ----------
  decide(kind) {
    if (this.phase !== 'deciding') return;
    if (!this.buttons[kind].enabled) return;
    this.phase = 'resolving';
    this.setButtons(false);
    const v = this.visitor;
    const o = decide(this.state, v, kind);
    this.hud.update(this.state, this.queue.length, this.total);
    this.monitor.update(this.state, this.queue.length, this.total);
    const mark = fx.stamp(this, kind, 720, 600);
    fx.decisionResult(this, o.ok);
    this.showBanner(o);
    this.bubble?.destroy();
    this.time.delayedCall(650, () => {
      mark.destroy();
      fx.docsClear(this, this.docs, () => { this.docs.forEach((d) => d.destroy()); this.docs = []; });
      fx.visitorLeave(this, this.character, v.kind === 'request' ? 1 : kind === 'reject' ? -1 : 1, () => {
        this.character.destroy();
        this.nextVisitor();
      });
    });
  }

  showBanner(o) {
    const parts = [o.text];
    const money = o.moneyDelta - o.fine + o.bonus;
    if (money) parts.push(`${money > 0 ? '+' : '−'}${Math.abs(money)} $`);
    if (o.moraleDelta) parts.push(`мораль ${o.moraleDelta > 0 ? '+' : '−'}${Math.abs(o.moraleDelta)}`);
    this.banner.setText(parts.join('   ·   ')).setStyle({ fontFamily: THEME.fontHud, backgroundColor: o.ok ? '#2a4a2a' : '#5c2a20', color: '#e6d7b0' }).setAlpha(1);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 2600, duration: 400 });
  }

  finishDay() {
    if (this.state.p2) {
      // часть 2: смена закрывается кнопкой, когда игрок закончил расстановку (вся очередь — обязательна)
      this.phase = 'done';
      this.endBtn.setVisible(true);
      hint(this, 'endShift', { x: 740, y: 360 });
      this.showBanner({ ok: true, text: 'Очередь пуста. Проверьте цех и завершите смену.', moneyDelta: 0, fine: 0, bonus: 0, moraleDelta: 0 });
      this.hud.update(this.state, 0, this.total);
      return;
    }
    this.phase = 'done';
    const report = endDay(this.state);
    fx.dayEnd(this, () => this.scene.start('Summary', { state: this.state, report }));
  }
}
