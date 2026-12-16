import { getIconSvg } from './icons.js';

export function renderGameHUD(container, data) {
  const {
    locationName,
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

  const questBlock = activeQuest
    ? `
      <div class="quest-tracker-label">Active Expedition Quest</div>
      <div class="quest-tracker-title">${escapeHtml(activeQuest.title)}</div>
      <div class="quest-tracker-desc">${escapeHtml(activeQuest.description)}</div>
      <div class="quest-tracker-progress">${escapeHtml(activeQuest.objectiveText)} (${activeQuest.current}/${activeQuest.targetCount})</div>
    `
    : `
      <div class="quest-tracker-label">Expedition Complete</div>
      <div class="quest-tracker-title">Suryagarh Sanctuary Uncovered</div>
      <div class="quest-tracker-desc">All five expedition quests are complete. Keep exploring for remaining discoveries!</div>
    `;

  const promptHtml = nearbyInteractable
    ? `
      <button type="button" class="hud-prompt interactive-ui fade-in" id="hud-interact-prompt">
        <span class="key-badge">E</span>
        <span>Inspect ${escapeHtml(nearbyInteractable.shortLabel || nearbyInteractable.name)}</span>
      </button>
    `
    : '';

  const mobileHtml = showMobileControls
    ? `
      <div class="mobile-controls" id="mobile-controls">
        <div class="joystick-zone" id="mobile-joystick" aria-label="Movement Joystick">
          <div class="joystick-knob" id="mobile-joystick-knob"></div>
        </div>
        <button
          type="button"
          class="mobile-interact-btn ${nearbyInteractable ? '' : 'dimmed'}"
          id="mobile-interact-btn"
          ${nearbyInteractable ? '' : 'aria-disabled="true"'}
        >
          INSPECT
        </button>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="hud-root">
      <div class="hud-top-left">
        <div class="hud-card">
          <div class="hud-location-row">
            <span class="hud-location-name">${escapeHtml(locationName)}</span>
            <span class="hud-level-pill">Lv. ${progression.level} · ${progression.xp} XP</span>
          </div>
          <div class="hud-xp-bar" title="${escapeHtml(progression.rankTitle)}">
            <div class="hud-xp-fill" style="width: ${progression.percent}%"></div>
          </div>
          <div class="hud-discovery-row">
            <span>Discoveries: <strong>${discoveryProgress.discovered} of ${discoveryProgress.total}</strong></span>
            <span>Artifacts: <strong>${discoveryProgress.collectedCount}/${discoveryProgress.totalCollectibles}</strong></span>
          </div>
        </div>

        <div class="hud-card quest-tracker">
          ${questBlock}
        </div>
      </div>

      <div class="hud-top-right">
        <button type="button" class="icon-btn" id="btn-hud-inventory" title="Open Inventory (I)">
          <span class="key-badge">I</span>
          <span>Inventory (${discoveryProgress.collectedCount}/${discoveryProgress.totalCollectibles})</span>
        </button>
        <button type="button" class="icon-btn" id="btn-hud-journal" title="Open Discovery Journal (J)">
          <span class="key-badge">J</span>
          <span>Journal</span>
        </button>
        <button type="button" class="icon-btn" id="btn-hud-pause" title="Pause & Settings (Esc)">
          <span class="key-badge">Esc</span>
          <span>Menu</span>
        </button>
      </div>

      ${promptHtml}
      ${mobileHtml}

      <div class="hud-controls-hint">WASD / Arrows: Move · E: Inspect · I: Inventory · J: Journal · Esc: Pause</div>
    </div>
  `;

  container.querySelector('#btn-hud-inventory')?.addEventListener('click', onOpenInventory);
  container.querySelector('#btn-hud-journal')?.addEventListener('click', onOpenJournal);
  container.querySelector('#btn-hud-pause')?.addEventListener('click', onOpenPause);
  container.querySelector('#hud-interact-prompt')?.addEventListener('click', onInteract);
  container.querySelector('#mobile-interact-btn')?.addEventListener('click', onInteract);
}

export function renderMainMenu(container, { hasSave, onNewGame, onContinue, onSettings, onCredits }) {
  container.innerHTML = `
    <div class="menu-screen fade-in">
      <div class="menu-card">
        <div class="menu-emblem">${getIconSvg('emblem')}</div>
        <h1 class="menu-title">ECHOES OF TIME</h1>
        <p class="menu-tagline">Explore. Discover. Uncover.</p>
        <div class="menu-location-tag">Expedition I: Suryagarh Sandstone Sanctuary</div>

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
