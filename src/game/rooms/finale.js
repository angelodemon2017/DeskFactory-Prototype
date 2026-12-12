// ТРИ КОНЦОВКИ (раунды 2–3). Проверка в конце дня, порядок P2.ENDING_ORDER: бунт → банкротство → «правильный».
//   riot     — мораль за день резко упала на ≥ RIOT_DROP_PER_DAY (решения игрока; фон смены — «плавно», см. P2.RIOT_COUNTS_PASSIVE).
//   bankrupt — деньги < 0 второй вечер подряд (P2.BANKRUPT_GRACE_DAYS = 1 день на исправление).
//   correct  — на рабочих местах нет людей (и стоит хоть один не-человек),
//              ИЛИ мораль плавно дошла до 0 без резкого падения (раунд 3, ответ 2).
// Люди на скамейке финалу не мешают (раунд 3, ответ 3), но им плохо — см. report.bench.
import { P2 } from '../../config/part2.js';
import { placedStaff } from './floor.js';

export function endingChecks(state) {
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
    correct: (humansOnSeats === 0 && machinesOnSeats > 0) || state.morale <= 0,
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

export function checkEnding(state) {
  const c = endingChecks(state);
  for (const id of P2.ENDING_ORDER) {
    if (!c[id]) continue;
    const key = id === 'correct' && c.humansOnSeats > 0 ? 'correctSlow' : id;
    return { id, ...ENDINGS[key], checks: c };
  }
  return null;
}
