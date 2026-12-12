// ФОТО НА ДОКУМЕНТЕ: вырезает голову из ТОЙ ЖЕ текстуры персонажа по headRect из манифеста.
// Отдельный файл с лицом не нужен. Править рамку головы — assets/manifest.json → characters.<id>.headRect.
// TODO(art): форму маски (овал) и размер фото можно заменить здесь, не трогая документы.

const PHOTO = 72; // сторона готового квадрата с овальной маской

function opaqueBBox(img) {
  const w = img.width, h = img.height;
  const ctx = document.createElement('canvas').getContext('2d');
  const c = ctx.canvas; c.width = w; c.height = h;
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return { x: 0, y: 0, w, h };
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// Если в манифесте нет headRect — берём верхние ~22% фигуры (достаточно, чтобы начать, потом подправить вручную).
export function resolveHeadRect(scene, spriteKey, declared) {
  if (declared && declared.w && declared.h) return declared;
  const img = scene.textures.get(spriteKey).getSourceImage();
  if (!img || !img.width) return { x: 0, y: 0, w: 64, h: 80 };
  const b = opaqueBBox(img);
  return { x: b.x + Math.round(b.w * 0.18), y: b.y, w: Math.round(b.w * 0.64), h: Math.round(b.h * 0.22) };
}

export function portraitKey(scene, spriteKey, headRect, size = PHOTO) {
  const r = resolveHeadRect(scene, spriteKey, headRect);
  const key = `portrait_${spriteKey}_${r.x}_${r.y}_${r.w}_${r.h}_${size}`;
  if (scene.textures.exists(key)) return key;
  const img = scene.textures.get(spriteKey).getSourceImage();
  const tex = scene.textures.createCanvas(key, size, size);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(size / 2, size / 2, size / 2 - 1, size / 2 - 1, 0, 0, Math.PI * 2);
  ctx.clip();
  if (img && img.width) ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, size, size);
  ctx.restore();
  // тонкая рамка фото
  ctx.beginPath();
  ctx.ellipse(size / 2, size / 2, size / 2 - 1, size / 2 - 1, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#3d3a32';
  ctx.lineWidth = 2;
  ctx.stroke();
  tex.refresh();
  return key;
}

// Погрудный («по пояс») кадр для рабочего места (pt249u): голова вверху, ниже плечи и торс.
// Прямоугольник w×h, высота кропа ≈ 2.4 высоты головы. TODO(view): фигурка за станком.
export function bustKey(scene, spriteKey, headRect, w = 48, h = 48) {
  const r = resolveHeadRect(scene, spriteKey, headRect);
  const key = `bust_${spriteKey}_${r.x}_${r.y}_${r.w}_${r.h}_${w}x${h}`;
  if (scene.textures.exists(key)) return key;
  const img = scene.textures.get(spriteKey).getSourceImage();
  const ch = Math.round(r.h * 2.4), cw = Math.round(ch * w / h);
  let cx = Math.round(r.x + r.w / 2 - cw / 2);
  const cy = Math.max(0, r.y - Math.round(r.h * 0.08));
  if (img && img.width) cx = Math.max(0, Math.min(img.width - cw, cx));
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.fillStyle = '#4a463e'; ctx.fillRect(0, 0, w, h);
  if (img && img.width) ctx.drawImage(img, cx, cy, cw, ch, 0, 0, w, h);
  ctx.strokeStyle = '#3d3a32'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, w - 2, h - 2);
  tex.refresh();
  return key;
}
