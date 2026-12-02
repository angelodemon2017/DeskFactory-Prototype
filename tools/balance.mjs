// Быстрая проверка баланса без браузера: node tools/balance.mjs [число_прогонов]
// Прогоняет 3 дня разными «игроками» и печатает, сколько раз выполнен план.
import { makeDayQueue } from '../src/game/visitors.js';
import { newState, decide, endDay, canReplace, violations } from '../src/game/engine.js';
import { LAST_DAY } from '../src/game/rules.js';

const N = Number(process.argv[2] || 300);
const players = {
  'безошибочный (замен нет)': (s, v) => (violations(v, s.day).length ? 'reject' : 'approve'),
  'безошибочный + заменяет': (s, v) => (canReplace(s, v) ? 'replace' : violations(v, s.day).length ? 'reject' : 'approve'),
  'одобряет всё': () => 'approve',
  'отказывает всем': () => 'reject',
};
for (const [name, strat] of Object.entries(players)) {
  const hits = [0, 0, 0]; let strikes = 0, money = 0, morale = 0, humans = 0;
  for (let seed = 1; seed <= N; seed++) {
    const s = newState(seed);
    for (let d = 1; d <= LAST_DAY && !s.over; d++) {
      s.day = d;
      makeDayQueue(seed, d).forEach((v) => decide(s, v, strat(s, v)));
      const r = endDay(s);
      if (r.quotaMet) hits[d - 1]++;
    }
    if (s.over) strikes++;
    money += s.money; morale += s.morale; humans += s.humans;
  }
  console.log(`${name.padEnd(28)} план по дням: ${hits.map((h) => Math.round((100 * h) / N) + '%').join(' / ')} | забастовок ${Math.round((100 * strikes) / N)}% | деньги ~${Math.round(money / N)} | мораль ~${Math.round(morale / N)} | людей ~${(humans / N).toFixed(1)}`);
}
