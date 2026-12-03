// Кнопка полного экрана для меню, стола и итогов.
// Положение и размер — только layout.fullscreen в assets/manifest.json.
// На iPhone кнопка не показывается: Safari не даёт Fullscreen API обычным страницам.

const DEFAULTS = { x: 1244, y: 28, size: 42, depth: 2500 };

function isIPhone() {
  return /iPhone|iPod/i.test(navigator.userAgent || '');
}

export function fullscreenSupported() {
  if (typeof document === 'undefined') return false;
  if (isIPhone()) return false;
  const el = document.documentElement;
  return !!(
    document.fullscreenEnabled ||
    document.webkitFullscreenEnabled ||
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.webkitRequestFullScreen
  );
}

export function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

async function enterFullscreen(scale) {
  const el = document.documentElement;
  if (scale) scale.fullscreenTarget = el;
  try {
    if (scale?.startFullscreen) scale.startFullscreen();
  } catch (_) { /* ниже — прямой API */ }
  if (!isFullscreen()) {
    try {
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else if (el.webkitRequestFullScreen) el.webkitRequestFullScreen();
    } catch (err) {
      console.warn('[fullscreen]', err);
    }
  }
  try { await screen.orientation.lock('landscape'); } catch (_) { /* нет поддержки — не страшно */ }
}

async function exitFullscreen(scale) {
  try {
    if (scale?.stopFullscreen) scale.stopFullscreen();
  } catch (_) { /* ниже — прямой API */ }
  if (isFullscreen()) {
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      else if (document.webkitCancelFullScreen) document.webkitCancelFullScreen();
    } catch (err) {
      console.warn('[fullscreen]', err);
    }
  }
}

function setIcon(label, on) {
  label.setText(on ? '✕' : '⛶');
}

/**
 * Вешает кнопку полного экрана на сцену. Возвращает контейнер или null, если API нет.
 */
export function attachFullscreenButton(scene) {
  if (!fullscreenSupported()) return null;

  const layout = scene.registry.get('manifest')?.layout || {};
  const cfg = { ...DEFAULTS, ...(layout.fullscreen || {}) };
  const size = cfg.size || DEFAULTS.size;
  const depth = cfg.depth || DEFAULTS.depth;

  const root = scene.add.container(cfg.x, cfg.y).setDepth(depth).setScrollFactor(0);
  const bg = scene.add.rectangle(0, 0, size, size, 0x0e1218, 0.82)
    .setStrokeStyle(2, 0x566175)
    .setInteractive({ useHandCursor: true });
  const label = scene.add.text(0, 0, '⛶', {
    fontFamily: 'sans-serif',
    fontSize: `${Math.round(size * 0.52)}px`,
    color: '#ffd166',
    fontStyle: 'bold',
  }).setOrigin(0.5);
  root.add([bg, label]);
  setIcon(label, isFullscreen());

  const refresh = () => setIcon(label, isFullscreen());
  const onChange = () => refresh();
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  scene.scale?.on?.('enterfullscreen', refresh);
  scene.scale?.on?.('leavefullscreen', refresh);
  scene.scale?.on?.('fullscreenchange', refresh);
  scene.events.once('shutdown', () => {
    document.removeEventListener('fullscreenchange', onChange);
    document.removeEventListener('webkitfullscreenchange', onChange);
    scene.scale?.off?.('enterfullscreen', refresh);
    scene.scale?.off?.('leavefullscreen', refresh);
    scene.scale?.off?.('fullscreenchange', refresh);
  });

  bg.on('pointerover', () => bg.setFillStyle(0x1a2230, 0.95));
  bg.on('pointerout', () => bg.setFillStyle(0x0e1218, 0.82));
  bg.on('pointerdown', () => {
    if (isFullscreen()) exitFullscreen(scene.scale);
    else enterFullscreen(scene.scale);
  });

  return root;
}
