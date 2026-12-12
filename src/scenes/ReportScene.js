// УТРЕННИЙ ОТЧЁТ ЧАСТИ 2 (ответы 10, 47, 48) и экран концовки.
// Главное — один абсурдный показатель крупно, остальное фоном. Вчерашний отчёт можно открыть из цеха (peek).
// TODO(view): лист «как серьёзная игра» — бумага, печати, схема комнат графиком; лента новостей бегущей строкой.
import { THEME } from '../view/theme.js';
import { P2 } from '../config/part2.js';
import { nextDayP2 } from '../game/day2.js';
import { saveGame, clearSave } from '../game/save.js';
import { hint } from '../view/Popup.js';
import { ROOMS } from '../config/rooms.js';
const roomName = (id) => ROOMS.find((x) => x.id === id)?.name || id;
import { attachFullscreenButton } from '../view/FullscreenButton.js';
import { deltaColor, signed } from '../view/status.js';
import { showType } from '../game/inspection.js';

export class ReportScene extends Phaser.Scene {
  constructor() { super('Report'); }
  init(data) { this.state = data.state; this.report = data.report; this.peek = !!data.peek; }

  create() {
    const s = this.state, r = this.report;
    this.cameras.main.setBackgroundColor('#15130f');
    if (this.textures.exists('bg_summary')) this.add.image(0, 0, 'bg_summary').setOrigin(0);
    this.add.rectangle(640, 360, 1180, 680, 0xe4d2ae).setStrokeStyle(3, 0x4a3a28);
    const ink = '#1d1a12', dim = '#6b6250', red = '#8a2a1a';
    const T = (x, y, str, o = {}) => this.add.text(x, y, str, { fontFamily: THEME.fontDoc, fontSize: '16px', color: ink, ...o });

    T(640, 34, `ОТЧЁТ О ЦЕХОВОЙ ДЕЯТЕЛЬНОСТИ № ${r.day} · ${r.date}`, { fontSize: '24px', fontStyle: 'bold' }).setOrigin(0.5);

    // 1. главный показатель — крупно и абсурдно
    const h = r.highlight;
    T(640, 74, h.title, { fontFamily: THEME.fontStamp, fontSize: '20px', color: red, fontStyle: 'bold' }).setOrigin(0.5);
    T(640, 104, h.value, { fontFamily: THEME.fontStamp, fontSize: '44px', fontStyle: 'bold', color: red }).setOrigin(0.5);
    T(640, 152, h.sub, { fontSize: '16px', fontStyle: 'italic', color: dim }).setOrigin(0.5);

    // 2. фон: цифры мелко
    const bg = [
      `план ${r.quota} · факт ${r.output} ${r.quotaMet ? '(выполнен)' : '(не выполнен)'}`,
      `выручка +${r.revenue} · содержание −${r.upkeep} · штраф за план −${r.quotaFine} · ремонт −${r.repairs}`,
      `приёмка: премии +${r.bonus} · штрафы −${r.fines} (ошибок ${r.mistakes})`,
      `премии дня: без ошибок ${r.bonusNoMistakes ? '+' + r.bonusNoMistakes : '— (были ошибки)'} · без простоя ${r.bonusNoIdle ? '+' + r.bonusNoIdle : '— (есть бездельники)'}`,
      null, // деньги и мораль — отдельной строкой с цветным изменением (ниже)
      ['штат: люди ' + r.humans, showType(s, 'android') || r.androids ? `андроиды ${r.androids}` : null, showType(s, 'robot') || r.robots ? `роботы ${r.robots}` : null].filter(Boolean).join(' · '),
    ];
    bg.forEach((l, i) => { if (l) T(80, 184 + i * 20, l, { fontSize: '13px', color: dim }); });
    // правка Вадима: у денег и морали — изменение за день, положительное зелёным, иначе красным
    {
      const money0 = r.moneyDayStart ?? r.moneyBefore;
      const parts = [
        [`деньги ${money0} → ${r.moneyAfter} `, dim], [signed(r.moneyAfter - money0), deltaColor(r.moneyAfter - money0)],
        [`   ·   мораль ${r.moraleBefore} → ${r.moraleAfter} `, dim], [signed(r.moraleAfter - r.moraleBefore), deltaColor(r.moraleAfter - r.moraleBefore)],
      ];
      let x = 80;
      for (const [str, color] of parts) {
        const t = T(x, 184 + 3 * 20, str, { fontSize: '13px', color, fontStyle: color === dim ? 'normal' : 'bold' });
        x += t.width;
      }
    }
    // правка Вадима: норма растёт только при выполненном плане; банкротство — с днём на исправление
    if (!r.ending && r.nextQuota != null) {
      T(80, 184 + 5 * 20, r.quotaMet ? `план завтра: ${r.nextQuota}${r.quotaRaised ? ' (повышен — вчерашний выполнен)' : ''}` : `план завтра: ${r.nextQuota} (не повышен — план не выполнен)`, { fontSize: '13px', color: dim });
    }
    if (r.bankruptWarning) {
      T(640, 612, `⚠ КАССА В МИНУСЕ (${r.moneyAfter} $). ${r.bankruptDaysLeft} дн. на исправление: если завтра вечером деньги < 0 — банкротство.`,
        { fontSize: '14px', fontStyle: 'bold', color: '#fff', backgroundColor: '#7a1a10', padding: { x: 8, y: 3 } }).setOrigin(0.5, 0.5).setDepth(5);
    }

    // 3. схема эффективности комнат (ответ 63)
    T(80, 306, 'КОМНАТЫ', { fontSize: '13px', fontStyle: 'bold', color: dim });
    const maxOut = Math.max(1, ...r.rooms.map((x) => x.output));
    r.rooms.forEach((room, i) => {
      const y = 326 + i * 20;
      T(80, y, room.name, { fontSize: '13px' });
      const w = room.kind === 'prod' ? Math.round(260 * room.output / maxOut) : 0;
      if (room.kind === 'prod') this.add.rectangle(180, y + 3, Math.max(2, w), 12, room.eff == null ? 0x8a8070 : room.eff >= 1.1 ? 0x2f5d2a : room.eff >= 0.9 ? 0xb08a1c : 0x8a2a1a).setOrigin(0);
      if (room.kind === 'prod') T(450, y, `${room.output}`, { fontSize: '12px', color: dim });
      else { // pt249u: сила сервиса (места /4) и кого усиливает
        const pct = Math.round(100 * (room.strength || 0));
        this.add.rectangle(180, y + 3, Math.max(2, Math.round(260 * (room.strength || 0))), 12, 0x3c5a7a).setOrigin(0);
        T(450, y, `сила ${pct} % → ${(P2.SERVICE_TARGETS[room.id] || []).map(roomName).join(', ')}`, { fontSize: '12px', color: dim });
      }
    });

    // 4. люди: потери и скамейка (раунд 3, ответ 3: всем на скамейке — плохо)
    let y = 184;
    const col2 = 640;
    const losses = [...r.losses.filter((l) => l.type === 'human').map((l) => `${l.name} — ${l.how}. ${l.life ? `(${l.life})` : ''}`),
      ...r.health.filter((e) => e.kind === 'injury').map((e) => `${e.name} — травма, ${e.days} дня.`)];
    if (losses.length) {
      T(col2, y, 'ВЫБЫЛИ ИЗ ПРОЦЕССА', { fontSize: '13px', fontStyle: 'bold', color: red }); y += 20;
      losses.slice(0, 5).forEach((l) => { T(col2, y, l, { fontSize: '13px', wordWrap: { width: 560 } }); y += 20; });
    }
    if (r.bench.length) {
      y += 6;
      T(col2, y, `☁ НА СКАМЕЙКЕ МАЮТСЯ (${r.bench.length}) — людям без дела плохо`, { fontSize: '13px', fontStyle: 'bold', color: '#2a3a5a' }); y += 20;
      T(col2, y, r.bench.slice(0, 6).map((b) => `${b.name}${b.anxiety ? ` (тревога ${b.anxiety})` : ''}`).join(', ') + (r.bench.length > 6 ? '…' : ''), { fontSize: '13px', color: '#2a3a5a', wordWrap: { width: 560 } }); y += 34;
      if (r.anxious?.length) { T(col2, y, `Тревога сверх меры у ${r.anxious.length} — мораль ${r.anxietyMorale}`, { fontSize: '13px', fontStyle: 'bold', color: red }); y += 22; }
    }
    if (r.stuporNext) { T(col2, y, 'В цехе ступор: людей убрали слишком много за раз.', { fontSize: '13px', color: red }); y += 22; }

    // 5. новости
    let ny = Math.max(y + 10, 440);
    T(col2, ny, r.news.formal, { fontSize: '13px', fontStyle: 'bold', wordWrap: { width: 560 } }); ny += 36;
    r.news.items.slice(0, 4).forEach((n) => { T(col2, ny, `· ${n}`, { fontSize: '12px', color: dim, wordWrap: { width: 560 } }); ny += 30; });
    T(80, 520, r.directive, { fontSize: '14px', fontStyle: 'italic', wordWrap: { width: 520 } });

    // концовка
    let label = r.ending?.checks?.finale ? 'ДАЛЕЕ →' : `НАЧАТЬ ДЕНЬ ${r.day + 1} →`;
    const finale = r.ending?.checks?.finale; // pt249u: особый финал — отчёт как обычно, дальше робот
    if (finale && !this.peek) clearSave();
    if (r.ending && !finale && !this.peek) {
      this.add.rectangle(640, 360, 1180, 680, 0x0e0c0a, 0.82);
      T(640, 250, r.ending.title, { fontFamily: THEME.fontStamp, fontSize: '56px', fontStyle: 'bold', color: '#e0b020' }).setOrigin(0.5);
      T(640, 330, r.ending.text, { fontSize: '20px', color: '#e6d7b0', wordWrap: { width: 820 }, align: 'center' }).setOrigin(0.5, 0);
      T(640, 450, `День ${r.day} · деньги ${r.moneyAfter} $ · мораль ${r.moraleAfter} · людей ${r.humans}${r.ending.id === 'riot' ? ` · падение за день ${r.sharpDrop} (порог ${P2.RIOT_DROP_PER_DAY})` : ''}`, { fontSize: '15px', color: '#b3a786' }).setOrigin(0.5);
      label = 'СЫГРАТЬ ЗАНОВО';
      clearSave();
    }
    if (this.peek) label = '← НАЗАД В ЦЕХ';
    const btn = this.add.text(640, 690, `[ ${label} ]`, { fontFamily: THEME.fontHud, fontSize: '24px', fontStyle: 'bold', color: '#7a4a10', backgroundColor: '#f0e2c0', padding: { x: 12, y: 4 } })
      .setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).setDepth(10);
    const go = () => {
      if (this.peek) { this.scene.wake('Floor'); this.scene.stop(); return; }
      if (finale) { this.scene.start('Desk', { state: s, finale: true }); return; }
      if (r.ending) { this.scene.start('Menu'); return; }
      nextDayP2(s);
      saveGame(s);
      this.scene.start('Desk', { state: s });
    };
    btn.once('pointerdown', go);
    this.input.keyboard.once('keydown-ENTER', go);
    attachFullscreenButton(this);
    if (!this.peek) { hint(this, 'report', { x: 640, y: 560 }); if (r.rooms.some((x) => x.kind === 'service')) hint(this, 'service', { x: 640, y: 560 }); }
  }
}
