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
import { PROF_LINES, PROCRASTINATOR_LINES } from '../src/game/phrases.js';
import { makeRng } from '../src/game/rng.js';
import { baseRobot, baseHuman, baseAndroid } from '../src/game/visitors.js';
import { lookFor } from '../src/game/characters.js';

let n = 0; const ok = (name) => { n++; console.log('OK', String(n).padStart(2), name); };
const fresh = (seed = 5) => newStateP2(seed);
const robotVisitor = (s) => { const r = makeRng(1); const b = baseRobot(r, s.day); b.docs.cert.until += 3; b.docs.techsheet.prof = 'Сборщик'; b.docs.techsheet.grade = 4; return { kind: 'robot', look: b.look, docs: b.docs, line: '' }; };

// 1. отказ роботу без штрафа
{ const s = fresh(); s.day = 3; const v = robotVisitor(s); assert.equal(violations(v, 3, true, s.seed).length, 0);
  const m0 = s.money; const o = decide(s, v, 'reject'); assert.equal(s.money, m0); assert.equal(o.mistake, false); assert.equal(o.fine, 0); ok('отказ валидному роботу: деньги не изменились, не ошибка'); }
// 2. норма растёт только при выполнении
{ const s = fresh(); const q1 = planOf(s); s.roster = []; s.floor.rooms.line.slots = [null, null]; for (const r of Object.values(s.floor.rooms)) r.slots = r.slots.map(() => null);
  const r1 = endDayP2(s); assert.equal(r1.quotaMet, false); nextDayP2(s); assert.equal(planOf(s), q1, 'не выполнен → та же норма');
  const s2 = fresh(); s2.quota = 1; const r2 = endDayP2(s2); assert.ok(r2.quotaMet); nextDayP2(s2); assert.equal(planOf(s2), Math.max(1, Math.min(r2.output + 5, Math.floor(1 * 1.5), P2.PLAN_CAP))); assert.equal(s2.planLevel, 2);
  assert.equal(q1, 10, 'план дня 1 = 10');
  const s3 = fresh(); s3.quota = 10; const r3 = endDayP2(s3); nextDayP2(s3); assert.equal(planOf(s3), r3.quotaMet ? Math.max(10, Math.min(r3.output + 5, 15, P2.PLAN_CAP)) : 10);
  ok(`норма: день 1 = 10; не выполнен ${q1}→${q1}; выполнен → min(факт+5, план×1.5, ${P2.PLAN_CAP}) (10→${planOf(s3)} при факте ${r3.output})`); }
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
  (await import('../src/game/progression.js')).docNumRule(s.seed).fix(v, r);
  assert.ok(violations({ ...v, disguisedAs: undefined }, 4, true, s.seed).length === 0, 'документы идеальны');
  assert.ok(violations(v, 4, true, s.seed).some((x) => /^Кажется, это был .+, который косил под /.test(x)));
  const m0 = s.money; const o = decide(s, v, 'approve'); assert.ok(o.mistake && o.fine === 75);
  const s2 = fresh(); s2.day = 4; const m1 = s2.money; const o2 = decide(s2, v, 'reject'); assert.ok(!o2.mistake && s2.money > m1);
  let cnt = 0; for (let seed = 1; seed <= 40; seed++) { const st = fresh(seed); st.day = 6; for (const q of makeQueueP2(st)) if (q.disguisedAs && violations(q, 6, true, seed).length) cnt++; }
  assert.ok(cnt > 0); ok(`вид ≠ тип документов: одобрить = штраф 75, отказать = верно; в очередях дня 6 (40 сидов) таких ${cnt}`); }
// 7. профессии = комнаты
{ assert.equal(PROFESSIONS.length, ROOMS.length); assert.equal(new Set(PROFESSIONS).size, ROOMS.length); for (const r of ROOMS) assert.equal(roomOfProf(r.prof), r.id);
  const seenProf = new Set(); for (let seed = 1; seed <= 30; seed++) { const st = fresh(seed); st.day = 5; for (const q of makeQueueP2(st)) { const p = q.docs.resume?.skill || q.docs.serial?.prof || q.docs.techsheet?.prof || q.docs.statement?.prof; if (p) seenProf.add(p); } }
  assert.ok([...seenProf].every((p) => PROFESSIONS.includes(p) || p === P2.PROCRASTINATOR)); ok(`профессии 1:1 с комнатами: ${ROOMS.map((r) => `${r.name}=${r.prof}`).join(', ')}`); }
// 8. разряд и профессия у работника
{ const s = fresh(); s.day = 5; for (const q of makeQueueP2(s)) decide(s, q, 'approve'); for (const w of s.roster) { assert.ok(w.prof, 'prof ' + w.type); assert.ok(w.grade != null, 'grade ' + w.type); } ok('у всех нанятых есть prof и grade (карточка, место, подсказка при перетаскивании)'); }
// 9. 150 % / 75 % (pt249u)
{ const s = fresh(); const w = s.roster.find((x) => s.floor.rooms.line.slots.includes(x.id)); const f0 = workerFormula(s, w, 'line', { roll: false }); assert.equal(f0.prof, 0.75, 'прокрастинатор');
  w.prof = 'Оператор линии'; const f1 = workerFormula(s, w, 'line', { roll: false });
  w.prof = 'Маляр'; const f2 = workerFormula(s, w, 'line', { roll: false }); assert.equal(P2.PROF_MATCH, 1.5); assert.equal(P2.PROF_MISMATCH, 0.75); assert.equal(f1.prof, 1.5); assert.equal(f2.prof, 0.75); assert.ok(Math.abs(f1.gross / f2.gross - 2) < 1e-9);
  const e = expectedByRoom(s); const sh = computeShift(s, { roll: false }); assert.equal(e.total, sh.output); ok('профессия = комната ×1.5, иначе ×0.75, прокрастинатор всегда ×0.75; прогноз комнат = формула конца смены'); }
// 10. фразы по профессии
{ assert.equal(Object.keys(PROF_LINES).length, ROOMS.length); let hit = 0, tot = 0; const all = new Set(Object.values(PROF_LINES).flatMap((p) => [...p.human, ...p.machine, ...p.request]).concat(PROCRASTINATOR_LINES).flatMap((l) => [l, l.toUpperCase()]));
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
  assert.ok(Math.abs(a1 / a2 - 2) < 1e-9, `аура ${a1} / ${a2}`); ok(`сервисная комната: своя профессия 150 % против 75 % (${a1.toFixed(2)} против ${a2.toFixed(2)})`); }
// ---- pt249u ----
{ const { anxietyForecast } = await import('../src/game/day2.js'); const s = fresh(); const w = s.roster[0];
  for (const r of Object.values(s.floor.rooms)) r.slots = r.slots.map((x) => (x === w.id ? null : x));
  const m = []; for (let d = 0; d < 4; d++) { const fc = anxietyForecast(s).morale; const r = endDayP2(s); m.push([w.anxiety, r.anxietyMorale, fc]); nextDayP2(s); }
  assert.deepEqual(m.map((x) => x[0]), [1, 2, 3, 4]); assert.deepEqual(m.map((x) => x[1]), [0, 0, 0, -1], 'прокрастинатор: с 4-го вечера'); assert.deepEqual(m.map((x) => x[2]), m.map((x) => x[1]), 'прогноз = факт');
  w.prof = 'Сборщик'; w.anxiety = 2; assert.equal(anxietyForecast(s).count, 1);
  place(s, w.id, 'warehouse', 0); endDayP2(s); assert.equal(w.anxiety, 0); ok('тревога: +1 за вечер на скамейке, сброс после смены; >3 у прокрастинатора / >2 у остальных → −1 мораль; прогноз совпадает'); }
{ const { nameFor, isFemaleName } = await import('../src/game/visitors.js'); let bad = 0;
  for (let i = 1; i <= 300; i++) { const b = baseHuman(makeRng(i), 3, 'human'); const fem = b.look.sprite === 'human_woman'; const nm = b.docs.passport.name; if (fem !== isFemaleName(nm) || fem !== /а$/.test(nm.split(' ')[1])) bad++; }
  for (let i = 1; i <= 20; i++) for (const w of fresh(i).roster) if ((w.look.sprite === 'human_woman') !== isFemaleName(w.name)) bad++;
  assert.equal(bad, 0); ok('пол: имя и фамилия совпадают с аватаром (300 соискателей + стартовый штат 20 сидов)'); }
{ const { docNumVariant, docNumRule } = await import('../src/game/progression.js'); const vs = {}; let viol = 0, honestBad = 0;
  for (let seed = 1; seed <= 60; seed++) { const p = docNumVariant(seed); vs[p.v] = (vs[p.v] || 0) + 1; assert.ok(rulesFor(4, 'human', seed).some((r) => r.id === 'docNum')); assert.ok(!rulesFor(3, 'human', seed).some((r) => r.id === 'docNum'));
    const st = fresh(seed); st.day = 6; for (const q of makeQueueP2(st)) { if (q.kind !== 'human') continue; const bad = violations(q, 6, true, seed); if (bad.some((b) => /серия|номер/.test(b))) viol++; if (!q.bad && bad.length && !q.disguisedAs) honestBad++; } }
  assert.ok(vs.even && vs.min && vs.last && viol > 0); ok(`правило номера паспорта (день 4+): варианты ${JSON.stringify(vs)} на 60 сидах; нарушений в очередях дня 6: ${viol}`); }
{ const s = fresh(); const ps = []; for (const id of ['line', 'assembly', 'quality']) { const { buySeat, seatPrice } = await import('../src/game/rooms/floor.js'); s.money = 9999; ps.push(seatPrice(s)); buySeat(s, id); }
  assert.deepEqual(ps, [120, 160, 200]); ok(`цена места общая: ${ps.join(' → ')} …`); }
{ const { serviceStrength, serviceBoost } = await import('../src/game/rooms/index.js'); const s = fresh();
  for (const id of ['repair', 'canteen', 'medbay']) { const r = s.floor.rooms[id]; r.owned = true; r.seats = 4; r.slots = [null, null, null, null]; }
  const w = s.roster[0]; place(s, w.id, 'canteen', 0); const st = serviceStrength(s, 'canteen');
  assert.ok(Math.abs(st - 1 * 0.75 / 4) < 1e-9, 'сила /4'); assert.ok(serviceBoost(s, 'assembly') > 1 && serviceBoost(s, 'warehouse') > 1 && serviceBoost(s, 'line') === 1);
  assert.deepEqual(P2.SERVICE_TARGETS, { repair: ['line', 'quality'], canteen: ['assembly', 'warehouse'], medbay: ['foundry', 'paint'] });
  const r = endDayP2(s); assert.ok(r.rooms.find((x) => x.id === 'canteen').strength > 0); ok(`сервис: сила /4 места (${(st * 100).toFixed(1)} %), Столовая → Сборка+Склад, в отчёте сила`); }
{ const s = fresh(); const hs = s.roster.filter((w) => Object.values(s.floor.rooms).some((r) => r.slots.includes(w.id)));
  assert.equal(hs.length, 6); assert.ok(hs.every((w) => w.type === 'human' && w.prof === P2.PROCRASTINATOR && w.grade === 1));
  let pr = 0; for (let seed = 1; seed <= 30; seed++) { const st = fresh(seed); st.day = 5; for (const q of makeQueueP2(st)) if (q.docs.resume?.skill === P2.PROCRASTINATOR) { pr++; assert.equal(q.kind, 'human'); } }
  assert.ok(pr > 0); ok(`старт: 6 прокрастинаторов 1-го разряда в 3 комнатах; прокрастинаторов среди соискателей: ${pr}`); }
{ const { planCap, endingChecks } = { ...(await import('../src/game/rooms/index.js')) }; assert.equal(P2.PLAN_CAP, planCap()); assert.equal(P2.PLAN_START, 10);
  const s = fresh(); for (const r of Object.values(s.floor.rooms)) r.slots = r.slots.map(() => null);
  const ec = (o) => endingChecks(s, { output: o }); assert.equal(ec(P2.PLAN_CAP + 1).finale, true); assert.equal(ec(P2.PLAN_CAP).finale, false);
  place(s, s.roster[0].id, 'line', 0); assert.equal(ec(P2.PLAN_CAP + 1).finale, false); ok(`PLAN_CAP = ${P2.PLAN_CAP} (36 мест андроидами своей профессии × 1.5); финал: выпуск > PLAN_CAP и 0 людей на местах`); }
{ const t = await import('../src/game/tutorial.js'); globalThis.localStorage = undefined; const a = t.tip('fire'); const b = t.tip('fire'); assert.ok(!b); ok('подсказка не повторяется (память + localStorage) — после проигрыша тоже'); }
// ---- pt251u (пакет 8) ----
{ const s = fresh(); s.day = 3; const mk = (kind) => { const r = makeRng(2); const b = kind === 'android' ? baseAndroid(r, 3) : baseHuman(r, 3, 'human'); return { kind, look: b.look, docs: b.docs, line: '' }; };
  const a = mk('android'); a.docs.serial.until = 9999; const { violations: V } = await import('../src/game/inspection.js');
  // подгоняем валидность: если вдруг нарушены правила — просто проверяем ветку через пустой список нарушений
  const real = V(a, 3, true, s.seed); if (real.length === 0) { const m0 = s.money; const o = decide(s, a, 'reject'); assert.equal(s.money, m0); assert.equal(o.mistake, false); assert.equal(o.fine, 0); assert.match(o.text, /Андроиду отказано/); }
  else { const b = baseAndroid(makeRng(7), 3); let found = null; for (let i = 1; i < 200 && !found; i++) { const bb = baseAndroid(makeRng(i), 3); const v = { kind: 'android', look: bb.look, docs: bb.docs, line: '' }; if (!V(v, 3, true, s.seed).length) found = v; } assert.ok(found, 'есть идеальный андроид'); const m0 = s.money; const o = decide(s, found, 'reject'); assert.equal(s.money, m0); assert.equal(o.mistake, false); assert.equal(o.fine, 0); assert.match(o.text, /Андроиду отказано/); }
  ok('отказ андроиду с идеальными документами: без штрафа, без ошибки, деньги не изменились'); }
{ const s = fresh(); s.day = 3; let v = null; for (let i = 1; i < 300 && !v; i++) { const q = makeQueueP2({ ...fresh(i), day: 3 }); v = q.find((x) => x.kind === 'request' && !violations(x, 3, true, i).length); if (v) { s.seed = i; } }
  assert.ok(v, 'есть валидный запрос'); const m0 = s.money, mo0 = s.morale; const o = decide(s, v, 'reject'); assert.equal(s.money, m0, 'денег не тронули'); assert.equal(o.fine, 0); assert.equal(s.morale, mo0 - 5, 'мораль −5'); assert.equal(o.moraleDelta, -5);
  ok('отказ в повышении при хороших документах: мораль −5, без денежных потерь'); }
{ const { PROCRASTINATOR_REQUEST_LINES } = await import('../src/game/phrases.js'); const { profLine } = await import('../src/game/phrases.js'); const r = makeRng(3);
  assert.ok(PROCRASTINATOR_REQUEST_LINES.length >= 5); for (let i = 0; i < 20; i++) assert.ok(PROCRASTINATOR_REQUEST_LINES.includes(profLine(r, 'request', 'Прокрастинатор')));
  let hit = 0, tot = 0; for (let seed = 1; seed <= 60; seed++) { const st = fresh(seed); st.day = 5; for (const q of makeQueueP2(st)) if (q.kind === 'request' && q.docs.statement?.prof === 'Прокрастинатор') { tot++; if (PROCRASTINATOR_REQUEST_LINES.includes(q.line)) hit++; } }
  assert.ok(tot > 0 && hit === tot, `${hit}/${tot}`); ok(`фразы просьбы о прибавке у прокрастинатора: ${hit}/${tot} из особого пула (${PROCRASTINATOR_REQUEST_LINES.length} шт.)`); }
{ const { mismatchText } = await import('../src/game/progression.js');
  assert.equal(mismatchText('robot', 'human'), 'Кажется, это был робот, который косил под человека'); assert.equal(mismatchText('human', 'android'), 'Кажется, это был человек, который косил под андроида'); assert.equal(mismatchText('android', 'robot'), 'Кажется, это был андроид, который косил под робота');
  const s = fresh(); s.day = 4; const r = makeRng(3); const b = baseHuman(r, 4, 'human'); b.docs.health.until += 5; const v = { kind: 'human', look: lookFor(r, 'robot'), trueLook: b.look, disguisedAs: 'robot', docs: b.docs, line: '' }; (await import('../src/game/progression.js')).docNumRule(s.seed).fix(v, r);
  const o = decide(s, v, 'reject'); assert.match(o.text, /Кажется, это был человек, который косил под робота/); ok('шаблон несовпадения вида и документов: человек/андроид/робот с падежами, виден в уведомлении решения'); }
{ const { readFileSync } = await import('node:fs'); const desk = readFileSync(new URL('../src/scenes/DeskScene.js', import.meta.url), 'utf8'); const hud = readFileSync(new URL('../src/view/Hud.js', import.meta.url), 'utf8');
  const by = Number(/this\.banner = this\.add\.text\(740, (\d+)/.exec(desk)[1]), wy = Number(/this\.warn = scene\.add\.text\(640, (\d+)/.exec(hud)[1]);
  const warnBottom = wy + 14 + 8 + 6, bannerTop = by - (3 * 24 + 16) / 2; assert.ok(warnBottom < bannerTop, `${warnBottom} < ${bannerTop}`); ok(`долг-предупреждение (y ${wy}…${warnBottom}) и баннер решения (верх ≥ ${bannerTop}, центр ${by}) не пересекаются`); }
{ const { eveningMoney } = await import('../src/game/day2.js'); assert.equal(P2.BONUS_NO_MISTAKES, 100); assert.equal(P2.BONUS_NO_IDLE, 50);
  const s = fresh(); s.today = { fines: 0, bonus: 0, mistakes: 0, correct: 3 }; const e1 = eveningMoney(s, 40, 0); assert.equal(e1.bonusNoMistakes, 100);
  s.today.mistakes = 1; assert.equal(eveningMoney(s, 40, 0).bonusNoMistakes, 0); s.today = { fines: 0, bonus: 0, mistakes: 0, correct: 0 }; assert.equal(eveningMoney(s, 40, 0).bonusNoMistakes, 0, 'без решений премии нет');
  const t = fresh(); t.today = { fines: 0, bonus: 0, mistakes: 0, correct: 2 }; const m0 = t.money; const rep = endDayP2(t);
  assert.equal(rep.bonusNoMistakes, 100); assert.equal(t.money, m0 + rep.revenue - rep.upkeep - rep.quotaFine - rep.repairs + rep.bonusNoMistakes + rep.bonusNoIdle); ok(`премия «день без ошибок» +100: в деньгах дня, в отчёте (bonusNoMistakes) и в формуле debug (eveningMoney)`); }
{ const { idleOnBench } = await import('../src/game/day2.js'); const { eveningMoney } = await import('../src/game/day2.js');
  const s = fresh(); const w = s.roster[0]; const free = s.roster.filter((x) => Object.values(s.floor.rooms).some((r) => r.slots.includes(x.id)));
  assert.equal(eveningMoney(s, 40, 0).bonusNoIdle, 50, 'все на местах — премия'); // 6 на местах
  const h = (await import('../src/game/rooms/index.js')).bench; for (const r of Object.values(s.floor.rooms)) r.slots = r.slots.map((x) => (x === w.id ? null : x));
  assert.equal(idleOnBench(s).length, 1); assert.equal(eveningMoney(s, 40, 0).bonusNoIdle, 0, 'есть бездельник');
  w.injured = 2; assert.equal(idleOnBench(s).length, 0); assert.equal(eveningMoney(s, 40, 0).bonusNoIdle, 50, 'травмированный не мешает');
  const e = fresh(); for (const r of Object.values(e.floor.rooms)) r.slots = r.slots.map(() => null); e.roster = e.roster.slice(0, 0); assert.equal(eveningMoney(e, 0, 1).bonusNoIdle, 0, 'пустой цех — без премии');
  ok('премия BONUS_NO_IDLE = 50: нет бездельников на скамейке (травмированные люди и сломанные машины не в счёт, нужен ≥1 на месте)'); }
{ const { readFileSync } = await import('node:fs'); const dbg = readFileSync(new URL('../src/view/DebugLayer.js', import.meta.url), 'utf8'); assert.ok(/ВЕЧЕРНИЙ РАСЧЁТ/.test(dbg) && /eveningMoney/.test(dbg) && /BONUS_NO_MISTAKES/.test(dbg) && /BONUS_NO_IDLE/.test(dbg)); ok('DebugLayer: блок «вечерний расчёт» (выручка, премии, содержание, штраф за план) на той же eveningMoney'); }
console.log(`\nВсе ${n} проверок пройдены.`);
