// ДОКУМЕНТ НА СТОЛЕ: бланк (картинка) + тексты полей. Таскается мышью, при наведении увеличивается.
import { DOC_TYPES } from './docTypes.js';
import { fx } from './fx.js';

const ROW_Y0 = -34;   // y первой строки (от центра документа)
const ROW_STEP = 28;
const COL_LABEL = -112;
const COL_VALUE = -22;

export class Document extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type, data) {
    super(scene, x, y);
    this.docType = type;
    const def = DOC_TYPES[type];
    const bg = scene.add.image(0, 0, `doc_${type}`);
    const title = scene.add.text(0, -62, def.title, { fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    this.add([bg, title]);
    def.rows.forEach(([label, field, fmt], i) => {
      const raw = field ? data[field] : undefined;
      const value = fmt ? fmt(raw) : String(raw);
      const y = ROW_Y0 + i * ROW_STEP;
      this.add(scene.add.text(COL_LABEL, y, label, { fontFamily: 'sans-serif', fontSize: '12px', color: '#6b6250' }).setOrigin(0, 0.5));
      this.add(scene.add.text(COL_VALUE, y, value, { fontFamily: 'sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#1d1a12' }).setOrigin(0, 0.5));
    });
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
