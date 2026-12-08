// КАРТОЧКА РАБОТНИКА в общем списке цеха (ответ 61: «карточка основного документа»).
// TODO(view): оформить как настоящий документ (паспорт / паспорт андроида / техпаспорт), иконки вместо текста.
// TODO(view): «всем на скамейке плохо» (раунд 3, ответ 3) — сейчас серо-синий оттенок, значок «☁» и подпись;
//             заменить на свою иконку/анимацию (поникшая фигурка, тучка).
import { THEME } from '../theme.js';
import { portraitKey } from '../Portrait.js';
import { TYPE_LABEL } from '../../config/rooms.js';
import { flawText } from '../../game/rooms/index.js';

export const CARD = { w: 142, h: 66 };

export function portraitFor(scene, look, size = 48) {
  const manifest = scene.registry.get('manifest');
  const def = look?.sprite && manifest.characters?.[look.sprite];
  const key = def?.key || (look?.sprite ? `char_${look.sprite}` : null);
  if (key && scene.textures.exists(key)) return portraitKey(scene, key, def?.headRect, size);
  return null;
}

export function statusLine(w) {
  if (w.injured) return `травма: ${w.injured} дн.`;
  if (w.broken) return 'поломка, ремонт';
  const parts = [];
  if (w.type === 'human') parts.push(`уст. ${Math.round(w.fatigue)}`);
  parts.push(`вчера ${w.lastOutput ?? '—'}`);
  return parts.join(' · ');
}

// Карточка-контейнер. onBench — человек без места: ему плохо, это должно быть видно.
export function makeStaffCard(scene, x, y, w, { onBench = false, selected = false } = {}) {
  const c = scene.add.container(x, y);
  const gloomy = onBench && w.type === 'human';
  const bg = scene.add.rectangle(0, 0, CARD.w, CARD.h, gloomy ? 0x8f97a3 : 0xe4d2ae).setOrigin(0).setStrokeStyle(selected ? 3 : 2, selected ? 0xffd166 : 0x4a3a28);
  c.add(bg);
  const pk = portraitFor(scene, w.look, 46);
  if (pk) {
    const img = scene.add.image(4, 4, pk).setOrigin(0).setDisplaySize(46, 46);
    if (gloomy) img.setTint(0x8899bb);
    c.add(img);
  } else c.add(scene.add.rectangle(4, 4, 46, 46, 0x55504a).setOrigin(0));
  const ink = THEME.ink;
  c.add(scene.add.text(54, 3, w.name, { fontFamily: THEME.fontDoc, fontSize: '12px', color: ink, fontStyle: 'bold', wordWrap: { width: 86 } }));
  c.add(scene.add.text(54, 32, TYPE_LABEL[w.type], { fontFamily: THEME.fontHud, fontSize: '11px', color: '#5a4a34' }));
  c.add(scene.add.text(54, 45, statusLine(w), { fontFamily: THEME.fontHud, fontSize: '10px', color: '#3a3226' }));
  const flaws = flawText(w);
  if (flaws.length) c.add(scene.add.text(4, 52, '!', { fontFamily: THEME.fontHud, fontSize: '12px', color: '#a02a1a', fontStyle: 'bold' }));
  if (w.life) c.add(scene.add.text(54, 57, w.life, { fontFamily: THEME.fontDoc, fontSize: '9px', color: '#5a4a34', fontStyle: 'italic' }).setOrigin(0, 0.5).setVisible(false));
  if (gloomy) {
    c.add(scene.add.text(CARD.w - 4, 3, '☁', { fontSize: '16px', color: '#2a3a5a' }).setOrigin(1, 0));
    c.add(scene.add.text(CARD.w - 4, CARD.h - 3, 'мается', { fontFamily: THEME.fontHud, fontSize: '9px', color: '#1a2a4a' }).setOrigin(1, 1));
  }
  c.setSize(CARD.w, CARD.h);
  c.staff = w;
  return c;
}
