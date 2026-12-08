// НАСТРОЙКИ ЧАСТИ 2 («Цех»). Все числа баланса части 2 — здесь.
// Правило Вадима (раунд 3, ответ 6): всё, что зависит от номера дня, — плавная функция дня, без таблиц по дням.
// Часть 1 без флага ?management=1 эти числа не читает.

export const P2 = {
  // ---------- концовки (раунд 3: ответы 2, 4) ----------
  RIOT_DROP_PER_DAY: 10,      // резкое падение морали за день ≥ этого = сильный бунт
  RIOT_COUNTS_PASSIVE: false, // false: «резкое» = решения игрока за день (стол, увольнения, замены, ступор);
                              //        фон смены (скамейка, соседи, дрейф) — это «плавно», бунта не даёт.
                              // true:  считать всё падение утро → вечер (жёстче).
  PASSIVE_DROP_CAP: 6,        // фон смены за день не опускает мораль больше чем на столько
  GAIN_CAP_PER_DAY: 3,        // мораль за день растёт не больше чем на столько (безделье не лечит)
  ENDING_ORDER: ['riot', 'bankrupt', 'correct'],

  // ---------- план (раунд 3: ответ 5) ----------
  PLAN_START: 76,             // план 1-го дня (как в части 1)
  PLAN_CAP: 100,              // к чему план плавно стремится
  PLAN_TAU: 3,                // скорость подхода, дни
  PLAN_JITTER: 0.05,          // ±5 %, детерминированно по сиду; день 1 без разброса

  // ---------- очередь у окна ----------
  QUEUE_MIN: 6, QUEUE_MAX: 9, QUEUE_GROW_DAYS: 9,  // длина очереди: 6 → 9 за 9 дней
  REQUESTS_PER_DAY: 1,        // люди из штата с просьбой о прибавке
  MIX_TARGET_DAY: 10,         // к этому дню состав соискателей 33/33/33
  ANDROID_FROM: 1,            // от какого дня (дробно) начинает расти доля андроидов
  ROBOT_FROM: 2,              // и роботов
  MIX_CURVE: 0.5,             // форма кривой: доля = 1/3 × t^MIX_CURVE (0.5 — быстрее в начале)
  BAD_SHARE_START: 0.4,       // доля посетителей с ошибкой в документах
  BAD_SHARE_END: 0.5,
  BAD_SHARE_DAYS: 10,
  DISGUISE_FROM: 3,           // маскировка (раунд 2, ответ 9): только вид и фото
  DISGUISE_MAX: 0.25,         // доля замаскированных к DISGUISE_FROM + DISGUISE_DAYS
  DISGUISE_DAYS: 6,

  // ---------- правила: день включения (дробно) и плавный ввод ----------
  RULE_UNLOCK: { sameName: 1, adult: 1, health: 1, absence: 1, serial: 2, cert: 2, fw: 2, grade: 3, model: 3, volts: 3 },
  RULE_RAMP_DAYS: 2,          // за сколько дней новое правило «набирает вес» среди ошибок в документах
  FW_MIN_START: 2.0, FW_MIN_PER_DAY: 0.25, FW_MIN_CAP: 3.0, FW_FROM: 2, // минимальная прошивка андроида растёт плавно

  // ---------- люди и мораль ----------
  FIRE_MORALE: -3,            // уволить
  REPLACE_MORALE: -8,         // заменить человека роботом (как в части 1)
  REPLACE_COST: 150,
  REPLACE_FROM_DAY: 2,
  BENCH_MOVE_MORALE: -1,      // снять человека с места на скамейку (раз в день на человека)
  BENCH_MORALE_PER_HUMAN: -2, // каждый человек на скамейке в конце смены (вариант C)
  STUPOR_SHARE: 0.5,          // доля людей, убранных за день, после которой «ступор»
  STUPOR_MORALE: -5,
  STUPOR_OUTPUT: 0.5,         // выработка людей на следующий день
  DRIFT_MORE_MACHINES: -2,    // фон: машин больше, чем людей
  DRIFT_MISSED_PLAN: -2,      // фон: план не выполнен
  START_HUMANS_PLACED: true,  // стартовые 6 человек сразу на местах
  AUTO_PLACE_HIRES: false,    // нанятые идут в общий список (скамейку), ставит игрок

  // ---------- экономика ----------
  REVENUE_PER_UNIT: 4,        // в части 1 — 3; в цехе работают только поставленные, поэтому выше
  QUOTA_FINE: 60, QUOTA_FINE_STEP: 20, QUOTA_FINE_MAX: 140, // штраф за план растёт при пропусках подряд
  REPAIR_COST: 60,
  SEAT_PRICE: 120, SEAT_PRICE_STEP: 40, SEATS_START: 2, SEATS_MAX: 4, // раунд 2, ответ 7 — предварительно

  // ---------- выработка ----------
  SPREAD: 0.2,                // ежедневный бросок ±20 % (раунд 2, ответ 4)
  NEIGHBOR_SAME_ROOM: 1.0,
  NEIGHBOR_ADJ_ROOM: 0.5,
  NEIGHBOR_CLAMP: 0.25,
  BRIDGE_REDUCTION: 0.3,      // андроид рядом снижает штраф пары человек–робот
  BASE_DEFECT: 5,             // %, брак вычитается из выпуска
  FATIGUE_MAX: 5, FATIGUE_PER_DAY: 1, FATIGUE_REST: 2, FATIGUE_OUTPUT: 0.06,
  INJURY_BASE: 0.02, INJURY_PER_FATIGUE: 0.015, INJURY_DAYS: 2,
  BREAKDOWN_DAYS: 1,
  AURA_SAME: 1.0, AURA_ADJ: 0.5, AURA_EFFECT: 0.5, CANTEEN_MORALE: 1,

  // ---------- последствия ошибок приёмки (id правила → эффект) ----------
  FLAWS: {
    adult: { injury: 0.30, text: 'несовершеннолетний' },
    health: { injury: 0.05, text: 'просрочена медсправка' },
    sameName: { output: 0.90, text: 'чужие документы' },
    grade: { output: 0.80, text: 'низкий разряд' },
    fw: { output: 0.80, text: 'старая прошивка' },
    model: { output: 0.80, text: 'не та модель' },
    cert: { breakdown: 0.10, text: 'просрочен сертификат' },
    serial: { breakdown: 0.10, text: 'чужой серийник' },
    volts: { breakdown: 0.10, text: 'перенапряжение' },
  },
};

// Плавные функции дня — единственное место, где день превращается в числа.
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, t) => a + (b - a) * clamp01(t);
