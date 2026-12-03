// ИТОГИ ДНЯ / ФИНАЛ. TODO(art): оформить лист, добавить подписи, печать совета директоров.
import { verdict } from '../game/engine.js';
import { LAST_DAY } from '../game/rules.js';
import { attachFullscreenButton } from '../view/FullscreenButton.js';

export class SummaryScene extends Phaser.Scene {
  constructor() { super('Summary'); }
  init(data) { this.state = data.state; this.report = data.report; }
  create() {
    const s = this.state, r = this.report;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.add.image(0, 0, 'bg_summary').setOrigin(0);
    this.add.image(640, 360, 'panel_paper');
    const ink = '#1d1a12', dim = '#6b6250';
    const T = (x, y, str, o = {}) => this.add.text(x, y, str, { fontFamily: 'sans-serif', fontSize: '20px', color: ink, ...o });
    const final = s.over || r.day >= LAST_DAY;
    T(640, 100, `ИТОГИ · ДЕНЬ ${r.day} · ${r.date}`, { fontSize: '30px', fontStyle: 'bold' }).setOrigin(0.5);

    const rows = [
      ['Выпуск', `${r.output} / план ${r.quota}`, r.quotaMet ? '#2e7d32' : '#b71c1c'],
      ['Выручка', `+${r.revenue} $`],
      ['Содержание штата', `−${r.upkeep} $`],
      ['Премии за верные решения', `+${r.bonus} $`],
      ['Штрафы за ошибки', `${r.fines ? '−' : ''}${r.fines} $  (ошибок: ${r.mistakes})`, r.fines ? '#b71c1c' : ink],
      ['Штраф за невыполненный план', `${r.quotaFine ? '−' : ''}${r.quotaFine} $`, r.quotaFine ? '#b71c1c' : ink],
      ['Деньги', `${r.moneyBefore} → ${r.moneyAfter} $`, r.moneyAfter < 0 ? '#b71c1c' : ink],
      ['Мораль', `${r.moraleBefore} → ${r.moraleAfter}`],
      ['Штат', `люди ${r.humans} · андроиды ${r.androids} · роботы ${r.robots}`],
    ];
    rows.forEach(([a, b, c], i) => {
      const y = 150 + i * 38;
      T(300, y, a, { color: dim });
      T(980, y, b, { fontStyle: 'bold', color: c || ink }).setOrigin(1, 0);
    });

    let label = 'СЛЕДУЮЩИЙ ДЕНЬ →';
    if (final) {
      const v = verdict(s);
      T(640, 510, v.title, { fontSize: '30px', fontStyle: 'bold', color: '#7a2e2e' }).setOrigin(0.5);
      T(640, 550, v.text, { fontSize: '17px', wordWrap: { width: 640 }, align: 'center' }).setOrigin(0.5, 0);
      label = 'СЫГРАТЬ ЗАНОВО';
    } else {
      T(640, 520, 'Совет директоров уже готовит новые требования.', { fontSize: '17px', color: dim }).setOrigin(0.5);
    }
    const btn = this.add.text(640, 678, `[ ${label} ]`, { fontFamily: 'sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#ffd166' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const next = () => {
      if (final) this.scene.start('Menu');
      else { s.day += 1; this.scene.start('Desk', { state: s }); }
    };
    btn.once('pointerdown', next);
    this.input.keyboard.once('keydown-ENTER', next);
    this.input.keyboard.once('keydown-SPACE', next);
    attachFullscreenButton(this);
  }
}
