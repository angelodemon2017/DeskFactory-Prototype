// ПАЛИТРА И ШРИФТЫ, чтобы UI совпадал с грязно-индустриальным комиксом фона.
// Править цвета здесь; сцены и заглушки это читают.
export const THEME = {
  ink: '#221c14',
  paper: '#e4d2ae',
  paperDark: '#cbb892',
  paperStroke: '#4a3a28',
  rust: '#8a4030',
  rustDark: '#5c2a20',
  brass: '#b89a5a',
  brassDim: '#8a7a58',
  metal: '#1c1a16',
  metalHi: '#3a3630',
  hudText: '#e6d7b0',
  hudMuted: '#b3a786',
  amber: '#e0b020',
  phosphor: '#7dff9a',
  phosphorDim: '#3d8a52',
  crtBg: 0x07140c,
  fontHud: 'Trebuchet MS, Arial Narrow, sans-serif',
  fontDoc: 'Georgia, Palatino, Times New Roman, serif',
  fontCrt: 'Courier New, Lucida Console, monospace',
  fontStamp: 'Trebuchet MS, Arial Black, sans-serif',
};

export function wrapText(str, maxChars) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) { lines.push(cur); cur = w; }
    else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
