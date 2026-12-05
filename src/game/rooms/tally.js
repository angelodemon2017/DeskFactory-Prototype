// ПОДСЧЁТ СМЕНЫ по расстановке (вариант A).
// Вызывается в конце дня / к утру следующей смены. Не меняет state сам —
// возвращает отчёт, который потом можно положить в report.shopFloor.
// Сейчас никто из живого цикла это не вызывает.
//
// TODO(view): утренний лист на столе: план/факт, по строке на комнату,
// деньги, мораль, одна главная причина. Тон — как нынешние итоги дня.
// Превью при расстановке показывает только цвет, причины — утром.

import { ROOMS, BASE_OUTPUT, TYPE_LABEL } from './constants.js';
import { roomEffect, neighborEffect } from './affinities.js';
import { occupier, unassigned } from './layout.js';

const IDLE_PENALTY = 12; // штраф к плану за пустую комнату (как в примере исследования)
const DEFAULT_DEFECT = 5; // «норма» брака, %

function roomWorkers(roster, layout, roomId) {
  return (layout[roomId] || []).map((id) => occupier(roster, id)).filter(Boolean);
}

export function tallyShift({ roster, layout, quota, morale = 70 }) {
  const rooms = [];
  let output = 0;
  let moraleDelta = 0;
  let reasons = [];

  for (const def of ROOMS) {
    const workers = roomWorkers(roster, layout, def.id);
    let roomOut = 0;
    let defect = DEFAULT_DEFECT;
    const notes = [];

    if (workers.length === 0) {
      rooms.push({
        id: def.id, name: def.name, workers: [], output: 0, defect: null,
        idle: true, note: 'пусто — простой',
      });
      reasons.push(`${def.name}: пусто — простой, −${IDLE_PENALTY} к плану`);
      continue;
    }

    for (const w of workers) {
      const eff = roomEffect(w.type, def.id);
      const base = BASE_OUTPUT[w.type] || 10;
      roomOut += base * (eff.output ?? 1);
      if (eff.morale) { moraleDelta += eff.morale; notes.push(`${TYPE_LABEL[w.type]} на ${def.name.toLowerCase()}`); }
      if (eff.defect) defect += eff.defect;
    }

    if (workers.length === 2) {
      const pair = neighborEffect(workers[0].type, workers[1].type);
      if (pair) {
        if (pair.output) roomOut *= pair.output;
        if (pair.morale) moraleDelta += pair.morale;
        if (pair.defect) defect += pair.defect;
        if (pair.note) notes.push(pair.note);
        if (pair.morale && pair.morale <= -6) {
          reasons.push(`${def.name}: ${pair.note}`);
        }
      }
    }

    // Смежная комната — половинный эффект соседства крайних слотов.
    const adj = ROOMS.find((r) => r.order === def.order + 1);
    if (adj) {
      const here = workers[workers.length - 1];
      const there = roomWorkers(roster, layout, adj.id)[0];
      if (here && there) {
        const pair = neighborEffect(here.type, there.type);
        if (pair) {
          if (pair.output) roomOut *= 1 + ((pair.output - 1) * 0.5);
          if (pair.morale) moraleDelta += Math.trunc(pair.morale / 2);
          if (pair.note) notes.push(`смежно с ${adj.name}: ${pair.note} (½)`);
        }
        // Киборг между человеком и роботом в соседних комнатах снимает штраф этой пары.
        const types = [here.type, there.type].sort().join('+');
        const mid = roomWorkers(roster, layout, def.id).concat(roomWorkers(roster, layout, adj.id));
        const hasBridge = mid.some((w) => w.type === 'cyborg');
        if (types === 'human+robot' && hasBridge) {
          moraleDelta += 4; // частично отыгрываем −8
          notes.push('киборг-посредник снял штраф человека и робота');
          reasons = reasons.filter((r) => !r.includes('человек рядом с роботом'));
        }
      }
    }

    roomOut = Math.round(roomOut);
    defect = Math.max(0, defect);
    output += roomOut;
    rooms.push({
      id: def.id, name: def.name,
      workers: workers.map((w) => ({ id: w.id, type: w.type, name: w.name })),
      output: roomOut, defect, idle: false, note: notes[0] || null, notes,
    });
  }

  const idleCount = rooms.filter((r) => r.idle).length;
  const idlePenalty = idleCount * IDLE_PENALTY;
  const bench = unassigned(roster, layout);
  if (bench.length) reasons.push(`без места: ${bench.length}`);
  const mainReason = reasons[0] || (output >= quota ? 'расстановка сработала' : 'выпуск ниже плана');

  const lines = [
    `ОТЧЁТ ЗА СМЕНУ. План ${quota}, факт ${output}${output >= quota ? ', выполнено' : ', не выполнено'}.`,
    ...rooms.map((r) => {
      if (r.idle) return `${r.name}: пусто — простой, −${IDLE_PENALTY} к плану.`;
      const who = r.workers.map((w) => TYPE_LABEL[w.type]).join(' + ') || 'пусто';
      const def = r.defect != null ? `, брак ${r.defect}%` : '';
      const note = r.note ? ` (${r.note})` : '';
      return `${r.name}: ${who} — ${r.output} ед.${def}${note}.`;
    }),
    `Итого: выпуск ${output}, мораль ${morale}${moraleDelta ? (moraleDelta > 0 ? ` +${moraleDelta}` : ` ${moraleDelta}`) : ''}. Причина: ${mainReason}.`,
  ];

  return {
    rooms, output, quota, quotaMet: output >= quota,
    idlePenalty, moraleDelta, reasons, mainReason, lines,
    unassigned: bench.map((w) => w.id),
  };
}

// Не применяет эффект к state. Только считает. Применение — отдельный шаг, когда вид будет готов.
export function applyTallyToState(state, tally) {
  // TODO: когда часть 2 войдёт в игру, решить, заменяет ли tally.output старый projectedOutput
  // или идёт поверх. Пока функция есть, но ниоткуда не вызывается.
  return { state, tally };
}
