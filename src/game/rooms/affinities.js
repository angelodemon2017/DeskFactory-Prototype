// ДВЕ ТАБЛИЦЫ варианта A: персонаж×комната и персонаж×сосед.
// Цифры черновые, их можно нащупать на ходу. Не подключать к выпуску дня,
// пока не будет отдельного баланса и вида (TODO(view)).

// Множитель выпуска и побочный эффект от типа в данной комнате.
// morale — сдвиг морали за смену; defect — сдвиг брака (отрицательное = меньше брака).
export const ROOM_EFFECTS = {
  human: {
    line: { output: 0.7, morale: -2 },
    assembly: { output: 1.0 },
    quality: { output: 1.3, defect: -3 },
    warehouse: { output: 0.9 },
  },
  android: {
    line: { output: 1.0 },
    assembly: { output: 1.3 },
    quality: { output: 1.0 },
    warehouse: { output: 0.8 },
  },
  robot: {
    line: { output: 1.4 },
    assembly: { output: 1.0 },
    quality: { output: 0.6, defect: 4 },
    warehouse: { output: 1.1 },
  },
  cyborg: {
    line: { output: 1.1 },
    assembly: { output: 1.1 },
    quality: { output: 1.1 },
    warehouse: { output: 1.2 },
  },
};

// Пара в одной комнате. Ключ — два типа в алфавитном порядке через '+'.
// output — множитель к выпуску пары; morale / defect — сдвиги.
// adjacentScale (в tally) даёт смежным комнатам половину эффекта.
export const NEIGHBOR_EFFECTS = {
  'android+android': { output: 1.1, note: 'сеть' },
  'android+cyborg': { output: 1.05, note: 'согласованы' },
  'android+human': { morale: -2, defect: -2, note: 'лёгкий дискомфорт, выше качество' },
  'android+robot': { output: 1.15, note: 'сеть' },
  'cyborg+cyborg': { output: 0.9, morale: -1, note: 'ни своим, ни вашим' },
  'cyborg+human': { output: 1.1, morale: 3, note: 'наставник' },
  'cyborg+robot': { defect: -4, note: 'калибровка, брак падает' },
  'human+human': { morale: 3, output: 0.95, note: 'разговаривают' },
  'human+robot': { morale: -8, note: 'человек рядом с роботом' },
};

export function pairKey(a, b) {
  return [a, b].sort().join('+');
}

export function neighborEffect(typeA, typeB) {
  return NEIGHBOR_EFFECTS[pairKey(typeA, typeB)] || null;
}

export function roomEffect(type, roomId) {
  return ROOM_EFFECTS[type]?.[roomId] || { output: 1 };
}
