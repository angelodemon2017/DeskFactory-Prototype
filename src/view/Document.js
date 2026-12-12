// ДОКУМЕНТ НА СТОЛЕ: бланк (картинка) + тексты полей + фото головы из того же спрайта персонажа.
// Фото включается флагом photo в docTypes.js; рамка лица — characters.<id>.headRect в манифесте.
// TODO(art): когда нарисуете бланки, подгоните ROW_Y0 / ROW_STEP / COL_* и PHOTO_X/Y под свою вёрстку.
import { DOC_TYPES, rowsFor } from './docTypes.js';
import { portraitKey } from './Portrait.js';
import { fx } from './fx.js';
import { THEME } from './theme.js';

const ROW_Y0 = -34;
const ROW_STEP = 28;
const COL_LABEL = -112;
const COL_VALUE = -22;
const COL_LABEL_PHOTO = -28;
const COL_VALUE_PHOTO = 42;
// Фото слева, как в паспорте. Координаты от центра документа.
const PHOTO_X = -88;
const PHOTO_Y = 8;
const PHOTO_SIZE = 64;

export class Document extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type, data, look) {
    super(scene, x, y);
    this.docType = type;
    const def = DOC_TYPES[type];
    const hasPhoto = def.photo && look?.sprite;
    const bg = scene.add.image(0, 0, `doc_${type}`);
    const title = scene.add.text(0, -62, def.title, { fontFamily: THEME.fontDoc, fontSize: '15px', fontStyle: 'bold', color: '#f3ecd8' }).setOrigin(0.5);
    this.add([bg, title]);
    const rows = rowsFor(type, data, !!scene.state?.p2);
    const step = rows.length > 4 ? Math.floor(112 / (rows.length - 1)) : ROW_STEP; // ≤4 строк — шаг как был
    rows.forEach(([label, field, fmt], i) => {
      const raw = field ? data[field] : undefined;
      const value = fmt ? fmt(raw) : String(raw);
      const y = ROW_Y0 + i * step;
      const lx = hasPhoto ? COL_LABEL_PHOTO : COL_LABEL;
      const vx = hasPhoto ? COL_VALUE_PHOTO : COL_VALUE;
      this.add(scene.add.text(lx, y, label, { fontFamily: THEME.fontDoc, fontSize: '12px', color: '#6a5a42' }).setOrigin(0, 0.5));
      this.add(scene.add.text(vx, y, value, { fontFamily: THEME.fontDoc, fontSize: '15px', fontStyle: 'bold', color: THEME.ink }).setOrigin(0, 0.5));
    });
    if (hasPhoto) {
      const manifest = scene.registry.get('manifest');
      const cdef = manifest.characters?.[look.sprite];
      const key = cdef?.key || `char_${look.sprite}`;
      if (scene.textures.exists(key)) {
        const pkey = portraitKey(scene, key, cdef?.headRect, PHOTO_SIZE);
        const photo = scene.add.image(PHOTO_X, PHOTO_Y, pkey);
        this.add(photo);
      }
    }
    this.setSize(bg.width, bg.height);
    this.setInteractive({ draggable: true, useHandCursor: true });
    scene.input.setDraggable(this);
    this.baseDepth = 0;
    this.dragging = false;
    this.on('pointerover', () => { if (!this.dragging) this.lift(1.2); });
    this.on('pointerout', () => { if (!this.dragging) this.drop(); });
    this.on('dragstart', () => { this.dragging = true; this.setScale(1.2); this.setDepth(1000); fx.docPickUp(scene, this); });
    this.on('drag', (p, dx, dy) => { this.x = dx; this.y = Phaser.Math.Clamp(dy, 430, 690); });
    this.on('dragend', () => { this.dragging = false; this.drop(); fx.docPutDown(scene, this); });
    scene.add.existing(this);
  }
  lift(scale) { this.scene.tweens.add({ targets: this, scale, duration: 90 }); this.setDepth(900); }
  drop() { this.scene.tweens.add({ targets: this, scale: 1, duration: 90 }); this.setDepth(this.baseDepth); }
}
