// Полный экран: Phaser Scale + Fullscreen API (webkit-fallback) и фиксация альбома.
// Кнопка в сценах — view/FullscreenButton.js, положение — layout.fullscreen.
// На iPhone API нет: supported() = false, кнопку не показывают.

export function isIPhone() {
  return typeof navigator !== 'undefined' && /iPhone|iPod/i.test(navigator.userAgent || '');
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

export async function enterFullscreen(scale) {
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

export async function exitFullscreen(scale) {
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

export async function toggleFullscreen(scale) {
  if (isFullscreen()) return exitFullscreen(scale);
  return enterFullscreen(scale);
}
