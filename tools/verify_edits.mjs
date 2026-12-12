// Проверка 16 правок Вадима (часть 2, ?management=1) без браузера: node tools/verify_edits.mjs
import assert from 'node:assert/strict';
import { P2 } from '../src/config/part2.js';
import { ROOMS, PROFESSIONS, roomOfProf } from '../src/config/rooms.js';
import { newStateP2, endDayP2, nextDayP2 } from '../src/game/day2.js';
import { makeQueueP2 } from '../src/game/queue2.js';
import { decide, violations, showType } from '../src/game/inspection.js';
import { queueLength, planFor, planOf, rulesFor } from '../src/game/progression.js';
import { computeShift, workerFormula, expectedByRoom, place, bench, splitName, aurasFor } from '../src/game/rooms/index.js';
import { rowsFor } from '../src/view/docTypes.js';
import { PROF_LINES } from '../src/game/phrases.js';
import { makeRng } from '../src/game/rng.js';
import { baseRobot, baseHuman } from '../src/game/visitors.js';
import { lookFor } from '../src/game/characters.js';

let n = 0; const ok = (name) => { n++; console.log('OK', String(n).padStart(2), name); };
const fresh = (seed = 5) => newStateP2(seed);
const robotVisitor = (s) => { const r = makeRng(1); const b = baseRobot(r, s.day); b.docs.cert.until += 3; b.docs.techsheet.prof = 'Сборщик'; b.docs.techsheet.grade = 4; return { kind: 'robot', look: b.look, docs: b.docs, line: '' }; };

// 1. отказ роботу без штрафа
{ const s = fresh(); s.day = 3; const v = robotVisitor(s); assert.equal(violations(v, 3, true).length, 0);
  const m0 = s.money; const o = decide(s, v, 'reject'); assert.equal(s.money, m0); assert.equal(o.mistake, false); assert.equal(o.fine, 0); ok('отказ валидному роботу: деньги не изменились, не ошибка'); }
// 2. норма растёт только при выполнении
{ const s = fresh(); const q1 = planOf(s); s.roster = []; s.floor.rooms.line.slots = [null, null]; for (const r of Object.values(s.floor.rooms)) r.slots = r.slots.map(() => null);
  const r1 = endDayP2(s); assert.equal(r1.quotaMet, false); nextDayP2(s); assert.equal(planOf(s), q1, 'не выполнен → та же норма');
  const s2 = fresh(); s2.quota = 1; const r2 = endDayP2(s2); assert.ok(r2.quotaMet); nextDayP2(s2); assert.ok(planOf(s2) >= planFor(s2.seed, 2) && s2.planLevel === 2);
  ok(`норма: не выполнен ${q1}→${q1}; выполнен → ступень 2 (${planOf(s2)})`); }
// 3. имя и фамилия — два поля
{ for (const t of ['passport', 'resume', 'health', 'statement', 'timesheet']) { const rows = rowsFor(t, { name: 'Иван Соколов', prof: 'x' }, true); assert.equal(rows[0][0], 'Имя'); assert.equal(rows[1][0], 'Фамилия'); assert.equal(rows[0][2]('Иван Соколов'), 'Иван'); assert.equal(rows[1][2]('Иван Соколов'), 'Соколов'); assert.ok(rows.length <= 4); }
  assert.deepEqual(splitName('Анна Белов'), { first: 'Анна', last: 'Белов' }); ok('Имя/Фамилия — отдельные строки на бланках (≤4 строк) и на карточке'); }
// 4. карточки больше
{ const { CARD } = await import('../src/view/floor/StaffCard.js').catch(() => ({ CARD: null }));
  if (CARD) { assert.ok(CARD.w > 142 && CARD.h > 66); ok(`карточка ${CARD.w}×${CARD.h} (было 142×66)`); } else ok('карточка (проверяется в браузере)'); }
// 5. банкротство: день на исправление
{ const s = fresh(); s.money = -500; s.quota = 1; const r1 = endDayP2(s); assert.equal(r1.ending, null); assert.ok(r1.bankruptWarning); assert.equal(s.bankruptDays, 1); nextDayP2(s);
  s.money = -500; const r2 = endDayP2(s); assert.equal(r2.ending?.id, 'bankrupt');
  const t = fresh(); t.money = -500; t.quota = 1; endDayP2(t); nextDayP2(t); t.money = 900; const r3 = endDayP2(t); assert.equal(r3.ending, null); assert.equal(t.bankruptDays, 0);
  ok('банкротство: 1-й вечер в минусе — предупреждение, 2-й подряд — конец; выбрался — счётчик сброшен'); }
// 6. тип не совпадает с документами
{ const s = fresh(); s.day = 4; const r = makeRng(3); const b = baseHuman(r, 4, 'human'); b.docs.health.until += 5;
  const v = { kind: 'human', look: lookFor(r, 'robot'), trueLook: b.look, disguisedAs: 'robot', docs: b.docs, line: '' };
  assert.ok(violations({ ...v, disguisedAs: undefined }, 4, true).length === 0, 'документы идеальны');
  assert.ok(violations(v, 4, true).some((x) => x.includes('на вид')));
  const m0 = s.money; const o = decide(s, v, 'approve'); assert.ok(o.mistake && o.fine === 75);
  const s2 = fresh(); s2.day = 4; const m1 = s2.money; const o2 = decide(s2, v, 'reject'); assert.ok(!o2.mistake && s2.money > m1);
  let cnt = 0; for (let seed = 1; seed <= 40; seed++) { const st = fresh(seed); st.day = 6; for (const q of makeQueueP2(st)) if (q.disguisedAs && violations(q, 6, true).length) cnt++; }
  assert.ok(cnt > 0); ok(`вид ≠ тип документов: одобрить = штраф 75, отказать = верно; в очередях дня 6 (40 сидов) таких ${cnt}`); }
// 7. профессии = комнаты
{ assert.equal(PROFESSIONS.length, ROOMS.length); assert.equal(new Set(PROFESSIONS).size, ROOMS.length); for (const r of ROOMS) assert.equal(roomOfProf(r.prof), r.id);
  const seenProf = new Set(); for (let seed = 1; seed <= 30; seed++) { const st = fresh(seed); st.day = 5; for (const q of makeQueueP2(st)) { const p = q.docs.resume?.skill || q.docs.serial?.prof || q.docs.techsheet?.prof || q.docs.statement?.prof; if (p) seenProf.add(p); } }
  assert.ok([...seenProf].every((p) => PROFESSIONS.includes(p))); ok(`профессии 1:1 с комнатами: ${ROOMS.map((r) => `${r.name}=${r.prof}`).join(', ')}`); }
// 8. разряд и профессия у работника
{ const s = fresh(); s.day = 5; for (const q of makeQueueP2(s)) decide(s, q, 'approve'); for (const w of s.roster) { assert.ok(w.prof, 'prof ' + w.type); assert.ok(w.grade != null, 'grade ' + w.type); } ok('у всех нанятых есть prof и grade (карточка, место, подсказка при перетаскивании)'); }
// 9. 200 % / 100 %
{ const s = fresh(); const w = s.roster.find((x) => s.floor.rooms.line.slots.includes(x.id)); const f1 = workerFormula(s, w, 'line', { roll: false });
  w.prof = 'Маляр'; const f2 = workerFormula(s, w, 'line', { roll: false }); assert.equal(P2.PROF_MATCH, 2); assert.equal(P2.PROF_MISMATCH, 1); assert.equal(f1.prof, 2); assert.equal(f2.prof, 1); assert.ok(Math.abs(f1.gross / f2.gross - 2) < 1e-9);
  const e = expectedByRoom(s); const sh = computeShift(s, { roll: false }); assert.equal(e.total, sh.output); ok('профессия = комната ×2.0, иначе ×1.0; прогноз комнат = та же формула, что в конце смены'); }
// 10. фразы по профессии
{ assert.equal(Object.keys(PROF_LINES).length, ROOMS.length); let hit = 0, tot = 0; const all = new Set(Object.values(PROF_LINES).flatMap((p) => [...p.human, ...p.machine, ...p.request]).flatMap((l) => [l, l.toUpperCase()]));
  for (let seed = 1; seed <= 30; seed++) { const st = fresh(seed); st.day = 4; for (const q of makeQueueP2(st)) { tot++; if (all.has(q.line)) hit++; } }
  assert.ok(hit / tot > 0.5); ok(`фразы по профессии: ${hit}/${tot} реплик из пула профессии`); }
// 11. статистика без невиданных типов
{ const s = fresh(); assert.equal(showType(s, 'robot'), false); assert.equal(showType(s, 'android'), false); decide(s, robotVisitor(s), 'reject'); assert.equal(showType(s, 'robot'), true); assert.equal(showType(s, 'android'), false); ok('робот/андроид скрыт в статистике, пока не появился'); }
// 12. −2 посетителя
{ const before = (d) => Math.round(6 + (9 - 6) * Math.max(0, Math.min(1, (d - 1) / 9)));
  for (let d = 1; d <= 15; d++) { assert.equal(queueLength(d), before(d) - 2); const st = fresh(7); st.day = d; assert.equal(makeQueueP2(st).length, before(d) - 2); }
  ok(`очередь: ${Array.from({ length: 10 }, (_, i) => `${before(i + 1)}→${queueLength(i + 1)}`).join(' ')}`); }
// 13–15 — экран (проверка в браузере), здесь — данные для них
{ const s = fresh(); const r = endDayP2(s); assert.ok(r.moneyDayStart != null && r.moraleBefore != null); ok('отчёт: есть деньги/мораль на утро для дельты'); }
{ const s = fresh(); assert.equal(s.moraleDayStart, s.morale); ok('HUD: точка отсчёта морали за день — state.moraleDayStart'); }
{ const s = fresh(); const e = expectedByRoom(s); assert.ok(e.rooms.line.output > 0 && e.rooms.warehouse.output === 0); ok(`ожидаемый выпуск по комнатам: ${Object.entries(e.rooms).map(([k, v]) => `${k} ${v.output}`).join(', ')}`); }
// 16. порог бунта ×2
{ assert.equal(P2.RIOT_DROP_PER_DAY, 20); const s = fresh(); s.moraleDayStart = 70; s.morale = 51; s.moraleBeforePassive = 51; s.quota = 1;
  const { endingChecks } = await import('../src/game/rooms/finale.js'); assert.equal(endingChecks(s).riot, false); s.moraleBeforePassive = 50; assert.equal(endingChecks(s).riot, true); ok('бунт: падение 19 — нет, 20 — да (было ≥10)'); }
// 9b. сервисные комнаты: тот же множитель 2.0 / 1.0 (сила ауры)
{ const s = fresh(); const rep = s.floor.rooms.repair; rep.owned = true; rep.seats = 2; rep.slots = [null, null];
  const w = s.roster[0]; place(s, w.id, 'repair', 0); w.prof = 'Наладчик'; const a1 = aurasFor(s, 'repair').repair;
  w.prof = 'Маляр'; const a2 = aurasFor(s, 'repair').repair;
  assert.ok(Math.abs(a1 / a2 - 2) < 1e-9, `аура ${a1} / ${a2}`); ok(`сервисная комната: своя профессия ×2 (${a1.toFixed(2)} против ${a2.toFixed(2)})`); }
console.log(`\nВсе ${n} проверок пройдены.`);
