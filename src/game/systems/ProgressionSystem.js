// XP curve & explorer rank helper

const LEVEL_THRESHOLDS = [0, 100, 240, 420, 650, 920];

const RANK_TITLES = [
  'Apprentice Surveyor',
  'Field Chronicler',
  'Ruin Cartographer',
  'Epigraphy Scholar',
  'Keeper of Echoes',
  'Master Archaeologist'
];

export class ProgressionSystem {
  constructor(state) {
    this.state = state;
    this.syncLevel();
  }

  getLevelForXp(xp) {
    let level = 1;
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      if (xp >= LEVEL_THRESHOLDS[i]) {
        level = i + 1;
      }
    }
    return level;
  }

  syncLevel() {
    this.state.level = this.getLevelForXp(this.state.xp);
    return this.state.level;
  }

  addXp(amount) {
    if (!amount || amount <= 0) return { leveledUp: false, level: this.state.level, xp: this.state.xp };
    const previousLevel = this.state.level;
    this.state.xp += amount;
    const newLevel = this.syncLevel();
    return {
      leveledUp: newLevel > previousLevel,
      level: newLevel,
      xp: this.state.xp,
      rankTitle: this.getRankTitle()
    };
  }

  getRankTitle() {
    const idx = Math.min(this.state.level - 1, RANK_TITLES.length - 1);
    return RANK_TITLES[idx];
  }

  getProgressInfo() {
    const level = this.state.level;
    const currentFloor = LEVEL_THRESHOLDS[level - 1] ?? 0;
    const nextTarget = LEVEL_THRESHOLDS[level] ?? null;
    if (!nextTarget) {
      return {
        level,
        xp: this.state.xp,
        rankTitle: this.getRankTitle(),
        percent: 100,
        nextXpRemaining: 0
      };
    }
    const span = nextTarget - currentFloor;
    const gained = this.state.xp - currentFloor;
    const percent = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
    return {
      level,
      xp: this.state.xp,
      rankTitle: this.getRankTitle(),
      percent,
      nextXpRemaining: Math.max(0, nextTarget - this.state.xp)
    };
  }
}
