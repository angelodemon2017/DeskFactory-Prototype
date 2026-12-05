// КАРТА ЦЕХА (вариант A): четыре комнаты в ряд, по два слота.
// TODO(view): нарисовать эти комнаты в ряд и дать перетаскивать персонажей в слоты.
// Этот файл не подключается к живой игре (см. ../rooms/index.js и config/flags.js).

export const ROOMS = [
  { id: 'line', name: 'Конвейер', slots: 2, order: 0 },
  { id: 'assembly', name: 'Сборка', slots: 2, order: 1 },
  { id: 'quality', name: 'Контроль', slots: 2, order: 2 },
  { id: 'warehouse', name: 'Склад', slots: 2, order: 3 },
];

export const ROOM_IDS = ROOMS.map((r) => r.id);

export const STAFF_TYPES = ['human', 'android', 'robot', 'cyborg'];

export const TYPE_LABEL = {
  human: 'человек',
  android: 'андроид',
  robot: 'робот',
  cyborg: 'киборг',
};

// Базовый выпуск с одного работника за смену, если он вообще стоит в комнате.
// Люди слабее, роботы сильнее — как текущие ECON.output*, киборг посередине.
export const BASE_OUTPUT = {
  human: 9,
  android: 14,
  robot: 22,
  cyborg: 16,
};
