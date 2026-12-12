// ЭКРАН CRT НА БУДКЕ: правила дня и статус смены зелёным терминальным текстом.
// Рамка экрана — layout.monitor в манифесте. Нажатие (или клавиша R) листает
// страницы правил и переключает режим «правила / статус».
// TODO(art): если нарисуете свой оверлей стекла — подложите PNG и оставьте только текст.
import { anxietyForecast } from '../game/day2.js';
import { THEME, wrapText } from './theme.js';
import { activeRules } from '../game/rules.js';
import { projectedOutput } from '../game/engine.js';
import { ROOMS } from '../config/rooms.js';
import { roomTone, occupants } from '../game/rooms/index.js';
import { showType } from '../game/inspection.js';
import { moraleDeltaText } from './status.js';

export class Monitor {
  constructor(scene, dayCfg, state, total) {
    this.scene = scene;
    this.dayCfg = dayCfg;
    this.state = state;
    this.total = total;
    this.queueLeft = total;
    this.mode = 'rules';
    this.page = 0;

    const layout = scene.registry.get('manifest').layout || {};
    const mon = { x: 172, y: 236, w: 240, h: 212, depth: 25, ...(layout.monitor || {}) };
    this.mon = mon;
    const D = mon.depth;

    this.glass = scene.add.rectangle(mon.x, mon.y, mon.w, mon.h, THEME.crtBg, 0.98)
      .setOrigin(0, 0).setDepth(D);
    const scan = scene.add.graphics().setDepth(D + 1);
    scan.fillStyle(0x003311, 0.18);
    for (let y = mon.y; y < mon.y + mon.h; y += 3) scan.fillRect(mon.x, y, mon.w, 1);
    this.scan = scan;

    this.label = scene.add.text(mon.x + 8, mon.y + 6, '', {
      fontFamily: THEME.fontCrt,
      fontSize: '10px',
      color: THEME.phosphor,
      lineSpacing: 1,
      wordWrap: { width: mon.w - 16 },
    }).setDepth(D + 2);
    this.label.setShadow(0, 0, '#145c2e', 4, true, true);

    // невидимая зона нажатия по стеклу
    this.hit = scene.add.rectangle(mon.x, mon.y, mon.w, mon.h, 0x000000, 0)
      .setOrigin(0, 0).setDepth(D + 3)
      .setInteractive({ useHandCursor: true });
    this.hit.on('pointerdown', () => this.advance());
    scene.input.keyboard?.on('keydown-R', () => this.advance());

    this.rebuildPages();
    this.render();
  }

  rebuildPages() {
    const cfg = this.dayCfg;
    const rules = cfg.rulesText ? cfg.rulesText.map((text) => ({ text })) : activeRules(cfg.day);
    const max = 28; // символов в строке при 11px и ширине ~224
    const lines = [
      `СМЕНА  ·  ПРАВИЛА`,
      `${cfg.title.split('·')[0].trim()}  ${cfg.date}`,
      `ПЛАН ВЫПУСКА: ${cfg.quota}   ВХОДЯЩИХ: ${this.total}`,
      '-------------------------',
    ];
    if (cfg.memo) wrapText(cfg.memo, max).forEach((l) => lines.push(l));
    lines.push('-------------------------');
    rules.forEach((r) => {
      const wrapped = wrapText(r.text, max - 2);
      wrapped.forEach((l, i) => lines.push(i === 0 ? `> ${l}` : `  ${l}`));
    });
    if (cfg.howTo) {
      lines.push('-------------------------');
      wrapText(cfg.howTo, max).forEach((l) => lines.push(l));
    }

    const rowsPerPage = 12;
    this.pages = [];
    for (let i = 0; i < lines.length; i += rowsPerPage) this.pages.push(lines.slice(i, i + rowsPerPage));
    if (!this.pages.length) this.pages = [['НЕТ ПРАВИЛ']];
  }

  statusLines() {
    const s = this.state, cfg = this.dayCfg;
    const out = s.p2 ? null : projectedOutput(s);
    const ok = out >= cfg.quota ? 'OK' : 'НИЖЕ ПЛАНА';
    const outLine = s.p2
      ? `ПЛАН     : ${cfg.quota}  ВЧЕРА: ${s.lastReport ? s.lastReport.output : '—'}`
      : `ВЫПУСК   : ${out} / ${cfg.quota}  ${ok}`;
    return [
      'СМЕНА  ·  СТАТУС',
      `[SYSTEM STATUS: READY]`,
      `${cfg.title.split('·')[0].trim()}  ${cfg.date}`,
      '-------------------------',
      `ДЕНЬГИ   : ${s.money} $`,
      `МОРАЛЬ   : ${s.morale}${s.p2 ? ` (${moraleDeltaText(s).short} за день)` : ''}`,
      ...(s.p2 && anxietyForecast(s).count ? [`ТРЕВОГА  : вечером ${anxietyForecast(s).morale} к морали`] : []),
      `ЛЮДИ     : ${s.humans}`,
      ...(showType(s, 'android') ? [`АНДРОИДЫ : ${s.androids}`] : []),
      ...(showType(s, 'robot') ? [`РОБОТЫ   : ${s.robots}`] : []),
      outLine,
      `ОЧЕРЕДЬ  : ${this.queueLeft} / ${this.total}`,
      '-------------------------',
      'НАЖМИТЕ: ПРАВИЛА  [R]',
    ];
  }

  // часть 2: схема цеха на CRT (ответ 6 — разметку видно всегда). TODO(view): мини-карта картинкой.
  floorLines() {
    const s = this.state;
    const mark = { good: '+', ok: '~', bad: '-' };
    const lines = ['СМЕНА  ·  ЦЕХ', '[+] хорошо [~] так себе [-] плохо', '-------------------------'];
    for (let row = 0; row < 3; row++) {
      const cells = ROOMS.filter((r) => r.row === row).map((r) => {
        const fr = s.floor.rooms[r.id];
        if (!fr.owned) return '  ·····  ';
        const t = roomTone(s, r.id);
        return `${r.name.slice(0, 5).padEnd(5)}${occupants(s, r.id).length}/${fr.seats}${t ? mark[t] : ' '}`;
      });
      lines.push(cells.join(' '));
    }
    lines.push('-------------------------');
    lines.push('ЦЕХ — кнопка вверху справа');
    return lines;
  }

  render() {
    let body;
    let foot;
    if (this.mode === 'floor') {
      body = this.floorLines();
      foot = 'НАЖМИТЕ: ПРАВИЛА  [R]';
    } else if (this.mode === 'status') {
      body = this.statusLines();
      foot = '';
    } else {
      const n = this.pages.length;
      const p = Math.min(this.page, n - 1);
      body = this.pages[p].slice();
      foot = n > 1 ? `[${p + 1}/${n}]  НАЖМИТЕ ЭКРАН` : 'НАЖМИТЕ: СТАТУС  [R]';
    }
    if (foot) body = body.concat(['', foot]);
    this.label.setText(body.join('\n'));
  }

  advance() {
    if (this.mode === 'rules') {
      if (this.page < this.pages.length - 1) this.page += 1;
      else { this.mode = 'status'; this.page = 0; }
    } else if (this.mode === 'status' && this.state.p2) {
      this.mode = 'floor';
    } else {
      this.mode = 'rules';
      this.page = 0;
    }
    this.render();
  }

  update(state, queueLeft, total) {
    this.state = state;
    this.queueLeft = queueLeft;
    if (total != null) this.total = total;
    if (this.mode === 'status' || this.mode === 'floor') this.render();
  }
}
