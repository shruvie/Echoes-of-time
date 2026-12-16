import Phaser from 'phaser';

export class Interactable {
  constructor(scene, config, options = {}) {
    this.scene = scene;
    this.config = config;
    this.id = config.id;
    this.radius = options.radius ?? 68;
    this.discovered = Boolean(options.discovered);
    this.collected = Boolean(options.collected);

    const textureKey = options.textureKey || config.spriteKey || 'poi_pottery';
    this.sprite = scene.add.sprite(config.x, config.y, textureKey);
    this.sprite.setDepth(10 + Math.floor(config.y / 10));

    // Soft golden indicator halo around undiscovered POIs so players notice them naturally
    this.halo = scene.add.circle(config.x, config.y + 4, 22, 0xe4b54f, 0.16);
    this.halo.setDepth(this.sprite.depth - 1);

    this.pulseTween = scene.tweens.add({
      targets: this.halo,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0.04,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.refreshVisualState();
  }

  distanceTo(x, y) {
    return Phaser.Math.Distance.Between(this.config.x, this.config.y, x, y);
  }

  isWithinRange(x, y) {
    return this.distanceTo(x, y) <= this.radius;
  }

  setDiscovered(discovered, collected = false) {
    this.discovered = discovered;
    this.collected = collected;
    this.refreshVisualState();
  }

  refreshVisualState() {
    if (this.collected) {
      // Artifact picked up—leave a subtle excavation marker or faint ghost outline
      this.sprite.setAlpha(0.28);
      this.sprite.setScale(0.88);
      this.halo.setVisible(false);
    } else if (this.discovered) {
      this.sprite.setAlpha(1);
      this.halo.setFillStyle(0x75a46c, 0.12);
    } else {
      this.sprite.setAlpha(1);
      this.halo.setVisible(true);
      this.halo.setFillStyle(0xe4b54f, 0.18);
    }
  }

  destroy() {
    if (this.pulseTween) this.pulseTween.stop();
    this.sprite?.destroy();
    this.halo?.destroy();
  }
}
