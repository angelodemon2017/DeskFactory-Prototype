// РАССТАНОВКА И ДЕЙСТВИЯ В ЦЕХЕ (чистая логика, без Phaser).
// state.floor.rooms[id] = { owned, seats, slots: [staffId|null, ...] }
// Общий список (скамейка) = все из штата, кого нет в слотах.
import { P2 } from '../../config/part2.js';
import { ROOMS, roomById, ROOM_COEF, BASE_OUTPUT, profOfRoom } from '../../config/rooms.js';
import { applyMorale } from '../morale.js';
import { newStaff, syncCounts, byId, profFactor } from './staff.js';
import { lookFor } from '../characters.js';
import { makeRng } from '../rng.js';

export function emptyFloor() {
  const rooms = {};
  for (const r of ROOMS) rooms[r.id] = { owned: r.start, seats: r.start ? P2.SEATS_START : 0, slots: r.start ? Array(P2.SEATS_START).fill(null) : [] };
  return { rooms, yesterday: null };
}

export function locate(state, staffId) {
  for (const [roomId, r] of Object.entries(state.floor.rooms)) {
    const i = r.slots.indexOf(staffId);
    if (i >= 0) return { roomId, slot: i };
  }
  return null;
}
export const isPlaced = (state, id) => !!locate(state, id);
export const bench = (state) => state.roster.filter((w) => !isPlaced(state, w.id));
export const placedStaff = (state) => state.roster.filter((w) => isPlaced(state, w.id));
export function occupants(state, roomId) {
  return (state.floor.rooms[roomId]?.slots || []).map((id) => (id ? byId(state, id) : null)).filter(Boolean);
}

function clearFrom(state, staffId) {
  const at = locate(state, staffId);
  if (at) state.floor.rooms[at.roomId].slots[at.slot] = null;
  return at;
}

// снять с места на скамейку: человеку −1 морали (раз в день, если стоял на месте с утра)
function benchPenalty(state, w, wasAt) {
  if (!wasAt || w.type !== 'human') return 0;
  state.benchMoved = state.benchMoved || [];
  if (!state.placedAtStart?.includes(w.id) || state.benchMoved.includes(w.id)) return 0;
  state.benchMoved.push(w.id);
  return applyMorale(state, P2.BENCH_MOVE_MORALE);
}

// Поставить на место. Если место занято — тот уходит туда, откуда пришёл новый (обмен) или на скамейку.
export function place(state, staffId, roomId, slot) {
  const room = state.floor.rooms[roomId];
  if (!room?.owned || slot < 0 || slot >= room.slots.length) return { ok: false, why: 'нет такого места' };
  const w = byId(state, staffId);
  if (!w) return { ok: false, why: 'нет работника' };
  const from = clearFrom(state, staffId);
  const prev = room.slots[slot];
  room.slots[slot] = staffId;
  if (prev && prev !== staffId) {
    if (from) state.floor.rooms[from.roomId].slots[from.slot] = prev;
    else benchPenalty(state, byId(state, prev), true);
  }
  return { ok: true };
}

export function toBench(state, staffId) {
  const w = byId(state, staffId);
  const at = clearFrom(state, staffId);
  const dm = w ? benchPenalty(state, w, at) : 0;
  return { ok: !!at, moraleDelta: dm };
}

function removeFromRoster(state, staffId) {
  clearFrom(state, staffId);
  const i = state.roster.findIndex((w) => w.id === staffId);
  return i >= 0 ? state.roster.splice(i, 1)[0] : null;
}

// Уволить (ответ 49): мораль падает, пособия нет (раунд 2, ответ 11).
export function fire(state, staffId) {
  const w = byId(state, staffId);
  if (!w) return { ok: false };
  removeFromRoster(state, staffId);
  let dm = 0;
  if (w.type === 'human') { dm = applyMorale(state, P2.FIRE_MORALE); state.removedToday = (state.removedToday || 0) + 1; }
  state.lostToday = state.lostToday || [];
  state.lostToday.push({ name: w.name, type: w.type, how: 'уволен', life: w.life });
  syncCounts(state);
  return { ok: true, moraleDelta: dm };
}

export const canReplaceOnFloor = (state, staffId) => state.day >= P2.REPLACE_FROM_DAY && byId(state, staffId)?.type === 'human';

// Заменить человека роботом прямо в цехе (ответ 50): робот встаёт на то же место.
export function replaceWithRobot(state, staffId, how = 'заменён роботом') {
  const w = byId(state, staffId);
  if (!w || w.type !== 'human') return { ok: false, why: 'только людей' };
  const at = locate(state, staffId);
  removeFromRoster(state, staffId);
  const rand = makeRng((state.seed * 131 + state.nextId * 17) >>> 0);
  const robot = newStaff(state, {
    type: 'robot', name: `R-${rand.int(100, 999)}`, look: lookFor(rand, 'robot'),
    // робот-замена настроен под работу того, кого заменил: профессия места (или его профессия), разряд 4
    docs: { techsheet: { model: 'R-7 Погрузчик', volts: 380, weight: 240, prof: (at && profOfRoom(at.roomId)) || w.prof, grade: 4 } }, day: state.day,
  });
  state.roster.push(robot);
  if (at) state.floor.rooms[at.roomId].slots[at.slot] = robot.id;
  state.money -= P2.REPLACE_COST;
  const dm = applyMorale(state, P2.REPLACE_MORALE);
  state.removedToday = (state.removedToday || 0) + 1;
  state.lostToday = state.lostToday || [];
  state.lostToday.push({ name: w.name, type: 'human', how, life: w.life });
  syncCounts(state);
  return { ok: true, robot, moraleDelta: dm, moneyDelta: -P2.REPLACE_COST };
}

// ---------- покупки (ответ 56: только комнаты и места) ----------
export const roomPrice = (roomId) => roomById(roomId).price;
// pt249u: цена места общая на весь цех и растёт с каждой покупкой (в любой комнате): 120, 160, 200, …
export function seatPrice(state) {
  return P2.SEAT_PRICE + P2.SEAT_PRICE_STEP * (state.seatsBought || 0);
}
export function buyRoom(state, roomId) {
  const r = state.floor.rooms[roomId];
  if (!r || r.owned) return { ok: false, why: 'уже есть' };
  const price = roomPrice(roomId);
  if (state.money < price) return { ok: false, why: 'не хватает денег' };
  state.money -= price;
  r.owned = true; r.seats = P2.SEATS_START; r.slots = Array(P2.SEATS_START).fill(null);
  return { ok: true, moneyDelta: -price };
}
export function buySeat(state, roomId) {
  const r = state.floor.rooms[roomId];
  if (!r?.owned) return { ok: false, why: 'комната не куплена' };
  if (r.seats >= P2.SEATS_MAX) return { ok: false, why: 'максимум мест' };
  const price = seatPrice(state);
  if (state.money < price) return { ok: false, why: 'не хватает денег' };
  state.money -= price;
  state.seatsBought = (state.seatsBought || 0) + 1;
  r.seats += 1; r.slots.push(null);
  return { ok: true, moneyDelta: -price };
}

// ---------- «как вчера» (ответ 41) ----------
export function snapshot(state) {
  const s = {};
  for (const [id, r] of Object.entries(state.floor.rooms)) s[id] = r.slots.slice();
  return s;
}
export function restoreYesterday(state) {
  const y = state.floor.yesterday;
  if (!y) return { ok: false, why: 'вчера ещё не было' };
  const alive = new Set(state.roster.map((w) => w.id));
  for (const id of Object.keys(state.floor.rooms)) {
    const r = state.floor.rooms[id];
    if (!r.owned) continue;
    r.slots = r.slots.map((cur, i) => {
      const want = y[id]?.[i];
      return want && alive.has(want) ? want : null;
    });
  }
  // кто стоял, но теперь не попал в слоты — на скамейку (без штрафа: это откат)
  return { ok: true };
}

// ---------- авто-расстановка (для симулятора и отладки, не для игрока) ----------
export function autoArrange(state) {
  for (const r of Object.values(state.floor.rooms)) r.slots = r.slots.map(() => null);
  const seats = [];
  for (const [id, r] of Object.entries(state.floor.rooms)) {
    if (!r.owned || !ROOM_COEF[id]) continue;
    r.slots.forEach((_, i) => seats.push({ id, i }));
  }
  const pairs = [];
  for (const w of state.roster) {
    if (w.injured || w.broken) continue;
    for (const s of seats) pairs.push({ w, s, v: ROOM_COEF[s.id][w.type] * BASE_OUTPUT[w.type] * profFactor(w, s.id) });
  }
  pairs.sort((a, b) => b.v - a.v);
  const usedW = new Set(), usedS = new Set();
  for (const p of pairs) {
    const sk = p.s.id + ':' + p.s.i;
    if (usedW.has(p.w.id) || usedS.has(sk)) continue;
    state.floor.rooms[p.s.id].slots[p.s.i] = p.w.id;
    usedW.add(p.w.id); usedS.add(sk);
  }
}
