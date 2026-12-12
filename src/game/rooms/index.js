// ВХОД В ЧАСТЬ 2 («Цех», вариант A — карта цеха). Включается флагом ?management=1.
// Без флага сцены сюда не заходят, часть 1 работает как раньше.
export { getFlags } from '../../config/flags.js';
export { ROOMS, ROOM_COEF, PAIRS, AURA, TYPES, TYPE_LABEL, BASE_OUTPUT } from '../../config/rooms.js';
export { newStaff, staffFromVisitor, startingStaff, syncCounts, byId, flawText, profMatches, profFactor, splitName, isProcrastinator, anxietyLimit } from './staff.js';
export {
  emptyFloor, locate, isPlaced, bench, placedStaff, occupants, place, toBench, fire, replaceWithRobot,
  canReplaceOnFloor, buyRoom, buySeat, roomPrice, seatPrice, restoreYesterday, autoArrange,
} from './floor.js';
export { computeShift, workerFormula, roomTone, aurasFor, expectedByRoom, serviceStrength, serviceBoost, planCap } from './tally.js';
export { advanceHealth } from './health.js';
export { checkEnding, endingChecks, ENDINGS, FINALE } from './finale.js';
