// ШТАТ: список нанятых как отдельные люди, не только счётчики.
// Сейчас игра хранит только humans/androids/robots. Этот модуль разворачивает
// счётчики в анонимный список — до тех пор, пока приёмка не начнёт писать личности.
// TODO(view): карточка работника (спрайт, имя, тип) для перетаскивания по слотам.

let nextId = 1;

export function emptyRoster() {
  return [];
}

export function makeStaff({ type, name, look, hiredDay = 1, source = 'count' }) {
  return {
    id: `w${nextId++}`,
    type,           // 'human' | 'android' | 'robot' | 'cyborg'
    name: name || null,
    look: look || null,
    hiredDay,
    source,         // 'count' | 'hire' — откуда взялась запись
  };
}

// Разворачивает текущие счётчики state в список работников.
// Киборги в state не ведутся отдельно (приёмка считает их андроидами) —
// пока все «android» остаются типом android. TODO: при найме писать staffTypeOf(look).
export function rosterFromState(state) {
  nextId = 1;
  const roster = [];
  for (let i = 0; i < (state.humans || 0); i++) roster.push(makeStaff({ type: 'human', hiredDay: state.day, source: 'count' }));
  for (let i = 0; i < (state.androids || 0); i++) roster.push(makeStaff({ type: 'android', hiredDay: state.day, source: 'count' }));
  for (let i = 0; i < (state.robots || 0); i++) roster.push(makeStaff({ type: 'robot', hiredDay: state.day, source: 'count' }));
  return roster;
}

export function addStaff(roster, member) {
  roster.push(member);
  return member;
}

export function removeStaff(roster, id) {
  const i = roster.findIndex((w) => w.id === id);
  if (i >= 0) return roster.splice(i, 1)[0];
  return null;
}
