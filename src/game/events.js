// ЛЕНТА НОВОСТЕЙ И «ГЛАВНЫЙ ПОКАЗАТЕЛЬ» ОТЧЁТА (ответы 47, 53–55). Только лор, на механику не влияет.
// TODO(view): вид ленты и абсурдного показателя — ReportScene.
import { hash01 } from './progression.js';

const LORE = [
  'В соседнем городе открылся завод, где директор — тостер. Акции выросли на 4 %.',
  'Учёные: роботы не устают, но иногда грустно смотрят в окно.',
  'Профсоюз робототехники провёл первое собрание. Решение принято единогласно за 0,3 секунды.',
  'Синоптики обещают дождь из гаек. Не забудьте каску.',
  'Министерство продуктивности рекомендует улыбаться не реже раза в смену.',
  'В столовой закончился компот. Причины выясняются.',
  'Найдена кошка в вентиляции цеха. Назначена контролёром качества.',
  'Совет директоров приобрёл картину «Эффективность». На ней ничего нет.',
  'Опрос: 87 % станков довольны условиями труда. Остальные 13 % не ответили.',
  'Курс условной гайки к доллару стабилен.',
];
const FORMAL = [
  'ГЛОБАЛЬНО: мировое производство условных гаек выросло на 2,1 %.',
  'ГЛОБАЛЬНО: ООН призывает к гуманной автоматизации. Совет директоров изучает слово «гуманной».',
  'ГЛОБАЛЬНО: биржи закрылись ростом. Рост не прокомментировал.',
  'ГЛОБАЛЬНО: Всемирный банк признал людей «устаревающим активом».',
  'ГЛОБАЛЬНО: в Женеве прошёл саммит по вопросам отдыха. Отдыхать никто не стал.',
];
// абсурдные изделия (ответ 43)
const PRODUCTS = ['условных гаек', 'левых варежек для роботов', 'табличек «Не думать»', 'запасных улыбок', 'втулок эффективности', 'пустых коробок от коробок'];

export function newsFor(seed, day, extra = []) {
  const n = 1 + Math.floor(hash01(seed, 'nn', day) * 3); // 1–3 события в день
  const items = [];
  for (let i = 0; i < n; i++) items.push(LORE[Math.floor(hash01(seed, 'lore', day, i) * LORE.length)]);
  return { formal: FORMAL[Math.floor(hash01(seed, 'formal', day) * FORMAL.length)], items: [...extra, ...[...new Set(items)]] };
}

// Один яркий, абсурдный показатель; остальное — фоном.
export function highlightFor(seed, day, shift, ctx) {
  const product = PRODUCTS[Math.floor(hash01(seed, 'prod', day) * PRODUCTS.length)];
  const cands = [];
  const best = shift.workers.filter((w) => !w.absent).sort((a, b) => b.net - a.net)[0];
  if (best) cands.push({ score: best.net / 20, title: 'РАБОТНИК СМЕНЫ', value: best.name, sub: `${Math.round(best.net)} ${product} лично` });
  const defects = Math.round(shift.workers.reduce((a, w) => a + w.gross - w.net, 0));
  if (defects > 0) cands.push({ score: defects / 4, title: 'БРАК', value: `${defects} ${product}`, sub: 'с выражением лица' });
  if (ctx.losses > 0) cands.push({ score: 3 + ctx.losses, title: 'ПОТЕРИ ЛЮДЕЙ', value: `${ctx.losses}`, sub: 'вышли из процесса производства' });
  if (ctx.bench > 0) cands.push({ score: 1.5 + ctx.bench, title: 'БЕЗДЕЛЬЕ', value: `${ctx.bench} чел.`, sub: `простояли смену, произведя 0 ${product}` });
  cands.push({ score: 1, title: 'ВЫПУСК', value: `${shift.output} ${product}`, sub: 'и ни одной жалобы в письменном виде' });
  return cands.sort((a, b) => b.score - a.score)[0];
}
