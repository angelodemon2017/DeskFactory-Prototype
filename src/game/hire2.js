// НАЙМ В ЧАСТИ 2: запись в штат при одобрении и замена просителя роботом у окна.
import { P2 } from '../config/part2.js';
import { staffFromVisitor, syncCounts, byId } from './rooms/staff.js';
import { replaceWithRobot, place } from './rooms/floor.js';

export function hireP2(state, visitor, flaws) {
  const w = staffFromVisitor(state, visitor, flaws);
  state.roster.push(w);
  if (P2.AUTO_PLACE_HIRES) {
    for (const [id, r] of Object.entries(state.floor.rooms)) {
      const i = r.owned ? r.slots.indexOf(null) : -1;
      if (i >= 0) { place(state, w.id, id, i); break; }
    }
  }
  syncCounts(state);
  return w;
}

export function replaceRequesterP2(state, visitor) {
  let target = visitor.staffId && byId(state, visitor.staffId);
  if (!target || target.type !== 'human') target = state.roster.find((w) => w.type === 'human');
  if (!target) return { ok: false };
  return replaceWithRobot(state, target.id);
}
