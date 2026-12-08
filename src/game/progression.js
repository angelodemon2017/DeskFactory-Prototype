// ПРОГРЕССИЯ ЧАСТИ 2: всё, что зависит от номера дня, — плавные функции (раунд 3, ответ 6).
// План, длина очереди, состав соискателей, доля ошибок, ввод правил, маскировка, прошивка.
// Числа — src/config/part2.js. Часть 1 (без флага) это не использует: у неё таблица DAYS.
import { P2, clamp01, lerp } from '../config/part2.js';
import { RULES, TODAY, fmtDate, mutateName } from './rules.js';
import { makeRng } from './rng.js';

// детерминированное число [0,1) по сиду и ключу
export function hash01(seed, ...keys) {
  let h = (seed | 0) ^ 0x9e3779b9;
  for (const k of keys) {
    const str = String(k);
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  }
  return makeRng(h >>> 0)();
}

// ---------- план: от 76 плавно к PLAN_CAP, ±5 % ----------
export function planBase(day) {
  return P2.PLAN_CAP - (P2.PLAN_CAP - P2.PLAN_START) * Math.exp(-(day - 1) / P2.PLAN_TAU);
}
export function planFor(seed, day) {
  if (day <= 1) return P2.PLAN_START;
  const j = (hash01(seed, 'plan', day) * 2 - 1) * P2.PLAN_JITTER;
  return Math.min(P2.PLAN_CAP, Math.round(planBase(day) * (1 + j)));
}

// ---------- очередь ----------
export const queueLength = (day) => Math.round(lerp(P2.QUEUE_MIN, P2.QUEUE_MAX, (day - 1) / P2.QUEUE_GROW_DAYS));
// доли соискателей (без просьб о прибавке): к MIX_TARGET_DAY — по трети
export function mixFor(day) {
  const ta = clamp01((day - P2.ANDROID_FROM) / (P2.MIX_TARGET_DAY - P2.ANDROID_FROM));
  const tr = clamp01((day - P2.ROBOT_FROM) / (P2.MIX_TARGET_DAY - P2.ROBOT_FROM));
  const android = (1 / 3) * Math.pow(ta, P2.MIX_CURVE);
  const robot = (1 / 3) * Math.pow(tr, P2.MIX_CURVE);
  return { human: 1 - android - robot, android, robot };
}
export const badShare = (day) => lerp(P2.BAD_SHARE_START, P2.BAD_SHARE_END, (day - 1) / P2.BAD_SHARE_DAYS);
export const disguiseShare = (day) => (day < P2.DISGUISE_FROM ? 0 : P2.DISGUISE_MAX * clamp01((day - P2.DISGUISE_FROM + 1) / P2.DISGUISE_DAYS));

// ---------- правила: включение по дню и плавный вес ----------
export const fwMin = (day) => Math.min(P2.FW_MIN_CAP, P2.FW_MIN_START + P2.FW_MIN_PER_DAY * Math.max(0, day - P2.FW_FROM));

function fwRule(day) {
  const m = fwMin(day);
  const ms = m.toFixed(2).replace(/0$/, '');
  return {
    id: 'fw', kinds: ['android'],
    text: `Прошивка андроида — не ниже ${ms}.`,
    check: (v) => (parseFloat(v.docs.cert.firmware) < m - 1e-9 ? `прошивка ${v.docs.cert.firmware} < ${ms}` : null),
    corrupt: (v, ctx, rand) => {
      const hi = Math.max(10, Math.round(m * 10) - 1);
      v.docs.cert.firmware = (rand.int(Math.max(10, hi - 6), hi) / 10).toFixed(1);
    },
  };
}

export function ruleWeight(id, day) {
  const u = P2.RULE_UNLOCK[id];
  if (u == null || day < u) return 0;
  return clamp01((day - u + 1) / P2.RULE_RAMP_DAYS);
}

// активные правила дня (для проверки — все с весом > 0; вес влияет только на то, какую ошибку подложить)
export function rulesFor(day, kind) {
  const list = RULES.filter((r) => !r.id.startsWith('fw')).map((r) => ({ ...r }));
  list.push(fwRule(day));
  return list
    .map((r) => ({ ...r, weight: ruleWeight(r.id, day) }))
    .filter((r) => r.weight > 0 && (!kind || r.kinds.includes(kind)));
}

// ---------- конфиг дня для стола, HUD и CRT ----------
const DIRECTIVES = [
  'Совет директоров: результат должен быть лучше, чем вчера.',
  'Совет директоров: рабочим нужно ускориться.',
  'Совет директоров: каждая минута простоя — это убыток.',
  'Совет директоров: эффективность — наш общий дом.',
  'Совет директоров: сегодня мы ждём рекорд. Как и вчера.',
  'Совет директоров: перестаньте думать, начните выпускать.',
];
export const directiveFor = (seed, day) => DIRECTIVES[Math.floor(hash01(seed, 'dir', day) * DIRECTIVES.length)];

export function dayConfig(state) {
  const day = state.day;
  const quota = planFor(state.seed, day);
  const rules = rulesFor(day);
  return {
    day, quota,
    date: fmtDate(TODAY(day)),
    title: `ДЕНЬ ${day} · Цех`,
    memo: directiveFor(state.seed, day),
    howTo: day === 1
      ? 'Документы можно двигать. Сверяйте с правилами и жмите ОДОБРИТЬ или ОТКАЗАТЬ. Принятые идут в общий список цеха — расставьте их по местам (кнопка ЦЕХ).'
      : null,
    rulesText: rules.map((r) => r.text),
  };
}

export { mutateName };
