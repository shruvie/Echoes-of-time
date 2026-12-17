import Phaser from 'phaser';

import atlasUrl from '../../assets/temple/temple_atlas.png';
import atlasData from '../../assets/temple/temple_atlas.json';
import groundUrl from '../../assets/temple/ground_materials.png';
import waterUrl from '../../assets/temple/water.png';
import waterfallUrl from '../../assets/temple/waterfall.png';
import explorerUrl from '../../assets/temple/explorer.png';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, 'Uncovering The Lost Sun Temple...', {
        fontFamily: 'Kreon, Georgia, serif',
        fontSize: '22px',
        color: '#f4e8d1'
      })
      .setOrigin(0.5);

    this.load.on('loaderror', (file) => console.error(`Asset failed to load: ${file.key} (${file.url})`));
    this.load.atlas('temple', atlasUrl, atlasData);
    this.load.image('ground_materials', groundUrl);
    this.load.image('water', waterUrl);
    this.load.image('waterfall', waterfallUrl);
    this.load.spritesheet('player_sheet', explorerUrl, { frameWidth: 56, frameHeight: 66 });
  }

  create() {
    // Yield one frame so the loading label is painted before the ground is composed
    this.time.delayedCall(30, () => this.scene.start('MenuScene'));
  }
}
