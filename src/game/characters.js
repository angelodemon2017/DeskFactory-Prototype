// ТИПЫ И ВНЕШНИЙ ВИД. Чистая логика, без Phaser.
// kind посетителя: 'human' | 'android' | 'robot' | 'request'
// sprite — id из manifest.characters (цельный арт Вадима).
// head/clothes — запасные слои, если PNG ещё нет.

export const KINDS = ['human', 'android', 'robot', 'request'];
export const SPRITES = ['human_woman', 'human_man', 'android', 'cyborg', 'robot'];
export const STAFF_TYPES = ['human', 'android', 'robot', 'cyborg'];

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

// Тип штата из спрайта (для будущей расстановки). Киборг — отдельный тип, хотя в приёмке ходит как андроид.
export function staffTypeOf(look) {
  if (look?.sprite === 'cyborg') return 'cyborg';
  if (look?.kind === 'android') return 'android';
  if (look?.kind === 'robot') return 'robot';
  return 'human';
}
