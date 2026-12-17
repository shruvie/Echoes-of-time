import Phaser from 'phaser';
import { depthFor } from '../world/SuryagarhMap.js';

export class Player {
  constructor(scene, x, y, initialFacing = 'down') {
    this.scene = scene;
    this.speed = 170;
    this.facing = initialFacing;
    this.joystickVector = { x: 0, y: 0 };

    this.sprite = scene.physics.add.sprite(x, y, 'player_sheet', this.getIdleFrame(initialFacing));
    // sprite.x / sprite.y is the point between the explorer's feet (56x66 frame)
    this.sprite.setOrigin(0.5, 62 / 66);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(20, 11);
    this.sprite.body.setOffset(18, 52);

    this.shadow = scene.add.image(x, y, 'temple', 'shadow').setScale(0.42, 0.34);
    this.inside = false;
    this.syncDepth();

    this.registerAnimations(scene);
    this.setupKeys(scene);
  }

  registerAnimations(scene) {
    const dirs = [
      { key: 'down', row: 0 },
      { key: 'up', row: 1 },
      { key: 'left', row: 2 },
      { key: 'right', row: 3 }
    ];

    for (const { key, row } of dirs) {
      const animKey = `walk_${key}`;
      if (!scene.anims.exists(animKey)) {
        scene.anims.create({
          key: animKey,
          frames: [
            { key: 'player_sheet', frame: row * 3 + 1 },
            { key: 'player_sheet', frame: row * 3 + 0 },
            { key: 'player_sheet', frame: row * 3 + 2 },
            { key: 'player_sheet', frame: row * 3 + 0 }
          ],
          frameRate: 8,
          repeat: -1
        });
      }
    }
  }

  getIdleFrame(dir) {
    switch (dir) {
      case 'up':
        return 3;
      case 'left':
        return 6;
      case 'right':
        return 9;
      case 'down':
      default:
        return 0;
    }
  }

  setupKeys(scene) {
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
  }

  setJoystickVector(vx, vy) {
    this.joystickVector.x = vx;
    this.joystickVector.y = vy;
  }

  stop() {
    if (this.sprite && this.sprite.body) {
      this.sprite.body.setVelocity(0, 0);
      this.sprite.anims.stop();
      this.sprite.setFrame(this.getIdleFrame(this.facing));
    }
  }

  update(movementLocked) {
    if (movementLocked) {
      this.stop();
      return;
    }

    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1;

    // Combine with mobile joystick if active
    if (Math.abs(this.joystickVector.x) > 0.12 || Math.abs(this.joystickVector.y) > 0.12) {
      vx = this.joystickVector.x;
      vy = this.joystickVector.y;
    }

    const len = Math.hypot(vx, vy);
    if (len > 0.05) {
      const nx = vx / Math.max(1, len);
      const ny = vy / Math.max(1, len);
      this.sprite.body.setVelocity(nx * this.speed, ny * this.speed);

      if (Math.abs(nx) > Math.abs(ny)) {
        this.facing = nx < 0 ? 'left' : 'right';
      } else {
        this.facing = ny < 0 ? 'up' : 'down';
      }
      this.sprite.anims.play(`walk_${this.facing}`, true);
    } else {
      this.stop();
    }

    this.syncDepth();
  }

  /** Sort by foot position so the explorer passes behind and in front of props. */
  syncDepth() {
    const depth = depthFor(this.sprite.y, this.inside);
    this.sprite.setDepth(depth);
    this.shadow.setPosition(this.sprite.x + 2, this.sprite.y).setDepth(this.inside ? depth - 0.5 : 5);
  }

  destroy() {
    this.shadow?.destroy();
    if (this.scene?.input?.keyboard) {
      this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.D);
    }
  }
}
