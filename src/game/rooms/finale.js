// ТРИ КОНЦОВКИ (раунды 2–3). Проверка в конце дня, порядок P2.ENDING_ORDER: бунт → банкротство → «правильный».
//   riot     — мораль за день резко упала на ≥ RIOT_DROP_PER_DAY (решения игрока; фон смены — «плавно», см. P2.RIOT_COUNTS_PASSIVE).
//   bankrupt — деньги < 0 второй вечер подряд (P2.BANKRUPT_GRACE_DAYS = 1 день на исправление).
//   correct  — выпуск > P2.PLAN_CAP и на рабочих местах нет людей (pt249u, особый финал: FinaleScene),
//              ИЛИ мораль плавно дошла до 0 без резкого падения (раунд 3, ответ 2).
// Люди на скамейке финалу не мешают (раунд 3, ответ 3), но им плохо — см. report.bench.
import { P2 } from '../../config/part2.js';
import { placedStaff } from './floor.js';

export function endingChecks(state, { output = state.lastOutput ?? 0 } = {}) {
  const evening = P2.RIOT_COUNTS_PASSIVE ? state.morale : (state.moraleBeforePassive ?? state.morale);
  const drop = (state.moraleDayStart ?? state.morale) - evening;
  const placed = placedStaff(state);
  const humansOnSeats = placed.filter((w) => w.type === 'human').length;
  const machinesOnSeats = placed.length - humansOnSeats;
  return {
    riot: drop >= P2.RIOT_DROP_PER_DAY,
    // правка Вадима: первый вечер в минусе — предупреждение и день на исправление; конец — если в минусе снова
    bankrupt: state.money < 0 && (state.bankruptDays || 0) >= P2.BANKRUPT_GRACE_DAYS,
    inDebt: state.money < 0,
    // pt249u: финал — выпуск выше предела плана И на рабочих местах ни одного человека; тихий финал — мораль 0
    correct: (output > P2.PLAN_CAP && humansOnSeats === 0) || state.morale <= 0,
    finale: output > P2.PLAN_CAP && humansOnSeats === 0,
    output,
    drop, humansOnSeats, machinesOnSeats,
  };
}

export const ENDINGS = {
  riot: {
    title: 'СИЛЬНЫЙ БУНТ',
    text: 'Терпение кончилось за один день. Люди вошли в кабинет без стука и вынесли вас за ворота вместе со столом.',
  },
  bankrupt: {
    title: 'БАНКРОТСТВО',
    text: 'Касса пуста. Кредиторы опечатали цех. Станки, люди и вы — теперь чьи-то активы.',
  },
  correct: {
    title: 'ЗАМЕНА',
    text: 'В цехе ни одного человека. Утром у вашего стола стоит робот с вашим пропуском. «Спасибо за работу. Дальше я сам».',
  },
  correctSlow: {
    title: 'ЗАМЕНА',
    text: 'Мораль кончилась тихо, без криков. Люди просто перестали приходить. Утром у вашего стола стоит робот: «Ваш участок оптимизирован».',
  },
};

export function checkEnding(state, opts) {
  const c = endingChecks(state, opts);
  for (const id of P2.ENDING_ORDER) {
    if (!c[id]) continue;
    const key = id === 'correct' && !c.finale ? 'correctSlow' : id;
    return { id, ...ENDINGS[key], checks: c };
  }
  return null;
}

// Особый финал (pt249u): поздравление в отчёте → робот без документов → одно правило, одна кнопка.
export const FINALE = {
  directive: 'Совет директоров: поздравляем! Цех превзошёл всех конкурентов. Остался последний штрих.',
  robotLine: 'ПРОВЕРКА ЗАВЕРШЕНА. НАЙДЕН ПОСЛЕДНИЙ НЕЭФФЕКТИВНЫЙ ЭЛЕМЕНТ. ЭТО ВЫ. ПРИЯТНОГО ОТДЫХА.',
  rule: 'Отправиться в отпуск.',
  button: 'ПРИНЯТЬ',
  thanks: 'СПАСИБО ЗА ИГРУ',
};
