// СМЕНА / ДЕНЬ: старт партии и закрытие дня (выпуск, содержание, штраф за план).
// Чистая логика. Расчёт выпуска пока суммарный (economy.projectedOutput).
// TODO(view / part 2): когда расстановка по комнатам будет готова, подставить
// tallyShift() из ./rooms вместо projectedOutput — только за флагом getFlags().management.
import { ECON, projectedOutput, clamp } from './economy.js';
import { DAYS } from './rules.js';

export function newState(seed) {
  return {
    seed, day: 1,
    money: ECON.startMoney, morale: ECON.startMorale,
    humans: ECON.startHumans, androids: 0, robots: 0,
    history: [], // отчёты по дням
    over: null, // причина досрочного конца игры (забастовка)
  };
}

// Конец дня: выпуск, доход, расходы, штраф за невыполненный план. Возвращает отчёт и пишет его в history.
export function endDay(state) {
  const cfg = DAYS[state.day - 1];
  const t = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
  const output = projectedOutput(state);
  const revenue = output * ECON.revenuePerUnit;
  const upkeep = state.humans * ECON.upkeepHuman + state.androids * ECON.upkeepAndroid + state.robots * ECON.upkeepRobot;
  const quotaMet = output >= cfg.quota;
  const quotaFine = quotaMet ? 0 : ECON.missedQuota;
  const moraleBefore = state.morale;
  // Вечерний дрейф морали: людей мало (боятся) или всё хорошо.
  let drift = 0;
  if (state.robots + state.androids > state.humans) drift -= 3;
  if (!quotaMet) drift -= 2;
  state.morale = clamp(state.morale + drift, 0, 100);
  const moneyBefore = state.money;
  state.money += revenue - upkeep - quotaFine;
  const report = {
    day: state.day, date: cfg.date, quota: cfg.quota, output, quotaMet, revenue, upkeep, quotaFine,
    fines: t.fines, bonus: t.bonus, mistakes: t.mistakes, correct: t.correct,
    moneyBefore, moneyAfter: state.money, moraleBefore, moraleAfter: state.morale,
    humans: state.humans, androids: state.androids, robots: state.robots,
  };
  state.history.push(report);
  state.today = null;
  if (state.morale <= 0) state.over = 'strike';
  return report;
}
