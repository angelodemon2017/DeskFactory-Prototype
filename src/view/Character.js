// ПЕРСОНАЖ.
// Два режима:
//   1) цельный спрайт (look.sprite + ключ char_<sprite> из манифеста) — текущие арты Вадима, один кадр;
//   2) слои тело/одежда/голова — запасной путь, если PNG ещё нет.
// Походка и idle для цельного спрайта — покачивание (bob), см. fx.js и startIdleBob().
// TODO(art/animation): когда появятся кадры шага, подставить spritesheet сюда, не трогая сцену стола.

export class Character extends Phaser.GameObjects.Container {
  constructor(scene, x, y, look) {
    super(scene, x, y);
    this.look = look;
    const manifest = scene.registry.get('manifest');
    const layout = manifest.layout;
    const def = look.sprite && manifest.characters?.[look.sprite];
    const key = def?.key || (look.sprite ? `char_${look.sprite}` : null);
    const hasFull = key && scene.textures.exists(key);

    if (hasFull) {
      this.mode = 'full';
      this.spriteKey = key;
      this.headRect = def.headRect || null;
      // scale персонажа — characters.<id>.scale, иначе layout.charScale
      const scale = (def && def.scale != null) ? def.scale : (layout.charScale || 1);
      this.body = scene.add.image(0, 0, key).setOrigin(0.5, 1).setScale(scale);
      this.add(this.body);
      this.startIdleBob();
    } else {
      this.mode = 'layers';
      this.body = scene.add.sprite(0, 0, `body_${look.kind}`, 0).setOrigin(0.5, 1);
      this.clothes = scene.add.sprite(0, 0, `clothes_${look.clothes || `${look.kind}_0`}`, 0).setOrigin(0.5, 1);
      this.head = scene.add.sprite(layout.headOffsetX, layout.headOffsetY, `head_${look.head || `${look.kind}_0`}`, 0).setOrigin(0.5, 0.5);
      this.add([this.body, this.clothes, this.head]);
      this.idleFrame = 0;
      this.idleTimer = scene.time.addEvent({
        delay: 500, loop: true,
        callback: () => { this.idleFrame ^= 1; this.body.setFrame(this.idleFrame); this.clothes.setFrame(this.idleFrame); },
      });
    }
    scene.add.existing(this);
  }

  // Лёгкое дыхание на месте. TODO(animation): заменить на свои кадры простоя.
  startIdleBob() {
    this.idleTween?.stop();
    const base = 1;
    this.idleTween = this.scene.tweens.add({
      targets: this, scaleY: base * 1.015, scaleX: base * 0.995,
      yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut',
    });
  }
  stopIdleBob() { this.idleTween?.stop(); this.setScale(1, 1); }

  // говорит. Для цельного спрайта — короткое подёргивание; для слоёв — кадры головы.
  // TODO(animation): своя анимация рта/реплики.
  talk(ms = 1800) {
    this.talkTimer?.remove();
    if (this.mode === 'full') {
      this.scene.tweens.add({ targets: this, angle: { from: -1.2, to: 1.2 }, duration: 140, yoyo: true, repeat: Math.floor(ms / 280) });
      this.scene.time.delayedCall(ms, () => this.active && this.setAngle(0));
      return;
    }
    this.talkTimer = this.scene.time.addEvent({
      delay: 140, repeat: Math.floor(ms / 140),
      callback: () => this.head.setFrame(this.head.frame.name === 0 ? 1 : 0),
      callbackScope: this,
    });
    this.scene.time.delayedCall(ms, () => this.head?.active && this.head.setFrame(0));
  }

  destroy(fromScene) {
    this.idleTimer?.remove(); this.talkTimer?.remove(); this.idleTween?.stop();
    super.destroy(fromScene);
  }
}
