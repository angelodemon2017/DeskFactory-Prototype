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
// Правка Вадима: норма растёт ТОЛЬКО если вчерашний план выполнен; иначе остаётся прежней.
// state.planLevel — номер ступени кривой (1 = день 1), state.quota — текущая норма.
export const planOf = (state) => state.quota ?? P2.PLAN_START;
export function advancePlan(state, quotaMet, output = 0) {
  if (state.planLevel == null) state.planLevel = state.day;
  if (state.quota == null) state.quota = P2.PLAN_START;
  if (!quotaMet) return { raised: false, quota: state.quota };
  // pt249u: факт + 5, но не больше плана × 1.5 и не выше предела; не ниже прежнего
  state.planLevel += 1;
  const next = Math.max(state.quota, Math.min(output + P2.PLAN_STEP_OVER_OUTPUT, Math.floor(state.quota * P2.PLAN_MAX_GROWTH), P2.PLAN_CAP));
  const raised = next > state.quota;
  state.quota = next;
  return { raised, quota: next };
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
  const u = id === 'typeMatch' ? P2.TYPE_RULE_FROM : P2.RULE_UNLOCK[id];
  if (u == null || day < u) return 0;
  return clamp01((day - u + 1) / P2.RULE_RAMP_DAYS);
}

// активные правила дня (для проверки — все с весом > 0; вес влияет только на то, какую ошибку подложить)
// Правка Вадима: документы идеальны, но вид (человек/андроид/робот) не совпадает с типом в документах — тоже ошибка.
// Такие посетители — «маскировка» (queue2.js, P2.DISGUISE_*): у них v.disguisedAs = тип, которым он выглядит.
const TYPE_RU = { human: 'человек', android: 'андроид', robot: 'робот' };
const TYPE_RU_ACC = { human: 'человека', android: 'андроида', robot: 'робота' }; // «под …» — винительный падеж
// pt251u: единый шаблон уведомления о несовпадении вида и документов. Документы настоящие (kind), вид — маскировка (disguisedAs).
export const mismatchText = (actual, pretended) => `Кажется, это был ${TYPE_RU[actual]}, который косил под ${TYPE_RU_ACC[pretended]}`;
const TYPE_RULE = {
  id: 'typeMatch', kinds: ['human', 'android', 'robot'], noCorrupt: true,
  text: 'Вид посетителя должен совпадать с типом в документах (паспорт — человек, серийный паспорт — андроид, тех-лист — робот).',
  check: (v) => (v.disguisedAs && v.disguisedAs !== v.kind ? mismatchText(v.kind, v.disguisedAs) : null),
  corrupt: () => {},
};

// pt249u: на 4-й день — случайное (на партию) правило номера паспорта. Варианты:
//   even — серия (первые 2 цифры) чётная;  min — серия не меньше K (K = 20…70);  last — номер не оканчивается на D.
export function docNumVariant(seed) {
  const t = hash01(seed ?? 1, 'docnum');
  if (t < 1 / 3) return { v: 'even' };
  if (t < 2 / 3) return { v: 'min', k: 20 + Math.floor(hash01(seed ?? 1, 'docnum-k') * 51) };
  return { v: 'last', d: Math.floor(hash01(seed ?? 1, 'docnum-d') * 10) };
}
const series = (v) => Number(String(v.docs.passport.id).slice(0, 2));
const lastDigit = (v) => Number(String(v.docs.passport.id).slice(-1));
const setSeries = (v, n) => { v.docs.passport.id = `${String(n).padStart(2, '0')}${String(v.docs.passport.id).slice(2)}`; };
const setLast = (v, d) => { const s = String(v.docs.passport.id); v.docs.passport.id = s.slice(0, -1) + d; };
export function docNumRule(seed) {
  const p = docNumVariant(seed);
  const base = { id: 'docNum', kinds: ['human'] };
  if (p.v === 'even') return { ...base, text: 'Серия паспорта (первые 2 цифры) — чётное число.',
    check: (v) => (series(v) % 2 ? `серия ${series(v)} нечётная` : null),
    fix: (v) => { if (series(v) % 2) setSeries(v, series(v) === 99 ? 98 : series(v) + 1); },
    corrupt: (v, ctx, rand) => { setSeries(v, rand.int(5, 49) * 2 + 1); } };
  if (p.v === 'min') return { ...base, text: `Серия паспорта — не меньше ${p.k}.`,
    check: (v) => (series(v) < p.k ? `серия ${series(v)} < ${p.k}` : null),
    fix: (v, rand) => { if (series(v) < p.k) setSeries(v, rand.int(p.k, 99)); },
    corrupt: (v, ctx, rand) => { setSeries(v, rand.int(10, p.k - 1)); } };
  return { ...base, text: `Номер паспорта не оканчивается на ${p.d}.`,
    check: (v) => (lastDigit(v) === p.d ? `номер оканчивается на ${p.d}` : null),
    fix: (v) => { if (lastDigit(v) === p.d) setLast(v, (p.d + 1) % 10); },
    corrupt: (v) => { setLast(v, p.d); } };
}

export function rulesFor(day, kind, seed) {
  const list = RULES.filter((r) => !r.id.startsWith('fw')).map((r) => ({ ...r }));
  list.push(fwRule(day));
  list.push({ ...TYPE_RULE });
  list.push(docNumRule(seed));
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
  const quota = planOf(state);
  const rules = rulesFor(day, undefined, state.seed);
  return {
    day, quota,
    date: fmtDate(TODAY(day)),
    title: `ДЕНЬ ${day} · Цех`,
    memo: directiveFor(state.seed, day),
    howTo: null, // pt249u: подсказка «как играть» — окошком с «ОК» (tutorial.howTo), не на мониторе
    rulesText: rules.map((r) => r.text),
    rules: rules.map((r) => ({ id: r.id, text: r.text })),
  };
}

export { mutateName };
