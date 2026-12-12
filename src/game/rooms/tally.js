// ПОДСЧЁТ СМЕНЫ по расстановке (GDD, раздел 7). Чистая логика.
// computeShift(state, { roll }) — roll:false даёт «ровную» формулу без броска ±20 % (отладка, цвет комнат).
// Возвращает разбор по каждому работнику — его же показывает отладочный слой.
import { P2 } from '../../config/part2.js';
import { ROOMS, ROOM_COEF, ROOM_DEFECT, PAIRS, pairKey, AURA, BASE_OUTPUT, adjacent } from '../../config/rooms.js';
import { moraleFactor } from '../economy.js';
import { flawInfo, profFactor } from './staff.js';
import { occupants } from './floor.js';
import { hash01 } from '../progression.js';

const present = (w) => !w.injured && !w.broken;

// Сила сервисной комнаты 0..1 (pt249u): сумма вкладов работников (тип × профессия) / 4 места — всегда,
// сколько бы мест ни было куплено (P2.SERVICE_SEATS_DIV).
export function serviceStrength(state, s) {
  const r = state.floor.rooms[s];
  if (!r?.owned || !AURA[s]) return 0;
  const ws = occupants(state, s).filter(present);
  return Math.min(1, ws.reduce((a, w) => a + (AURA[s][w.type] || 0) * profFactor(w, s), 0) / P2.SERVICE_SEATS_DIV);
}
// сила аур для клетки roomId: { repair, canteen, medbay } в [0..1].
// pt249u: сервис действует на свою пару комнат (P2.SERVICE_TARGETS) и на себя, а не на соседей по сетке.
export function aurasFor(state, roomId) {
  const out = { repair: 0, canteen: 0, medbay: 0 };
  for (const s of Object.keys(AURA)) {
    const k = roomId === s || (P2.SERVICE_TARGETS[s] || []).includes(roomId) ? 1 : 0;
    if (k) out[s] = serviceStrength(state, s) * k;
  }
  return out;
}
// множитель выпуска комнаты от её сервисной комнаты
export function serviceBoost(state, roomId) {
  const a = aurasFor(state, roomId);
  let m = 1;
  for (const [s, targets] of Object.entries(P2.SERVICE_TARGETS)) if (targets.includes(roomId)) m *= 1 + P2.SERVICE_OUTPUT_BOOST * a[s];
  return m;
}

// соседи работника: та же комната (вес 1) и комнаты по стороне (вес 0.5)
function neighbors(state, roomId, w) {
  const list = [];
  for (const o of occupants(state, roomId)) if (o.id !== w.id && present(o)) list.push({ o, k: P2.NEIGHBOR_SAME_ROOM, roomId });
  for (const r of ROOMS) {
    if (r.id === roomId || !adjacent(roomId, r.id)) continue;
    for (const o of occupants(state, r.id)) if (present(o)) list.push({ o, k: P2.NEIGHBOR_ADJ_ROOM, roomId: r.id });
  }
  return list;
}

function pairEffect(w, o, nbList) {
  const p = PAIRS[pairKey(w.type, o.type)];
  if (!p) return { output: 0, defect: 0 };
  let output = p.output?.[w.type] || 0;
  // мост (ответ 34): андроид рядом снижает штраф пары человек–робот
  if (pairKey(w.type, o.type) === 'human+robot' && output < 0 && nbList.some((n) => n.o.type === 'android')) output *= 1 - P2.BRIDGE_REDUCTION;
  return { output, defect: p.defect || 0 };
}

export function workerFormula(state, w, roomId, { roll }) {
  const room = ROOMS.find((r) => r.id === roomId);
  const f = { id: w.id, name: w.name, type: w.type, roomId, absent: !present(w) };
  if (f.absent) return { ...f, gross: 0, net: 0, defect: 0, why: w.injured ? 'травма' : 'поломка' };
  f.base = BASE_OUTPUT[w.type];
  f.morale = w.type === 'human' ? moraleFactor(state.morale) : 1;
  f.fatigue = w.type === 'human' ? 1 - P2.FATIGUE_OUTPUT * (w.fatigue || 0) : 1;
  f.stupor = w.type === 'human' && state.stupor ? P2.STUPOR_OUTPUT : 1;
  f.room = room.kind === 'prod' ? ROOM_COEF[roomId][w.type] : 0;
  f.prof = profFactor(w, roomId); // профессия = комната → 150 %, иначе 75 % (прокрастинатор — всегда 75 %)
  f.service = room.kind === 'prod' ? serviceBoost(state, roomId) : 1; // pt249u: ремонт/столовая/медпункт
  const nb = neighbors(state, roomId, w);
  let nbSum = 0, defAdd = 0;
  for (const n of nb) {
    const e = pairEffect(w, n.o, nb);
    nbSum += e.output * n.k;
    defAdd += e.defect * n.k;
  }
  f.neighbors = Math.max(-P2.NEIGHBOR_CLAMP, Math.min(P2.NEIGHBOR_CLAMP, nbSum));
  f.doc = (w.mod || 1) * w.flaws.reduce((a, id) => a * (flawInfo(id)?.output || 1), 1);
  f.spread = roll ? 1 + (hash01(state.seed, 'spread', state.day, w.id) * 2 - 1) * P2.SPREAD : 1;
  f.gross = f.base * f.morale * f.fatigue * f.stupor * f.room * f.prof * f.service * (1 + f.neighbors) * f.doc * f.spread;
  const rd = ROOM_DEFECT[roomId] || {};
  f.defect = Math.max(0, Math.min(60, P2.BASE_DEFECT + (rd['*'] || 0) + (rd[w.type] || 0) + defAdd));
  f.net = f.gross * (1 - f.defect / 100);
  return f;
}

// Пары-соседи для морали людей: каждая пара один раз, вес по расстоянию.
function pairMorale(state) {
  const placed = [];
  for (const r of ROOMS) for (const w of occupants(state, r.id)) if (present(w)) placed.push({ w, roomId: r.id });
  let sum = 0;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i], b = placed[j];
      const k = a.roomId === b.roomId ? P2.NEIGHBOR_SAME_ROOM : adjacent(a.roomId, b.roomId) ? P2.NEIGHBOR_ADJ_ROOM : 0;
      if (!k) continue;
      const p = PAIRS[pairKey(a.w.type, b.w.type)];
      if (p?.morale) sum += p.morale * k;
    }
  }
  return sum;
}

export function computeShift(state, { roll = true } = {}) {
  const workers = [];
  const rooms = [];
  for (const r of ROOMS) {
    const fr = state.floor.rooms[r.id];
    if (!fr?.owned) continue;
    const ws = occupants(state, r.id).map((w) => workerFormula(state, w, r.id, { roll }));
    workers.push(...ws);
    const out = ws.reduce((a, f) => a + f.net, 0);
    const prodWs = ws.filter((f) => !f.absent);
    const eff = prodWs.length && r.kind === 'prod'
      ? prodWs.reduce((a, f) => a + f.room * f.prof * (1 + f.neighbors), 0) / prodWs.length : null;
    rooms.push({ id: r.id, name: r.name, kind: r.kind, seats: fr.seats, filled: ws.length, output: out, eff,
      strength: r.kind === 'service' ? serviceStrength(state, r.id) : null });
  }
  const output = Math.round(workers.reduce((a, f) => a + f.net, 0));
  return { output, workers, rooms, pairMorale: pairMorale(state) };
}

// Цвет комнаты при броске (ответы 38–39): грубо, без чисел и без броска.
export function roomTone(state, roomId) {
  const r = ROOMS.find((x) => x.id === roomId);
  if (r.kind !== 'prod') return occupants(state, roomId).length ? 'ok' : null;
  const ws = occupants(state, roomId).filter(present);
  if (!ws.length) return null;
  const eff = ws.map((w) => workerFormula(state, w, roomId, { roll: false })).reduce((a, f) => a + f.room * f.prof * (1 + f.neighbors), 0) / ws.length;
  return eff >= 1.1 ? 'good' : eff >= 0.9 ? 'ok' : 'bad';
}

// Правка Вадима: ожидаемый выпуск каждой комнаты (без броска ±20 %), та же формула, что и в конце смены.
// Для сервисных комнат — сила ауры 0..1 (выпуска у них нет).
export function expectedByRoom(state) {
  const sh = computeShift(state, { roll: false });
  const out = {};
  for (const r of sh.rooms) {
    const strength = r.kind === 'service' ? serviceStrength(state, r.id) : null;
    out[r.id] = { output: Math.round(r.output), kind: r.kind, eff: r.eff, aura: strength };
  }
  return { rooms: out, total: sh.output };
}

// Предел плана (pt249u): все 36 мест (9 комнат × SEATS_MAX) заняты андроидами своей профессии,
// мораль/усталость нейтральны, документ ×1, без броска — выпуск по формуле игры × PLAN_CAP_MULT.
export function planCap() {
  const st = { seed: 1, day: 1, morale: 70, stupor: false, roster: [], floor: { rooms: {} } };
  let n = 0;
  for (const r of ROOMS) {
    const slots = [];
    for (let i = 0; i < P2.SEATS_MAX; i++) {
      const id = `cap${n++}`;
      st.roster.push({ id, type: 'android', prof: r.prof, mod: 1, flaws: [], fatigue: 0, injured: 0, broken: 0 });
      slots.push(id);
    }
    st.floor.rooms[r.id] = { owned: true, seats: P2.SEATS_MAX, slots };
  }
  return Math.round(computeShift(st, { roll: false }).output * P2.PLAN_CAP_MULT);
}
