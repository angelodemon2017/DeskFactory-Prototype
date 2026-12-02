import { Character } from '../view/Character.js';
import { newState } from '../game/engine.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.add.image(0, 0, 'bg_room').setOrigin(0);
    // витрина слоёв: человек, андроид, робот собраны из одних и тех же частей
    const looks = [
      { kind: 'human', head: 'human_0', clothes: 'human_0' },
      { kind: 'android', head: 'android_0', clothes: 'android_0' },
      { kind: 'robot', head: 'robot_0', clothes: 'robot_0' },
    ];
    looks.forEach((l, i) => new Character(this, 380 + i * 260, 640, l));
    this.add.rectangle(640, 250, 760, 250, 0x0e1218, 0.82).setStrokeStyle(3, 0x566175);
    this.add.text(640, 190, 'СМЕНА', { fontFamily: 'sans-serif', fontSize: '84px', fontStyle: 'bold', color: '#f3ecd8' }).setOrigin(0.5);
    this.add.text(640, 262, 'Вы — менеджер цеха. Люди приходят за работой.\nКто-то приходит их заменить.', { fontFamily: 'sans-serif', fontSize: '22px', color: '#c9d3e0', align: 'center' }).setOrigin(0.5);
    const start = this.add.text(640, 330, '[ НАЧАТЬ СМЕНУ ]', { fontFamily: 'sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#ffd166' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.tweens.add({ targets: start, alpha: 0.5, yoyo: true, repeat: -1, duration: 700 });
    this.add.text(640, 700, 'Прототип · арт — заглушки · сид: ' + this.registry.get('seed'), { fontFamily: 'sans-serif', fontSize: '14px', color: '#8793a5' }).setOrigin(0.5);
    const go = () => this.scene.start('Desk', { state: newState(this.registry.get('seed')) });
    start.on('pointerdown', go);
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-SPACE', go);
  }
}
