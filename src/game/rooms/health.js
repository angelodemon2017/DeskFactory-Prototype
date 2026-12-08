// УСТАЛОСТЬ, ТРАВМЫ, ПОЛОМКИ — после смены, на следующий день (GDD, раздел 4).
// Все броски детерминированы по сиду, дню и id работника.
import { P2 } from '../../config/part2.js';
import { ROOM_HAZARD, ROOM_FATIGUE_EXTRA } from '../../config/rooms.js';
import { flawInfo } from './staff.js';
import { locate } from './floor.js';
import { aurasFor } from './tally.js';
import { hash01 } from '../progression.js';

export function advanceHealth(state) {
  const events = [];
  let repairs = 0;
  for (const w of state.roster) {
    const at = locate(state, w.id);
    const aura = at ? aurasFor(state, at.roomId) : { repair: 0, canteen: 0, medbay: 0 };
    if (w.type === 'human') {
      if (w.injured > 0) { w.injured -= 1; w.fatigue = Math.max(0, w.fatigue - P2.FATIGUE_REST); continue; }
      if (!at) { w.fatigue = Math.max(0, w.fatigue - P2.FATIGUE_REST); continue; }
      const extra = ROOM_FATIGUE_EXTRA[at.roomId] || 0;
      w.fatigue = Math.max(0, Math.min(P2.FATIGUE_MAX, w.fatigue + P2.FATIGUE_PER_DAY + extra - aura.canteen));
      let p = P2.INJURY_BASE + P2.INJURY_PER_FATIGUE * w.fatigue + (ROOM_HAZARD[at.roomId] || 0);
      for (const f of w.flaws) p += flawInfo(f)?.injury || 0;
      p *= 1 - P2.AURA_EFFECT * aura.medbay;
      if (hash01(state.seed, 'injury', state.day, w.id) < p) {
        w.injured = P2.INJURY_DAYS;
        events.push({ kind: 'injury', name: w.name, life: w.life, days: P2.INJURY_DAYS });
      }
    } else {
      if (w.broken > 0) { w.broken -= 1; continue; }
      if (!at) continue;
      let p = 0;
      for (const f of w.flaws) p += flawInfo(f)?.breakdown || 0;
      p *= 1 - P2.AURA_EFFECT * aura.repair;
      if (p && hash01(state.seed, 'break', state.day, w.id) < p) {
        w.broken = P2.BREAKDOWN_DAYS;
        repairs += P2.REPAIR_COST;
        events.push({ kind: 'breakdown', name: w.name, cost: P2.REPAIR_COST });
      }
    }
  }
  return { events, repairs };
}
