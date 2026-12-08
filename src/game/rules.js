// ПРАВИЛА ИГРЫ. Чистая логика, без Phaser: её можно гонять в node (tools/balance.mjs).
//
// Правило = { id, kinds, fromDay, toDay, text, check(visitor, ctx), corrupt(visitor, ctx, rand) }
//   check   -> строка с причиной нарушения или null, если всё в порядке
//   corrupt -> портит документы посетителя так, чтобы check вернул нарушение
// Верный ответ игрока не хранится в посетителе: он всегда считается из документов по правилам дня.

export const TODAY = (day) => 9 + day; // «число марта»: день 1 = 10.03
// «n-е марта» -> 'дд.мм'. После 31-го переходит на следующий месяц (бесконечные дни части 2).
export const fmtDate = (n) => {
  const d = new Date(Date.UTC(2026, 2, n));
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

const VOWELS = 'аоеиу';
export function mutateName(name, rand) {
  // подменяем одну гласную в имени: «Соколов» -> «Сокалов». Должно быть заметно только при внимательном чтении.
  const chars = [...name];
  const idx = chars.map((c, i) => (VOWELS.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
  const i = rand.pick(idx);
  const repl = [...VOWELS].filter((v) => v !== chars[i].toLowerCase());
  chars[i] = rand.pick(repl);
  return chars.join('');
}

const names = (v) => Object.values(v.docs).map((d) => d.name).filter(Boolean);

export const RULES = [
  // ---------- день 1: только люди ----------
  {
    id: 'sameName', kinds: ['human', 'request'], fromDay: 1, toDay: 3,
    text: 'Имя во всех документах должно совпадать буква в букву.',
    check: (v) => {
      const n = names(v);
      const bad = n.find((x) => x !== n[0]);
      return bad ? `имя не совпадает: «${n[0]}» и «${bad}»` : null;
    },
    corrupt: (v, ctx, rand) => {
      const withName = Object.values(v.docs).filter((d) => d.name);
      const d = rand.pick(withName);
      d.name = mutateName(d.name, rand);
    },
  },
  {
    id: 'adult', kinds: ['human'], fromDay: 1, toDay: 3,
    text: 'Принимаем только совершеннолетних: возраст 18+.',
    check: (v) => (v.docs.passport.age < 18 ? `соискателю всего ${v.docs.passport.age}` : null),
    corrupt: (v, ctx, rand) => { v.docs.passport.age = rand.int(15, 17); },
  },
  {
    id: 'health', kinds: ['human'], fromDay: 1, toDay: 3,
    text: 'Мед. справка должна быть действительна сегодня (срок «до» не раньше сегодняшней даты).',
    check: (v, ctx) => (v.docs.health.until < ctx.today ? `справка просрочена (до ${fmtDate(v.docs.health.until)})` : null),
    corrupt: (v, ctx, rand) => { v.docs.health.until = ctx.today - rand.int(1, 3); },
  },
  {
    id: 'absence', kinds: ['request'], fromDay: 1, toDay: 3,
    text: 'Повышение — только если прогулов за 10 дней не больше одного.',
    check: (v) => (v.docs.timesheet.absent > 1 ? `прогулов: ${v.docs.timesheet.absent}` : null),
    corrupt: (v, ctx, rand) => { v.docs.timesheet.absent = rand.int(2, 5); },
  },
  // ---------- день 2: приходят андроиды ----------
  {
    id: 'serial', kinds: ['android'], fromDay: 2, toDay: 3,
    text: 'Серийный № в паспорте андроида и в заказ-наряде совпадает.',
    check: (v) => (v.docs.serial.serial !== v.docs.order.serial ? `серийники разные: ${v.docs.serial.serial} и ${v.docs.order.serial}` : null),
    corrupt: (v, ctx, rand) => {
      const s = v.docs.order.serial; // меняем одну цифру
      const pos = rand.int(s.length - 4, s.length - 1);
      const d = String((Number(s[pos]) + rand.int(1, 8)) % 10);
      v.docs.order.serial = s.slice(0, pos) + d + s.slice(pos + 1);
    },
  },
  {
    id: 'cert', kinds: ['android', 'robot'], fromDay: 2, toDay: 3,
    text: 'Сертификат безопасности не просрочен.',
    check: (v, ctx) => (v.docs.cert.until < ctx.today ? `сертификат просрочен (до ${fmtDate(v.docs.cert.until)})` : null),
    corrupt: (v, ctx, rand) => { v.docs.cert.until = ctx.today - rand.int(1, 2); },
  },
  {
    id: 'fw2', kinds: ['android'], fromDay: 2, toDay: 2,
    text: 'Прошивка андроида — не ниже 2.0.',
    check: (v) => (parseFloat(v.docs.cert.firmware) < 2.0 ? `прошивка ${v.docs.cert.firmware} < 2.0` : null),
    corrupt: (v, ctx, rand) => { v.docs.cert.firmware = (rand.int(10, 19) / 10).toFixed(1); },
  },
  // ---------- день 3: роботы, ужесточение ----------
  {
    id: 'fw3', kinds: ['android'], fromDay: 3, toDay: 3,
    text: 'Прошивка андроида — не ниже 2.5 (с сегодняшнего дня!).',
    check: (v) => (parseFloat(v.docs.cert.firmware) < 2.5 ? `прошивка ${v.docs.cert.firmware} < 2.5` : null),
    corrupt: (v, ctx, rand) => { v.docs.cert.firmware = (rand.int(20, 24) / 10).toFixed(1); },
  },
  {
    id: 'grade', kinds: ['human'], fromDay: 3, toDay: 3,
    text: 'К станкам допускаем людей с разрядом не ниже 3.',
    check: (v) => (v.docs.resume.grade < 3 ? `разряд ${v.docs.resume.grade}` : null),
    corrupt: (v, ctx, rand) => { v.docs.resume.grade = rand.int(1, 2); },
  },
  {
    id: 'model', kinds: ['robot'], fromDay: 3, toDay: 3,
    text: 'Модель в тех-листе робота и в заказ-наряде совпадает.',
    check: (v) => (v.docs.techsheet.model !== v.docs.order.model ? `в тех-листе «${v.docs.techsheet.model}», в заказе «${v.docs.order.model}»` : null),
    corrupt: (v, ctx, rand) => {
      const others = ROBOT_MODELS.filter((m) => m !== v.docs.order.model);
      v.docs.order.model = rand.pick(others);
    },
  },
  {
    id: 'volts', kinds: ['robot'], fromDay: 3, toDay: 3,
    text: 'Напряжение питания робота — не больше 380 В (сеть цеха).',
    check: (v) => (v.docs.techsheet.volts > 380 ? `${v.docs.techsheet.volts} В > 380 В` : null),
    corrupt: (v, ctx, rand) => { v.docs.techsheet.volts = rand.pick([400, 440, 480]); },
  },
];

export const ROBOT_MODELS = ['R-7 Погрузчик', 'W-2 Сварщик', 'S-9 Сборщик', 'P-4 Упаковщик'];

export const activeRules = (day, kind) =>
  RULES.filter((r) => r.fromDay <= day && day <= r.toDay && (!kind || r.kinds.includes(kind)));

// Описание дней: план выпуска, записка от совета директоров, состав очереди.
export const DAYS = [
  {
    day: 1, date: fmtDate(TODAY(1)), quota: 76,
    title: 'ДЕНЬ 1 · Набор',
    memo: 'Цех недоукомплектован. Нужны люди. Проверяйте документы: ошибки стоят денег.',
    howTo: 'Наводите на документ — он увеличится. Документы можно двигать мышью. Сверяйте с правилами и жмите справа: ОДОБРИТЬ или ОТКАЗАТЬ.',
    mix: { human: 5, request: 1 },
  },
  {
    day: 2, date: fmtDate(TODAY(2)), quota: 125,
    title: 'ДЕНЬ 2 · «Программа эффективности»',
    memo: 'Совет директоров: план растёт. Поставщик присылает андроидов. Людям, просящим прибавку, теперь можно показать на дверь: кнопка ЗАМЕНИТЬ (человек → робот, −150$, мораль коллектива падает).',
    mix: { human: 3, android: 3, request: 1 },
  },
  {
    day: 3, date: fmtDate(TODAY(3)), quota: 180,
    title: 'ДЕНЬ 3 · «Цех будущего»',
    memo: 'Приходят роботы. Требования ужесточены. По цеху ходят слухи, что «заменят всех».',
    mix: { human: 2, android: 2, robot: 3, request: 1 },
  },
];
export const LAST_DAY = DAYS.length;
