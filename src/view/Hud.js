// ВЕРХНЯЯ ПАНЕЛЬ в стиле металлической планки будки (заклёпки, латунная кромка, тёплый текст).
// TODO(art): можно заменить текстурой-планкой; иконки по-прежнему из manifest (icon_*).
import { projectedOutput } from '../game/engine.js';
import { THEME } from './theme.js';
import { moraleDeltaText, bankruptNote } from './status.js';
import { showType } from '../game/inspection.js';
import { anxietyForecast } from '../game/day2.js';

const FONT = { fontFamily: THEME.fontHud, fontSize: '17px', color: THEME.hudText, fontStyle: 'bold' };

function ensureMetalBar(scene, w, h, key = 'hud_metal') {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() * 22) | 0;
    img.data[i] += n;
    img.data[i + 1] += n * 0.9;
    img.data[i + 2] += n * 0.7;
    img.data[i + 3] = 250;
  }
  ctx.putImageData(img, 0, 0);
  // кромки
  ctx.fillStyle = '#8a7a58';
  ctx.fillRect(0, h - 3, w, 3);
  ctx.fillStyle = '#c4b07a';
  ctx.fillRect(0, 0, w, 2);
  ctx.fillStyle = '#0e0c0a';
  ctx.fillRect(0, h - 1, w, 1);
  // заклёпки
  for (let x = 14; x < w; x += 64) {
    ctx.beginPath();
    ctx.arc(x, h / 2, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#6a5a3e';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 0.6, h / 2 - 0.6, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#c4b07a';
    ctx.fill();
  }
  tex.refresh();
  return key;
}

export class Hud {
  constructor(scene, dayCfg) {
    this.scene = scene;
    this.dayCfg = dayCfg;
    const D = 1600;
    const bar = ensureMetalBar(scene, 1280, 58);
    scene.add.image(0, 0, bar).setOrigin(0).setDepth(D);
    this.day = scene.add.text(18, 28, '', { ...FONT, fontSize: '18px' }).setOrigin(0, 0.5).setDepth(D + 1);
    scene.add.image(300, 28, 'icon_money').setDepth(D + 1);
    this.money = scene.add.text(324, 28, '', FONT).setOrigin(0, 0.5).setDepth(D + 1);
    scene.add.image(450, 28, 'icon_morale').setDepth(D + 1);
    this.moraleBar = scene.add.graphics().setDepth(D + 1);
    // правка Вадима: текущее значение морали и изменение за день
    this.moraleVal = scene.add.text(532, 28, '', { ...FONT, fontSize: '13px', color: '#fff' }).setOrigin(0.5).setDepth(D + 2).setShadow(1, 1, '#000', 2, true, true);
    this.moraleDelta = scene.add.text(597, 28, '', { ...FONT, fontSize: '13px' }).setOrigin(0, 0.5).setDepth(D + 2);
    this.warn = scene.add.text(640, 64, '', { fontFamily: THEME.fontHud, fontSize: '14px', fontStyle: 'bold', color: '#fff', backgroundColor: '#7a1a10', padding: { x: 8, y: 4 } }).setOrigin(0.5, 0).setDepth(D + 2).setVisible(false);
    scene.add.image(640, 28, 'icon_output').setDepth(D + 1);
    this.output = scene.add.text(664, 28, '', FONT).setOrigin(0, 0.5).setDepth(D + 1);
    this.staff = scene.add.text(800, 28, '', { ...FONT, fontSize: '14px', color: THEME.hudMuted }).setOrigin(0, 0.5).setDepth(D + 1);
    this.queue = scene.add.text(1196, 28, '', { ...FONT, fontSize: '14px', color: THEME.hudMuted }).setOrigin(1, 0.5).setDepth(D + 1);
  }
  update(state, queueLeft, queueTotal) {
    this.day.setText(`${this.dayCfg.title.split('·')[0].trim()}  ·  ${this.dayCfg.date}`);
    this.money.setText(`${state.money} $`).setColor(state.money < 0 ? '#e07a6a' : THEME.hudText);
    const m = state.morale;
    this.moraleBar.clear()
      .fillStyle(0x2a261f).fillRoundedRect(472, 20, 120, 16, 2)
      .lineStyle(1, 0x8a7a58, 0.8).strokeRoundedRect(472, 20, 120, 16, 2)
      .fillStyle(m < 30 ? 0x8a4030 : m < 55 ? 0xc58a00 : 0x3d6b3a)
      .fillRoundedRect(474, 22, Math.max(0, 116 * (m / 100)), 12, 2);
    this.moraleVal.setText(`${m}`);
    if (state.p2) {
      const md = moraleDeltaText(state);
      const ax = anxietyForecast(state); // pt249u: прогноз от тревоги рядом с моралью
      this.moraleDelta.setText(ax.count ? `${md.short} (вечером ${ax.morale})` : md.short).setColor(ax.count ? '#e07a6a' : md.color);
      const bn = bankruptNote(state);
      this.warn.setText(bn || '').setVisible(!!bn);
    }
    if (state.p2) {
      // часть 2: прогноза нет (ответ 40) — только план и вчерашний факт
      const last = state.lastReport ? state.lastReport.output : '—';
      this.output.setText(`план ${this.dayCfg.quota} · вчера ${last}`).setColor(THEME.hudText);
    } else {
      const out = projectedOutput(state);
      this.output.setText(`${out} / ${this.dayCfg.quota}`).setColor(out >= this.dayCfg.quota ? '#9ecb7a' : '#e0b020');
    }
    // правка Вадима: пока не было ни одного андроида/робота — их нет и в статистике
    const parts = [`Люди ${state.humans}`];
    if (showType(state, 'android')) parts.push(`Андр. ${state.androids}`);
    if (showType(state, 'robot')) parts.push(`Роботы ${state.robots}`);
    this.staff.setText(parts.join('  ·  '));
    this.staff.setX(Math.max(800, this.output.x + this.output.width + 24)); // не наезжать на план
    this.queue.setText(`В очереди: ${queueLeft} из ${queueTotal}`);
  }
}
