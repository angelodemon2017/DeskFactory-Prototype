// РАССТАНОВКА: кто в каком слоте какой комнаты.
// layout = { [roomId]: [staffId | null, staffId | null] }
// TODO(view): drag-and-drop должен вызывать assign() / clearSlot() и подсвечивать слот
// зелёный / жёлтый / красный (только цвет, без полной формулы — см. previewTone()).

import { ROOMS } from './constants.js';
import { roomEffect, neighborEffect } from './affinities.js';

export function emptyLayout() {
  const layout = {};
  for (const r of ROOMS) layout[r.id] = Array(r.slots).fill(null);
  return layout;
}

export function occupier(roster, id) {
  return id ? roster.find((w) => w.id === id) || null : null;
}

export function assign(layout, staffId, roomId, slot) {
  if (!layout[roomId] || slot < 0 || slot >= layout[roomId].length) return false;
  // работник может стоять только в одном слоте
  for (const id of Object.keys(layout)) {
    layout[id] = layout[id].map((s) => (s === staffId ? null : s));
  }
  layout[roomId][slot] = staffId;
  return true;
}

export function clearSlot(layout, roomId, slot) {
  if (!layout[roomId]) return;
  layout[roomId][slot] = null;
}

export function unassigned(roster, layout) {
  const used = new Set(Object.values(layout).flat().filter(Boolean));
  return roster.filter((w) => !used.has(w.id));
}

// Тон превью при броске в слот: 'good' | 'ok' | 'bad'. Без цифр формулы.
export function previewTone(roster, layout, staffId, roomId, slot) {
  const trial = structuredClone ? structuredClone(layout) : JSON.parse(JSON.stringify(layout));
  assign(trial, staffId, roomId, slot);
  const worker = occupier(roster, staffId);
  if (!worker) return 'ok';
  const room = roomEffect(worker.type, roomId);
  const neighborId = trial[roomId].find((id) => id && id !== staffId);
  const neighbor = occupier(roster, neighborId);
  const pair = neighbor ? neighborEffect(worker.type, neighbor.type) : null;
  const hardPenalty = (room.morale || 0) + (pair?.morale || 0) <= -6
    || (room.output || 1) <= 0.7;
  const bonus = (room.output || 1) >= 1.2 || (pair?.morale || 0) >= 3 || (pair?.output || 1) > 1;
  if (hardPenalty) return 'bad';
  if (bonus) return 'good';
  return 'ok';
}
