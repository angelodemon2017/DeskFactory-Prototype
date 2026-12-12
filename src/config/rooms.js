// КОМНАТЫ ЦЕХА: сетка 3×3, коэффициенты тип×комната, пары соседей, ауры сервисных комнат.
// Числа — из диздока (part2_GDD.md, разделы 3, 5, 6). Позиции клеток фиксированы.

export const TYPES = ['human', 'android', 'robot'];
export const TYPE_LABEL = { human: 'человек', android: 'андроид', robot: 'робот' };
export const BASE_OUTPUT = { human: 9, android: 14, robot: 22 }; // = ECON.output* части 1

// kind: 'prod' — выпуск, 'service' — аура. col/row — клетка сетки.
export const ROOMS = [
  { id: 'line', name: 'Конвейер', prof: 'Оператор линии', short: 'Опер', col: 0, row: 0, kind: 'prod', start: true, price: 0 },
  { id: 'assembly', name: 'Сборка', prof: 'Сборщик', short: 'Сбор', col: 1, row: 0, kind: 'prod', start: true, price: 0 },
  { id: 'foundry', name: 'Литейка', prof: 'Литейщик', short: 'Лит', col: 2, row: 0, kind: 'prod', start: false, price: 250 },
  { id: 'quality', name: 'Контроль', prof: 'Контролёр', short: 'Контр', col: 0, row: 1, kind: 'prod', start: true, price: 0 },
  { id: 'warehouse', name: 'Склад', prof: 'Кладовщик', short: 'Клад', col: 1, row: 1, kind: 'prod', start: true, price: 0 },
  { id: 'paint', name: 'Покраска', prof: 'Маляр', short: 'Маляр', col: 2, row: 1, kind: 'prod', start: false, price: 250 },
  { id: 'repair', name: 'Ремонт', prof: 'Наладчик', short: 'Налад', col: 0, row: 2, kind: 'service', start: false, price: 200 },
  { id: 'canteen', name: 'Столовая', prof: 'Повар', short: 'Повар', col: 1, row: 2, kind: 'service', start: false, price: 200 },
  { id: 'medbay', name: 'Медпункт', prof: 'Фельдшер', short: 'Фельд', col: 2, row: 2, kind: 'service', start: false, price: 220 },
];

// ПРОФЕССИИ = КОМНАТЫ, один к одному (правка Вадима). Профессия хранится в документах названием (как видит игрок).
export const PROFESSIONS = ROOMS.map((r) => r.prof);
export const roomOfProf = (prof) => ROOMS.find((r) => r.prof === prof)?.id || null;
export const profOfRoom = (roomId) => ROOMS.find((r) => r.id === roomId)?.prof || null;
export const profShort = (prof) => ROOMS.find((r) => r.prof === prof)?.short || (prof ? prof.slice(0, 5) : '—');

// коэффициент выработки тип × комната
export const ROOM_COEF = {
  line: { human: 0.7, android: 1.0, robot: 1.4 },
  assembly: { human: 1.0, android: 1.3, robot: 1.0 },
  quality: { human: 1.3, android: 1.0, robot: 0.6 },
  warehouse: { human: 0.9, android: 0.8, robot: 1.1 },
  foundry: { human: 0.6, android: 1.0, robot: 1.5 },
  paint: { human: 0.8, android: 1.2, robot: 1.1 },
};

// брак, п.п. к базовому: { комната: { тип | '*': п.п. } }
export const ROOM_DEFECT = { quality: { '*': -2 }, line: { robot: 4 } };

// опасность комнаты для людей (добавка к шансу травмы) и усталость сверх нормы
export const ROOM_HAZARD = { foundry: 0.06, paint: 0.03, line: 0.01 };
export const ROOM_FATIGUE_EXTRA = { foundry: 1 };

// пары соседей. output — к выработке того, к кому применяется (to), morale — к общей морали людей.
// 'all' — обоим участникам. Ключ — типы по алфавиту через '+'.
export const PAIRS = {
  'human+human': { output: { human: 0 }, morale: 0.5 },
  'android+human': { output: { human: 0.03 } },
  'human+robot': { output: { human: -0.10 }, morale: -1.5 },
  'android+android': { output: { android: 0.05 } },
  'android+robot': { output: { android: 0.08, robot: 0.08 } },
  'robot+robot': { output: { robot: 0.12 }, defect: 4 },
};
export const pairKey = (a, b) => [a, b].sort().join('+');

// ауры сервисных комнат: сила по типу работника
export const AURA = {
  repair: { human: 0.4, android: 0.7, robot: 1.0 },   // режет поломки
  canteen: { human: 1.0, android: 0.3, robot: 0 },    // −усталость, +мораль
  medbay: { human: 1.0, android: 0.5, robot: 0.2 },   // режет травмы
};

export const roomById = (id) => ROOMS.find((r) => r.id === id);
export function adjacent(idA, idB) {
  const a = roomById(idA), b = roomById(idB);
  return Math.abs(a.col - b.col) + Math.abs(a.row - b.row) === 1;
}
export const neighborsOf = (id) => ROOMS.filter((r) => r.id !== id && adjacent(id, r.id)).map((r) => r.id);
