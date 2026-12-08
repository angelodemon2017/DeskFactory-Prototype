// ШТАТ: каждый нанятый — отдельная запись со значениями из документов (ответы 26–29).
// Ошибки приёмки (нарушенные правила) идут в цех как «изъяны» (P2.FLAWS).
// TODO(view): карточка работника — src/view/floor/StaffCard.js.
import { P2 } from '../../config/part2.js';
import { staffTypeOf, lookFor } from '../characters.js';
import { baseHuman } from '../visitors.js';
import { makeRng } from '../rng.js';

// Строка «жизни» на карточке человека (раунд 2, ответ 12): технически бесполезна, влияет на игрока.
export const LIFE_LINES = [
  'двое детей', 'копит на операцию матери', 'один растит дочь', 'через год на пенсию',
  'в цеху с 16 лет', 'платит ипотеку', 'ухаживает за отцом', 'только что женился',
  'учится по вечерам', 'трое детей, младшему год', 'приносит всем пирожки', 'поёт в обед',
];

export function nameOf(v) {
  const d = Object.values(v.docs).find((x) => x.name);
  if (d) return d.name;
  if (v.docs.serial) return `${v.docs.serial.model} ${v.docs.serial.serial}`;
  if (v.docs.techsheet) return v.docs.techsheet.model;
  return '—';
}

// модификатор выработки от «нормальных» значений документа (±10 %)
function docMod(type, docs) {
  if (type === 'human' && docs.resume) return 1 + 0.05 * (Math.max(1, Math.min(6, docs.resume.grade)) - 4.5);
  if (type === 'android' && docs.cert?.firmware) return Math.max(0.9, Math.min(1.1, 1 + 0.05 * (parseFloat(docs.cert.firmware) - 2.7)));
  return 1;
}

export function newStaff(state, { type, name, look, docs, flaws = [], day }) {
  const id = `w${state.nextId++}`;
  const r = makeRng((state.seed * 7919 + state.nextId * 104729) >>> 0);
  return {
    id, type, name, look, docs, flaws,
    mod: docMod(type, docs || {}),
    life: type === 'human' ? r.pick(LIFE_LINES) : null,
    fatigue: 0, injured: 0, broken: 0,
    lastOutput: null, hiredDay: day,
  };
}

export function staffFromVisitor(state, visitor, flaws) {
  return newStaff(state, {
    type: staffTypeOf(visitor.kind), name: nameOf(visitor),
    // вид в цехе — настоящий: маскировка подменяла только окно и фото (раунд 2, ответ 9)
    look: visitor.trueLook || visitor.look, docs: visitor.docs, flaws, day: state.day,
  });
}

// стартовые люди: валидные документы, детерминированно по сиду
export function startingStaff(state, n) {
  const rand = makeRng(state.seed * 31 + 7);
  const list = [];
  for (let i = 0; i < n; i++) {
    const b = baseHuman(rand, 1, 'human');
    b.docs.health.until += 3;
    list.push(newStaff(state, { type: 'human', name: b.docs.passport.name, look: lookFor(rand, 'human'), docs: b.docs, day: 0 }));
  }
  return list;
}

export const flawInfo = (id) => P2.FLAWS[id] || null;
export const flawText = (w) => w.flaws.map((f) => flawInfo(f)?.text).filter(Boolean);

// пересчитать счётчики state.humans/androids/robots из списка
export function syncCounts(state) {
  state.humans = state.roster.filter((w) => w.type === 'human').length;
  state.androids = state.roster.filter((w) => w.type === 'android').length;
  state.robots = state.roster.filter((w) => w.type === 'robot').length;
}
export const byId = (state, id) => state.roster.find((w) => w.id === id) || null;
