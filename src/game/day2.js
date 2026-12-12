// ДЕНЬ ЧАСТИ 2: старт партии, утро, закрытие смены (выпуск по расстановке, деньги, мораль, здоровье, концовки).
// Чистая логика. Часть 1 по-прежнему идёт через shift.js (newState / endDay).
import { P2 } from '../config/part2.js';
import { ECON } from './economy.js';
import { applyPassive, applyMorale } from './morale.js';
import { planFor, planOf, advancePlan, directiveFor } from './progression.js';
import { TODAY, fmtDate } from './rules.js';
import { startingStaff, syncCounts, anxietyLimit } from './rooms/staff.js';
import { emptyFloor, bench, placedStaff, snapshot } from './rooms/floor.js';
import { computeShift } from './rooms/tally.js';
import { advanceHealth } from './rooms/health.js';
import { checkEnding, FINALE } from './rooms/finale.js';
import { newsFor, highlightFor } from './events.js';

export function newStateP2(seed) {
  const state = {
    seed, day: 1, p2: true,
    money: ECON.startMoney, morale: ECON.startMorale,
    humans: 0, androids: 0, robots: 0,
    roster: [], nextId: 1, floor: emptyFloor(),
    history: [], over: null, ending: null, missStreak: 0,
    planLevel: 1, quota: P2.PLAN_START, bankruptDays: 0, seen: { android: false, robot: false },
    seatsBought: 0, knownRules: [],
  };
  state.roster = startingStaff(state, ECON.startHumans);
  if (P2.START_HUMANS_PLACED) {
    const seats = [];
    for (const [id, r] of Object.entries(state.floor.rooms)) if (r.owned) r.slots.forEach((_, i) => seats.push([id, i]));
    state.roster.forEach((w, i) => { if (seats[i]) state.floor.rooms[seats[i][0]].slots[seats[i][1]] = w.id; }); // pt249u: прокрастинаторы остаются прокрастинаторами
  }
  syncCounts(state);
  startDayP2(state);
  return state;
}

// Утро: точка отсчёта для бунта, сброс дневных счётчиков.
export function startDayP2(state) {
  state.moraleDayStart = state.morale;
  state.moneyDayStart = state.money;
  state.dayGain = 0;
  state.removedToday = 0;
  state.lostToday = [];
  state.benchMoved = [];
  state.humansAtStart = state.roster.filter((w) => w.type === 'human').length;
  state.placedAtStart = placedStaff(state).map((w) => w.id);
  state.today = null;
}

// pt251u: вечерний расчёт денег — ЕДИНАЯ формула для endDayP2 и для отладочного прогноза (DebugLayer).
//   + выручка (выпуск × REVENUE_PER_UNIT) − содержание − штраф за план (при невыполнении) − ремонт (по броску, в прогнозе 0)
//   + BONUS_NO_MISTAKES, если за день ≥ 1 решения и 0 ошибок за столом
//   + BONUS_NO_IDLE, если на скамейке никого без дела (травмированные люди и сломанные машины не в счёт) и хоть кто-то стоит на месте.
// Премии/штрафы за отдельные решения начисляются сразу за столом (state.today), здесь их нет.
export function idleOnBench(state) {
  return bench(state).filter((w) => !(w.injured > 0) && !(w.broken > 0));
}
export function eveningMoney(state, output, streak) {
  const quota = planOf(state);
  const quotaMet = output >= quota;
  const t = state.today || { mistakes: 0, correct: 0 };
  const quotaFine = quotaMet ? 0 : Math.min(P2.QUOTA_FINE_MAX, P2.QUOTA_FINE + P2.QUOTA_FINE_STEP * (Math.max(1, streak) - 1));
  const revenue = output * P2.REVENUE_PER_UNIT;
  const upkeep = state.humans * ECON.upkeepHuman + state.androids * ECON.upkeepAndroid + state.robots * ECON.upkeepRobot;
  const noMistakes = t.mistakes === 0 && t.correct > 0;
  const noIdle = idleOnBench(state).length === 0 && placedStaff(state).length > 0;
  return { quota, quotaMet, quotaFine, revenue, upkeep, noMistakes, noIdle,
    bonusNoMistakes: noMistakes ? P2.BONUS_NO_MISTAKES : 0, bonusNoIdle: noIdle ? P2.BONUS_NO_IDLE : 0 };
}

export function endDayP2(state) {
  const quota = planOf(state);
  const t = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
  const shift = computeShift(state, { roll: true });
  for (const f of shift.workers) {
    const w = state.roster.find((x) => x.id === f.id);
    if (w) w.lastOutput = f.absent ? 0 : Math.round(f.net);
  }
  const output = shift.output;
  const quotaMet = output >= quota;
  state.missStreak = quotaMet ? 0 : (state.missStreak || 0) + 1;
  const em = eveningMoney(state, output, state.missStreak);
  const { quotaFine, revenue, upkeep, bonusNoMistakes, bonusNoIdle } = em;

  // ступор (ответ 52): за день убрали ≥ половины людей
  const stuporNext = state.humansAtStart > 0 && (state.removedToday || 0) / state.humansAtStart >= P2.STUPOR_SHARE;
  if (stuporNext) applyMorale(state, P2.STUPOR_MORALE);

  // фон смены (ограничен PASSIVE_DROP_CAP): скамейка, соседи, столовая, дрейф
  const benchHumans = bench(state).filter((w) => w.type === 'human' && !w.injured);
  let passive = shift.pairMorale + benchHumans.length * P2.BENCH_MORALE_PER_HUMAN;
  const canteen = shift.rooms.find((r) => r.id === 'canteen' && r.filled);
  if (canteen) passive += P2.CANTEEN_MORALE;
  if (state.robots + state.androids > state.humans) passive += P2.DRIFT_MORE_MACHINES;
  if (!quotaMet) passive += P2.DRIFT_MISSED_PLAN;
  const moraleBeforePassive = state.morale;
  state.moraleBeforePassive = moraleBeforePassive;
  applyPassive(state, passive);
  // pt249u: очки тревоги — человек без травмы на скамейке в конце дня +1; отработал смену — 0.
  // Больше лимита (2, у прокрастинатора 3) → −1 к морали от каждого такого. Фон: в «резкое» падение (бунт) не входит.
  const anxious = anxietyTick(state);
  if (anxious.length) applyMorale(state, P2.ANXIETY_MORALE * anxious.length);

  const health = advanceHealth(state);
  const moneyBefore = state.money;
  state.money += revenue - upkeep - quotaFine - health.repairs + bonusNoMistakes + bonusNoIdle;

  const losses = state.lostToday || [];
  const extra = [
    ...losses.filter((l) => l.type === 'human').map((l) => `${l.name} (${l.life || 'без подробностей'}) ${l.how}.`),
    ...health.events.filter((e) => e.kind === 'injury').map((e) => `${e.name} получил травму. ${e.days} дня на больничном.`),
  ];
  if (benchHumans.length) extra.push(`У проходной ропщут: ${benchHumans.length} чел. сидят без дела.`);
  const news = newsFor(state.seed, state.day, extra);

  const report = {
    p2: true, day: state.day, date: fmtDate(TODAY(state.day)), quota, output, quotaMet,
    revenue, upkeep, quotaFine, repairs: health.repairs, bonusNoMistakes, bonusNoIdle,
    fines: t.fines, bonus: t.bonus, mistakes: t.mistakes, correct: t.correct,
    moneyBefore, moneyAfter: state.money, moneyDayStart: state.moneyDayStart ?? moneyBefore,
    moraleBefore: state.moraleDayStart, moraleAfter: state.morale,
    moralePassive: state.morale - moraleBeforePassive,
    sharpDrop: state.moraleDayStart - moraleBeforePassive,
    humans: state.humans, androids: state.androids, robots: state.robots,
    rooms: shift.rooms.map((r) => ({ id: r.id, name: r.name, kind: r.kind, output: Math.round(r.output), eff: r.eff, filled: r.filled, seats: r.seats, strength: r.strength })),
    workers: shift.workers.map((f) => ({ id: f.id, name: f.name, type: f.type, roomId: f.roomId, net: Math.round(f.net), absent: f.absent })),
    // раунд 3, ответ 3: всем, кто на скамейке, — плохо; это видно в отчёте
    bench: benchHumans.map((w) => ({ name: w.name, life: w.life, anxiety: w.anxiety || 0 })),
    anxious: anxious.map((w) => ({ name: w.name, anxiety: w.anxiety })),
    anxietyMorale: anxious.length ? P2.ANXIETY_MORALE * anxious.length : 0,
    losses,
    health: health.events,
    stuporNext,
    highlight: highlightFor(state.seed, state.day, shift, { losses: losses.filter((l) => l.type === 'human').length, bench: benchHumans.length }),
    news, directive: directiveFor(state.seed, state.day + 1),
  };
  state.stupor = stuporNext;
  state.floor.yesterday = snapshot(state);
  state.lastOutput = output;
  report.ending = checkEnding(state, { output });
  if (report.ending?.checks?.finale) report.directive = FINALE.directive; // pt249u: поздравление от руководства
  if (report.ending) { state.ending = report.ending; state.over = report.ending.id; }
  // правка Вадима: банкротство — с одним днём на исправление (P2.BANKRUPT_GRACE_DAYS)
  if (!report.ending && state.money < 0) state.bankruptDays = (state.bankruptDays || 0) + 1;
  else if (state.money >= 0) state.bankruptDays = 0;
  report.bankruptWarning = !report.ending && state.money < 0;
  report.bankruptDaysLeft = report.bankruptWarning ? Math.max(0, P2.BANKRUPT_GRACE_DAYS - state.bankruptDays + 1) : 0;
  // правка Вадима: норма на завтра растёт только при выполненном плане
  if (!report.ending) {
    const p = advancePlan(state, quotaMet, output);
    report.nextQuota = p.quota; report.quotaRaised = p.raised;
  }
  state.history.push(report);
  state.lastReport = report;
  state.today = null;
  return report;
}

// Очки тревоги (pt249u). Возвращает тех, кто сегодня роняет мораль.
export function anxietyTick(state) {
  const onBench = new Set(bench(state).map((w) => w.id));
  const out = [];
  for (const w of state.roster) {
    if (w.type !== 'human') continue;
    if (onBench.has(w.id) && !w.injured) {
      w.anxiety = (w.anxiety || 0) + 1;
      if (w.anxiety > anxietyLimit(w)) out.push(w);
    } else if (!onBench.has(w.id)) w.anxiety = 0;
  }
  return out;
}
// Прогноз на сегодняшний вечер: сколько морали уронят люди со скамейки (для HUD/цеха/карточки)
export function anxietyForecast(state) {
  const list = bench(state).filter((w) => w.type === 'human' && !w.injured && (w.anxiety || 0) + 1 > anxietyLimit(w));
  return { count: list.length, morale: list.length ? P2.ANXIETY_MORALE * list.length : 0, ids: list.map((w) => w.id) };
}

// Следующее утро (вызывает ReportScene перед новым днём).
export function nextDayP2(state) {
  state.day += 1;
  startDayP2(state);
}
