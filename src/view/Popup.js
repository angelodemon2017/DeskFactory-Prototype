// ОКОШКИ С «ОК» (pt249u): новое правило над монитором и все подсказки — один и тот же вид.
// Окошки идут очередью: следующее появляется после «ОК» на предыдущем. Висят, пока игрок не нажмёт «ОК».
// TODO(view): вид окошка (бумажка/экран), звук появления.
import { THEME } from './theme.js';
import { tip } from '../game/tutorial.js';

const Q = new WeakMap(); // scene → { list, open }

function queueOf(scene) {
  if (!Q.has(scene)) {
    Q.set(scene, { list: [], open: null });
    scene.events.once('shutdown', () => Q.delete(scene));
  }
  return Q.get(scene);
}

// opts: { title, text, x, y, width, depth }
export function popup(scene, opts) {
  const q = queueOf(scene);
  return new Promise((resolve) => { q.list.push({ ...opts, resolve }); if (!q.open) next(scene); });
}

function next(scene) {
  const q = queueOf(scene);
  const o = q.list.shift();
  if (!o) { q.open = null; return; }
  const W = o.width || 300, x = o.x ?? 640, y = o.y ?? 360, D = o.depth ?? 7000;
  const title = scene.add.text(0, 0, o.title || 'ПОДСКАЗКА', { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: '#ffd166' }).setOrigin(0.5, 0);
  const body = scene.add.text(0, 0, o.text, { fontFamily: THEME.fontHud, fontSize: '14px', color: '#e6d7b0', align: 'center', wordWrap: { width: W - 24 } }).setOrigin(0.5, 0);
  const ok = scene.add.text(0, 0, '[ ОК ]', { fontFamily: THEME.fontHud, fontSize: '16px', fontStyle: 'bold', color: '#1d1a12', backgroundColor: '#ffd166', padding: { x: 14, y: 3 } }).setOrigin(0.5, 0);
  const h = 10 + title.height + 8 + body.height + 10 + ok.height + 10;
  const bg = scene.add.rectangle(0, 0, W, h, 0x1c1a16, 0.97).setOrigin(0.5, 0).setStrokeStyle(2, 0xffd166);
  title.setY(10); body.setY(10 + title.height + 8); ok.setY(h - ok.height - 10);
  const c = scene.add.container(x, y, [bg, title, body, ok]).setDepth(D);
  c.setScale(0.9).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 140 });
  ok.setInteractive({ useHandCursor: true }).once('pointerdown', () => {
    c.destroy();
    o.resolve();
    next(scene);
  });
  q.open = c;
}

export const popupOpen = (scene) => !!(Q.get(scene)?.open);

// подсказка один раз за всё время (tutorial.tip) — в том же окошке
export function hint(scene, id, pos = {}) {
  const t = tip(id);
  return t ? popup(scene, { title: 'ПОДСКАЗКА', text: t, ...pos }) : Promise.resolve();
}
