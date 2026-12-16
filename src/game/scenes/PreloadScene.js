import Phaser from 'phaser';
import { generateAllTextures } from '../assets/TextureGenerator.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  create() {
    // Show subtle loading text on canvas while generating textures
    const { width, height } = this.scale;
    const label = this.add
      .text(width / 2, height / 2, 'Preparing Suryagarh Sanctuary...', {
        fontFamily: 'Georgia, serif',
        fontSize: '20px',
        color: '#f4e8d1'
      })
      .setOrigin(0.5);

    try {
      generateAllTextures(this);
    } catch (err) {
      console.error('Texture generation warning:', err);
    }

    label.destroy();
    this.scene.start('MenuScene');
  }
}
