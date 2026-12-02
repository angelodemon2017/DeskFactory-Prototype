// «СОК»: все анимации/эффекты игрового процесса собраны здесь, в одном месте.
// Логика игры вызывает эти функции и ждёт колбэк. Заменяйте реализацию на свою (спрайтовые анимации, звуки, частицы),
// сигнатуры менять не нужно.
// TODO(juice): звуки (шаги, шелест бумаги, штамп, касса), частицы, тряска экрана посильнее, анимации персонажей.

export const fx = {
  // Посетитель подходит к окошку. TODO(animation): походка вместо простого скольжения.
  visitorArrive(scene, character, toX, done) {
    scene.tweens.add({ targets: character, x: toX, duration: 700, ease: 'Sine.easeOut', onComplete: done });
  },
  // Посетитель уходит. dir: -1 влево (отказ), +1 вправо (принят / решено).
  visitorLeave(scene, character, dir, done) {
    scene.tweens.add({ targets: character, x: dir > 0 ? 1500 : -300, duration: 650, ease: 'Sine.easeIn', onComplete: done });
  },
  // Документы раскладываются на столе. TODO(sound): шелест бумаги.
  docDeal(scene, doc, tx, ty, angle, delay) {
    scene.tweens.add({ targets: doc, x: tx, y: ty, angle, scale: 1, alpha: 1, duration: 280, delay, ease: 'Back.easeOut' });
  },
  docPickUp() { /* TODO(sound): взять бумагу */ },
  docPutDown() { /* TODO(sound): положить бумагу */ },
  docsClear(scene, docs, done) {
    scene.tweens.add({ targets: docs, alpha: 0, y: '+=40', duration: 300, onComplete: done });
  },
  // Штамп на документы. kind: approve | reject | replace. TODO(sound): удар штампа.
  stamp(scene, kind, x, y) {
    const mark = scene.add.image(x, y, `stampmark_${kind}`).setDepth(950).setScale(2.4).setAlpha(0).setAngle(Phaser.Math.Between(-14, 14));
    scene.tweens.add({ targets: mark, scale: 1, alpha: 0.92, duration: 160, ease: 'Quad.easeIn', onComplete: () => scene.cameras.main.shake(90, 0.004) });
    return mark;
  },
  // Результат решения: верно/ошибка. TODO(juice): частицы монет / красная вспышка, звук.
  decisionResult(scene, ok) {
    if (!ok) scene.cameras.main.flash(160, 140, 20, 20);
  },
  dayEnd(scene, done) {
    scene.cameras.main.fadeOut(350, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', done);
  },
};
