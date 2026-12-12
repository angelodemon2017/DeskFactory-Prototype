// ТИПЫ И ВНЕШНИЙ ВИД. Чистая логика, без Phaser.
// kind посетителя: 'human' | 'android' | 'robot' | 'request'
// sprite — id из manifest.characters (цельный арт Вадима).
// head/clothes — запасные слои, если PNG ещё нет.

export const KINDS = ['human', 'android', 'robot', 'request'];
export const SPRITES = ['human_woman', 'human_man', 'android', 'cyborg', 'robot'];
export const STAFF_TYPES = ['human', 'android', 'robot'];

// Какой цельный спрайт дать этому типу. Киборг ходит как андроид (см. characters.cyborg.kinds).
export function pickSprite(rand, kind) {
  if (kind === 'robot') return 'robot';
  if (kind === 'android') return rand.chance(0.4) ? 'cyborg' : 'android';
  return rand.chance(0.5) ? 'human_woman' : 'human_man';
}

export function lookFor(rand, kind) {
  const layer = kind === 'request' ? 'human' : kind;
  const head = layer === 'human' ? `human_${rand.int(0, 2)}` : layer === 'android' ? `android_${rand.int(0, 1)}` : `robot_${rand.int(0, 1)}`;
  const clothes = layer === 'human' ? `human_${rand.int(0, 2)}` : layer === 'android' ? 'android_0' : 'robot_0';
  return { kind: layer, sprite: pickSprite(rand, kind), head, clothes };
}

// Тип штата. Киборг — только скин андроида (раунд 2, ответ 5), отдельного типа нет.
export function staffTypeOf(kind) {
  if (kind === 'android' || kind === 'robot') return kind;
  return 'human';
}

// РАЗРЯД И ПРОФЕССИЯ (правка Вадима: показывать при расстановке). Источник — документы.
//   человек — резюме (skill, grade); андроид — серийный паспорт (prof), разряд из прошивки;
//   робот — тех-лист (prof, grade).
export const clampGrade = (g) => Math.max(1, Math.min(6, Math.round(g)));
export const gradeFromFw = (fw) => clampGrade(parseFloat(fw) * 2 - 2); // 2.0→2, 2.5→3, 3.0→4, 3.4→5
export function profOfDocs(docs = {}) {
  return docs.resume?.skill || docs.serial?.prof || docs.techsheet?.prof || docs.statement?.prof || null;
}
export function gradeOfDocs(type, docs = {}) {
  if (type === 'human') return docs.resume?.grade ?? null;
  if (type === 'android') return docs.cert?.firmware ? gradeFromFw(docs.cert.firmware) : null;
  if (type === 'robot') return docs.techsheet?.grade ?? null;
  return null;
}
