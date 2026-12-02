// ВЕРХНЯЯ ПАНЕЛЬ: день, деньги, мораль, штат, прогноз выпуска и очередь.
// TODO(art): заменить прямоугольники на нарисованную панель; иконки уже берутся из manifest (icon_*).
import { projectedOutput } from '../game/engine.js';

const FONT = { fontFamily: 'sans-serif', fontSize: '18px', color: '#e8edf5', fontStyle: 'bold' };

export class Hud {
  constructor(scene, dayCfg) {
    this.scene = scene;
    this.dayCfg = dayCfg;
    const D = 1400;
    scene.add.rectangle(0, 0, 1280, 56, 0x0e1218, 0.85).setOrigin(0).setDepth(D);
    this.day = scene.add.text(16, 28, '', { ...FONT, fontSize: '20px' }).setOrigin(0, 0.5).setDepth(D + 1);
    scene.add.image(300, 28, 'icon_money').setDepth(D + 1);
    this.money = scene.add.text(324, 28, '', FONT).setOrigin(0, 0.5).setDepth(D + 1);
    scene.add.image(450, 28, 'icon_morale').setDepth(D + 1);
    this.moraleBar = scene.add.graphics().setDepth(D + 1);
    scene.add.image(640, 28, 'icon_output').setDepth(D + 1);
    this.output = scene.add.text(664, 28, '', FONT).setOrigin(0, 0.5).setDepth(D + 1);
    this.staff = scene.add.text(760, 28, '', { ...FONT, fontSize: '15px' }).setOrigin(0, 0.5).setDepth(D + 1);
    this.queue = scene.add.text(1264, 28, '', { ...FONT, fontSize: '16px', color: '#a9b4c4' }).setOrigin(1, 0.5).setDepth(D + 1);
  }
  update(state, queueLeft, queueTotal) {
    this.day.setText(`${this.dayCfg.title.split('·')[0].trim()} · ${this.dayCfg.date}`);
    this.money.setText(`${state.money} $`).setColor(state.money < 0 ? '#ff7b7b' : '#e8edf5');
    const m = state.morale;
    this.moraleBar.clear().fillStyle(0x2a323f).fillRoundedRect(472, 20, 120, 16, 4)
      .fillStyle(m < 30 ? 0xd9534f : m < 55 ? 0xe0b020 : 0x4caf50).fillRoundedRect(472, 20, 120 * (m / 100), 16, 4);
    const out = projectedOutput(state);
    this.output.setText(`${out} / ${this.dayCfg.quota}`).setColor(out >= this.dayCfg.quota ? '#8de08d' : '#ffb347');
    this.staff.setText(`Люди ${state.humans} · Андр. ${state.androids} · Роботы ${state.robots}`);
    this.queue.setText(`В очереди: ${queueLeft} из ${queueTotal}`);
  }
}
