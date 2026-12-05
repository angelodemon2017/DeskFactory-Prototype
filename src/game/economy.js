// ЭКОНОМИКА: стартовые числа, выпуск, содержание. Чистая логика.
// Балансировать здесь, не в сценах. Расчёт выпуска штата — пока суммарный
// (люди × норма × мораль + андроиды + роботы). Часть 2 заменит это таблицами комнат,
// когда её включат (см. src/game/rooms/).

export const ECON = {
  startMoney: 500, startMorale: 70, startHumans: 6,
  hireHuman: 30, buyAndroid: 120, buyRobot: 200,
  raiseCost: 60, replaceCost: 150,
  bonusCorrect: 15, fineMistake: 75, lostOpportunity: 40, missedQuota: 100,
  outputHuman: 9, outputAndroid: 14, outputRobot: 22,
  upkeepHuman: 20, upkeepAndroid: 10, upkeepRobot: 8,
  revenuePerUnit: 3,
};

export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const moraleFactor = (m) => clamp(0.4 + m / 100, 0.5, 1.2);
export const projectedOutput = (s) =>
  Math.round(s.humans * ECON.outputHuman * moraleFactor(s.morale) + s.androids * ECON.outputAndroid + s.robots * ECON.outputRobot);
