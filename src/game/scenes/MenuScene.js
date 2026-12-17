import Phaser from 'phaser';
import { SaveSystem, createInitialGameState } from '../systems/SaveSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';
import { buildSuryagarhWorld } from '../world/SuryagarhMap.js';
import { WORLD_CONFIG } from '../data/locations.js';
import { fitCameraZoom } from '../world/camera.js';
import { DEPTH } from '../world/SuryagarhMap.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
    this.panAngle = 0;
  }

  create() {
    this.transitioning = false;
    this.ui = this.registry.get('ui');
    this.cameras.main.fadeIn(260, 20, 14, 9);

    // Render live Suryagarh courtyard backdrop behind the main menu
    this.cameras.main.setBounds(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    buildSuryagarhWorld(this, false);
    fitCameraZoom(this, { backdrop: true });
    this.cameras.main.centerOn(1176, 820);

    // Floating dust motes in the sunlight
    this.add.particles(0, 0, 'temple', {
      frame: 'mote',
      x: { min: 700, max: 1650 },
      y: { min: 450, max: 1250 },
      lifespan: 4500,
      speedY: { min: -14, max: -5 },
      speedX: { min: -6, max: 6 },
      scale: { start: 0.7, end: 0.1 },
      alpha: { start: 0.45, end: 0 },
      frequency: 140,
      quantity: 1
    }).setDepth(DEPTH.particles);

    this.renderMenu();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.ui?.hideMainMenu();
    });
  }

  renderMenu() {
    const hasSave = SaveSystem.hasSave();
    this.ui.showMainMenu({
      hasSave,
      onNewGame: () => {
        audioSystem.playClick();
        audioSystem.startAmbientMusic();
        if (hasSave) {
          this.ui.showConfirmModal({
            title: 'Start New Expedition?',
            message:
              'You already have saved progress in Suryagarh. Starting a new expedition will replace your previous save.',
            confirmLabel: 'Start Fresh',
            danger: true,
            onConfirm: () => {
              const fresh = createInitialGameState();
              SaveSystem.saveGame(fresh);
              this.startGame(fresh);
            },
            onCancel: () => {}
          });
        } else {
          const fresh = createInitialGameState();
          SaveSystem.saveGame(fresh);
          this.startGame(fresh);
        }
      },
      onContinue: () => {
        if (!SaveSystem.hasSave()) return;
        audioSystem.playClick();
        audioSystem.startAmbientMusic();
        const saved = SaveSystem.loadGame();
        this.startGame(saved);
      },
      onSettings: () => {
        audioSystem.playClick();
        this.openSettings();
      },
      onCredits: () => {
        audioSystem.playClick();
        this.ui.showCreditsModal({
          onClose: () => {}
        });
      }
    });
  }

  openSettings() {
    const settings = this.registry.get('settings');
    this.ui.showSettingsModal({
      settings,
      isInGame: false,
      onToggleSetting: (key) => {
        settings[key] = !settings[key];
        SaveSystem.saveSettings(settings);
        audioSystem.applySettings(settings);
        if (settings.musicEnabled) audioSystem.startAmbientMusic();
        audioSystem.playClick();
        this.openSettings();
      },
      onChangeMobileMode: (mode) => {
        settings.showMobileControls = mode;
        SaveSystem.saveSettings(settings);
        audioSystem.playClick();
      },
      onRequestReset: SaveSystem.hasSave()
        ? () => {
            this.ui.showConfirmModal({
              title: 'Reset Expedition Progress?',
              message: 'This will permanently erase your saved discoveries, inventory, and quests from this browser.',
              confirmLabel: 'Reset All Progress',
              danger: true,
              onConfirm: () => {
                SaveSystem.clearSave();
                this.ui.showToast('Progress Reset', 'Saved expedition data has been cleared.');
                this.renderMenu();
              },
              onCancel: () => this.openSettings()
            });
          }
        : null,
      onClose: () => {}
    });
  }

  startGame(gameState) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.ui.hideMainMenu();
    this.scene.start('ExplorationScene', { gameState });
  }

  update(_, delta) {
    this.panAngle += delta * 0.00025;
    const cx = 1176 + Math.cos(this.panAngle) * 90;
    const cy = 800 + Math.sin(this.panAngle * 0.8) * 50;
    this.cameras.main.centerOn(cx, cy);
  }
}
