// ОЧЕРЕДЬ ЧАСТИ 2: длина, состав, ошибки и маскировка — плавные функции дня (progression.js).
// Проситель прибавки — настоящий человек из штата (его можно заменить роботом прямо у окна).
import { makeRng } from './rng.js';
import { TODAY } from './rules.js';
import { baseHuman, baseAndroid, baseRobot, lineFor } from './visitors.js';
import { lookFor } from './characters.js';
import { PROFESSIONS } from '../config/rooms.js';
import { profLine } from './phrases.js';
import { P2 } from '../config/part2.js';
import { queueLength, mixFor, badShare, disguiseShare, rulesFor, fwMin, ruleWeight, docNumRule } from './progression.js';

function pickKind(rand, mix) {
  const x = rand();
  if (x < mix.human) return 'human';
  if (x < mix.human + mix.android) return 'android';
  return 'robot';
}

function weightedPick(rand, rules) {
  const total = rules.reduce((a, r) => a + r.weight, 0);
  let x = rand() * total;
  for (const r of rules) { x -= r.weight; if (x <= 0) return r; }
  return rules[rules.length - 1];
}

export function makeVisitorP2(rand, day, kind, staff, seed) {
  const minFw10 = Math.round(fwMin(day) * 10);
  const base = kind === 'android' ? baseAndroid(rand, day, minFw10) : kind === 'robot' ? baseRobot(rand, day) : baseHuman(rand, day, kind);
  const v = { kind, look: base.look, docs: base.docs, line: lineFor(rand, kind, day) };
  // профессия (= комната) у всех типов; у робота ещё разряд в тех-листе (правки Вадима)
  if (kind === 'human' && rand.chance(P2.PROCRASTINATOR_SHARE)) v.docs.resume.skill = P2.PROCRASTINATOR; // только люди
  if (kind === 'android') v.docs.serial.prof = rand.pick(PROFESSIONS);
  if (kind === 'robot') { v.docs.techsheet.prof = rand.pick(PROFESSIONS); v.docs.techsheet.grade = rand.int(2, 6); }
  if (kind === 'request' && staff) {
    for (const d of Object.values(v.docs)) if (d.name) d.name = staff.name;
    v.staffId = staff.id;
    v.look = staff.look || v.look;
    if (staff.docs?.resume?.skill) v.docs.statement.prof = staff.docs.resume.skill;
  }
  const prof = v.docs.resume?.skill || v.docs.serial?.prof || v.docs.techsheet?.prof || v.docs.statement?.prof;
  if (rand.chance(0.7) || (kind === 'request' && prof === P2.PROCRASTINATOR)) v.line = profLine(rand, kind, prof) || v.line; // фразы привязаны к профессии
  // правило номера паспорта (день 4+): у честного документа номер ему соответствует
  if (v.docs.passport && ruleWeight('docNum', day) > 0) docNumRule(seed).fix(v, rand);
  if (rand.chance(badShare(day))) {
    const ctx = { today: TODAY(day) };
    const rules = rulesFor(day, kind, seed).filter((r) => !r.noCorrupt);
    if (rules.length) {
      const first = weightedPick(rand, rules);
      first.corrupt(v, ctx, rand);
      if (rand.chance(0.25)) {
        const rest = rules.filter((r) => r.id !== first.id);
        if (rest.length) weightedPick(rand, rest).corrupt(v, ctx, rand);
      }
    }
  }
  // маскировка (раунд 2, ответ 9): чужой вид и фото, документы настоящие
  if (kind !== 'request' && rand.chance(disguiseShare(day))) {
    const other = rand.pick(['human', 'android', 'robot'].filter((k) => k !== kind));
    v.trueLook = v.look;
    v.look = lookFor(rand, other);
    v.disguisedAs = other;
  }
  return v;
}

export function makeQueueP2(state) {
  const day = state.day;
  const rand = makeRng(state.seed * 1000 + day + 500000);
  const n = queueLength(day);
  const mix = mixFor(day);
  const humans = state.roster.filter((w) => w.type === 'human');
  const kinds = [];
  for (let i = 0; i < n - P2.REQUESTS_PER_DAY; i++) kinds.push(pickKind(rand, mix));
  for (let i = 0; i < P2.REQUESTS_PER_DAY; i++) kinds.push(humans.length ? 'request' : 'human');
  return rand.shuffle(kinds).map((k) => makeVisitorP2(rand, day, k, k === 'request' ? rand.pick(humans) : null, state.seed));
}
