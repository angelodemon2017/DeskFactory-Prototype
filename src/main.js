import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { DeskScene } from './scenes/DeskScene.js';
import { SummaryScene } from './scenes/SummaryScene.js';
import { FloorScene } from './scenes/FloorScene.js';
import { ReportScene } from './scenes/ReportScene.js';

import { W, H } from './config/constants.js';
export { W, H };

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
  scene: [BootScene, MenuScene, DeskScene, SummaryScene, FloorScene, ReportScene], // Floor/Report — только часть 2
});
window.__game = game; // для отладки и автотестов
