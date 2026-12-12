// ОБЩИЕ СТРОКИ СТАТУСА для HUD, цеха, CRT и отчёта (правки Вадима 13, 14, 5).
// Цвет изменения: положительное — зелёное, иначе (0 и минус) — красное.
// TODO(view): иконки стрелок ▲▼ вместо знаков.
import { P2 } from '../config/part2.js';

export const GREEN = '#7ccf6a';
export const RED = '#e0604a';
export const deltaColor = (d) => (d > 0 ? GREEN : RED);
export const signed = (d) => (d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '±0');

// изменение морали за текущий день (от утренней точки отсчёта)
export function moraleDelta(state) {
  return state.morale - (state.moraleDayStart ?? state.morale);
}
export function moraleDeltaText(state) {
  const d = moraleDelta(state);
  return { d, text: `(${signed(d)} за день)`, short: signed(d), color: deltaColor(d) };
}

// предупреждение о банкротстве: день на исправление (P2.BANKRUPT_GRACE_DAYS)
export function bankruptNote(state) {
  if (!state?.p2 || !(state.bankruptDays > 0)) return null;
  const left = Math.max(0, P2.BANKRUPT_GRACE_DAYS - state.bankruptDays + 1);
  return `⚠ КАССА В МИНУСЕ: ${left} дн. на исправление. Если вечером деньги < 0 — банкротство.`;
}
