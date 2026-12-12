// ПРИЁМКА ЗА СТОЛОМ: проверка документов и последствия решения.
// Чистая логика, без Phaser. Верный ответ не хранится в посетителе —
// он всегда считается из документов по правилам дня.
import { activeRules, TODAY } from './rules.js';
import { ECON, clamp } from './economy.js';
import { rulesFor } from './progression.js';
import { applyMorale } from './morale.js';
import { hireP2, replaceRequesterP2 } from './hire2.js';
import { P2 } from '../config/part2.js';

// Нарушения правил у посетителя на данный день (пустой массив = документы в порядке).
// p2 = true — правила части 2 (плавные, progression.rulesFor), иначе таблица части 1.
export function violations(visitor, day, p2 = false, seed) {
  const ctx = { today: TODAY(day) };
  const rules = p2 ? rulesFor(day, visitor.kind, seed) : activeRules(day, visitor.kind);
  return rules.map((r) => r.check(visitor, ctx)).filter(Boolean);
}
// id нарушенных правил — в цех они идут «изъянами» (часть 2)
export function violatedIds(visitor, day, seed) {
  const ctx = { today: TODAY(day) };
  return rulesFor(day, visitor.kind, seed).filter((r) => r.check(visitor, ctx)).map((r) => r.id);
}

export const canReplace = (state, visitor) => visitor.kind === 'request' && state.day >= 2 && state.humans > 0;

// Решение игрока: 'approve' | 'reject' | 'replace'. Меняет state, возвращает исход для показа.
// outcome = { ok, mistake, text, moneyDelta, moraleDelta }
export function decide(state, visitor, decision) {
  if (state.p2) return decideP2(state, visitor, decision);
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

// ЧАСТЬ 2: то же решение, но принятый по ошибке тоже попадает в штат (с изъяном, ответы 26–29),
// рост морали ограничен дневным лимитом, «заменить» убирает конкретного просителя.
function decideP2(state, visitor, decision) {
  markSeen(state, visitor);
  const bad = violations(visitor, state.day, true, state.seed);
  const valid = bad.length === 0;
  const o = { ok: true, mistake: false, text: '', moneyDelta: 0, moraleDelta: 0, fine: 0, bonus: 0 };
  const k = visitor.kind;
  let morale = 0;
  if (decision === 'replace') {
    const r = replaceRequesterP2(state, visitor);
    o.moneyDelta = 0; // деньги списаны внутри замены
    o.moraleDelta = r.moraleDelta || 0;
    o.text = 'Работник заменён роботом. Робот встал на его место.';
    o.replacedCost = r.moneyDelta || 0;
  } else if (decision === 'approve') {
    if (k === 'request') {
      if (valid) { o.bonus = ECON.bonusCorrect; o.moneyDelta = -ECON.raiseCost; morale = +6; o.text = 'Прибавка одобрена. Коллектив доволен.'; }
      else { o.ok = false; o.mistake = true; o.fine = ECON.fineMistake; morale = -2; o.text = `Ошибка: ${bad[0]}. Проверяющие выписали штраф.`; }
    } else {
      const cost = k === 'human' ? ECON.hireHuman : k === 'android' ? ECON.buyAndroid : ECON.buyRobot;
      o.moneyDelta = -cost;
      hireP2(state, visitor, valid ? [] : violatedIds(visitor, state.day, state.seed));
      if (valid) { o.bonus = ECON.bonusCorrect; o.text = 'Принят. Ждёт в общем списке цеха.'; }
      else { o.ok = false; o.mistake = true; o.fine = ECON.fineMistake; morale = -2; o.text = `Ошибка: ${bad[0]}. Штраф — а работник уже в штате.`; }
    }
  } else {
    if (valid && k === 'robot' && !P2.ROBOT_REJECT_PENALTY) {
      // правка Вадима: за отказ роботу не штрафуем (ни штрафа, ни упущенной выгоды, ни премии)
      o.text = 'Роботу отказано. Без штрафа.';
    } else if (valid && k === 'android' && !P2.ANDROID_REJECT_PENALTY) {
      // pt251u: то же для андроида с идеальными документами — не ошибка, денег не трогаем
      o.text = 'Андроиду отказано. Без штрафа.';
    } else if (valid && k === 'request') {
      // pt251u: отказ в повышении при хороших документах — только мораль (−5), без денег; это всё же неверное решение
      o.ok = false; o.mistake = true; morale = P2.RAISE_REJECT_MORALE;
      o.text = `Документы были в порядке — в повышении отказано зря. Мораль ${P2.RAISE_REJECT_MORALE}, без штрафа.`;
    } else if (valid) {
      o.ok = false; o.mistake = true; o.moneyDelta = -ECON.lostOpportunity;
      o.text = 'Документы были в порядке — отказ зря. Упущена выгода.';
    } else {
      o.bonus = ECON.bonusCorrect;
      if (k === 'request') morale = -1;
      o.text = `Верно: ${bad[0]}.`;
    }
  }
  state.money += o.moneyDelta - o.fine + o.bonus;
  if (morale) o.moraleDelta = applyMorale(state, morale);
  state.today = (state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 });
  state.today.fines += o.fine; state.today.bonus += o.bonus;
  if (o.mistake) state.today.mistakes++; else state.today.correct++;
  if (o.replacedCost) o.moneyDelta += o.replacedCost;
  return o;
}

// Правка Вадима: пока за игру не было ни одного робота/андроида — в статистике их не показываем.
// «Был» = прошёл через окно (настоящий тип) или есть в штате.
export function markSeen(state, visitor) {
  state.seen = state.seen || { android: false, robot: false };
  if (visitor?.kind === 'android' || visitor?.kind === 'robot') state.seen[visitor.kind] = true;
}
export function showType(state, type) {
  if (!state?.p2 || type === 'human') return true;
  return !!state.seen?.[type] || (type === 'android' ? state.androids : state.robots) > 0;
}
