// ПРИЁМКА ЗА СТОЛОМ: проверка документов и последствия решения.
// Чистая логика, без Phaser. Верный ответ не хранится в посетителе —
// он всегда считается из документов по правилам дня.
import { activeRules, TODAY } from './rules.js';
import { ECON, clamp } from './economy.js';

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
