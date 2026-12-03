// ГЕНЕРАЦИЯ ПОСЕТИТЕЛЕЙ. Чистая логика.
// Посетитель: { kind: 'human'|'android'|'robot'|'request', look, docs, line }
//   kind 'request' — уже работающий человек с просьбой о прибавке.
//   look = { kind, sprite, head, clothes }
//     sprite — id из manifest.characters (цельный арт);
//     head/clothes — запасные слои, если PNG ещё нет.
//   docs = { <тип документа>: { поля } }, типы описаны в view/docTypes.js
import { TODAY, DAYS, activeRules, ROBOT_MODELS } from './rules.js';
import { makeRng } from './rng.js';

const FIRST = ['Иван', 'Пётр', 'Олег', 'Анна', 'Мария', 'Сергей', 'Ольга', 'Павел', 'Нина', 'Игорь', 'Лена', 'Глеб'];
const LAST = ['Соколов', 'Морозов', 'Орлов', 'Волков', 'Зайцев', 'Лебедев', 'Козлов', 'Белов', 'Громов', 'Фомин'];
const SKILLS = ['Сборщик', 'Сварщик', 'Наладчик', 'Грузчик', 'Контролёр'];
const ANDROID_MODELS = ['ORION-3', 'ATLAS-5', 'NOVA-2', 'ECHO-8'];

const LINES = {
  human: [
    'Здравствуйте, я по объявлению.',
    'Мне сказали, у вас есть работа?',
    'Вот документы. Всё настоящее, честно.',
    { from: 3, text: 'Правда, что вы всех заменяете? Мне бы хоть пару смен...' },
  ],
  android: [
    'ПРИВЕТСТВУЮ. МОДЕЛЬ ГОТОВА К ТРУДУ.',
    'Доставка по заказу. Распишитесь, пожалуйста.',
    'Я могу работать 24/7. Спать не требуется.',
  ],
  robot: ['*бззз* ГОТОВ К РАБОТЕ.', 'КОНВЕЙЕР? Я ЛЮБЛЮ КОНВЕЙЕР.', 'ВЗВЕШЕН. ПРОВЕРЕН. ДОВЕРЬТЕСЬ.'],
  request: [
    'Я тут давно работаю... Прошу прибавку.',
    'Дети растут, цены тоже. Можно повышение?',
    { from: 2, text: 'Слышал, у вас в цехе теперь роботы. Может, меня повысить, пока не поздно?' },
  ],
};

const pad = (n, w) => String(n).padStart(w, '0');

// Какой цельный спрайт дать этому типу. Киборг ходит как андроид (см. characters.cyborg.kinds).
function pickSprite(rand, kind) {
  if (kind === 'robot') return 'robot';
  if (kind === 'android') return rand.chance(0.4) ? 'cyborg' : 'android';
  return rand.chance(0.5) ? 'human_woman' : 'human_man';
}
function lookFor(rand, kind) {
  const layer = kind === 'request' ? 'human' : kind;
  const head = layer === 'human' ? `human_${rand.int(0, 2)}` : layer === 'android' ? `android_${rand.int(0, 1)}` : `robot_${rand.int(0, 1)}`;
  const clothes = layer === 'human' ? `human_${rand.int(0, 2)}` : layer === 'android' ? 'android_0' : 'robot_0';
  return { kind: layer, sprite: pickSprite(rand, kind), head, clothes };
}

function baseHuman(rand, day, kind) {
  const name = `${rand.pick(FIRST)} ${rand.pick(LAST)}`;
  const today = TODAY(day);
  const docs = {};
  if (kind === 'human') {
    docs.passport = { name, age: rand.int(19, 52), id: `${rand.int(10, 99)} ${rand.int(100000, 999999)}` };
    docs.resume = { name, skill: rand.pick(SKILLS), grade: rand.int(3, 6) };
    docs.health = { name, until: today + rand.int(0, 4) };
  } else {
    docs.statement = { name, ask: 'Повышение +20%' };
    docs.timesheet = { name, absent: rand.int(0, 1) };
  }
  return { docs, look: lookFor(rand, kind) };
}

function baseAndroid(rand, day) {
  const today = TODAY(day);
  const model = rand.pick(ANDROID_MODELS);
  const serial = `${model.slice(0, 2)}-${rand.int(1000, 9999)}`;
  const minFw = day >= 3 ? 25 : 20;
  return {
    docs: {
      serial: { model, serial, type: 'Андроид' },
      order: { model, serial, price: 120 },
      cert: { until: today + rand.int(0, 5), firmware: (rand.int(minFw, 34) / 10).toFixed(1) },
    },
    look: lookFor(rand, 'android'),
  };
}

function baseRobot(rand, day) {
  const today = TODAY(day);
  const model = rand.pick(ROBOT_MODELS);
  return {
    docs: {
      techsheet: { model, volts: rand.pick([220, 240, 380]), weight: rand.int(80, 400) },
      order: { model, price: 200 },
      cert: { until: today + rand.int(0, 5) },
    },
    look: lookFor(rand, 'robot'),
  };
}

function lineFor(rand, kind, day) {
  const pool = LINES[kind].filter((l) => typeof l === 'string' || l.from <= day).map((l) => (typeof l === 'string' ? l : l.text));
  return rand.pick(pool);
}

export function makeVisitor(rand, day, kind, forceBad) {
  const base = kind === 'android' ? baseAndroid(rand, day) : kind === 'robot' ? baseRobot(rand, day) : baseHuman(rand, day, kind);
  const v = { kind, look: base.look, docs: base.docs, line: lineFor(rand, kind, day) };
  const bad = forceBad ?? rand.chance(0.45);
  if (bad) {
    const rules = activeRules(day, kind);
    const ctx = { today: TODAY(day) };
    const n = rand.chance(0.25) ? 2 : 1;
    rand.shuffle(rules).slice(0, n).forEach((r) => r.corrupt(v, ctx, rand));
  }
  return v;
}

// Очередь на день: состав из DAYS[day-1].mix, перемешанный.
export function makeDayQueue(seed, day) {
  const rand = makeRng(seed * 1000 + day);
  const mix = DAYS[day - 1].mix;
  const kinds = [];
  Object.entries(mix).forEach(([k, n]) => { for (let i = 0; i < n; i++) kinds.push(k); });
  return rand.shuffle(kinds).map((k) => makeVisitor(rand, day, k));
}
