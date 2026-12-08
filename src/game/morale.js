// МОРАЛЬ ЧАСТИ 2: рост за день ограничен (безделье не лечит), фоновые потери ограничены.
// Бунт = падение за день ≥ P2.RIOT_DROP_PER_DAY (см. rooms/finale.js).
import { P2 } from '../config/part2.js';
import { clamp } from './economy.js';

// Применить изменение морали. Положительное — не больше остатка дневного лимита роста.
export function applyMorale(state, delta) {
  if (!delta) return 0;
  let d = delta;
  if (d > 0) {
    const room = Math.max(0, P2.GAIN_CAP_PER_DAY - (state.dayGain || 0));
    d = Math.min(d, room);
    state.dayGain = (state.dayGain || 0) + d;
  }
  const before = state.morale;
  state.morale = clamp(Math.round(state.morale + d), 0, 100);
  return state.morale - before;
}

// фон смены: сумма ограничена снизу PASSIVE_DROP_CAP — одними фоновыми причинами бунт не устроить
export function applyPassive(state, delta) {
  const d = Math.round(Math.max(-P2.PASSIVE_DROP_CAP, delta));
  return applyMorale(state, d);
}
