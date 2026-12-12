// «СОК»: все анимации/эффекты игрового процесса собраны здесь, в одном месте.
// Логика игры вызывает эти функции и ждёт колбэк. Заменяйте реализацию на свою,
// сигнатуры менять не нужно.
// TODO(juice): звуки (шаги, шелест бумаги, штамп, касса), частицы, тряска, кадры шага.

export const fx = {
  // Посетитель подходит к окошку. Пока один кадр — покачивание («шаги») по Y.
  // TODO(animation): заменить bob на спрайт походки, когда появятся кадры.
  visitorArrive(scene, character, toX, done, { speed = 1 } = {}) {
    character.stopIdleBob?.();
    const baseY = character.y;
    const walk = scene.tweens.add({
      targets: character, x: toX, duration: 900 / speed, ease: 'Sine.easeOut',
      onComplete: () => { character.y = baseY; character.startIdleBob?.(); done?.(); },
    });
    scene.tweens.add({
      targets: character, y: baseY - 10, duration: 160 / speed, yoyo: true, repeat: 5, ease: 'Sine.inOut',
    });
    return walk;
  },
  // Посетитель уходит. dir: -1 влево (отказ), +1 вправо (принят / решено).
  visitorLeave(scene, character, dir, done) {
    character.stopIdleBob?.();
    const baseY = character.y;
    scene.tweens.add({
      targets: character, x: dir > 0 ? 1500 : -300, duration: 800, ease: 'Sine.easeIn',
      onComplete: done,
    });
    scene.tweens.add({
      targets: character, y: baseY - 10, duration: 150, yoyo: true, repeat: 5, ease: 'Sine.inOut',
    });
  },
  docDeal(scene, doc, tx, ty, angle, delay) {
    scene.tweens.add({ targets: doc, x: tx, y: ty, angle, scale: 1, alpha: 1, duration: 280, delay, ease: 'Back.easeOut' });
  },
  docPickUp() { /* TODO(sound): взять бумагу */ },
  docPutDown() { /* TODO(sound): положить бумагу */ },
  docsClear(scene, docs, done) {
    scene.tweens.add({ targets: docs, alpha: 0, y: '+=40', duration: 300, onComplete: done });
  },
  stamp(scene, kind, x, y) {
    const mark = scene.add.image(x, y, `stampmark_${kind}`).setDepth(950).setScale(2.4).setAlpha(0).setAngle(Phaser.Math.Between(-14, 14));
    scene.tweens.add({ targets: mark, scale: 1, alpha: 0.92, duration: 160, ease: 'Quad.easeIn', onComplete: () => scene.cameras.main.shake(90, 0.004) });
    return mark;
  },
  decisionResult(scene, ok) {
    if (!ok) scene.cameras.main.flash(160, 140, 20, 20);
  },
  dayEnd(scene, done) {
    scene.cameras.main.fadeOut(350, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', done);
  },
};
