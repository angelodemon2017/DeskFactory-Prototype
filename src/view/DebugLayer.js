// ОТЛАДОЧНЫЙ СЛОЙ (раунд 2, ответ 10): формула выпуска поверх игры + симулятор. Отдельный DOM-слой,
// показ/скрытие кнопкой «DBG». Не трогает Phaser-сцены.
// УБРАТЬ К РЕЛИЗУ: src/config/debug.js → DEBUG_BUTTON = false (или удалить вызовы attachDebugLayer).
import { DEBUG } from '../config/debug.js';
import { getFlags } from '../config/flags.js';
import { computeShift, endingChecks, bench } from '../game/rooms/index.js';
import { planFor, planOf, mixFor, queueLength, fwMin, rulesFor } from '../game/progression.js';
import { STRATEGIES, summarize } from '../game/sim.js';
import { ROOMS, TYPE_LABEL } from '../config/rooms.js';
import { P2 } from '../config/part2.js';
import { violations } from '../game/inspection.js';

let ui = null;
let getState = () => null;
const f2 = (x) => (typeof x === 'number' ? x.toFixed(2) : x);

export function attachDebugLayer(scene) {
  if (!DEBUG.DEBUG_BUTTON || !getFlags().management || typeof document === 'undefined') return;
  getState = () => scene.state;
  if (ui) return;
  const btn = document.createElement('button');
  btn.textContent = 'DBG';
  btn.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:20;font:bold 12px monospace;background:#300;color:#fc6;border:1px solid #fc6;padding:4px 8px;opacity:.75;cursor:pointer';
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:min(640px,96vw);z-index:19;overflow:auto;background:rgba(5,8,6,.93);color:#9f9;font:12px/1.35 monospace;padding:10px 12px 48px;display:none;white-space:pre-wrap';
  panel.innerHTML = '<div style="margin-bottom:6px"><button data-t="formula">Формула</button> <button data-t="sim">Симулятор</button> <button data-t="refresh">Обновить</button></div><div id="dbg-body"></div>';
  document.body.append(panel, btn);
  ui = { btn, panel, body: panel.querySelector('#dbg-body'), tab: 'formula' };
  btn.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; render(); };
  panel.querySelectorAll('button[data-t]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.t === 'refresh') return render();
      ui.tab = b.dataset.t; render();
    };
  });
  // для автотестов (tools/shot2.mjs): верный ответ по документам
  window.__deskDebug = { render, ui, truth: (v, day) => violations(v, day, true, getState()?.seed).length === 0 };
}

export function debugRefresh() { if (ui && ui.panel.style.display !== 'none' && ui.tab === 'formula') render(); }

function render() {
  if (!ui) return;
  ui.body.textContent = ui.tab === 'sim' ? simText() : formulaText();
}

function formulaText() {
  const s = getState();
  if (!s?.p2) return 'Нет состояния части 2.';
  const sh = computeShift(s, { roll: false });
  const c = endingChecks(s);
  const out = [];
  out.push(`ДЕНЬ ${s.day}  план ${planOf(s)} (ступень ${s.planLevel ?? s.day}, растёт только при выполнении; потолок ${P2.PLAN_CAP})  деньги ${s.money}  мораль ${s.morale} (утром ${s.moraleDayStart})`);
  out.push(`прогноз без броска ±${P2.SPREAD * 100}%: ${sh.output}`);
  out.push('');
  out.push('выпуск = база × мораль × усталость × ступор × комната × профессия(1.5 / 0.75) × сервис(1+0.3·сила) × (1+соседи) × документ × бросок, затем −брак%');
  for (const room of ROOMS) {
    const ws = sh.workers.filter((w) => w.roomId === room.id);
    if (!ws.length) continue;
    out.push(`— ${room.name}`);
    for (const w of ws) {
      if (w.absent) { out.push(`   ${w.name} (${TYPE_LABEL[w.type]}): ${w.why}, 0`); continue; }
      out.push(`   ${w.name} (${TYPE_LABEL[w.type]}): ${w.base} × ${f2(w.morale)} × ${f2(w.fatigue)} × ${f2(w.stupor)} × ${f2(w.room)} × проф ${f2(w.prof)} × ${f2(1 + w.neighbors)} × ${f2(w.doc)} = ${f2(w.gross)}  −${f2(w.defect)}% = ${f2(w.net)}`);
    }
  }
  const benchH = bench(s).filter((w) => w.type === 'human' && !w.injured).length;
  out.push('');
  out.push(`мораль: пары соседей ${f2(sh.pairMorale)}, скамейка ${benchH} чел. × ${P2.BENCH_MORALE_PER_HUMAN}; фон за смену не ниже −${P2.PASSIVE_DROP_CAP}`);
  out.push(`резкое падение за день: ${c.drop} (бунт при ≥ ${P2.RIOT_DROP_PER_DAY}); людей на местах ${c.humansOnSeats}, машин ${c.machinesOnSeats}`);
  out.push(`концовки сейчас: бунт ${c.riot ? 'ДА' : 'нет'} · банкротство ${c.bankrupt ? 'ДА' : 'нет'} · замена ${c.correct ? 'ДА' : 'нет'}`);
  const m = mixFor(s.day);
  out.push('');
  out.push(`день ${s.day}: очередь ${queueLength(s.day)}, люди/андр./роботы ${Math.round(m.human * 100)}/${Math.round(m.android * 100)}/${Math.round(m.robot * 100)} %, прошивка ≥ ${fwMin(s.day)}`);
  out.push(`правила: ${rulesFor(s.day, undefined, s.seed).map((r) => `${r.id}(${f2(r.weight)})`).join(' ')}`);
  return out.join('\n');
}

let simCache = null;
function simText() {
  if (!simCache) {
    const rows = Object.keys(STRATEGIES).map((n) => summarize(n, DEBUG.SIM_RUNS, DEBUG.SIM_DAYS));
    simCache = rows.map((r) => `${r.name.padEnd(26)} бунт ${r.endings.riot} · банкр. ${r.endings.bankrupt} · замена ${r.endings.correct} · нет ${r.endings.none} | медиана дня ${r.medianEndDay ?? '—'} | план ${r.planHitPct}%`).join('\n');
  }
  return `Симулятор: ${DEBUG.SIM_RUNS} сидов × до ${DEBUG.SIM_DAYS} дней (числа из src/config/part2.js)\n\n${simCache}\n\nПлан по ступеням (сид 1, если план каждый день выполнен): ${Array.from({ length: 12 }, (_, i) => planFor(1, i + 1)).join(' ')}`;
}
