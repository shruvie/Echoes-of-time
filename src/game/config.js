import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { PreloadScene } from './scenes/PreloadScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { ExplorationScene } from './scenes/ExplorationScene.js';

export function createPhaserConfig(parentId) {
  return {
    type: Phaser.AUTO,
    parent: parentId,
    backgroundColor: '#1b140d',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: window.innerWidth,
      height: window.innerHeight
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 },
        debug: false
      }
    },
    scene: [BootScene, PreloadScene, MenuScene, ExplorationScene]
  };
}
