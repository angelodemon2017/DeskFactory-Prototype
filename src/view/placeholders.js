// ЗАГЛУШКИ. Рисуются на canvas, если для ключа нет PNG в assets/img/.
// Подробности и форматы — в ASSETS.md. Любую заглушку можно заменить, просто положив PNG с тем же именем.
// TODO(art): когда арт будет готов, этот файл можно не трогать — он используется только для отсутствующих ключей.

function rr(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circ(ctx, x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, s, x, y, size, color, align = 'center', weight = '700') {
  ctx.font = `${weight} ${size}px sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

const SKIN = ['#f1c9a5', '#c98f66', '#8d5a3b'];
const HAIR = ['#3b2a20', '#d8b25a', '#1c1c1c'];

export const DRAWERS = {
  bgRoom(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b3340'); g.addColorStop(1, '#3d4757');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // окна с видом на цех
    [[40, 90], [900, 90]].forEach(([x, y]) => {
      rr(ctx, x, y, 340, 240, 6, '#1a2029', '#566175', 6);
      ctx.fillStyle = '#e9a85a22'; ctx.fillRect(x + 6, y + 6, 328, 228);
      ctx.fillStyle = '#10151c';
      for (let i = 0; i < 5; i++) ctx.fillRect(x + 20 + i * 62, y + 120 - (i % 3) * 25, 44, 114 + (i % 3) * 25);
      ctx.fillRect(x + 250, y + 40, 20, 80); // труба
      ctx.fillStyle = '#566175'; ctx.fillRect(x + 6, y + 120, 328, 4);
    });
    rr(ctx, 440, 60, 400, 70, 8, '#222a35', '#566175', 3);
    text(ctx, 'ОТДЕЛ КАДРОВ И ПОСТАВОК', 640, 95, 28, '#c9d3e0');
    ctx.fillStyle = '#ffffff0d'; ctx.fillRect(0, 330, w, 6);
  },
  deskTop(ctx, w, h) {
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4a3220'; ctx.fillRect(0, 0, w, 22);
    ctx.fillStyle = '#8a6240'; ctx.fillRect(0, 22, w, 3);
    ctx.strokeStyle = '#5a3e26'; ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.moveTo(0, 30 + i * 12); ctx.lineTo(w, 34 + i * 12 + (i % 3)); ctx.stroke(); }
    rr(ctx, 215, 40, 830, 290, 10, '#2f3b2f', '#1f281f', 3); // сукно под документы
    rr(ctx, 1065, 40, 190, 290, 10, '#3b2a1b', '#2a1d12', 3); // панель кнопок
    rr(ctx, 25, 100, 160, 200, 10, '#58402a', '#2a1d12', 2); // место книги
  },
  rulebook(ctx, w, h) {
    rr(ctx, 4, 4, w - 8, h - 8, 6, '#7a2e2e', '#2a0e0e', 3);
    ctx.fillStyle = '#4e1a1a'; ctx.fillRect(4, 4, 12, h - 8);
    rr(ctx, 26, 30, w - 44, 50, 4, '#e8d9a0');
    text(ctx, 'ПРАВИЛА', w / 2 + 6, 55, 13, '#4e1a1a');
    text(ctx, 'нажми', w / 2 + 6, 112, 12, '#e8d9a0', 'center', '400');
  },
  bgSummary(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1d232c'); g.addColorStop(1, '#2d3644');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff08';
    for (let i = 0; i < 20; i++) ctx.fillRect(i * 70, 0, 2, h);
  },
  panelPaper(ctx, w, h) {
    rr(ctx, 8, 8, w - 16, h - 16, 8, '#f3ecd8', '#b7a98a', 4);
    ctx.fillStyle = '#d9cfb3'; ctx.fillRect(28, 62, w - 56, 3);
  },
  doc(ctx, w, h, i, spec, key) {
    const t = key.replace('doc_', '');
    const band = { passport: '#3d5a80', resume: '#3d5a80', health: '#3d5a80', serial: '#2a9d8f', order: '#8a6d2f', cert: '#2a9d8f', techsheet: '#c8702a', statement: '#6b6b6b', timesheet: '#6b6b6b' }[t] || '#555';
    rr(ctx, 2, 2, w - 4, h - 4, 6, '#f3ecd8', '#9b8d6c', 2);
    ctx.fillStyle = band; ctx.beginPath(); ctx.roundRect(2, 2, w - 4, 32, [6, 6, 0, 0]); ctx.fill();
    ctx.strokeStyle = '#d9cfb3'; ctx.lineWidth = 1;
    for (let y = 70; y < h - 10; y += 28) { ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(w - 14, y); ctx.stroke(); }
  },
  stamp(ctx, w, h, i, spec, key) {
    const k = key.replace('stamp_', '');
    const c = { approve: ['#2e7d32', 'ОДОБРИТЬ'], reject: ['#b71c1c', 'ОТКАЗАТЬ'], replace: ['#c58a00', 'ЗАМЕНИТЬ'] }[k];
    rr(ctx, 3, 3, w - 6, h - 6, 12, c[0], '#00000066', 3);
    rr(ctx, 9, 9, w - 18, h - 18, 8, null, '#ffffff66', 2);
    text(ctx, c[1], w / 2, h / 2 + 1, 22, '#fff');
  },
  stampmark(ctx, w, h, i, spec, key) {
    const k = key.replace('stampmark_', '');
    const c = { approve: ['#2e7d32', 'ОДОБРЕНО'], reject: ['#b71c1c', 'ОТКАЗАНО'], replace: ['#c58a00', 'ЗАМЕНА'] }[k];
    rr(ctx, 5, 5, w - 10, h - 10, 10, '#ffffff22', c[0], 6);
    text(ctx, c[1], w / 2, h / 2 + 2, 40, c[0]);
  },
  icon(ctx, w, h, i, spec, key) {
    const k = key.replace('icon_', '');
    if (k === 'money') { circ(ctx, 16, 16, 14, '#e0b020', '#8a6d10'); text(ctx, '$', 16, 17, 20, '#5a4000'); }
    if (k === 'morale') { circ(ctx, 16, 16, 14, '#f2d04b', '#8a7010'); circ(ctx, 11, 12, 2, '#222'); circ(ctx, 21, 12, 2, '#222'); ctx.beginPath(); ctx.arc(16, 18, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.stroke(); }
    if (k === 'output') { circ(ctx, 16, 16, 11, '#9aa5b3', '#4b5563'); circ(ctx, 16, 16, 4, '#2b3340'); for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4; ctx.fillStyle = '#9aa5b3'; ctx.fillRect(16 + Math.cos(r) * 12 - 3, 16 + Math.sin(r) * 12 - 3, 6, 6); } }
  },

  // ---------- слои персонажа ----------
  // Тело 220x300. Шея ~y=80, пол = низ кадра. Кадр 1 — лёгкое «дыхание» (сдвиг на 3 px).
  body(ctx, w, h, i, spec) {
    const b = i ? 3 : 0;
    const kind = spec.args.kind;
    if (kind === 'human') {
      rr(ctx, 74, 200, 30, 100, 8, '#4a4f5a'); rr(ctx, 116, 200, 30, 100, 8, '#4a4f5a');
      rr(ctx, 62, 80 + b, 96, 130, 16, '#8a8f98');
      rr(ctx, 38, 88 + b, 22, 110, 10, '#8a8f98'); rr(ctx, 160, 88 + b, 22, 110, 10, '#8a8f98');
      circ(ctx, 49, 202 + b, 12, SKIN[0]); circ(ctx, 171, 202 + b, 12, SKIN[0]);
      rr(ctx, 100, 62 + b, 20, 24, 4, SKIN[0]);
    } else if (kind === 'android') {
      rr(ctx, 78, 205, 24, 95, 10, '#cfd8e3', '#8a97a8'); rr(ctx, 118, 205, 24, 95, 10, '#cfd8e3', '#8a97a8');
      circ(ctx, 90, 205, 9, '#9aa8ba'); circ(ctx, 130, 205, 9, '#9aa8ba');
      rr(ctx, 66, 80 + b, 88, 128, 18, '#e8eef5', '#8a97a8');
      ctx.strokeStyle = '#b6c2d1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(110, 90 + b); ctx.lineTo(110, 205 + b); ctx.stroke();
      circ(ctx, 110, 130 + b, 8, '#4de1ff');
      rr(ctx, 46, 88 + b, 16, 110, 8, '#cfd8e3', '#8a97a8'); rr(ctx, 158, 88 + b, 16, 110, 8, '#cfd8e3', '#8a97a8');
      circ(ctx, 54, 200 + b, 9, '#9aa8ba'); circ(ctx, 166, 200 + b, 9, '#9aa8ba');
      rr(ctx, 102, 64 + b, 16, 24, 4, '#9aa8ba');
    } else {
      rr(ctx, 66, 205, 36, 95, 6, '#4a525c', '#2a2f36'); rr(ctx, 118, 205, 36, 95, 6, '#4a525c', '#2a2f36');
      rr(ctx, 46, 84 + b, 128, 126, 8, '#6b7480', '#2a2f36', 3);
      [[58, 96], [162, 96], [58, 196], [162, 196]].forEach(([x, y]) => circ(ctx, x, y + b, 4, '#9aa5b3'));
      rr(ctx, 14, 92 + b, 28, 100, 6, '#59626d', '#2a2f36'); rr(ctx, 178, 92 + b, 28, 100, 6, '#59626d', '#2a2f36');
      rr(ctx, 12, 192 + b, 32, 22, 4, '#9aa5b3'); rr(ctx, 176, 192 + b, 32, 22, 4, '#9aa5b3');
      rr(ctx, 96, 64 + b, 28, 26, 4, '#4a525c');
    }
  },
  clothes(ctx, w, h, i, spec) {
    const b = i ? 3 : 0;
    const id = spec.args.id;
    if (id === 'human_0') { // комбинезон
      rr(ctx, 74, 200, 30, 90, 6, '#2f5d9e'); rr(ctx, 116, 200, 30, 90, 6, '#2f5d9e');
      rr(ctx, 70, 130 + b, 80, 82, 6, '#2f5d9e'); rr(ctx, 76, 82 + b, 12, 56, 3, '#2f5d9e'); rr(ctx, 132, 82 + b, 12, 56, 3, '#2f5d9e');
      rr(ctx, 90, 150 + b, 40, 26, 3, '#244a80');
    } else if (id === 'human_1') { // костюм
      rr(ctx, 74, 200, 30, 90, 6, '#262833'); rr(ctx, 116, 200, 30, 90, 6, '#262833');
      rr(ctx, 60, 80 + b, 100, 132, 14, '#2b2d38'); rr(ctx, 36, 88 + b, 24, 112, 10, '#2b2d38'); rr(ctx, 160, 88 + b, 24, 112, 10, '#2b2d38');
      ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.moveTo(98, 82 + b); ctx.lineTo(122, 82 + b); ctx.lineTo(110, 140 + b); ctx.fill();
      ctx.fillStyle = '#b3262e'; ctx.fillRect(106, 96 + b, 8, 50);
    } else if (id === 'human_2') { // худи
      rr(ctx, 74, 200, 30, 90, 6, '#5a6070'); rr(ctx, 116, 200, 30, 90, 6, '#5a6070');
      rr(ctx, 58, 78 + b, 104, 130, 18, '#d9792b'); rr(ctx, 34, 86 + b, 26, 112, 12, '#d9792b'); rr(ctx, 160, 86 + b, 26, 112, 12, '#d9792b');
      rr(ctx, 88, 160 + b, 44, 30, 6, '#bf6620');
    } else if (id === 'android_0') { // жилет
      rr(ctx, 64, 82 + b, 92, 126, 14, '#e8c21c'); rr(ctx, 74, 100 + b, 72, 10, 2, '#ffffffcc'); rr(ctx, 74, 160 + b, 72, 10, 2, '#ffffffcc');
      rr(ctx, 104, 82 + b, 12, 126, 2, '#8a7410');
    } else { // robot_0: пояс/табличка
      rr(ctx, 46, 168 + b, 128, 26, 4, '#e8a21c');
      ctx.fillStyle = '#222'; for (let x = 52; x < 170; x += 24) { ctx.beginPath(); ctx.moveTo(x, 194 + b); ctx.lineTo(x + 12, 168 + b); ctx.lineTo(x + 24, 168 + b); ctx.lineTo(x + 12, 194 + b); ctx.fill(); }
      rr(ctx, 90, 110 + b, 40, 30, 3, '#d8dde3', '#2a2f36'); text(ctx, '07', 110, 126 + b, 18, '#222');
    }
  },
  head(ctx, w, h, i, spec) {
    const id = spec.args.id; const [kind, vs] = id.split('_'); const v = Number(vs);
    const talk = i === 1;
    if (kind === 'human') {
      ctx.fillStyle = HAIR[v];
      if (v === 1) rr(ctx, 18, 24, 84, 78, 30, HAIR[v]); // длинные
      ctx.beginPath(); ctx.ellipse(60, 64, 38, 46, 0, 0, Math.PI * 2); ctx.fillStyle = SKIN[v]; ctx.fill();
      if (v !== 2) { ctx.beginPath(); ctx.ellipse(60, 40, 40, 24, 0, Math.PI, 0); ctx.fillStyle = HAIR[v]; ctx.fill(); }
      else { ctx.fillStyle = HAIR[v]; ctx.beginPath(); ctx.ellipse(60, 92, 26, 14, 0, 0, Math.PI); ctx.fill(); } // борода
      circ(ctx, 46, 62, 4, '#222'); circ(ctx, 74, 62, 4, '#222');
      ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(40, 52); ctx.lineTo(52, 50); ctx.moveTo(68, 50); ctx.lineTo(80, 52); ctx.stroke();
      if (talk) { ctx.beginPath(); ctx.ellipse(60, 86, 9, 7, 0, 0, Math.PI * 2); ctx.fillStyle = '#7a2a2a'; ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(50, 86); ctx.lineTo(70, 86); ctx.stroke(); }
    } else if (kind === 'android') {
      ctx.beginPath(); ctx.ellipse(60, 62, 38, 46, 0, 0, Math.PI * 2); ctx.fillStyle = '#eef3f8'; ctx.fill(); ctx.strokeStyle = '#8a97a8'; ctx.lineWidth = 3; ctx.stroke();
      rr(ctx, 30, 46, 60, 26, 13, '#111');
      const glow = v ? '#ff4dd2' : '#4de1ff';
      circ(ctx, 48, 59, 6, glow); circ(ctx, 72, 59, 6, glow);
      circ(ctx, 21, 64, 6, '#9aa8ba'); circ(ctx, 99, 64, 6, '#9aa8ba');
      rr(ctx, 46, talk ? 84 : 88, 28, talk ? 10 : 4, 3, glow);
    } else {
      rr(ctx, 22, 20, 76, 84, 10, '#7c8794', '#2a2f36', 3);
      ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 3;
      if (v === 0) { ctx.beginPath(); ctx.moveTo(60, 20); ctx.lineTo(60, 4); ctx.stroke(); circ(ctx, 60, 4, 4, '#e84a4a'); }
      else { circ(ctx, 28, 24, 5, '#9aa5b3', '#2a2f36'); circ(ctx, 92, 24, 5, '#9aa5b3', '#2a2f36'); }
      rr(ctx, 32, 44, 22, 12, 3, '#ffb347'); rr(ctx, 66, 44, 22, 12, 3, '#ffb347');
      ctx.fillStyle = '#2a2f36'; for (let k = 0; k < 4; k++) ctx.fillRect(38 + k * 11, talk ? 78 : 72, 6, talk ? 20 : 14);
    }
  },

  bgBooth(ctx, w, h) {
    // Заглушка будки: непрозрачная рама, прозрачное окно в тех же координатах, что у арта.
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#6d7578';
    ctx.fillRect(0, 0, w, h);
    ctx.clearRect(456, 107, 571, 332);
    ctx.fillStyle = '#c5c0b0';
    ctx.fillRect(0, 470, w, 250);
    text(ctx, 'будка (заглушка)', 200, 600, 16, '#333');
  },
  bgWall(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3a4246'); g.addColorStop(1, '#1e2224');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5a6266'; ctx.lineWidth = 3;
    for (let x = 80; x < w; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    ctx.fillStyle = '#c49628';
    for (let x = 0; x < w; x += 40) ctx.fillRect(x, 560, 20, 24);
    ctx.fillStyle = '#111';
    for (let x = 20; x < w; x += 40) ctx.fillRect(x, 560, 20, 24);
  },
  charBody(ctx, w, h, i, spec, key) {
    const id = (spec.args && spec.args.id) || key;
    const col = { android: '#7aa0aa', robot: '#c07030', human_woman: '#c9a07a', human_man: '#8d6a4a', cyborg: '#6a6a80' }[id] || '#888';
    ctx.clearRect(0, 0, w, h);
    // грубый силуэт, чтобы сразу было видно «здесь будет спрайт»
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(w/2, 90, 36, 44, 0, 0, Math.PI*2); ctx.fill();
    rr(ctx, w/2-40, 130, 80, 200, 16, col);
    rr(ctx, w/2-70, 150, 28, 140, 10, col); rr(ctx, w/2+42, 150, 28, 140, 10, col);
    rr(ctx, w/2-36, 320, 28, 230, 10, col); rr(ctx, w/2+8, 320, 28, 230, 10, col);
    text(ctx, id, w/2, h-16, 14, '#fff');
  },
  generic(ctx, w, h, i, spec, key) {
    rr(ctx, 1, 1, w - 2, h - 2, 4, '#ff00ff55', '#ff00ff', 2);
    text(ctx, key, w / 2, h / 2, 14, '#fff');
  },
};

// Создаёт текстуру-заглушку. Для sheet-ов кадры нарезаются так же, как у настоящего load.spritesheet
// (числовые имена 0..n-1), поэтому код игры не отличает заглушку от PNG.
export function makePlaceholder(scene, key, spec) {
  const fw = spec.frameWidth || spec.width;
  const fh = spec.frameHeight || spec.height;
  const n = spec.type === 'sheet' ? spec.frames || 1 : 1;
  const tex = scene.textures.createCanvas(key, fw * n, fh);
  const ctx = tex.getContext();
  const draw = DRAWERS[spec.placeholder] || DRAWERS.generic;
  for (let i = 0; i < n; i++) {
    ctx.save(); ctx.translate(i * fw, 0); ctx.beginPath(); ctx.rect(0, 0, fw, fh); ctx.clip();
    draw(ctx, fw, fh, i, spec, key);
    ctx.restore();
  }
  if (spec.type === 'sheet') for (let i = 0; i < n; i++) tex.add(i, 0, i * fw, 0, fw, fh);
  tex.refresh();
}
