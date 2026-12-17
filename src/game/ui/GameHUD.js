import { EXPEDITION_META } from '../data/locations.js';
import { getIcon } from './icons.js';

export function renderGameHUD(container, data) {
  const {
    locationName,
    health,
    maxHealth,
    progression,
    discoveryProgress,
    activeQuest,
    nearbyInteractable,
    showMobileControls,
    onOpenInventory,
    onOpenJournal,
    onOpenPause,
    onInteract
  } = data;

  const totalHearts = Math.max(1, Math.ceil(maxHealth / 2));
  const heartsHtml = Array.from({ length: totalHearts }, (_, i) => {
    const units = health - i * 2;
    return getIcon(units >= 2 ? 'heart_full' : units === 1 ? 'heart_half' : 'heart_empty');
  }).join('');
  const healthPercent = Math.max(0, Math.min(100, Math.round((health / maxHealth) * 100)));
  const allFound = discoveryProgress.discovered >= discoveryProgress.total;
  const xpTitle =
    progression.nextXpRemaining > 0
      ? `${progression.rankTitle}: ${progression.xp} XP, ${progression.nextXpRemaining} to next level`
      : `${progression.rankTitle}: ${progression.xp} XP`;

  const quest = activeQuest
    ? {
        title: activeQuest.title,
        text: activeQuest.objectiveText,
        count: `${activeQuest.current}/${activeQuest.targetCount}`
      }
    : {
        title: allFound ? 'Sanctuary Fully Explored' : 'The Sun Relic Uncovered',
        text: allFound ? 'Every discovery has been recorded.' : 'Remaining discoveries are marked on the map.',
        count: ''
      };

  const contextualHtml = nearbyInteractable
    ? `
      <div class="contextual-panel interactive-ui fade-in" id="hud-interact-prompt">
        <div class="contextual-icon">${getIcon(nearbyInteractable.iconKey)}</div>
        <div class="contextual-copy">
          <div class="contextual-title">${escapeHtml(nearbyInteractable.name)}</div>
          <div class="contextual-desc">${escapeHtml(nearbyInteractable.description)}</div>
        </div>
        <button type="button" class="gold-btn" id="btn-context-action" title="Press E">
          ${escapeHtml(nearbyInteractable.actionLabel)}
        </button>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="hud-root${nearbyInteractable ? ' has-prompt' : ''}">
      <div class="hud-top-left">
        <div class="portrait-wrap" title="${escapeHtml(xpTitle)}">
          ${getIcon('portrait')}
          <span class="portrait-level-tag">Lv. ${progression.level}</span>
        </div>
        <div class="player-vitals">
          <div class="hearts-row" role="img" aria-label="Health ${health} of ${maxHealth}">${heartsHtml}</div>
          <div class="health-bar" title="Health ${health}/${maxHealth}">
            <div class="health-track"><div class="health-fill" style="width: ${healthPercent}%"></div></div>
          </div>
          <div class="hud-stats">
            <span>${progression.xp} XP</span>
            <span>Discoveries ${discoveryProgress.discovered}/${discoveryProgress.total}</span>
          </div>
        </div>
      </div>

      <div class="hud-top-right">
        <button type="button" class="expedition-banner" id="btn-expedition-banner" title="Open Expedition Journal (J)">
          ${getIcon('compass')}
          <span>${escapeHtml(EXPEDITION_META.bannerTitle)}</span>
        </button>
        <div class="minimap-frame">
          <span class="minimap-compass-n">N</span>
          <canvas id="hud-minimap" width="204" height="180" aria-label="Map of the surrounding ruins"></canvas>
        </div>
        <div class="quest-tracker">
          <div class="quest-tracker-place">${escapeHtml(locationName)}</div>
          <div class="quest-tracker-title">${escapeHtml(quest.title)}</div>
          <div class="quest-tracker-desc">${escapeHtml(quest.text)}${quest.count ? ` <strong>${quest.count}</strong>` : ''}</div>
        </div>
      </div>

      ${contextualHtml}

      <div class="hud-action-dock">
        <div class="dock-minor">
          <button type="button" class="round-btn small" id="btn-hud-pause" title="Menu & Settings (Esc)" aria-label="Menu and settings">${getIcon('gear')}</button>
          <button type="button" class="round-btn small" id="btn-hud-journal" title="Discovery Journal (J)" aria-label="Discovery journal">${getIcon('book')}</button>
        </div>
        <div class="dock-major">
          <button type="button" class="round-btn large${nearbyInteractable ? ' ready' : ''}" id="btn-hud-interact" title="Examine (E)" aria-label="Examine">${getIcon('trowel')}</button>
          <button type="button" class="round-btn" id="btn-hud-inventory" title="Field Backpack (I)" aria-label="Field backpack">
            ${getIcon('backpack')}
            <span class="count-pill">${discoveryProgress.collectedCount}/${discoveryProgress.totalCollectibles}</span>
          </button>
        </div>
      </div>

      ${showMobileControls ? '' : '<div class="hud-controls-hint"><b>WASD</b><span>Move</span><b>E</b><span>Examine</span><b>I</b><span>Backpack</span><b>J</b><span>Journal</span><b>Esc</b><span>Menu</span></div>'}
    </div>
  `;

  const bind = (id, handler) =>
    container.querySelector(id)?.addEventListener('click', (e) => {
      e.currentTarget.blur(); // keep keyboard focus on the game
      handler();
    });
  bind('#btn-hud-inventory', onOpenInventory);
  bind('#btn-hud-journal', onOpenJournal);
  bind('#btn-expedition-banner', onOpenJournal);
  bind('#btn-hud-pause', onOpenPause);
  bind('#btn-context-action', onInteract);
  bind('#btn-hud-interact', onInteract);
}

export function renderMainMenu(container, { hasSave, onNewGame, onContinue, onSettings, onCredits }) {
  container.innerHTML = `
    <div class="menu-screen fade-in">
      <div class="menu-card">
        <div class="menu-emblem">${getIcon('emblem')}</div>
        <h1 class="menu-title">ECHOES OF TIME</h1>
        <p class="menu-tagline">Explore. Discover. Uncover.</p>
        <div class="menu-location-tag">${escapeHtml(EXPEDITION_META.subtitle)}</div>

        <div class="menu-actions">
          <button type="button" class="btn btn-primary" id="menu-play-btn">
            ${hasSave ? 'Start New Expedition' : 'Play Expedition'}
          </button>
          <button type="button" class="btn" id="menu-continue-btn" ${hasSave ? '' : 'disabled'}>
            Continue Expedition
          </button>
          <button type="button" class="btn" id="menu-settings-btn">Settings</button>
          <button type="button" class="btn" id="menu-credits-btn">Credits & Historical Notes</button>
        </div>

        <p class="menu-save-hint">
          ${hasSave ? 'Saved expedition progress detected in browser storage.' : 'No saved expedition found yet — begin your first survey.'}
        </p>
      </div>
    </div>
  `;

  container.querySelector('#menu-play-btn')?.addEventListener('click', onNewGame);
  container.querySelector('#menu-continue-btn')?.addEventListener('click', onContinue);
  container.querySelector('#menu-settings-btn')?.addEventListener('click', onSettings);
  container.querySelector('#menu-credits-btn')?.addEventListener('click', onCredits);
}

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
