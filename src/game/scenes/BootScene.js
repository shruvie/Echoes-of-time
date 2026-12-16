import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    const settings = SaveSystem.loadSettings();
    this.registry.set('settings', settings);
    audioSystem.applySettings(settings);
    this.scene.start('PreloadScene');
  }
}
