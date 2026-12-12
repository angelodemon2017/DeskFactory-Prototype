// КЛЕТКА КОМНАТЫ в цехе: название, места, цвет-подсказка (ответы 38–39), кнопки покупки.
// TODO(view): вид сверху на комнату (Two Point Hospital по расположению, Cultist Simulator по стилю), арт пола и станков.
// TODO(view): анимация работы фигурки на месте (ответ 63) — сейчас покачивание портрета.
import { THEME } from '../theme.js';

export const TILE = { w: 254, h: 184, gap: 10, x0: 16, y0: 70 };
export const SEAT = { w: 54, h: 70 };
export const TONE_COLOR = { good: 0x2f5d2a, ok: 0x6b5a1c, bad: 0x6b2a20, none: 0x2b2924, locked: 0x1a1916 };

export function tileOrigin(room) {
  return { x: TILE.x0 + room.col * (TILE.w + TILE.gap), y: TILE.y0 + room.row * (TILE.h + TILE.gap) };
}
export function seatRect(room, i) {
  const o = tileOrigin(room);
  return { x: o.x + 10 + i * (SEAT.w + 6), y: o.y + 44, w: SEAT.w, h: SEAT.h };
}

export function drawRoomTile(scene, room, fr, tone, info) {
  const o = tileOrigin(room);
  const g = [];
  const color = !fr.owned ? TONE_COLOR.locked : TONE_COLOR[tone || 'none'];
  g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h, color).setOrigin(0).setStrokeStyle(2, 0x8a7a58));
  g.push(scene.add.text(o.x + 8, o.y + 6, room.name.toUpperCase(), { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: THEME.hudText }));
  g.push(scene.add.text(o.x + TILE.w - 8, o.y + 8, room.kind === 'service' ? 'сервис' : '', { fontFamily: THEME.fontHud, fontSize: '11px', color: THEME.hudMuted }).setOrigin(1, 0));
  // профессия этой комнаты (правка Вадима: профессия = комната → 150 %, иначе 75 % (pt249u))
  g.push(scene.add.text(o.x + 8, o.y + 26, `профессия: ${room.prof}`, { fontFamily: THEME.fontHud, fontSize: '11px', color: THEME.hudMuted }));
  if (!fr.owned) {
    g.push(scene.add.text(o.x + TILE.w / 2, o.y + 96, `купить · ${info.price} $`, { fontFamily: THEME.fontHud, fontSize: '18px', fontStyle: 'bold', color: '#ffd166', backgroundColor: '#3a2a1a', padding: { x: 10, y: 6 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', info.onBuyRoom));
    return g;
  }
  for (let i = 0; i < fr.seats; i++) {
    const r = seatRect(room, i);
    g.push(scene.add.rectangle(r.x, r.y, r.w, r.h, 0x000000, 0.25).setOrigin(0).setStrokeStyle(1, 0xb3a786));
  }
  // ожидаемый выпуск комнаты (правка Вадима), живой: пересчитывается при каждой перестановке
  // TODO(view): вид счётчика (табло над дверью комнаты)
  if (info.expected) {
    const e = info.expected;
    const label = e.kind === 'prod' ? `ожидается: ${e.output} ед.` : `сервис: сила ${Math.round((e.aura || 0) * 100)} %`;
    g.push(scene.add.text(o.x + 8, o.y + TILE.h - 10, label, { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: '#ffe9a8', backgroundColor: '#00000066', padding: { x: 4, y: 2 } }).setOrigin(0, 1));
  }
  if (info.seatPrice != null) {
    g.push(scene.add.text(o.x + TILE.w - 8, o.y + TILE.h - 8, `+место · ${info.seatPrice} $`, { fontFamily: THEME.fontHud, fontSize: '13px', color: '#ffd166', backgroundColor: '#3a2a1a', padding: { x: 6, y: 3 } })
      .setOrigin(1, 1).setInteractive({ useHandCursor: true }).on('pointerdown', info.onBuySeat));
  }
  return g;
}
