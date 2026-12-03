import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { DeskScene } from './scenes/DeskScene.js';
import { SummaryScene } from './scenes/SummaryScene.js';

export const W = 1280;
export const H = 720;

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#12161c',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    fullscreenTarget: document.documentElement,
  },
  scene: [BootScene, MenuScene, DeskScene, SummaryScene],
});
window.__game = game; // для отладки и автотестов
