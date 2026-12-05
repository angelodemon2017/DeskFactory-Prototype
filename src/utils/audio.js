// ЗВУК. Пока заглушка: игра молчит.
// TODO(sound): подключить файлы (штамп, шаги, гул CRT, конец дня) и вызвать play()
// из view/fx.js и сцен. Не подключать автозапуск в main.js.
export const SOUNDS = {
  stamp: null,
  walk: null,
  crt: null,
  dayEnd: null,
  hover: null,
};

export function play(_scene, _key) {
  // no-op, пока нет ассетов
}

export function preload(_scene) {
  // TODO(sound): scene.load.audio(...)
}
