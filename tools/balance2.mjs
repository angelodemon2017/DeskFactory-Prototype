// Баланс части 2 без браузера: node tools/balance2.mjs [прогонов] [дней]
// Печатает, чем кончаются партии у разных «игроков» и как часто выполняется план.
import { STRATEGIES, summarize, simulate } from '../src/game/sim.js';
import { planFor, mixFor, queueLength } from '../src/game/progression.js';

const N = Number(process.argv[2] || 60);
const DAYS = Number(process.argv[3] || 20);
console.log('План (сид 1):', Array.from({ length: 12 }, (_, i) => planFor(1, i + 1)).join(' '));
console.log('Состав очереди (люди/андр./роботы, %):');
for (const d of [1, 2, 3, 4, 6, 8, 10, 12]) {
  const m = mixFor(d);
  console.log(`  день ${String(d).padStart(2)}: ${Math.round(m.human * 100)}/${Math.round(m.android * 100)}/${Math.round(m.robot * 100)}  длина ${queueLength(d)}`);
}
console.log(`\n${N} прогонов × до ${DAYS} дней:`);
for (const name of Object.keys(STRATEGIES)) {
  const r = summarize(name, N, DAYS);
  const e = r.endings;
  console.log(`${name.padEnd(26)} бунт ${e.riot} · банкротство ${e.bankrupt} · замена ${e.correct} · нет конца ${e.none} | медиана дня конца ${r.medianEndDay ?? '—'} | план ${r.planHitPct}% дней | макс. падение за день: всего ${r.maxDrop}, резкое ${r.maxSharp}`);
}
if (process.argv.includes('--trace')) {
  const r = simulate(STRATEGIES['плавная замена'], 1, DAYS);
  console.table(r.log);
}
