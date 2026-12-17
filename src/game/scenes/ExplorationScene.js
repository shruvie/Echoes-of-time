import Phaser from 'phaser';
import { DISCOVERIES, DISCOVERY_BY_ID, LORE_SPOTS, MECHANISMS } from '../data/artifacts.js';
import { CHAMBER_PUZZLE_CONFIG } from '../data/puzzle.js';
import { getLocationAt, WORLD_CONFIG } from '../data/locations.js';
import { buildSuryagarhWorld, DEPTH, depthFor, MINIMAP_SCALE, renderMinimapBase } from '../world/SuryagarhMap.js';
import { DOOR, isTerrainBlocked } from '../world/terrain.js';
import { fitCameraZoom } from '../world/camera.js';
import { Player } from '../entities/Player.js';
import { Interactable } from '../entities/Interactable.js';
import { SaveSystem, createInitialGameState } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { JournalSystem } from '../systems/JournalSystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';

export class ExplorationScene extends Phaser.Scene {
  constructor() {
    super('ExplorationScene');
  }

  init(data) {
    this.gameState = data?.gameState ? data.gameState : SaveSystem.loadGame();
  }

  create() {
    this.ui = this.registry.get('ui');
    this.settings = this.registry.get('settings') || SaveSystem.loadSettings();

    // Systems
    this.progression = new ProgressionSystem(this.gameState);
    this.inventory = new InventorySystem(this.gameState);
    this.journal = new JournalSystem(this.gameState);
    this.questSystem = new QuestSystem(this.gameState);

    // Physics & World
    this.physics.world.setBounds(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    this.world = buildSuryagarhWorld(this, this.gameState.puzzle.solved);
    this.ui.initMinimapBase(renderMinimapBase(this, this.world), MINIMAP_SCALE);

    // Build interactables from data
    this.interactables = [];
    this.interactableById = {};
    this.spawnInteractables();

    // Glowing golden particles orbiting The Sun Relic inside the inner sanctum
    const relicData = DISCOVERY_BY_ID['surya_astrolabe'];
    if (relicData) {
      this.relicParticles = this.add.particles(relicData.x, relicData.y - 78, 'temple', {
        frame: 'mote',
        speed: { min: 10, max: 28 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 1500,
        frequency: 160,
        quantity: 1
      }).setDepth(depthFor(relicData.y, true) + 2);
      const relic = this.interactableById['surya_astrolabe'];
      this.world.attachInterior(relic.sprite, relic.halo, this.relicParticles);
      if (relic.collected) this.relicParticles.stop();
    }

    // Player (a saved position inside masonry or forest falls back to the courtyard)
    const { x: savedX, y: savedY } = this.gameState.player;
    const sealedIn = !this.gameState.puzzle.solved && this.isSanctumPosition(savedX, savedY);
    const validSpot = !sealedIn && !isTerrainBlocked(savedX, savedY);
    this.player = new Player(
      this,
      validSpot ? savedX : WORLD_CONFIG.spawnX,
      validSpot ? savedY : WORLD_CONFIG.spawnY,
      this.gameState.player.facing
    );
    this.physics.add.collider(this.player.sprite, this.world.solidGroup);
    this.player.inside = this.world.updateInterior(this.player.sprite.x, this.player.sprite.y, true);

    // Camera
    this.cameras.main.setBounds(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12, 0, 30);
    fitCameraZoom(this);
    this.cameras.main.fadeIn(300, 20, 14, 9);

    // Floating sunlit dust motes
    this.dustEmitter = this.add.particles(0, 0, 'temple', {
      frame: 'mote',
      x: { min: 150, max: WORLD_CONFIG.width - 150 },
      y: { min: 150, max: WORLD_CONFIG.height - 150 },
      lifespan: 5200,
      speedY: { min: -12, max: -4 },
      speedX: { min: -5, max: 5 },
      scale: { start: 0.65, end: 0.08 },
      alpha: { start: 0.42, end: 0 },
      frequency: 60,
      quantity: 1
    }).setDepth(DEPTH.particles);

    // Leaves drifting across the current view
    this.leafEmitter = this.add.particles(0, 0, 'temple', {
      frame: 'leaf_fx',
      x: { min: -420, max: 520 },
      y: { min: -300, max: 60 },
      lifespan: 5200,
      speedX: { min: -26, max: -8 },
      speedY: { min: 12, max: 24 },
      rotate: { start: 0, end: 300 },
      alpha: { start: 0.9, end: 0 },
      frequency: 620,
      quantity: 1
    }).setDepth(DEPTH.particles);
    this.leafEmitter.startFollow(this.player.sprite);

    // State tracking for HUD refresh
    this.currentLocation = getLocationAt(this.player.sprite.x, this.player.sprite.y);
    this.nearbyInteractable = null;
    this.lastHudSignature = '';
    this.lastMinimapAt = 0;
    this.puzzleSelection = [];
    this.puzzleFeedback = null;

    // Bind input & mobile controls
    this.bindKeyboardInputs();
    this.ui.bindMobileHandlers(
      (vx, vy) => this.player?.setJoystickVector(vx, vy),
      () => this.handleInteractAction()
    );

    // Save on page hide/unload so position persists across refresh
    this.beforeUnloadHandler = () => this.persistState(false);
    window.addEventListener('beforeunload', this.beforeUnloadHandler);

    // Auto-save position gently every 12 seconds if anything moved
    this.autoSaveTimer = this.time.addEvent({
      delay: 12000,
      loop: true,
      callback: () => this.persistState(false)
    });

    if (this.settings.musicEnabled) {
      audioSystem.startAmbientMusic();
    }

    this.refreshHUD(true);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
  }

  spawnInteractables() {
    for (const disc of DISCOVERIES) {
      const entity = new Interactable(this, disc, {
        radius: 72,
        discovered: this.inventory.hasDiscovered(disc.id),
        collected: this.inventory.hasCollected(disc.id)
      });
      this.interactables.push(entity);
      this.interactableById[disc.id] = entity;

      // Landmarks are solid; pedestals under collectibles belong to the world layout
      const base = { pillar_inscription: [62, 24], yaksha_statue: [108, 34], stepwell_shrine: [88, 26] }[disc.id];
      if (base) {
        const zone = this.add.zone(disc.x, disc.y - base[1] / 2 - 2, base[0], base[1]);
        this.physics.add.existing(zone, true);
        this.world.solidGroup.add(zone);
      }
    }

    // Puzzle Stone Mechanism
    const mech = new Interactable(this, MECHANISMS.sun_mechanism, {
      radius: 72,
      discovered: this.gameState.puzzle.solved
    });
    this.interactables.push(mech);
    this.interactableById[MECHANISMS.sun_mechanism.id] = mech;

    // Hint-giving scenery
    for (const spot of Object.values(LORE_SPOTS)) {
      const entity = new Interactable(this, spot, { radius: 72 });
      this.interactables.push(entity);
      this.interactableById[spot.id] = entity;
    }

    // Sealed Doorway Prompt Target
    const doorPrompt = new Interactable(this, MECHANISMS.sealed_doorway, {
      discovered: this.gameState.puzzle.solved
    });
    this.interactables.push(doorPrompt);
    this.interactableById[MECHANISMS.sealed_doorway.id] = doorPrompt;
  }

  isSanctumPosition(x, y) {
    return x > 985 && x < 1315 && y > 600 && y < DOOR.y;
  }

  bindKeyboardInputs() {
    const kb = this.input.keyboard;
    this.onKeyDown = (event) => {
      if (event.repeat) return;
      const code = event.code;

      if (code === 'Escape') {
        event.preventDefault();
        if (this.ui.hasOpenModal()) {
          this.ui.closeModal();
          this.refreshHUD(true);
        } else {
          this.openPauseMenu();
        }
        return;
      }

      if (code === 'KeyI') {
        if (!this.ui.hasOpenModal()) {
          this.openInventory();
        } else if (this.ui.activeModal === 'inventory') {
          this.ui.closeModal();
          this.refreshHUD(true);
        }
        return;
      }

      if (code === 'KeyJ') {
        if (!this.ui.hasOpenModal()) {
          this.openJournal();
        } else if (this.ui.activeModal === 'journal') {
          this.ui.closeModal();
          this.refreshHUD(true);
        }
        return;
      }

      if (code === 'KeyE' && !this.ui.hasOpenModal()) {
        this.handleInteractAction();
      }
    };

    kb.on('keydown', this.onKeyDown);
  }

  update() {
    if (!this.player) return;

    const modalOpen = this.ui.hasOpenModal();
    this.player.inside = this.world.updateInterior(this.player.sprite.x, this.player.sprite.y);
    this.player.update(modalOpen);

    if (modalOpen) return;

    // Check zone transitions
    const loc = getLocationAt(this.player.sprite.x, this.player.sprite.y);
    if (loc.id !== this.currentLocation.id) {
      this.currentLocation = loc;
      const newlyUnlocked = this.journal.unlockLocation(loc.id);
      if (newlyUnlocked) {
        this.ui.showToast(`Location Discovered: ${loc.name}`, loc.subtitle);
        this.persistState(false);
      }
      this.refreshHUD(true);
    }

    // Find closest interactable within range
    let closest = null;
    let closestDist = Infinity;
    for (const item of this.interactables) {
      // Skip doorway prompt once chamber is already open
      if (item.id === 'sealed_doorway' && this.gameState.puzzle.solved) continue;
      // Skip already collected items so player isn't prompted on empty ground
      if (item.collected) continue;

      const d = item.distanceTo(this.player.sprite.x, this.player.sprite.y);
      if (d <= item.radius && d < closestDist) {
        closest = item;
        closestDist = d;
      }
    }

    const prevId = this.nearbyInteractable?.id || null;
    const nextId = closest?.id || null;
    this.nearbyInteractable = closest;

    if (prevId !== nextId) {
      this.refreshHUD(true);
    }

    const now = this.time.now;
    if (now - this.lastMinimapAt > 120) {
      this.lastMinimapAt = now;
      this.syncMinimap();
    }
  }

  syncMinimap() {
    if (!this.player?.sprite) return;
    const markers = DISCOVERIES.map((d) => ({
      x: d.x,
      y: d.y,
      hidden: this.inventory.hasDiscovered(d.id),
      color: d.id === 'surya_astrolabe' ? '#ffe98a' : '#f0b83f',
      radius: d.id === 'surya_astrolabe' ? 4 : 3.4
    }));
    if (!this.gameState.puzzle.solved) {
      markers.push({
        x: MECHANISMS.sun_mechanism.x,
        y: MECHANISMS.sun_mechanism.y,
        hidden: false,
        color: '#63d8e0',
        radius: 3.8
      });
    }
    this.ui.drawMinimap({
      worldWidth: WORLD_CONFIG.width,
      worldHeight: WORLD_CONFIG.height,
      playerX: this.player.sprite.x,
      playerY: this.player.sprite.y,
      markers
    });
  }

  handleInteractAction() {
    if (this.ui.hasOpenModal()) return;
    if (!this.nearbyInteractable) {
      this.ui.showHint('Nothing within reach. Follow the gold marks on the minimap.');
      return;
    }
    this.player.stop();

    const target = this.nearbyInteractable.config;
    if (target.kind === 'mechanism') {
      audioSystem.playClick();
      this.openPuzzle();
      return;
    }

    if (target.kind === 'lore') {
      audioSystem.playInscription();
      this.ui.showToast(target.name, target.loreText, 5200);
      return;
    }

    if (target.kind === 'doorway') {
      audioSystem.playClick();
      if (!this.gameState.puzzle.solved) {
        this.ui.showToast(
          'Sealed Sanctum Doorway',
          'Massive sandstone slabs bar entry. Inspect the golden sun-wheel dial beside the steps.'
        );
      } else {
        this.ui.showToast('Sanctum Unsealed', 'Step inside to explore the Concealed Surya Chamber.');
      }
      return;
    }

    this.inspectDiscovery(target);
  }

  inspectDiscovery(discovery) {
    if (discovery.requiresPuzzleSolved && !this.gameState.puzzle.solved) {
      audioSystem.playPuzzleError();
      this.ui.showToast(
        'Sanctum Still Sealed',
        'Solve the Sun Temple Dial Lock outside the entrance before claiming The Sun Relic.'
      );
      return;
    }

    const isNewDiscovery = this.inventory.markDiscovered(discovery.id);
    const newlyCollected = discovery.collectible ? this.inventory.collectArtifact(discovery.id) : false;
    const xpAwarded = isNewDiscovery ? discovery.xp : 0;

    if (isNewDiscovery) {
      if (discovery.kind === 'inscription') {
        audioSystem.playInscription();
      } else {
        audioSystem.playDiscovery();
      }
      const levelResult = this.progression.addXp(xpAwarded);
      this.journal.recordDiscoveryEntry(discovery);
      this.spawnDiscoveryBurst(discovery.x, discovery.y - (discovery.lift || 30) - 16);

      if (levelResult.leveledUp) {
        this.ui.showToast(
          `Explorer Level ${levelResult.level}!`,
          `Rank achieved: ${levelResult.rankTitle}`
        );
      }
    } else {
      audioSystem.playClick();
    }

    // Update world object appearance
    const entity = this.interactableById[discovery.id];
    entity?.setDiscovered(true, this.inventory.hasCollected(discovery.id));
    if (discovery.id === 'surya_astrolabe') this.relicParticles?.stop();

    // Evaluate quests cleanly (only awards once)
    const completedQuests = this.evaluateAndRewardQuests();
    const finishedExpedition = completedQuests.some((q) => q.id === 'quest_5');

    this.persistState(false);
    this.refreshHUD(true);

    this.ui.showDiscoveryModal({
      discovery,
      isNewDiscovery,
      newlyCollected,
      xpAwarded,
      onClose: () => {
        this.refreshHUD(true);
        if (finishedExpedition) {
          this.showExpeditionComplete();
        }
      }
    });
  }

  evaluateAndRewardQuests() {
    const completedQuests = this.questSystem.evaluateQuests();
    for (const quest of completedQuests) {
      const levelRes = this.progression.addXp(quest.xpReward);
      audioSystem.playQuestComplete();
      this.ui.showToast(`Quest Completed: ${quest.title}`, `+${quest.xpReward} XP earned`);
      if (levelRes.leveledUp) {
        this.ui.showToast(`Explorer Level ${levelRes.level}!`, `Rank: ${levelRes.rankTitle}`);
      }
    }
    return completedQuests;
  }

  openPuzzle() {
    this.puzzleSelection = [];
    this.puzzleFeedback = null;
    this.renderPuzzle();
  }

  renderPuzzle() {
    const hasInscriptionClue = this.gameState.examinedInscriptions.includes('pillar_inscription');
    this.ui.showPuzzleModal({
      selectedSequence: this.puzzleSelection,
      solved: this.gameState.puzzle.solved,
      feedback: this.puzzleFeedback,
      hasInscriptionClue,
      onSelectSymbol: (symId) => {
        if (this.gameState.puzzle.solved || this.puzzleSelection.length >= 3) return;
        audioSystem.playClick();
        this.puzzleSelection = [...this.puzzleSelection, symId];
        this.puzzleFeedback = null;
        this.renderPuzzle();
      },
      onClear: () => {
        audioSystem.playClick();
        this.puzzleSelection = [];
        this.puzzleFeedback = null;
        this.renderPuzzle();
      },
      onSubmit: () => {
        if (this.gameState.puzzle.solved || this.puzzleSelection.length < 3) return;
        this.gameState.puzzle.attempts += 1;

        const solution = CHAMBER_PUZZLE_CONFIG.solution;
        let exactMatches = 0;
        for (let i = 0; i < 3; i++) {
          if (this.puzzleSelection[i] === solution[i]) exactMatches += 1;
        }

        if (exactMatches === 3) {
          this.gameState.puzzle.solved = true;
          this.puzzleFeedback = {
            type: 'success',
            message:
              'Deep within the sandstone wall, counterweights shift—the temple doorway grinds open!'
          };
          this.world.unlockChamber();
          this.interactableById['sun_mechanism']?.setDiscovered(true, false);
          this.progression.addXp(CHAMBER_PUZZLE_CONFIG.xpReward);
          audioSystem.playChamberUnlock();
          this.cameras.main.flash(450, 244, 212, 130);
          this.spawnDiscoveryBurst(DOOR.x, DOOR.y - 40);
          this.evaluateAndRewardQuests();
          this.persistState(false);
          this.refreshHUD(true);
          this.renderPuzzle();
        } else {
          audioSystem.playPuzzleError();
          this.puzzleFeedback = {
            type: 'error',
            message:
              exactMatches === 0
                ? 'The stone rings lock without turning. None of those emblems match their sacred position.'
                : `${exactMatches} of 3 ring(s) aligned correctly, yet the mechanism resists. Re-check the order described on the Pillar Inscription.`
          };
          this.puzzleSelection = [];
          this.persistState(false);
          this.renderPuzzle();
        }
      },
      onClose: () => {
        this.refreshHUD(true);
      }
    });
  }

  openInventory() {
    audioSystem.playClick();
    this.player.stop();
    this.ui.showInventoryModal({
      items: this.inventory.getAllCollectiblesWithStatus(),
      discoveryProgress: this.inventory.getDiscoveryProgress(),
      onClose: () => this.refreshHUD(true)
    });
  }

  openJournal() {
    audioSystem.playClick();
    this.player.stop();
    this.ui.showJournalModal({
      journalData: this.journal.getJournalData(),
      quests: this.questSystem.getAllQuestsWithStatus(),
      onClose: () => this.refreshHUD(true)
    });
  }

  openPauseMenu() {
    audioSystem.playClick();
    this.player.stop();
    this.ui.showPauseModal({
      onResume: () => this.refreshHUD(true),
      onSave: () => {
        const ok = this.persistState(true);
        if (ok) audioSystem.playDiscovery();
      },
      onSettings: () => this.openInGameSettings(),
      onRequestReset: () => {
        this.ui.showConfirmModal({
          title: 'Reset Expedition Progress?',
          message: 'This will erase your current expedition save and restart Suryagarh from the beginning.',
          confirmLabel: 'Reset & Restart',
          danger: true,
          onConfirm: () => {
            SaveSystem.clearSave();
            const fresh = createInitialGameState();
            SaveSystem.saveGame(fresh);
            this.scene.restart({ gameState: fresh });
          },
          onCancel: () => this.openPauseMenu()
        });
      },
      onReturnMenu: () => {
        this.persistState(false);
        this.ui.closeModal();
        this.scene.start('MenuScene');
      }
    });
  }

  openInGameSettings() {
    this.ui.showSettingsModal({
      settings: this.settings,
      isInGame: true,
      onToggleSetting: (key) => {
        this.settings[key] = !this.settings[key];
        SaveSystem.saveSettings(this.settings);
        audioSystem.applySettings(this.settings);
        if (this.settings.musicEnabled) audioSystem.startAmbientMusic();
        audioSystem.playClick();
        this.openInGameSettings();
      },
      onChangeMobileMode: (mode) => {
        this.settings.showMobileControls = mode;
        SaveSystem.saveSettings(this.settings);
        this.refreshHUD(true);
      },
      onRequestReset: null,
      onClose: () => this.openPauseMenu()
    });
  }

  showExpeditionComplete() {
    this.ui.showExpeditionCompleteModal({
      progression: this.progression.getProgressInfo(),
      discoveryProgress: this.inventory.getDiscoveryProgress(),
      onKeepExploring: () => this.refreshHUD(true),
      onReturnMenu: () => {
        this.persistState(false);
        this.scene.start('MenuScene');
      }
    });
  }

  spawnDiscoveryBurst(x, y) {
    const burst = this.add.particles(x, y, 'temple', {
      frame: 'mote',
      speed: { min: 35, max: 110 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 750,
      quantity: 18,
      emitting: false
    }).setDepth(DEPTH.particles + 1);
    burst.explode(18);
    this.time.delayedCall(850, () => burst.destroy());
  }

  persistState(showFeedback = false) {
    if (this.player?.sprite) {
      this.gameState.player = {
        x: Math.round(this.player.sprite.x),
        y: Math.round(this.player.sprite.y),
        facing: this.player.facing
      };
    }
    const ok = SaveSystem.saveGame(this.gameState);
    if (showFeedback) {
      this.ui.showToast(
        ok ? 'Progress Saved' : 'Save Unavailable',
        ok ? 'Your expedition state is stored safely in this browser.' : 'Browser localStorage is unavailable.'
      );
    }
    return ok;
  }

  refreshHUD(force = false) {
    const disc = this.inventory.getDiscoveryProgress();
    const activeQuest = this.questSystem.getActiveQuest();
    const prog = this.progression.getProgressInfo();
    const nearby = this.nearbyInteractable ? this.nearbyInteractable.config : null;
    const sig = `${this.currentLocation.id}|${this.gameState.health}/${this.gameState.maxHealth}|${prog.xp}|${disc.discovered}|${disc.collectedCount}|${activeQuest?.id}:${activeQuest?.current}|${nearby?.id}|${this.settings.showMobileControls}`;

    if (!force && sig === this.lastHudSignature) return;
    this.lastHudSignature = sig;

    this.ui.updateHUD(
      {
        locationName: this.currentLocation.name,
        health: this.gameState.health,
        maxHealth: this.gameState.maxHealth,
        progression: prog,
        discoveryProgress: disc,
        activeQuest,
        nearbyInteractable: nearby,
        onOpenInventory: () => this.openInventory(),
        onOpenJournal: () => this.openJournal(),
        onOpenPause: () => this.openPauseMenu(),
        onInteract: () => this.handleInteractAction()
      },
      this.settings.showMobileControls
    );
    this.syncMinimap();
  }

  cleanup() {
    if (this.onKeyDown && this.input?.keyboard) {
      this.input.keyboard.off('keydown', this.onKeyDown);
    }
    if (this.beforeUnloadHandler) {
      window.removeEventListener('beforeunload', this.beforeUnloadHandler);
    }
    this.autoSaveTimer?.remove(false);
    this.player?.destroy();
    this.interactables.forEach((item) => item.destroy());
    this.ui?.clearGameplayUI();
  }
}
