// ВХОД В ЧАСТЬ 2 (менеджмент нанятых, вариант A — «карта цеха»).
// Живая игра этот модуль НЕ импортирует. Включить можно только явно:
//   ?management=1  или  window.__DESK_MANAGEMENT = true
// и отдельно вызвать API из консоли / будущего вида. endDay() по-прежнему
// считает выпуск по старой формуле.
//
// TODO(view):
//   1. Экран или панель «цех» после приёмки / перед следующей сменой:
//      четыре комнаты в ряд, по два слота, перетаскивание работников.
//   2. При броске в слот — только цвет (previewTone): зелёный / жёлтый / красный.
//   3. Кнопка «Завершить смену» → утренний лист (tally.lines) канцелярским тоном.
//   4. Не нанимать «сразу в комнату»; без накопления отношений и случайных аварий.
//   5. Киборг должен быть виден как отдельный тип, не только как спрайт андроида.

export { getFlags } from '../../config/flags.js';
export { ROOMS, ROOM_IDS, STAFF_TYPES, TYPE_LABEL, BASE_OUTPUT } from './constants.js';
export { ROOM_EFFECTS, NEIGHBOR_EFFECTS, neighborEffect, roomEffect, pairKey } from './affinities.js';
export { emptyRoster, makeStaff, rosterFromState, addStaff, removeStaff } from './staff.js';
export { emptyLayout, assign, clearSlot, unassigned, previewTone, occupier } from './layout.js';
export { tallyShift, applyTallyToState } from './tally.js';
