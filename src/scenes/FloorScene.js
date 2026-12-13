// СЦЕНА «ЦЕХ» (часть 2, ?management=1): сетка комнат 3×3, общий список карточек, перетаскивание.
// Логика — src/game/rooms/*. Здесь только показ и ввод. Мышь и палец одинаково (ответ 62):
// тянуть карточку/фигурку, или тап по ней и затем тап по месту/зоне.
// TODO(view): весь вид — заглушки (прямоугольники и текст). Арт и анимации — RoomTile.js, StaffCard.js.
import { ROOMS } from '../config/rooms.js';
import { P2 } from '../config/part2.js';
import { THEME } from '../view/theme.js';
import {
  bench, occupants, place, toBench, fire, replaceWithRobot, canReplaceOnFloor,
  buyRoom, buySeat, roomPrice, seatPrice, restoreYesterday, roomTone, byId, expectedByRoom, profMatches, splitName,
} from '../game/rooms/index.js';
import { profShort, roomById } from '../config/rooms.js';
import { gradeText } from '../view/floor/StaffCard.js';
import { moraleDeltaText, bankruptNote } from '../view/status.js';
import { dayConfig } from '../game/progression.js';
import { hint } from '../view/Popup.js';
import { anxietyForecast } from '../game/day2.js';
import { drawRoomTile, seatRect, SEAT, TILE, FIG } from '../view/floor/RoomTile.js';
import { makeStaffCard, portraitFor, bustFor, CARD } from '../view/floor/StaffCard.js';
import { attachFullscreenButton } from '../view/FullscreenButton.js';
import { attachDebugLayer, debugRefresh } from '../view/DebugLayer.js';

const LIST = { x: 820, y: 96, cols: 3, rows: 6, gapX: 4, gapY: 6 }; // карточки стали больше (CARD) — 6 рядов
const ZONES = { fire: { x: 820, y: 640, w: 210, h: 60 }, replace: { x: 1040, y: 640, w: 226, h: 60 } };

export class FloorScene extends Phaser.Scene {
  constructor() { super('Floor'); }

  init(data) { this.state = data.state; this.queueDone = !!data.queueDone; this.page = 0; this.selected = null; }

  create() {
    this.cameras.main.setBackgroundColor('#15130f');
    this.layer = [];
    const onWake = (sys, data) => { if (data) { this.state = data.state; this.queueDone = !!data.queueDone; } this.refresh(); };
    this.events.on('wake', onWake);
    this.events.once('shutdown', () => this.events.off('wake', onWake));
    this.input.on('dragstart', (p, obj) => { obj.setDepth(5000); this.dragging = obj; this.dragTip(obj.staffId, p.x, p.y); });
    this.input.on('drag', (p, obj, x, y) => { obj.x = x; obj.y = y; this.dragTip(obj.staffId, p.x, p.y); });
    this.input.on('dragend', (p, obj) => { this.dragging = null; this.dragTipObj?.destroy(); this.dragTipObj = null; this.dropAt(obj.staffId, p.x, p.y); });
    this.events.once('shutdown', () => { this.input.off('dragstart'); this.input.off('drag'); this.input.off('dragend'); });
    this.input.dragDistanceThreshold = 8; // короткий тап — выбор, а не перетаскивание
    attachFullscreenButton(this);
    attachDebugLayer(this);
    this.refresh();
    hint(this, 'floor');
  }

  clear() { this.layer.forEach((o) => o.destroy()); this.layer = []; }
  add$(o) { this.layer.push(o); return o; }

  refresh() {
    this.clear();
    const s = this.state;
    const cfg = dayConfig(s);
    // верхняя строка — TODO(view): та же металлическая планка, что за столом (Hud.js)
    this.add$(this.add.rectangle(0, 0, 1280, 58, 0x1c1a16).setOrigin(0));
    const exp = expectedByRoom(s);
    const md = moraleDeltaText(s);
    const top = this.add$(this.add.text(16, 29, `ЦЕХ · день ${s.day} · ${cfg.date}   ${s.money} $   мораль ${s.morale} `,
      { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: s.money < 0 ? '#e07a6a' : THEME.hudText }).setOrigin(0, 0.5));
    // мораль: текущее значение и изменение за сегодня (правка Вадима), зелёное > 0, иначе красное
    const mdT = this.add$(this.add.text(top.x + top.width, 29, md.text, { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: md.color }).setOrigin(0, 0.5));
    // pt249u: прогноз падения морали от тревоги — рядом с моралью
    const ax = anxietyForecast(s);
    const axT = this.add$(this.add.text(mdT.x + mdT.width + (ax.count ? 8 : 0), 29, ax.count ? `(вечером ${ax.morale} от тревоги)` : '', { fontFamily: THEME.fontHud, fontSize: '13px', fontStyle: 'bold', color: '#e07a6a' }).setOrigin(0, 0.5));
    this.add$(this.add.text(axT.x + axT.width + 12, 29, `план ${cfg.quota} · ожидается ${exp.total}`,
      { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: exp.total >= cfg.quota ? '#9ecb7a' : '#e0b020' }).setOrigin(0, 0.5));
    const bn = bankruptNote(s);
    if (bn) this.add$(this.add.text(400, 646, bn, { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: '#fff', backgroundColor: '#7a1a10', padding: { x: 8, y: 4 } }).setOrigin(0.5, 0));
    this.button(1190, 29, '[ К ОКНУ ]', () => this.back(), 16);
    // pt249u: кнопки «как вчера» и «отчёт» скрыты (функции restoreYesterday/peekReport оставлены)
    if (this.queueDone) this.button(1040, 29, '[ ЗАВЕРШИТЬ СМЕНУ ]', () => this.endShift(), 15);

    // комнаты
    for (const room of ROOMS) {
      const fr = s.floor.rooms[room.id];
      const tone = fr.owned ? roomTone(s, room.id) : null;
      const info = {
        price: roomPrice(room.id),
        onBuyRoom: () => this.act(buyRoom(s, room.id), 'buy'),
        seatPrice: fr.owned && fr.seats < P2.SEATS_MAX ? seatPrice(s) : null,
        onBuySeat: () => this.act(buySeat(s, room.id), 'buy'),
        expected: fr.owned ? exp.rooms[room.id] : null,
      };
      drawRoomTile(this, room, fr, tone, info).forEach((o) => this.add$(o));
      if (!fr.owned) continue;
      fr.slots.forEach((id, i) => {
        const r = seatRect(room, i);
        const hit = this.add$(this.add.rectangle(r.x, r.y, r.w, r.h, 0, 0).setOrigin(0).setInteractive());
        hit.seat = { roomId: room.id, slot: i };
        hit.on('pointerdown', () => this.onSeatTap(room.id, i));
        if (id) this.seatFigure(byId(s, id), r);
      });
    }

    // общий список (скамейка)
    this.add$(this.add.text(LIST.x, 66, 'ОБЩИЙ СПИСОК', { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: THEME.hudText }));
    const list = bench(s);
    const per = LIST.cols * LIST.rows;
    const pages = Math.max(1, Math.ceil(list.length / per));
    this.page = Math.min(this.page, pages - 1);
    list.slice(this.page * per, this.page * per + per).forEach((w, i) => {
      const x = LIST.x + (i % LIST.cols) * (CARD.w + LIST.gapX);
      const y = LIST.y + Math.floor(i / LIST.cols) * (CARD.h + LIST.gapY);
      const c = this.add$(makeStaffCard(this, x, y, w, { onBench: true, selected: this.selected === w.id }));
      this.draggable(c, w.id, x, y);
    });
    if (pages > 1) {
      this.button(1150, 66 + 8, `◀ ${this.page + 1}/${pages} ▶`, () => { this.page = (this.page + 1) % pages; this.refresh(); }, 13);
    }

    // зоны
    this.zone(ZONES.fire, 'УВОЛИТЬ', 0x5c2a20);
    this.zone(ZONES.replace, s.day >= P2.REPLACE_FROM_DAY ? `ЗАМЕНИТЬ РОБОТОМ · ${P2.REPLACE_COST} $` : 'ЗАМЕНА — СО 2-ГО ДНЯ', 0x3a3a46);
    debugRefresh();
    if (list.some((w) => w.type === 'human')) hint(this, 'bench');
    if (anxietyForecast(s).count || list.some((w) => w.anxiety)) hint(this, 'anxiety');
  }

  button(x, y, label, fn, size = 18, disabled = false) {
    const t = this.add$(this.add.text(x, y, label, { fontFamily: THEME.fontHud, fontSize: `${size}px`, fontStyle: 'bold', color: disabled ? '#6a6250' : '#ffd166', backgroundColor: '#2a241c', padding: { x: 8, y: 3 } }).setOrigin(0.5));
    if (!disabled) t.setInteractive({ useHandCursor: true }).on('pointerdown', fn);
    return t;
  }

  zone(z, label, color) {
    this.add$(this.add.rectangle(z.x, z.y, z.w, z.h, color, 0.9).setOrigin(0).setStrokeStyle(2, 0x8a7a58)
      .setInteractive().on('pointerdown', () => this.onZoneTap(z === ZONES.fire ? 'fire' : 'replace')));
    this.add$(this.add.text(z.x + z.w / 2, z.y + z.h / 2, label, { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: THEME.hudText, align: 'center', wordWrap: { width: z.w - 10 } }).setOrigin(0.5));
  }

  seatFigure(w, r) {
    // pt260u: фигура в полный рост прямо на фоне комнаты, без рамки; под ногами — плашка «имя · разряд · совпадение»
    const c = this.add$(this.add.container(r.x, r.y));
    const absent = w.injured || w.broken;
    const manifest = this.registry.get('manifest');
    const def = w.look?.sprite && manifest.characters?.[w.look.sprite];
    const key = def?.key || (w.look?.sprite ? `char_${w.look.sprite}` : null);
    let fig;
    if (key && this.textures.exists(key)) {
      const src = this.textures.get(key).getSourceImage();
      const sc = FIG.h / src.height;
      fig = this.add.image(SEAT.w / 2, FIG.feetY, key).setOrigin(0.5, 1).setScale(sc).setAlpha(absent ? 0.35 : 1);
      // тень под ногами
      c.add(this.add.ellipse(SEAT.w / 2, FIG.feetY - 1, Math.min(48, src.width * sc * 0.9), 7, 0x000000, 0.35));
    } else {
      const pk = bustFor(this, w.look, 48, 46);
      fig = pk ? this.add.image(3, 40, pk).setOrigin(0).setDisplaySize(48, 46) : this.add.rectangle(3, 40, 48, 46, 0x55504a).setOrigin(0);
    }
    c.add(fig);
    const first = w.type === 'human' ? splitName(w.name).first : w.name;
    const at = this.seatRoomOf(w.id);
    const match = at && profMatches(w, at);
    // плашка: имя (или состояние) и «разряд · ×1.5 / 75%»
    const line1 = w.injured ? 'травма' : w.broken ? 'поломка' : first;
    const line2 = `${profShort(w.prof)}·${w.grade ?? '—'}${at ? (match ? ' ×1.5' : ' 75%') : ''}`;
    c.add(this.add.rectangle(SEAT.w / 2, FIG.feetY + 1, SEAT.w + 4, 22, 0x0d0c0a, 0.72).setOrigin(0.5, 0));
    c.add(this.add.text(SEAT.w / 2, FIG.feetY + 2, line1, { fontFamily: THEME.fontHud, fontSize: '9px', color: absent ? '#e07a6a' : '#f1e6c8' }).setOrigin(0.5, 0));
    c.add(this.add.text(SEAT.w / 2, FIG.feetY + 12, line2, { fontFamily: THEME.fontHud, fontSize: '9px', fontStyle: 'bold', color: match ? '#9ecb7a' : '#d8d0c0' }).setOrigin(0.5, 0));
    if (this.selected === w.id) c.add(this.add.rectangle(0, 0, SEAT.w, SEAT.h).setOrigin(0).setStrokeStyle(2, 0xffd166));
    c.setSize(SEAT.w, SEAT.h);
    if (!absent) this.tweens.add({ targets: fig, y: fig.y - 2, duration: 600 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.draggable(c, w.id, r.x, r.y);
  }

  seatRoomOf(staffId) {
    for (const [id, r] of Object.entries(this.state.floor.rooms)) if (r.slots.includes(staffId)) return id;
    return null;
  }

  // подсказка при перетаскивании: кто это (профессия, разряд) и сколько даст навык в комнате под пальцем
  // TODO(view): вид плашки
  dragTip(staffId, x, y) {
    const w = byId(this.state, staffId);
    if (!w) return;
    const t = this.targetAt(x, y);
    let line = `${w.name} · ${w.prof || 'без профессии'} · ${gradeText(w)}`;
    if (t?.kind === 'seat') {
      const room = roomById(t.roomId);
      line += profMatches(w, t.roomId) ? `\n→ ${room.name}: своя профессия, навык ${Math.round(P2.PROF_MATCH * 100)} %` : `\n→ ${room.name}: не своя профессия, навык ${Math.round(P2.PROF_MISMATCH * 100)} %`;
    }
    if (!this.dragTipObj) this.dragTipObj = this.add.text(0, 0, '', { fontFamily: THEME.fontHud, fontSize: '13px', fontStyle: 'bold', color: '#1d1a12', backgroundColor: '#ffe9a8', padding: { x: 6, y: 4 } }).setDepth(6500);
    this.dragTipObj.setText(line).setPosition(Math.min(x + 18, 1280 - this.dragTipObj.width - 4), Math.max(4, y - 52));
  }

  draggable(obj, staffId, x, y) {
    obj.staffId = staffId;
    obj.homeX = x; obj.homeY = y;
    // у Container зона ввода отсчитывается от центра — сдвигаем на половину размера
    obj.setInteractive(new Phaser.Geom.Rectangle(obj.width / 2, obj.height / 2, obj.width, obj.height), Phaser.Geom.Rectangle.Contains);
    this.input.setDraggable(obj);
    obj.on('pointerup', (p) => {
      if (p.getDistance() >= 8) return;
      if (this.selected && this.selected !== staffId) {
        const t = this.targetAt(p.x, p.y); // тап по занятому месту — поставить выбранного туда (обмен)
        if (t?.kind === 'seat') return this.applyTarget(this.selected, t);
      }
      this.selected = this.selected === staffId ? null : staffId;
      this.refresh();
    });
  }

  // ---------- куда бросили ----------
  targetAt(x, y) {
    const s = this.state;
    for (const room of ROOMS) {
      const fr = s.floor.rooms[room.id];
      if (!fr.owned) continue;
      for (let i = 0; i < fr.seats; i++) {
        const r = seatRect(room, i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: 'seat', roomId: room.id, slot: i };
      }
    }
    const inZ = (z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    if (inZ(ZONES.fire)) return { kind: 'fire' };
    if (inZ(ZONES.replace)) return { kind: 'replace' };
    if (x >= LIST.x - 4 && y >= 60 && y < ZONES.fire.y) return { kind: 'bench' };
    return null;
  }

  dropAt(staffId, x, y) {
    const t = this.targetAt(x, y);
    this.applyTarget(staffId, t);
  }

  applyTarget(staffId, t) {
    const s = this.state;
    this.selected = null;
    if (!t) return this.refresh();
    if (t.kind === 'seat') { this.act(place(s, staffId, t.roomId, t.slot), 'tone'); return; }
    if (t.kind === 'bench') { this.act(toBench(s, staffId)); return; }
    if (t.kind === 'fire') { this.act(fire(s, staffId)); return; }
    if (t.kind === 'replace') {
      if (!canReplaceOnFloor(s, staffId)) { this.toast(s.day < P2.REPLACE_FROM_DAY ? 'Замена откроется со 2-го дня.' : 'Заменить можно только человека.'); return this.refresh(); }
      if (s.money < P2.REPLACE_COST) { this.toast('Не хватает денег на робота.'); return this.refresh(); }
      this.act(replaceWithRobot(s, staffId));
    }
  }

  onSeatTap(roomId, slot) { if (this.selected && !this.dragging) this.applyTarget(this.selected, { kind: 'seat', roomId, slot }); }
  onZoneTap(kind) { if (this.selected) this.applyTarget(this.selected, { kind }); }

  act(res, tipId) {
    if (res && res.ok === false && res.why) this.toast(res.why);
    if (res?.moraleDelta) this.toast(`мораль ${res.moraleDelta > 0 ? '+' : '−'}${Math.abs(res.moraleDelta)}`);
    this.refresh();
    if (tipId) hint(this, tipId);
  }

  toast(text) {
    if (!text) return;
    // TODO(view): вид подсказки/уведомления
    this.toastObj?.destroy();
    this.toastObj = this.add.text(400, 690, text, { fontFamily: THEME.fontHud, fontSize: '15px', color: '#1d1a12', backgroundColor: '#e4d2ae', padding: { x: 10, y: 6 }, wordWrap: { width: 760 } }).setOrigin(0.5, 1).setDepth(6000);
    this.tweens.add({ targets: this.toastObj, alpha: 0, delay: 3800, duration: 500 });
  }

  back() { this.scene.wake('Desk'); this.scene.sleep(); }
  peekReport() { this.scene.launch('Report', { state: this.state, report: this.state.lastReport, peek: true }); this.scene.sleep(); }
  endShift() { const desk = this.scene.get('Desk'); this.scene.wake('Desk'); this.scene.sleep(); desk.endShiftP2(); }
}

export { TILE };
