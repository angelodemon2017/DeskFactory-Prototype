import { Character } from '../view/Character.js';
import { newState } from '../game/engine.js';
import { attachFullscreenButton } from '../view/FullscreenButton.js';
import { getFlags } from '../config/flags.js';
import { newStateP2 } from '../game/day2.js';
import { loadGame, clearSave } from '../game/save.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    const layout = this.registry.get('manifest').layout || {};
    const D = { wall: 0, characters: 5, booth: 20, ...(layout.depths || {}) };
    if (this.textures.exists('bg_wall')) this.add.image(0, 0, 'bg_wall').setOrigin(0).setDepth(D.wall);
    if (this.textures.exists('bg_booth')) this.add.image(0, 0, 'bg_booth').setOrigin(0).setDepth(D.booth);
    else this.add.image(0, 0, 'bg_room').setOrigin(0);

    const slotX = layout.charSlotX || 741;
    const slotY = layout.charBottomY || 455;
    // в окне стоит андроид — чтобы сразу было видно слойность: стена / персонаж / будка
    if (this.textures.exists('char_android')) {
      new Character(this, slotX, slotY, { kind: 'android', sprite: 'android' }).setDepth(D.characters);
    }

    this.add.rectangle(250, 80, 420, 90, 0x0e1218, 0.72).setStrokeStyle(2, 0x566175).setDepth(800);
    this.add.text(250, 80, 'СМЕНА', { fontFamily: 'sans-serif', fontSize: '56px', fontStyle: 'bold', color: '#f3ecd8' }).setOrigin(0.5).setDepth(801);
    const start = this.add.text(740, 80, '[ НАЧАТЬ СМЕНУ ]', { fontFamily: 'sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#ffd166' }).setOrigin(0.5).setDepth(801).setInteractive({ useHandCursor: true });
    this.tweens.add({ targets: start, alpha: 0.5, yoyo: true, repeat: -1, duration: 700 });
    this.add.text(640, 700, 'Прототип · арт Вадима · сид: ' + this.registry.get('seed'), { fontFamily: 'sans-serif', fontSize: '14px', color: '#c9d3e0' }).setOrigin(0.5).setDepth(801);
    // ?management=1 — часть 2 («Цех»): бесконечные дни, расстановка, отчёт по утрам
    const p2 = getFlags().management;
    const go = () => {
      if (p2) clearSave();
      this.scene.start('Desk', { state: p2 ? newStateP2(this.registry.get('seed')) : newState(this.registry.get('seed')) });
    };
    if (p2) {
      this.add.text(250, 140, 'ЦЕХ: ВКЛ (часть 2)', { fontFamily: 'sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#9ecb7a' }).setOrigin(0.5).setDepth(801);
      const saved = loadGame();
      if (saved?.p2 && !saved.over) {
        const cont = this.add.text(740, 130, `[ ПРОДОЛЖИТЬ · день ${saved.day} ]`, { fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#e6d7b0' }).setOrigin(0.5).setDepth(801).setInteractive({ useHandCursor: true });
        cont.on('pointerdown', () => this.scene.start('Desk', { state: saved }));
      }
    }
    start.on('pointerdown', go);
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-SPACE', go);
    attachFullscreenButton(this);
  }
}
