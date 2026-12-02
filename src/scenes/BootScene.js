// ЗАГРУЗКА. Читает assets/manifest.json и для каждого ключа пробует загрузить assets/img/<ключ>.png.
// Если файла нет — рисует заглушку (view/placeholders.js). Так арт подменяется простым добавлением файла.
import { makePlaceholder } from '../view/placeholders.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.add.text(640, 360, 'Загрузка…', { fontFamily: 'sans-serif', fontSize: '28px', color: '#c9d3e0' }).setOrigin(0.5);
    this.load.json('manifest', 'assets/manifest.json');
  }

  create() {
    const manifest = this.cache.json.get('manifest');
    this.registry.set('manifest', manifest);
    const seedParam = new URLSearchParams(location.search).get('seed');
    this.registry.set('seed', seedParam ? Number(seedParam) : Math.floor(Math.random() * 1e6));

    // Тихо ловим «файл не найден»: это нормальная ситуация (значит, используем заглушку).
    this.load.on('loaderror', () => {});
    this.load.setPath('');
    for (const [key, spec] of Object.entries(manifest.assets)) {
      const url = manifest.basePath + (spec.file || `${key}.png`);
      if (spec.type === 'sheet') this.load.spritesheet(key, url, { frameWidth: spec.frameWidth, frameHeight: spec.frameHeight });
      else this.load.image(key, url);
    }
    this.load.once('complete', () => {
      const real = [], fake = [];
      for (const [key, spec] of Object.entries(manifest.assets)) {
        if (this.textures.exists(key)) {
          real.push(key);
          this.checkFrames(key, spec);
        } else {
          makePlaceholder(this, key, spec);
          fake.push(key);
        }
      }
      console.info(`[assets] из PNG: ${real.length}, заглушек: ${fake.length}`, real.length ? `PNG: ${real.join(', ')}` : '');
      this.scene.start('Menu');
    });
    this.load.start();
  }

  // Предупреждение, если размер/число кадров в PNG не совпадает с manifest.
  checkFrames(key, spec) {
    const tex = this.textures.get(key);
    const src = tex.getSourceImage();
    if (spec.type === 'sheet') {
      const expected = spec.frames;
      const got = tex.frameTotal - 1;
      if (got !== expected) console.warn(`[assets] ${key}: в манифесте ${expected} кадров, в PNG ${got} (${src.width}x${src.height}, кадр ${spec.frameWidth}x${spec.frameHeight})`);
    } else if (src.width !== spec.width || src.height !== spec.height) {
      console.warn(`[assets] ${key}: ожидали ${spec.width}x${spec.height}, в PNG ${src.width}x${src.height}`);
    }
  }
}
