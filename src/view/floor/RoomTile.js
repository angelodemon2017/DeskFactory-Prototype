// КЛЕТКА КОМНАТЫ в цехе: название, места, цвет-подсказка (ответы 38–39), кнопки покупки.
// TODO(view): вид сверху на комнату (Two Point Hospital по расположению, Cultist Simulator по стилю), арт пола и станков.
// TODO(view): анимация работы фигурки на месте (ответ 63) — сейчас покачивание портрета.
import { THEME } from '../theme.js';

export const TILE = { w: 254, h: 184, gap: 10, x0: 16, y0: 70 };
// pt260u: места — зоны для фигур в полный рост на фоне комнаты (без рамок). Шапка 0…38, места 40…158, подвал 158…184.
export const SEAT = { w: 54, h: 118 };
export const FIG = { h: 92, feetY: 94 };          // высота фигуры и линия ступней внутри места (плашка 95…117)
export const TONE_COLOR = { good: 0x2f5d2a, ok: 0x6b5a1c, bad: 0x6b2a20, none: 0x2b2924, locked: 0x1a1916 };
export const TONE_EDGE = { good: 0x6fbf5a, ok: 0xd9b23a, bad: 0xd0583f, none: 0x8a7a58, locked: 0x4a4436 };

export function tileOrigin(room) {
  return { x: TILE.x0 + room.col * (TILE.w + TILE.gap), y: TILE.y0 + room.row * (TILE.h + TILE.gap) };
}
export function seatRect(room, i) {
  const o = tileOrigin(room);
  return { x: o.x + 10 + i * (SEAT.w + 6), y: o.y + 40, w: SEAT.w, h: SEAT.h };
}

// пунктирная рамка пустого места — тонко, чтобы не спорить с артом
function dashedRect(scene, x, y, w, h, color = 0xffffff, alpha = 0.45) {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.18).fillRect(x, y, w, h);
  g.lineStyle(1, color, alpha);
  const dash = 5, gap = 4;
  const seg = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1); const dx = (x2 - x1) / len, dy = (y2 - y1) / len;
    for (let t = 0; t < len; t += dash + gap) { const e = Math.min(len, t + dash); g.lineBetween(x1 + dx * t, y1 + dy * t, x1 + dx * e, y1 + dy * e); }
  };
  seg(x, y, x + w, y); seg(x + w, y, x + w, y + h); seg(x + w, y + h, x, y + h); seg(x, y + h, x, y);
  return g;
}

export function drawRoomTile(scene, room, fr, tone, info) {
  const o = tileOrigin(room);
  const g = [];
  const key = `room_${room.id}`;
  const hasArt = scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING' && scene.textures.get(key).getSourceImage()?.width > 400;
  const edge = !fr.owned ? TONE_EDGE.locked : TONE_EDGE[tone || 'none'];
  // фон: иллюстрация комнаты (pt260u), кроп заранее под клетку — без искажений; иначе прежняя заливка
  if (hasArt) g.push(scene.add.image(o.x, o.y, key).setOrigin(0).setDisplaySize(TILE.w, TILE.h));
  else g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h, !fr.owned ? TONE_COLOR.locked : TONE_COLOR[tone || 'none']).setOrigin(0));
  if (!fr.owned) g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h, 0x0d0c0a, 0.62).setOrigin(0)); // не куплена — притушена
  // шапка-скрим под текст
  g.push(scene.add.rectangle(o.x, o.y, TILE.w, 38, 0x0d0c0a, 0.72).setOrigin(0));
  g.push(scene.add.text(o.x + 8, o.y + 4, room.name.toUpperCase(), { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: THEME.hudText }));
  g.push(scene.add.text(o.x + TILE.w - 8, o.y + 6, room.kind === 'service' ? 'сервис' : '', { fontFamily: THEME.fontHud, fontSize: '11px', color: THEME.hudMuted }).setOrigin(1, 0));
  // профессия этой комнаты (правка Вадима: профессия = комната → 150 %, иначе 75 % (pt249u))
  g.push(scene.add.text(o.x + 8, o.y + 22, `профессия: ${room.prof}`, { fontFamily: THEME.fontHud, fontSize: '11px', color: '#cfc4a6' }));
  // рамка клетки = цвет-подсказка (зелёный/жёлтый/красный)
  g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h).setOrigin(0).setStrokeStyle(fr.owned ? 3 : 2, edge));
  if (!fr.owned) {
    g.push(scene.add.text(o.x + TILE.w / 2, o.y + 104, `купить · ${info.price} $`, { fontFamily: THEME.fontHud, fontSize: '18px', fontStyle: 'bold', color: '#ffd166', backgroundColor: '#3a2a1acc', padding: { x: 10, y: 6 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', info.onBuyRoom));
    return g;
  }
  for (let i = 0; i < fr.seats; i++) {
    if (fr.slots[i]) continue; // занятое место без рамки: фигура стоит прямо на фоне
    const r = seatRect(room, i);
    g.push(dashedRect(scene, r.x, r.y, r.w, r.h));
  }
  // подвал-скрим: ожидаемый выпуск комнаты, живой (пересчитывается при каждой перестановке)
  g.push(scene.add.rectangle(o.x, o.y + TILE.h - 26, TILE.w, 26, 0x0d0c0a, 0.7).setOrigin(0));
  if (info.expected) {
    const e = info.expected;
    const label = e.kind === 'prod' ? `ожидается: ${e.output} ед.` : `сервис: сила ${Math.round((e.aura || 0) * 100)} %`;
    g.push(scene.add.text(o.x + 8, o.y + TILE.h - 13, label, { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: '#ffe9a8' }).setOrigin(0, 0.5));
  }
  // докупить место — компактная кнопка на месте следующего слота
  if (info.seatPrice != null) {
    const r = seatRect(room, fr.seats);
    g.push(scene.add.rectangle(r.x, r.y + 30, r.w, 40, 0x0d0c0a, 0.55).setOrigin(0).setStrokeStyle(1, 0xffd166, 0.6));
    g.push(scene.add.text(r.x + r.w / 2, r.y + 50, `+ место\n${info.seatPrice} $`, { fontFamily: THEME.fontHud, fontSize: '11px', fontStyle: 'bold', color: '#ffd166', align: 'center' })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', info.onBuySeat));
  }
  return g;
}
