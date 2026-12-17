import { WORLD_CONFIG } from '../data/locations.js';

const SAVE_KEY = 'echoes_of_time_save_v1';
// Bumped when landmark coordinates move; older saves keep all progress but respawn at the courtyard
const WORLD_LAYOUT = 2;
const SETTINGS_KEY = 'echoes_of_time_settings_v1';

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicEnabled: true,
  showMobileControls: 'auto' // 'auto' | 'on' | 'off'
};

export function createInitialGameState() {
  return {
    version: 1,
    worldLayout: WORLD_LAYOUT,
    savedAt: null,
    player: {
      x: WORLD_CONFIG.spawnX,
      y: WORLD_CONFIG.spawnY,
      facing: 'down'
    },
    xp: 0,
    level: 1,
    health: 10,
    maxHealth: 10,
    discoveredIds: [],
    collectedArtifactIds: [],
    examinedInscriptions: [],
    cluesFound: [],
    unlockedLocations: ['southern_gate'],
    completedQuestIds: [],
    puzzle: {
      solved: false,
      attempts: 0
    },
    journalNotes: []
  };
}

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__eot_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeArray(val) {
  return Array.isArray(val) ? [...new Set(val.filter((item) => typeof item === 'string'))] : [];
}

function normalizeState(raw) {
  const base = createInitialGameState();
  if (!raw || typeof raw !== 'object') return base;

  const px = Number(raw.player?.x);
  const py = Number(raw.player?.y);
  const sameLayout = raw.worldLayout === WORLD_LAYOUT;
  const validX = sameLayout && Number.isFinite(px) && px >= 40 && px <= WORLD_CONFIG.width - 40 ? px : base.player.x;
  const validY = sameLayout && Number.isFinite(py) && py >= 40 && py <= WORLD_CONFIG.height - 40 ? py : base.player.y;
  const validFacing = ['up', 'down', 'left', 'right'].includes(raw.player?.facing)
    ? raw.player.facing
    : 'down';

  const xp = Number.isFinite(Number(raw.xp)) && Number(raw.xp) >= 0 ? Math.floor(Number(raw.xp)) : 0;
  const level = Number.isFinite(Number(raw.level)) && Number(raw.level) >= 1 ? Math.floor(Number(raw.level)) : 1;
  const maxHealth = Number.isFinite(Number(raw.maxHealth)) && Number(raw.maxHealth) > 0 ? Math.floor(Number(raw.maxHealth)) : 10;
  const health = Number.isFinite(Number(raw.health))
    ? Math.max(0, Math.min(maxHealth, Math.floor(Number(raw.health))))
    : maxHealth;

  return {
    version: 1,
    worldLayout: WORLD_LAYOUT,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : null,
    player: {
      x: validX,
      y: validY,
      facing: validFacing
    },
    xp,
    level,
    health,
    maxHealth,
    discoveredIds: sanitizeArray(raw.discoveredIds),
    collectedArtifactIds: sanitizeArray(raw.collectedArtifactIds),
    examinedInscriptions: sanitizeArray(raw.examinedInscriptions),
    cluesFound: Array.isArray(raw.cluesFound) ? raw.cluesFound.filter((c) => c && typeof c.id === 'string') : [],
    unlockedLocations: sanitizeArray(raw.unlockedLocations).length
      ? sanitizeArray(raw.unlockedLocations)
      : ['southern_gate'],
    completedQuestIds: sanitizeArray(raw.completedQuestIds),
    puzzle: {
      solved: Boolean(raw.puzzle?.solved),
      attempts: Number.isFinite(Number(raw.puzzle?.attempts)) ? Math.max(0, Number(raw.puzzle.attempts)) : 0
    },
    journalNotes: Array.isArray(raw.journalNotes) ? raw.journalNotes.filter((n) => n && typeof n.id === 'string') : []
  };
}

export const SaveSystem = {
  hasSave() {
    const storage = getStorage();
    if (!storage) return false;
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && typeof parsed === 'object');
    } catch {
      return false;
    }
  },

  loadGame() {
    const storage = getStorage();
    if (!storage) return createInitialGameState();
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (!raw) return createInitialGameState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return createInitialGameState();
    }
  },

  saveGame(state) {
    const storage = getStorage();
    const payload = {
      ...normalizeState(state),
      savedAt: new Date().toISOString()
    };
    if (!storage) return false;
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  },

  clearSave() {
    const storage = getStorage();
    if (!storage) return false;
    try {
      storage.removeItem(SAVE_KEY);
      return true;
    } catch {
      return false;
    }
  },

  loadSettings() {
    const storage = getStorage();
    if (!storage) return { ...DEFAULT_SETTINGS };
    try {
      const raw = storage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        soundEnabled: parsed.soundEnabled !== false,
        musicEnabled: parsed.musicEnabled !== false,
        showMobileControls: ['auto', 'on', 'off'].includes(parsed.showMobileControls)
          ? parsed.showMobileControls
          : 'auto'
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings) {
    const storage = getStorage();
    if (!storage) return false;
    try {
      storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch {
      return false;
    }
  }
};
