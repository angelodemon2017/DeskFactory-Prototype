// КАРТОЧКА РАБОТНИКА в общем списке цеха (ответ 61: «карточка основного документа»).
// TODO(view): оформить как настоящий документ (паспорт / паспорт андроида / техпаспорт), иконки вместо текста.
// TODO(view): «всем на скамейке плохо» (раунд 3, ответ 3) — сейчас серо-синий оттенок, значок «☁» и подпись;
//             заменить на свою иконку/анимацию (поникшая фигурка, тучка).
import { anxietyLimit } from '../../game/rooms/staff.js';
import { THEME } from '../theme.js';
import { bustKey, portraitKey } from '../Portrait.js';
import { TYPE_LABEL } from '../../config/rooms.js';
import { flawText, splitName } from '../../game/rooms/index.js';

export const CARD = { w: 148, h: 84 }; // правка Вадима: карточки чуть больше (было 142×66)

// строка «профессия · разряд» — та же на карточке, на месте и при перетаскивании (правка Вадима)
export const gradeText = (w) => (w.grade != null ? `разряд ${w.grade}` : 'разряд —');

export function bustFor(scene, look, w = 48, h = 48) {
  const manifest = scene.registry.get('manifest');
  const def = look?.sprite && manifest.characters?.[look.sprite];
  const key = def?.key || (look?.sprite ? `char_${look.sprite}` : null);
  if (key && scene.textures.exists(key)) return bustKey(scene, key, def?.headRect, w, h);
  return null;
}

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

// Фон карточки по типу (pt249u): человек — бумага, андроид — бледная бирюза, робот — ржавый металл.
// TODO(view): текстуры фона карточек.
export const CARD_BG = { human: 0xe4d2ae, android: 0xb9d9d0, robot: 0xd9a77a };

// Карточка-контейнер. onBench — человек без места: ему плохо, это должно быть видно.
export function makeStaffCard(scene, x, y, w, { onBench = false, selected = false } = {}) {
  const c = scene.add.container(x, y);
  const gloomy = onBench && w.type === 'human';
  const bg = scene.add.rectangle(0, 0, CARD.w, CARD.h, gloomy ? 0x8f97a3 : (CARD_BG[w.type] ?? CARD_BG.human)).setOrigin(0).setStrokeStyle(selected ? 3 : 2, selected ? 0xffd166 : 0x4a3a28);
  c.add(bg);
  const pk = portraitFor(scene, w.look, 50);
  if (pk) {
    const img = scene.add.image(4, 4, pk).setOrigin(0).setDisplaySize(50, 50);
    if (gloomy) img.setTint(0x8899bb);
    c.add(img);
  } else c.add(scene.add.rectangle(4, 4, 50, 50, 0x55504a).setOrigin(0));
  const ink = THEME.ink;
  const tx = 58, tw = CARD.w - tx - (gloomy ? 18 : 4);
  // имя и фамилия — отдельными строками (правка Вадима)
  const nm = w.type === 'human' ? splitName(w.name) : { first: w.name, last: '' };
  c.add(scene.add.text(tx, 3, nm.first, { fontFamily: THEME.fontDoc, fontSize: '12px', color: ink, fontStyle: 'bold', fixedWidth: tw }));
  if (nm.last) c.add(scene.add.text(tx, 17, nm.last, { fontFamily: THEME.fontDoc, fontSize: '12px', color: ink, fontStyle: 'bold', fixedWidth: tw }));
  c.add(scene.add.text(tx, 34, `${TYPE_LABEL[w.type]} · ${gradeText(w)}`, { fontFamily: THEME.fontHud, fontSize: '10px', color: '#5a4a34' }));
  c.add(scene.add.text(tx, 48, w.prof || 'без профессии', { fontFamily: THEME.fontHud, fontSize: '11px', color: '#2a3a20', fontStyle: 'bold' }));
  c.add(scene.add.text(4, 66, statusLine(w), { fontFamily: THEME.fontHud, fontSize: '10px', color: '#3a3226' }));
  const flaws = flawText(w);
  if (flaws.length) c.add(scene.add.text(6, 40, '!', { fontFamily: THEME.fontHud, fontSize: '13px', color: '#ffffff', backgroundColor: '#a02a1a', fontStyle: 'bold', padding: { x: 3, y: 0 } }));
  if (w.life) c.add(scene.add.text(tx, 57, w.life, { fontFamily: THEME.fontDoc, fontSize: '9px', color: '#5a4a34', fontStyle: 'italic' }).setOrigin(0, 0.5).setVisible(false));
  if (gloomy) {
    c.add(scene.add.text(CARD.w - 4, 3, '☁', { fontSize: '16px', color: '#2a3a5a' }).setOrigin(1, 0));
    c.add(scene.add.text(CARD.w - 4, 67, 'мается', { fontFamily: THEME.fontHud, fontSize: '9px', color: '#1a2a4a' }).setOrigin(1, 0));
  }
  // очки тревоги (pt249u): красным — если сегодня вечером этот человек уронит мораль на 1
  if (w.type === 'human' && (onBench || w.anxiety)) {
    const drops = onBench && !w.injured && (w.anxiety || 0) + 1 > anxietyLimit(w);
    c.add(scene.add.text(CARD.w - 4, 22, `тревога ${w.anxiety || 0}/${anxietyLimit(w)}${drops ? ' → −1' : ''}`,
      { fontFamily: THEME.fontHud, fontSize: '9px', fontStyle: 'bold', color: drops ? '#ffffff' : '#1a2a4a', backgroundColor: drops ? '#a02a1a' : undefined, padding: { x: 2, y: 0 } }).setOrigin(1, 0));
  }
  c.setSize(CARD.w, CARD.h);
  c.staff = w;
  return c;
}
