import Phaser from 'phaser';
import { depthFor } from '../world/SuryagarhMap.js';

/**
 * A point of interest. `config.x/y` is the foot point on the ground; `config.lift`
 * raises the item's sprite (e.g. onto a pedestal) without changing its sorting.
 */
export class Interactable {
  constructor(scene, config, options = {}) {
    this.scene = scene;
    this.config = config;
    this.id = config.id;
    this.radius = config.radius ?? options.radius ?? 68;
    this.discovered = Boolean(options.discovered);
    this.collected = Boolean(options.collected);

    const interior = config.locationId === 'hidden_chamber';
    const spriteY = config.y - (config.lift || 0);
    this.sprite = null;
    this.halo = null;
    if (!config.frame) return; // prompt-only target (its art belongs to the world)

    const depth = depthFor(config.y, interior) + 0.5;
    this.sprite = scene.add.image(config.x, spriteY, 'temple', config.frame).setOrigin(0.5, 1).setDepth(depth);

    if (config.glow) {
      // Soft golden aura so undiscovered finds are noticed naturally
      this.halo = scene.add
        .image(config.x, spriteY - this.sprite.height / 2, 'temple', 'glow_gold')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(config.glow)
        .setDepth(depth - 0.2);
      this.pulseTween = scene.tweens.add({
        targets: this.halo,
        scale: config.glow * 1.18,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    if (config.collectible) {
      this.bobTween = scene.tweens.add({ targets: this.sprite, y: spriteY - 3, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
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
    // Collected artifacts leave their pedestal; examined landmarks keep a fainter aura
    this.sprite?.setVisible(!this.collected);
    this.halo?.setVisible(!this.collected).setTint(this.discovered ? 0x8c7a4a : 0xffffff);
  }

  destroy() {
    this.pulseTween?.stop();
    this.bobTween?.stop();
    this.sprite?.destroy();
    this.halo?.destroy();
  }
}
