// ПЕРСОНАЖ ИЗ СЛОЁВ: тело -> одежда -> голова. Ключи текстур: body_<kind>, clothes_<id>, head_<id>.
// Люди, андроиды и роботы собираются из одних и тех же слоёв, отличаются только ключами.
// Размеры кадров и смещение головы берутся из assets/manifest.json (layout).
// TODO(art/animation): idle сейчас — переключение двух кадров раз в 0.5 с. Сюда же добавить походку, моргание, жесты.
export class Character extends Phaser.GameObjects.Container {
  constructor(scene, x, y, look) {
    super(scene, x, y);
    const layout = scene.registry.get('manifest').layout;
    this.body = scene.add.sprite(0, 0, `body_${look.kind}`, 0).setOrigin(0.5, 1);
    this.clothes = scene.add.sprite(0, 0, `clothes_${look.clothes}`, 0).setOrigin(0.5, 1);
    this.head = scene.add.sprite(layout.headOffsetX, layout.headOffsetY, `head_${look.head}`, 0).setOrigin(0.5, 0.5);
    this.add([this.body, this.clothes, this.head]);
    this.idleFrame = 0;
    this.idleTimer = scene.time.addEvent({
      delay: 500, loop: true,
      callback: () => { this.idleFrame ^= 1; this.body.setFrame(this.idleFrame); this.clothes.setFrame(this.idleFrame); },
    });
    scene.add.existing(this);
  }
  // говорит: «болтаем» кадрами головы. TODO(animation): подставить свою анимацию рта/реплики.
  talk(ms = 1800) {
    this.talkTimer?.remove();
    this.talkTimer = this.scene.time.addEvent({
      delay: 140, repeat: Math.floor(ms / 140),
      callback: () => this.head.setFrame(this.head.frame.name === 0 ? 1 : 0),
      callbackScope: this,
    });
    this.scene.time.delayedCall(ms, () => this.head?.active && this.head.setFrame(0));
  }
  destroy(fromScene) {
    this.idleTimer?.remove(); this.talkTimer?.remove();
    super.destroy(fromScene);
  }
}
