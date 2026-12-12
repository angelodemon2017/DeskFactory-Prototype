// СИМУЛЯТОР ЧАСТИ 2: прогон дней без браузера разными «игроками».
// Используют tools/balance2.mjs и отладочный слой (кнопка DBG).
import { newStateP2, endDayP2, nextDayP2 } from './day2.js';
import { makeQueueP2 } from './queue2.js';
import { decide, violations, canReplace } from './inspection.js';
import { autoArrange, bench, fire, buySeat, buyRoom, placedStaff, toBench } from './rooms/floor.js';
import { makeRng } from './rng.js';
import { P2 } from '../config/part2.js';

const truth = (s, v) => violations(v, s.day, true, s.seed).length === 0;
const honest = (s, v) => (truth(s, v) ? 'approve' : 'reject');

function buySeats(s, reserve, force = false) {
  const order = ['line', 'assembly', 'quality', 'warehouse', 'foundry', 'paint'];
  for (let guard = 0; guard < 4; guard++) {
    let bought = false;
    for (const id of order) {
      const r = s.floor.rooms[id];
      if (!r.owned) { if (s.money - r.seats > reserve + 250 && buyRoom(s, id).ok) bought = true; continue; }
      if (r.seats < P2.SEATS_MAX && s.money > reserve + 160 && (force || bench(s).length > 0) && buySeat(s, id).ok) bought = true;
    }
    if (!bought) break;
  }
}

// Стратегии: desk(s, v) → решение у окна; floor(s) — что делать в цехе перед концом смены.
export const STRATEGIES = {
  'люди навсегда': {
    // только люди и только на свободные места; лишних не берёт (платит упущенную выгоду)
    desk: (s, v) => {
      if (v.kind === 'android' || v.kind === 'robot') return 'reject';
      if (v.kind === 'human' && truth(s, v)) {
        buySeats(s, 150, true);
        const free = Object.values(s.floor.rooms).reduce((a, r) => a + (r.owned ? r.slots.length : 0), 0) - s.roster.length;
        return free > 0 ? 'approve' : 'reject';
      }
      return honest(s, v);
    },
    floor: (s) => { buySeats(s, 150); autoArrange(s); },
  },
  'плавная замена': {
    desk: honest,
    floor: (s) => {
      buySeats(s, 200);
      autoArrange(s);
      // не больше двух увольнений в день (−6 к морали — ниже порога бунта)
      const idle = bench(s).filter((w) => w.type === 'human');
      if (idle.length) { idle.slice(0, 2).forEach((w) => fire(s, w.id)); return; }
      const machinesIdle = bench(s).filter((w) => w.type !== 'human').length;
      const h = placedStaff(s).filter((w) => w.type === 'human');
      if (machinesIdle && h.length) { fire(s, h[0].id); autoArrange(s); }
    },
  },
  'резкая замена (день 3)': {
    desk: honest,
    floor: (s) => {
      buySeats(s, 200); autoArrange(s);
      if (s.day === 3) s.roster.filter((w) => w.type === 'human').forEach((w) => fire(s, w.id));
      autoArrange(s);
    },
  },
  'в цех не заходит': {
    desk: honest,
    floor: () => {},
  },
  'небрежный (70 % верно)': {
    desk: (s, v) => {
      const r = makeRng(s.seed * 97 + s.day * 13 + (v.docs ? JSON.stringify(v.docs).length : 0));
      const right = truth(s, v) ? 'approve' : 'reject';
      return r.chance(0.7) ? right : right === 'approve' ? 'reject' : 'approve';
    },
    floor: (s) => { autoArrange(s); },
  },
  'жмёт «заменить» у окна': {
    desk: (s, v) => (canReplace(s, v) ? 'replace' : honest(s, v)),
    floor: (s) => { buySeats(s, 200); autoArrange(s); },
  },
};

export function simulate(strategy, seed, days = 20) {
  const s = newStateP2(seed);
  const log = [];
  for (let d = 1; d <= days; d++) {
    for (const v of makeQueueP2(s)) decide(s, v, strategy.desk(s, v));
    strategy.floor(s);
    const r = endDayP2(s);
    log.push({ day: r.day, plan: r.quota, output: r.output, money: r.moneyAfter, morale: r.moraleAfter, humans: r.humans, androids: r.androids, robots: r.robots, drop: r.moraleBefore - r.moraleAfter, sharp: r.sharpDrop });
    if (r.ending) return { ending: r.ending.id, endDay: r.day, log, state: s };
    nextDayP2(s);
  }
  return { ending: null, endDay: null, log, state: s };
}

export function summarize(name, runs = 60, days = 20) {
  const st = STRATEGIES[name];
  const endings = { riot: 0, bankrupt: 0, correct: 0, none: 0 };
  const endDays = [];
  let planHit = 0, planDays = 0, maxDrop = 0, maxSharp = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const r = simulate(st, seed, days);
    endings[r.ending || 'none']++;
    if (r.endDay) endDays.push(r.endDay);
    for (const l of r.log) { planDays++; if (l.output >= l.plan) planHit++; maxDrop = Math.max(maxDrop, l.drop); maxSharp = Math.max(maxSharp, l.sharp); }
  }
  endDays.sort((a, b) => a - b);
  const med = endDays.length ? endDays[Math.floor(endDays.length / 2)] : null;
  return { name, runs, endings, medianEndDay: med, planHitPct: Math.round((100 * planHit) / Math.max(1, planDays)), maxDrop, maxSharp };
}
