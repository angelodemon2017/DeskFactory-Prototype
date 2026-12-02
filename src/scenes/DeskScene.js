// ГЛАВНАЯ СЦЕНА: один день за столом.
// Поток: правила дня -> [посетитель подходит -> говорит -> документы на стол -> решение -> штамп -> уходит] x N -> итоги.
// Игровая логика (что верно, сколько стоит) живёт в src/game/*, здесь только показ и ввод.
import { DAYS } from '../game/rules.js';
import { makeDayQueue } from '../game/visitors.js';
import { decide, canReplace, endDay } from '../game/engine.js';
import { activeRules } from '../game/rules.js';
import { Character } from '../view/Character.js';
import { Document } from '../view/Document.js';
import { Hud } from '../view/Hud.js';
import { fx } from '../view/fx.js';

const DEPTH = { desk: 10, docs: 100, buttons: 600, bubble: 700, stamp: 950, banner: 1500, overlay: 2000 };
const DOC_SLOTS = { 3: [[400, 560], [650, 575], [900, 560]], 2: [[490, 565], [810, 565]] };
const BUTTONS = { approve: [1160, 470], reject: [1160, 550], replace: [1160, 630] };

export class DeskScene extends Phaser.Scene {
  constructor() { super('Desk'); }

  init(data) { this.state = data.state; }

  create() {
    const s = this.state;
    this.dayCfg = DAYS[s.day - 1];
    this.queue = makeDayQueue(s.seed, s.day);
    this.total = this.queue.length;
    this.phase = 'rules';
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // --- сцена: фон, место посетителя, стол ---
    this.add.image(0, 0, 'bg_room').setOrigin(0);
    const layout = this.registry.get('manifest').layout;
    this.slot = { x: layout.charSlotX, y: layout.charBottomY };
    this.add.image(0, 380, 'desk_top').setOrigin(0).setDepth(DEPTH.desk);

    // --- интерфейс ---
    this.hud = new Hud(this, this.dayCfg);
    this.hud.update(s, this.queue.length, this.total);
    this.buttons = {};
    for (const [kind, [x, y]] of Object.entries(BUTTONS)) this.buttons[kind] = this.makeStampButton(kind, x, y);
    this.lockedNote = this.add.text(1160, 600, '', { fontFamily: 'sans-serif', fontSize: '12px', color: '#d9c9a8' }).setOrigin(0.5).setDepth(DEPTH.buttons);

    this.rulebook = this.add.image(105, 560, 'rulebook').setDepth(DEPTH.docs).setInteractive({ useHandCursor: true });
    this.rulebook.on('pointerover', () => this.rulebook.setScale(1.06));
    this.rulebook.on('pointerout', () => this.rulebook.setScale(1));
    this.rulebook.on('pointerdown', () => this.openRulebook());
    this.input.keyboard.on('keydown-R', () => this.openRulebook());
    this.input.keyboard.on('keydown-A', () => this.decide('approve'));
    this.input.keyboard.on('keydown-D', () => this.decide('reject'));

    this.banner = this.add.text(640, 100, '', { fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#fff', align: 'center', wordWrap: { width: 900 }, padding: { x: 16, y: 8 } })
      .setOrigin(0.5).setDepth(DEPTH.banner).setAlpha(0);

    this.docs = [];
    this.setButtons(false);
    this.openRulebook(() => this.nextVisitor());
  }

  // ---------- кнопки-штампы ----------
  makeStampButton(kind, x, y) {
    const img = this.add.image(x, y, `stamp_${kind}`).setDepth(DEPTH.buttons).setInteractive({ useHandCursor: true });
    img.on('pointerover', () => img.enabled && img.setScale(1.06));
    img.on('pointerout', () => img.setScale(1));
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

  // ---------- правила дня ----------
  openRulebook(then) {
    if (this.rulesOpen) return;
    if (this.phase === 'resolving') return;
    this.rulesOpen = true;
    const state = this.state;
    const rules = activeRules(state.day);
    const items = [];
    const dim = this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.65).setDepth(DEPTH.overlay).setInteractive();
    const panel = this.add.rectangle(640, 380, 860, 560, 0xf3ecd8).setStrokeStyle(4, 0x9b8d6c).setDepth(DEPTH.overlay + 1);
    const t = (x, y, str, o) => this.add.text(x, y, str, { fontFamily: 'sans-serif', fontSize: '18px', color: '#1d1a12', ...o }).setDepth(DEPTH.overlay + 2);
    items.push(dim, panel);
    items.push(t(640, 125, this.dayCfg.title, { fontSize: '26px', fontStyle: 'bold', color: '#7a2e2e' }).setOrigin(0.5));
    items.push(t(240, 160, this.dayCfg.memo, { fontSize: '16px', color: '#4a4332', wordWrap: { width: 800 } }));
    items.push(t(240, 235, `План выпуска: ${this.dayCfg.quota}.   Посетителей: ${this.total}.`, { fontStyle: 'bold' }));
    items.push(t(240, 268, 'ПРАВИЛА (одобрять можно, только если ничего не нарушено):', { fontSize: '15px', color: '#6b6250' }));
    let y = 296;
    rules.forEach((r) => {
      const label = t(240, y, `•  ${r.text}`, { fontSize: '17px', wordWrap: { width: 800 } });
      items.push(label); y += label.height + 8;
    });
    if (this.dayCfg.howTo) items.push(t(240, 575, this.dayCfg.howTo, { fontSize: '14px', color: '#6b6250', wordWrap: { width: 800 } }));
    items.push(t(640, 640, '[ нажмите, чтобы закрыть ]', { fontSize: '16px', color: '#7a2e2e', fontStyle: 'bold' }).setOrigin(0.5));
    const close = () => {
      items.forEach((i) => i.destroy());
      this.rulesOpen = false;
      then?.();
    };
    dim.once('pointerdown', close);
    panel.setInteractive().once('pointerdown', close);
  }

  // ---------- очередь ----------
  nextVisitor() {
    if (!this.queue.length) return this.finishDay();
    this.visitor = this.queue.shift();
    this.phase = 'arriving';
    this.hud.update(this.state, this.queue.length + 1, this.total);
    this.character = new Character(this, -200, this.slot.y, this.visitor.look).setDepth(5);
    fx.visitorArrive(this, this.character, this.slot.x, () => {
      this.say(this.visitor.line);
      this.dealDocs();
      this.phase = 'deciding';
      this.setButtons(true);
    });
  }

  say(line) {
    const x = this.slot.x + 130, y = 110 + 40;
    const txt = this.add.text(0, 0, line, { fontFamily: 'sans-serif', fontSize: '17px', color: '#1d1a12', wordWrap: { width: 280 } }).setOrigin(0, 0.5);
    const w = txt.width + 28, h = txt.height + 22;
    const bg = this.add.rectangle(0, 0, w, h, 0xffffff).setStrokeStyle(3, 0x2b3340).setOrigin(0, 0.5);
    txt.setX(14);
    this.bubble = this.add.container(x, y, [bg, txt]).setDepth(DEPTH.bubble);
    this.character.talk(Math.min(2200, line.length * 60));
  }

  dealDocs() {
    const entries = Object.entries(this.visitor.docs);
    const slots = DOC_SLOTS[entries.length];
    this.topDepth = DEPTH.docs;
    this.docs = entries.map(([type, data], i) => {
      const d = new Document(this, this.slot.x, 440, type, data);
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
    if (this.phase !== 'deciding' || this.rulesOpen) return;
    if (!this.buttons[kind].enabled) return;
    this.phase = 'resolving';
    this.setButtons(false);
    const v = this.visitor;
    const o = decide(this.state, v, kind);
    this.hud.update(this.state, this.queue.length, this.total);
    const mark = fx.stamp(this, kind, 650, 560);
    fx.decisionResult(this, o.ok);
    this.showBanner(o);
    this.bubble?.destroy();
    this.time.delayedCall(650, () => {
      mark.destroy();
      fx.docsClear(this, this.docs, () => { this.docs.forEach((d) => d.destroy()); this.docs = []; });
      fx.visitorLeave(this, this.character, kind === 'reject' ? -1 : 1, () => {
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
    this.banner.setText(parts.join('   ·   ')).setStyle({ backgroundColor: o.ok ? '#2e7d32' : '#b71c1c' }).setAlpha(1);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 2600, duration: 400 });
  }

  finishDay() {
    this.phase = 'done';
    const report = endDay(this.state);
    fx.dayEnd(this, () => this.scene.start('Summary', { state: this.state, report }));
  }
}
