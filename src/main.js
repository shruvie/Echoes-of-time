import Phaser from 'phaser';
import { createPhaserConfig } from './game/config.js';
import { UIManager } from './game/ui/UIManager.js';

const uiRoot = document.getElementById('ui-overlay');
const uiManager = new UIManager(uiRoot);

const game = new Phaser.Game(createPhaserConfig('game-container'));
game.registry.set('ui', uiManager);

window.addEventListener('resize', () => {
  if (game && game.scale) {
    game.scale.resize(window.innerWidth, window.innerHeight);
  }
});
