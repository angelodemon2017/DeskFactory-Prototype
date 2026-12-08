// СОХРАНЕНИЕ ЧАСТИ 2 (ответ 69): localStorage, только утром (в начале дня).
// Очередь детерминирована по сиду и дню, поэтому середину дня не сохраняем.
const KEY = 'deskfactory.p2.save.v1';
const store = () => (typeof localStorage !== 'undefined' ? localStorage : null);

export function saveGame(state) {
  try { store()?.setItem(KEY, JSON.stringify(state)); return true; } catch (_) { return false; }
}
export function loadGame() {
  try { const raw = store()?.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
}
export function clearSave() { try { store()?.removeItem(KEY); } catch (_) { /* ничего */ } }
