// Отладочные флаги. В живой игре всё выключено.
// Часть 2 («Цех») включается только явно:
//   ?management=1  в адресе  или  window.__DESK_MANAGEMENT = true
// Без флага игра — ровно часть 1 (3 дня, без цеха).

export function getFlags() {
  let management = false;
  if (typeof window !== 'undefined' && window.__DESK_MANAGEMENT === true) management = true;
  try {
    const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
    if (q && q.get('management') === '1') management = true;
  } catch (_) { /* node / тесты без location */ }
  return { management };
}

export const PART2_ENABLED_BY_DEFAULT = false;
