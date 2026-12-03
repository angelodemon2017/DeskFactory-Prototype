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


function poly(ctx, pts, fill, stroke, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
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
    const band = { passport: '#5c2a20', resume: '#3a4a32', health: '#3a4030', serial: '#3a3530', order: '#5a4a28', cert: '#3a4a32', techsheet: '#5a3a20', statement: '#3a3530', timesheet: '#3a3530' }[t] || '#3a3530';
    // пожелтевшая бумага, тёмная обводка, сдвоенная рамка
    ctx.fillStyle = '#e4d2ae'; ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    for (let p = 0; p < img.data.length; p += 4) {
      const n = (Math.random() * 16) | 0;
      img.data[p] -= n; img.data[p + 1] -= n; img.data[p + 2] -= n * 0.7;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
    ctx.strokeStyle = '#b89a5a'; ctx.lineWidth = 1; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = band; ctx.fillRect(3, 3, w - 6, 28);
    ctx.fillStyle = '#c4b07a33';
    ctx.fillRect(3, 31, w - 6, 2);
    ctx.strokeStyle = '#cbb892'; ctx.lineWidth = 1;
    for (let y = 70; y < h - 10; y += 28) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke(); }
    // отверстия для скоросшивателя
    circ(ctx, 12, 16, 3, '#d8c49a', '#4a3a28');
    circ(ctx, w - 12, 16, 3, '#d8c49a', '#4a3a28');
  },
  stamp(ctx, w, h, i, spec, key) {
    const k = key.replace('stamp_', '');
    const c = { approve: ['#2a4a2a', '#9ecb7a', 'ОДОБРИТЬ'], reject: ['#5c2a20', '#e07a6a', 'ОТКАЗАТЬ'], replace: ['#5a4a20', '#e0b020', 'ЗАМЕНИТЬ'] }[k];
    rr(ctx, 2, 2, w - 4, h - 4, 4, '#2a261f', '#8a7a58', 2);
    rr(ctx, 7, 7, w - 14, h - 14, 3, c[0], '#1a1814', 2);
    // заклёпки по углам
    [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]].forEach(([x, y]) => circ(ctx, x, y, 2.2, '#8a7a58'));
    ctx.font = '700 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = c[1]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(c[2], w / 2, h / 2 + 1);
  },
  stampmark(ctx, w, h, i, spec, key) {
    const k = key.replace('stampmark_', '');
    const c = { approve: ['#2a4a2a', 'ОДОБРЕНО'], reject: ['#5c2a20', 'ОТКАЗАНО'], replace: ['#5a4a20', 'ЗАМЕНА'] }[k];
    ctx.save();
    ctx.translate(w / 2, h / 2); ctx.rotate(-0.12); ctx.translate(-w / 2, -h / 2);
    rr(ctx, 8, 10, w - 16, h - 20, 4, '#ffffff00', c[0], 5);
    ctx.font = '700 34px "Trebuchet MS", sans-serif';
    ctx.fillStyle = c[0]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(c[1], w / 2, h / 2);
    ctx.restore();
  },
  icon(ctx, w, h, i, spec, key) {
    const k = key.replace('icon_', '');
    if (k === 'money') { circ(ctx, 16, 16, 13, '#b89a5a', '#5a4a28'); text(ctx, '$', 16, 17, 18, '#2a2418'); }
    if (k === 'morale') {
      circ(ctx, 16, 16, 13, '#8a7a58', '#3a3530');
      circ(ctx, 11, 13, 1.8, '#1c1a16'); circ(ctx, 21, 13, 1.8, '#1c1a16');
      ctx.beginPath(); ctx.arc(16, 18, 6, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.strokeStyle = '#1c1a16'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (k === 'output') {
      circ(ctx, 16, 16, 10, '#6a5a3e', '#3a3530');
      circ(ctx, 16, 16, 3.5, '#1c1a16');
      for (let a = 0; a < 8; a++) {
        const r = a * Math.PI / 4;
        ctx.fillStyle = '#b89a5a';
        ctx.fillRect(16 + Math.cos(r) * 11 - 2.5, 16 + Math.sin(r) * 11 - 2.5, 5, 5);
      }
    }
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
    // Заглушки под 4 ещё не приложенных спрайта: разные силуэты и цвета, чтобы не путать типы.
    // Когда появится assets/img/char_<id>.png, этот рисунок не используется.
    const id = String((spec.args && spec.args.id) || key || '').replace(/^char_/, '');
    ctx.clearRect(0, 0, w, h);
    const draw = CHAR_PLACEHOLDERS[id] || CHAR_PLACEHOLDERS.human_man;
    draw(ctx);
  },
  generic(ctx, w, h, i, spec, key) {
    rr(ctx, 1, 1, w - 2, h - 2, 4, '#ff00ff55', '#ff00ff', 2);
    text(ctx, key, w / 2, h / 2, 14, '#fff');
  },
};


// Процедурные заглушки персонажей (канва 202×577, как у андроида). Только верхняя половина видна в окне.
const CHAR_PLACEHOLDERS = {
  human_woman(ctx) {
    const skin = '#e6b594', hair = '#2a1a12', vest = '#1f6f7a', shirt = '#d8d2c8', pants = '#2c3a42';
    rr(ctx, 68, 300, 28, 260, 8, pants, '#1a2428');
    rr(ctx, 108, 300, 28, 260, 8, pants, '#1a2428');
    rr(ctx, 62, 545, 38, 30, 4, '#1a1a1a');
    rr(ctx, 104, 545, 38, 30, 4, '#1a1a1a');
    rr(ctx, 58, 145, 88, 170, 16, vest, '#14494f');
    rr(ctx, 72, 150, 60, 80, 8, shirt);
    rr(ctx, 60, 295, 84, 23, 3, '#c9a24a', '#6a5418', 1);
    rr(ctx, 28, 155, 34, 125, 10, shirt, '#b5afa6');
    rr(ctx, 142, 155, 34, 95, 10, shirt, '#b5afa6');
    circ(ctx, 42, 284, 16, skin, '#c49274');
    circ(ctx, 166, 257, 16, skin, '#c49274');
    rr(ctx, 150, 220, 46, 70, 4, '#1c1c1e', '#0a0a0a');
    rr(ctx, 155, 226, 36, 50, 2, '#7ec8e8');
    rr(ctx, 90, 128, 24, 27, 4, skin);
    circ(ctx, 102, 80, 38, skin, '#c49274');
    // хвост и чёлка
    ctx.beginPath(); ctx.ellipse(148, 135, 20, 65, 0, 0, Math.PI * 2); ctx.fillStyle = hair; ctx.fill();
    poly(ctx, [[70, 50], [64, 28], [100, 22], [140, 30], [138, 70], [70, 70]], hair);
    circ(ctx, 90, 74, 6, '#2a1a12'); circ(ctx, 120, 74, 6, '#2a1a12');
    ctx.beginPath(); ctx.arc(104, 100, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#8a4a40'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, 78, 150, 14, 150, 2, '#14494f');
    rr(ctx, 112, 150, 14, 150, 2, '#14494f');
  },
  human_man(ctx) {
    const skin = '#c48a5c', hair = '#1c120c', jacket = '#b4531e', pants = '#3a332c';
    rr(ctx, 66, 305, 32, 255, 8, pants, '#2a241e');
    rr(ctx, 106, 305, 32, 255, 8, pants, '#2a241e');
    rr(ctx, 58, 548, 46, 28, 4, '#2a2018');
    rr(ctx, 100, 548, 46, 28, 4, '#2a2018');
    rr(ctx, 50, 148, 104, 172, 14, jacket, '#7a3410');
    poly(ctx, [[100, 155], [118, 155], [108, 250]], '#f0e6d0');
    rr(ctx, 96, 200, 16, 60, 2, '#2a1a10');
    rr(ctx, 18, 158, 38, 142, 12, jacket, '#7a3410');
    rr(ctx, 148, 158, 38, 122, 12, jacket, '#7a3410');
    circ(ctx, 37, 309, 20, skin, '#a07048');
    circ(ctx, 169, 289, 20, skin, '#a07048');
    // кабель
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3;
    for (const r of [14, 10, 6]) { ctx.beginPath(); ctx.arc(28, 300, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(20, 310); ctx.lineTo(10, 400); ctx.lineTo(16, 500); ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, 88, 128, 28, 32, 4, skin);
    circ(ctx, 102, 77, 44, skin, '#a07048');
    poly(ctx, [[60, 60], [58, 30], [80, 16], [122, 16], [146, 32], [144, 62], [60, 62]], hair);
    // борода
    ctx.beginPath(); ctx.ellipse(102, 124, 31, 24, 0, 0, Math.PI * 2); ctx.fillStyle = hair; ctx.fill();
    ctx.beginPath(); ctx.arc(102, 90, 38, 0.05 * Math.PI, 0.95 * Math.PI); ctx.fillStyle = hair; ctx.fill();
    circ(ctx, 87, 71, 7, '#f5e6d6'); circ(ctx, 119, 71, 7, '#f5e6d6');
    circ(ctx, 87, 71, 3, '#1c120c'); circ(ctx, 119, 71, 3, '#1c120c');
    ctx.strokeStyle = hair; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(78, 62); ctx.lineTo(96, 60); ctx.moveTo(110, 60); ctx.lineTo(128, 62); ctx.stroke();
  },
  robot(ctx) {
    const body = '#6d747c', dark = '#2c3036', light = '#9aa3ac', visor = '#e8c04a', accent = '#c45c20';
    rr(ctx, 64, 330, 32, 190, 4, body, dark, 3);
    rr(ctx, 108, 330, 32, 190, 4, body, dark, 3);
    rr(ctx, 58, 515, 44, 40, 4, dark, '#111');
    rr(ctx, 102, 515, 44, 40, 4, dark, '#111');
    rr(ctx, 58, 300, 88, 45, 4, body, dark, 3);
    rr(ctx, 54, 150, 96, 155, 6, body, dark, 3);
    rr(ctx, 68, 168, 68, 82, 4, light, dark);
    [[74, 176], [128, 176], [74, 238], [128, 238], [102, 206]].forEach(([x, y]) => circ(ctx, x, y, 4, dark));
    circ(ctx, 95, 267, 7, '#3dca6a'); circ(ctx, 117, 267, 7, accent);
    rr(ctx, 18, 160, 36, 120, 4, body, dark, 3);
    rr(ctx, 16, 275, 40, 35, 4, light, dark);
    rr(ctx, 150, 160, 36, 90, 4, body, dark, 3);
    rr(ctx, 148, 245, 42, 30, 4, dark);
    poly(ctx, [[150, 275], [146, 340], [158, 340], [162, 275]], light, dark);
    poly(ctx, [[176, 275], [180, 340], [192, 340], [188, 275]], light, dark);
    rr(ctx, 86, 128, 32, 27, 3, dark, '#111');
    rr(ctx, 58, 18, 88, 112, 6, body, dark, 3);
    rr(ctx, 68, 48, 68, 40, 4, '#111');
    rr(ctx, 72, 52, 60, 32, 3, visor);
    ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(102, 18); ctx.lineTo(102, 2); ctx.stroke();
    circ(ctx, 102, 7, 8, accent);
    circ(ctx, 58, 66, 6, light, dark);
    circ(ctx, 146, 66, 6, light, dark);
  },
  cyborg(ctx) {
    const skin = '#d2a07a', hair = '#1a1a1a', coat = '#1c2230', metal = '#8a97a4', glow = '#4de1ff';
    rr(ctx, 70, 330, 28, 230, 8, '#151820');
    rr(ctx, 108, 330, 28, 230, 8, '#151820');
    rr(ctx, 64, 550, 38, 26, 4, '#0a0a0a');
    rr(ctx, 104, 550, 40, 26, 4, '#0a0a0a');
    poly(ctx, [[40, 150], [50, 145], [154, 145], [168, 150], [186, 560], [150, 560], [130, 330], [74, 330], [54, 560], [16, 560]], coat);
    ctx.strokeStyle = '#0e1218'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(102, 150); ctx.lineTo(90, 560); ctx.stroke();
    rr(ctx, 80, 150, 44, 130, 4, '#2a3344');
    rr(ctx, 24, 155, 34, 145, 10, coat);
    circ(ctx, 40, 309, 17, skin, '#b88464');
    rr(ctx, 146, 155, 34, 95, 6, metal, '#2c3036');
    rr(ctx, 150, 248, 28, 62, 4, '#5a646e', '#2c3036');
    [152, 160, 168, 174].forEach((x) => { ctx.fillStyle = metal; ctx.strokeStyle = '#2c3036'; ctx.lineWidth = 1; ctx.fillRect(x, 308, 5, 30); ctx.strokeRect(x, 308, 5, 30); });
    circ(ctx, 164, 206, 6, glow);
    rr(ctx, 90, 126, 24, 29, 3, skin);
    circ(ctx, 102, 75, 40, skin, '#b88464');
    ctx.beginPath(); ctx.ellipse(102, 40, 40, 28, 0, Math.PI, 0); ctx.fillStyle = hair; ctx.fill();
    poly(ctx, [[62, 50], [62, 24], [100, 14], [140, 24], [140, 50]], hair);
    // металлическая половина лица (слева)
    poly(ctx, [[62, 40], [62, 24], [102, 24], [102, 110], [70, 118], [62, 100]], metal);
    circ(ctx, 88, 70, 10, '#0a0a0a'); circ(ctx, 88, 70, 6, glow);
    circ(ctx, 119, 69, 7, '#f5e6d6', '#2a1a12'); circ(ctx, 119, 69, 3, '#1a1a1a');
    ctx.strokeStyle = '#c0c8d0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(88, 70, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(122, 70, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(102, 68); ctx.lineTo(108, 68); ctx.moveTo(74, 68); ctx.lineTo(64, 64); ctx.moveTo(136, 68); ctx.lineTo(144, 64); ctx.stroke();
    ctx.beginPath(); ctx.arc(110, 101, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#8a4a40'; ctx.lineWidth = 2; ctx.stroke();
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
