// СОВМЕСТИМЫЙ ВХОД в игровую логику (без Phaser).
// Сама логика разнесена: economy, inspection, shift, report.
// Инструменты и сцены могут импортировать отсюда или из конкретного файла.
export { ECON, moraleFactor, projectedOutput, clamp } from './economy.js';
export { violations, canReplace, decide } from './inspection.js';
export { newState, endDay } from './shift.js';
export { verdict } from './report.js';
