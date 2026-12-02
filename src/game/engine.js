// ЭКОНОМИКА И ПОСЛЕДСТВИЯ РЕШЕНИЙ. Чистая логика (без Phaser).
// Все числа вынесены в ECON, чтобы балансить в одном месте.
import { activeRules, TODAY, DAYS, LAST_DAY } from './rules.js';

export const ECON = {
  startMoney: 500, startMorale: 70, startHumans: 6,
  hireHuman: 30, buyAndroid: 120, buyRobot: 200,
  raiseCost: 60, replaceCost: 150,
  bonusCorrect: 15, fineMistake: 75, lostOpportunity: 40, missedQuota: 100,
  outputHuman: 9, outputAndroid: 14, outputRobot: 22,
  upkeepHuman: 20, upkeepAndroid: 10, upkeepRobot: 8,
  revenuePerUnit: 3,
};

export function newState(seed) {
  return {
    seed, day: 1,
    money: ECON.startMoney, morale: ECON.startMorale,
    humans: ECON.startHumans, androids: 0, robots: 0,
    history: [], // отчёты по дням
    over: null, // причина досрочного конца игры (забастовка)
  };
}

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const moraleFactor = (m) => clamp(0.4 + m / 100, 0.5, 1.2);
export const projectedOutput = (s) =>
  Math.round(s.humans * ECON.outputHuman * moraleFactor(s.morale) + s.androids * ECON.outputAndroid + s.robots * ECON.outputRobot);

// Нарушения правил у посетителя на данный день (пустой массив = документы в порядке).
export function violations(visitor, day) {
  const ctx = { today: TODAY(day) };
  return activeRules(day, visitor.kind).map((r) => r.check(visitor, ctx)).filter(Boolean);
}

export const canReplace = (state, visitor) => visitor.kind === 'request' && state.day >= 2 && state.humans > 0;

// Решение игрока: 'approve' | 'reject' | 'replace'. Меняет state, возвращает исход для показа.
// outcome = { ok, mistake, text, moneyDelta, moraleDelta }
export function decide(state, visitor, decision) {
  const bad = violations(visitor, state.day);
  const valid = bad.length === 0;
  const o = { ok: true, mistake: false, text: '', moneyDelta: 0, moraleDelta: 0, fine: 0, bonus: 0 };
  const k = visitor.kind;

  if (decision === 'replace') {
    state.humans = Math.max(0, state.humans - 1);
    state.robots += 1;
    o.moneyDelta = -ECON.replaceCost;
    o.moraleDelta = -8;
    o.text = 'Работник заменён роботом. В цеху стало тише.';
  } else if (decision === 'approve') {
    if (valid) {
      o.bonus = ECON.bonusCorrect;
      if (k === 'human') { state.humans++; o.moneyDelta = -ECON.hireHuman; o.text = 'Принят на работу.'; }
      if (k === 'android') { state.androids++; o.moneyDelta = -ECON.buyAndroid; o.text = 'Андроид принят в штат.'; }
      if (k === 'robot') { state.robots++; o.moneyDelta = -ECON.buyRobot; o.text = 'Робот встал к конвейеру.'; }
      if (k === 'request') { o.moneyDelta = -ECON.raiseCost; o.moraleDelta = +6; o.text = 'Прибавка одобрена. Коллектив доволен.'; }
    } else {
      o.ok = false; o.mistake = true;
      o.fine = ECON.fineMistake; o.moraleDelta = -2;
      o.text = `Ошибка: ${bad[0]}. Проверяющие выписали штраф.`;
    }
  } else { // reject
    if (valid) {
      o.ok = false; o.mistake = true;
      o.moneyDelta = -ECON.lostOpportunity;
      if (k === 'request') o.moraleDelta = -6;
      o.text = 'Документы были в порядке — отказ зря. Упущена выгода.';
    } else {
      o.bonus = ECON.bonusCorrect;
      if (k === 'request') o.moraleDelta = -1;
      o.text = `Верно: ${bad[0]}.`;
    }
  }
  state.money += o.moneyDelta - o.fine + o.bonus;
  state.morale = clamp(state.morale + o.moraleDelta, 0, 100);
  state.today = (state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 });
  state.today.fines += o.fine; state.today.bonus += o.bonus;
  if (o.mistake) state.today.mistakes++; else state.today.correct++;
  return o;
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

export function verdict(state) {
  if (state.over === 'strike') {
    return { title: 'ЗАБАСТОВКА', text: 'Рабочие вышли за ворота с плакатами «МЫ НЕ ДЕТАЛИ». Совет директоров ищет виноватого. Вы — первый кандидат.' };
  }
  if (state.money < 0) return { title: 'БАНКРОТСТВО', text: `Фабрика в долгах (${state.money}$). Штрафы и закупки съели всё. Кредиторы уже в приёмной.` };
  const met = state.history.filter((h) => h.quotaMet).length;
  if (state.humans === 0) return { title: 'ЦЕХ БЕЗ ЛЮДЕЙ', text: 'Тишина, ровный гул и ни одной жалобы. Совет директоров в восторге. Вам почему-то не по себе.' };
  if (met === LAST_DAY && state.morale >= 55) return { title: 'ЗОЛОТАЯ СЕРЕДИНА', text: 'План выполнен, люди остались, железо тоже. Редкий случай. Пока что.' };
  if (met === LAST_DAY) return { title: 'ЭФФЕКТИВНЫЙ МЕНЕДЖЕР', text: 'План выполнен. В курилке стало тише, чем было. Совет директоров ставит вас в пример.' };
  if (met === 0) return { title: 'СОВЕТ НЕДОВОЛЕН', text: 'Ни одного выполненного плана. Скоро на ваше место придёт кто-то (или что-то) более послушное.' };
  return { title: 'ПОКА ДЕРЖИТЕСЬ', text: `План выполнен ${met} из ${LAST_DAY} дней. Совет дал вам ещё одну смену.` };
}
