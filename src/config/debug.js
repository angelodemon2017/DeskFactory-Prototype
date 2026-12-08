// ОТЛАДОЧНЫЙ СЛОЙ (раунд 2, ответ 10): формула поверх цеха + симулятор, показ по кнопке.
// К релизу: DEBUG_BUTTON = false (или удалить строку attachDebugLayer в FloorScene/DeskScene).
export const DEBUG = {
  DEBUG_BUTTON: true,       // кнопка «DBG» в цехе и за столом, только при ?management=1
  SIM_RUNS: 60,             // прогонов симулятора на стратегию
  SIM_DAYS: 20,
};
