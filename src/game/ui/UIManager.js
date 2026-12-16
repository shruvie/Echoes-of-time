import { escapeHtml, renderGameHUD, renderMainMenu } from './GameHUD.js';
import { renderInventoryPanel } from './InventoryPanel.js';
import { renderJournalPanel } from './JournalPanel.js';
import { renderPuzzlePanel } from './PuzzlePanel.js';
import { getIconSvg } from './icons.js';

export class UIManager {
  constructor(rootElement) {
    this.root = rootElement;
    this.root.innerHTML = `
      <div id="menu-layer"></div>
      <div id="hud-layer"></div>
      <div id="mobile-layer"></div>
      <div id="modal-layer"></div>
      <div id="toast-layer" class="toast-stack"></div>
    `;

    this.menuLayer = this.root.querySelector('#menu-layer');
    this.hudLayer = this.root.querySelector('#hud-layer');
    this.mobileLayer = this.root.querySelector('#mobile-layer');
    this.modalLayer = this.root.querySelector('#modal-layer');
    this.toastLayer = this.root.querySelector('#toast-layer');

    this.activeModal = null;
    this.joystickVectorCallback = null;
    this.mobileInteractCallback = null;
    this.joystickMounted = false;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 820);
  }

  hasOpenModal() {
    return Boolean(this.activeModal);
  }

  clearAll() {
    this.menuLayer.innerHTML = '';
    this.clearGameplayUI();
  }

  clearGameplayUI() {
    this.hudLayer.innerHTML = '';
    this.mobileLayer.innerHTML = '';
    this.modalLayer.innerHTML = '';
    this.activeModal = null;
    this.joystickMounted = false;
  }

  closeModal() {
    this.modalLayer.innerHTML = '';
    this.activeModal = null;
  }

  shouldShowMobile(settingMode) {
    if (settingMode === 'on') return true;
    if (settingMode === 'off') return false;
    return this.isTouchDevice;
  }

  showToast(title, body = '', durationMs = 3400) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `
      <div class="toast-title">${escapeHtml(title)}</div>
      ${body ? `<div class="toast-body">${escapeHtml(body)}</div>` : ''}
    `;
    this.toastLayer.appendChild(el);
    window.setTimeout(() => {
      el.style.transition = 'opacity 260ms ease';
      el.style.opacity = '0';
      window.setTimeout(() => el.remove(), 280);
    }, durationMs);
  }

  showMainMenu(options) {
    this.hudLayer.innerHTML = '';
    this.mobileLayer.innerHTML = '';
    this.joystickMounted = false;
    this.closeModal();
    renderMainMenu(this.menuLayer, options);
  }

  hideMainMenu() {
    this.menuLayer.innerHTML = '';
  }

  updateHUD(data, mobileSettingMode) {
    const showMobile = this.shouldShowMobile(mobileSettingMode);
    // Render HUD without mobile controls inside hudLayer; manage mobileLayer persistently
    renderGameHUD(this.hudLayer, {
      ...data,
      showMobileControls: false
    });

    if (showMobile) {
      if (!this.joystickMounted) {
        this.mountMobileControls();
      }
      const btn = this.mobileLayer.querySelector('#mobile-interact-btn');
      if (btn) {
        btn.classList.toggle('dimmed', !data.nearbyInteractable);
        btn.setAttribute('aria-disabled', data.nearbyInteractable ? 'false' : 'true');
      }
    } else if (this.joystickMounted) {
      this.mobileLayer.innerHTML = '';
      this.joystickMounted = false;
      this.joystickVectorCallback?.(0, 0);
    }
  }

  bindMobileHandlers(onJoystickVector, onInteract) {
    this.joystickVectorCallback = onJoystickVector;
    this.mobileInteractCallback = onInteract;
  }

  mountMobileControls() {
    this.mobileLayer.innerHTML = `
      <div class="mobile-controls">
        <div class="joystick-zone" id="mobile-joystick" aria-label="Movement Joystick">
          <div class="joystick-knob" id="mobile-joystick-knob"></div>
        </div>
        <button type="button" class="mobile-interact-btn dimmed" id="mobile-interact-btn">
          INSPECT
        </button>
      </div>
    `;
    this.joystickMounted = true;

    const zone = this.mobileLayer.querySelector('#mobile-joystick');
    const knob = this.mobileLayer.querySelector('#mobile-joystick-knob');
    const interactBtn = this.mobileLayer.querySelector('#mobile-interact-btn');

    let activePointerId = null;
    const maxRadius = 38;

    const resetStick = () => {
      activePointerId = null;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
      this.joystickVectorCallback?.(0, 0);
    };

    const updateStick = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joystickVectorCallback?.(dx / maxRadius, dy / maxRadius);
    };

    zone?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activePointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });

    zone?.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });

    zone?.addEventListener('pointerup', (e) => {
      if (e.pointerId === activePointerId) resetStick();
    });
    zone?.addEventListener('pointercancel', resetStick);

    interactBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      this.mobileInteractCallback?.();
    });
  }

  showDiscoveryModal({ discovery, isNewDiscovery, newlyCollected, xpAwarded, onClose }) {
    this.activeModal = 'discovery';
    const classBadge =
      discovery.classification === 'Historical Inspiration'
        ? '<span class="badge badge-historical">Historical Inspiration</span>'
        : '<span class="badge badge-fictional">Fictional Narrative</span>';

    const statusBadge = discovery.collectible
      ? `<span class="badge badge-collectible">${newlyCollected ? 'Added to Inventory' : 'In Inventory'}</span>`
      : `<span class="badge badge-fictional">${discovery.kind === 'inscription' ? 'Inscription Recorded' : 'Landmark Logged'}</span>`;

    const xpBadge =
      xpAwarded > 0
        ? `<span class="badge badge-xp">+${xpAwarded} Discovery XP</span>`
        : `<span class="badge" style="border:1px solid rgba(255,255,255,0.2)">Already Examined</span>`;

    const clueBlock = discovery.clueText
      ? `<div class="clue-highlight">${escapeHtml(discovery.clueText)}</div>`
      : '';

    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="discovery-backdrop">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(discovery.name)}">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">${escapeHtml(discovery.name)}</h2>
              <p class="modal-subtitle">Discovered at ${escapeHtml(discovery.locationName)}</p>
            </div>
            <button type="button" class="btn btn-sm" id="disc-close-top">Close</button>
          </div>
          <div class="modal-body">
            <div class="discovery-hero">
              <div class="discovery-icon-frame">${getIconSvg(discovery.iconKey)}</div>
              <div>
                <div class="badge-row">
                  ${classBadge}
                  ${statusBadge}
                  ${xpBadge}
                </div>
                <p>${escapeHtml(discovery.description)}</p>
              </div>
            </div>

            <div class="info-box">
              <div class="info-box-label">Why It Is Significant</div>
              <div>${escapeHtml(discovery.whyInteresting)}</div>
            </div>

            ${clueBlock}

            <div class="info-box" style="border-left-color: #75a46c;">
              <div class="info-box-label" style="color: #9ed090;">${
                discovery.classification === 'Historical Inspiration'
                  ? 'Real-World Historical Context'
                  : 'Expedition Context'
              }</div>
              <div>${escapeHtml(discovery.journalNote)}</div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="disc-continue-btn">
              ${isNewDiscovery ? 'Record in Journal & Continue' : 'Continue Exploring'}
            </button>
          </div>
        </div>
      </div>
    `;

    const closeHandler = () => {
      this.closeModal();
      onClose?.();
    };
    this.modalLayer.querySelector('#disc-close-top')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#disc-continue-btn')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#discovery-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'discovery-backdrop') closeHandler();
    });
  }

  showInventoryModal(options) {
    this.activeModal = 'inventory';
    renderInventoryPanel(this.modalLayer, {
      ...options,
      onClose: () => {
        this.closeModal();
        options.onClose?.();
      }
    });
  }

  showJournalModal(options) {
    this.activeModal = 'journal';
    const renderTab = (tab) => {
      renderJournalPanel(this.modalLayer, {
        ...options,
        activeTab: tab,
        onTabChange: (nextTab) => renderTab(nextTab),
        onClose: () => {
          this.closeModal();
          options.onClose?.();
        }
      });
    };
    renderTab(options.activeTab || 'discoveries');
  }

  showPuzzleModal(options) {
    this.activeModal = 'puzzle';
    renderPuzzlePanel(this.modalLayer, {
      ...options,
      onClose: () => {
        this.closeModal();
        options.onClose?.();
      }
    });
  }

  showSettingsModal({ settings, isInGame, onToggleSetting, onChangeMobileMode, onClose, onRequestReset }) {
    this.activeModal = 'settings';
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="settings-backdrop">
        <div class="modal-panel narrow" role="dialog" aria-modal="true" aria-label="Settings">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Settings</h2>
              <p class="modal-subtitle">Audio, controls & local save management</p>
            </div>
            <button type="button" class="btn btn-sm" id="settings-close-btn">Close</button>
          </div>
          <div class="modal-body">
            <div class="setting-row">
              <div>
                <strong>Sound Effects</strong>
                <div style="font-size:0.8rem;color:#dcc39a">Discovery chimes & mechanism feedback</div>
              </div>
              <button type="button" class="toggle-switch ${settings.soundEnabled ? 'on' : ''}" id="toggle-sound" aria-label="Toggle Sound Effects"></button>
            </div>

            <div class="setting-row">
              <div>
                <strong>Ambient Music</strong>
                <div style="font-size:0.8rem;color:#dcc39a">Gentle sanctuary acoustic drone</div>
              </div>
              <button type="button" class="toggle-switch ${settings.musicEnabled ? 'on' : ''}" id="toggle-music" aria-label="Toggle Music"></button>
            </div>

            <div class="setting-row">
              <div>
                <strong>Touch Controls</strong>
                <div style="font-size:0.8rem;color:#dcc39a">Virtual joystick & inspect button</div>
              </div>
              <select id="select-mobile-mode" class="btn btn-sm" style="background:#261a10">
                <option value="auto" ${settings.showMobileControls === 'auto' ? 'selected' : ''}>Auto</option>
                <option value="on" ${settings.showMobileControls === 'on' ? 'selected' : ''}>Always On</option>
                <option value="off" ${settings.showMobileControls === 'off' ? 'selected' : ''}>Off</option>
              </select>
            </div>

            ${
              onRequestReset
                ? `
              <div class="setting-row" style="padding-top:16px">
                <div>
                  <strong>Reset Expedition Data</strong>
                  <div style="font-size:0.8rem;color:#dcc39a">Clear saved progress from this browser</div>
                </div>
                <button type="button" class="btn btn-danger btn-sm" id="btn-reset-progress">Reset Progress</button>
              </div>`
                : ''
            }
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="settings-done-btn">${isInGame ? 'Back' : 'Done'}</button>
          </div>
        </div>
      </div>
    `;

    const closeHandler = () => {
      this.closeModal();
      onClose?.();
    };
    this.modalLayer.querySelector('#settings-close-btn')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#settings-done-btn')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#settings-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'settings-backdrop') closeHandler();
    });

    this.modalLayer.querySelector('#toggle-sound')?.addEventListener('click', () => {
      onToggleSetting('soundEnabled');
    });
    this.modalLayer.querySelector('#toggle-music')?.addEventListener('click', () => {
      onToggleSetting('musicEnabled');
    });
    this.modalLayer.querySelector('#select-mobile-mode')?.addEventListener('change', (e) => {
      onChangeMobileMode(e.target.value);
    });
    this.modalLayer.querySelector('#btn-reset-progress')?.addEventListener('click', () => {
      onRequestReset();
    });
  }

  showPauseModal({ onResume, onSave, onSettings, onReturnMenu, onRequestReset }) {
    this.activeModal = 'pause';
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="pause-backdrop">
        <div class="modal-panel narrow" role="dialog" aria-modal="true" aria-label="Pause Menu">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Expedition Paused</h2>
              <p class="modal-subtitle">Suryagarh Sandstone Sanctuary</p>
            </div>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-primary" id="pause-resume-btn">Resume Exploration</button>
            <button type="button" class="btn" id="pause-save-btn">Save Progress</button>
            <button type="button" class="btn" id="pause-settings-btn">Settings</button>
            <button type="button" class="btn btn-danger" id="pause-reset-btn">Reset Progress</button>
            <button type="button" class="btn" id="pause-menu-btn">Return to Main Menu</button>
          </div>
        </div>
      </div>
    `;

    this.modalLayer.querySelector('#pause-resume-btn')?.addEventListener('click', () => {
      this.closeModal();
      onResume?.();
    });
    this.modalLayer.querySelector('#pause-save-btn')?.addEventListener('click', onSave);
    this.modalLayer.querySelector('#pause-settings-btn')?.addEventListener('click', onSettings);
    this.modalLayer.querySelector('#pause-reset-btn')?.addEventListener('click', onRequestReset);
    this.modalLayer.querySelector('#pause-menu-btn')?.addEventListener('click', onReturnMenu);
  }

  showConfirmModal({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
    this.activeModal = 'confirm';
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="confirm-backdrop">
        <div class="modal-panel narrow" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="modal-header">
            <h2 class="modal-title">${escapeHtml(title)}</h2>
          </div>
          <div class="modal-body">
            <p>${escapeHtml(message)}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" id="confirm-cancel-btn">Cancel</button>
            <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok-btn">${escapeHtml(confirmLabel)}</button>
          </div>
        </div>
      </div>
    `;

    this.modalLayer.querySelector('#confirm-cancel-btn')?.addEventListener('click', () => {
      this.closeModal();
      onCancel?.();
    });
    this.modalLayer.querySelector('#confirm-ok-btn')?.addEventListener('click', () => {
      this.closeModal();
      onConfirm?.();
    });
  }

  showCreditsModal({ onClose }) {
    this.activeModal = 'credits';
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="credits-backdrop">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Credits and Historical Notes">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Credits & Historical Grounding</h2>
              <p class="modal-subtitle">Echoes of Time — Expedition I</p>
            </div>
            <button type="button" class="btn btn-sm" id="credits-close-btn">Close</button>
          </div>
          <div class="modal-body">
            <p style="margin-bottom:12px;">
              <strong>Echoes of Time</strong> is a peaceful 2D historical exploration adventure built with Phaser 3, JavaScript (ES Modules), Vite, and custom procedural pixel-art and vector assets.
            </p>
            <div class="info-box" style="border-left-color:#75a46c;">
              <div class="info-box-label" style="color:#9ed090;">Historical Inspiration vs. Fiction</div>
              <p>
                <strong>Suryagarh Sanctuary</strong> is a fictional archaeological site created for this expedition. However, its architectural and material discoveries draw from real South Asian heritage:
              </p>
              <ul style="margin:8px 0 0 18px;font-size:0.88rem;line-height:1.55;">
                <li>Indus Valley fired steatite seals (c. 2600–1900 BCE)</li>
                <li>Mauryan & post-Mauryan Yaksha sculptures and Brahmi stone pillar edicts</li>
                <li>Red Polished Ware trade pottery (early centuries CE)</li>
                <li>Bharhut/Sanchi carved lotus medallions and stepped rainwater Kunds</li>
                <li>Classical Indian Yantraraja astrolabes and Tamrapatra copper-plate charters</li>
              </ul>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="credits-done-btn">Back to Menu</button>
          </div>
        </div>
      </div>
    `;

    const closeHandler = () => {
      this.closeModal();
      onClose?.();
    };
    this.modalLayer.querySelector('#credits-close-btn')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#credits-done-btn')?.addEventListener('click', closeHandler);
    this.modalLayer.querySelector('#credits-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'credits-backdrop') closeHandler();
    });
  }

  showExpeditionCompleteModal({ progression, discoveryProgress, onKeepExploring, onReturnMenu }) {
    this.activeModal = 'complete';
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop fade-in" id="complete-backdrop">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Expedition Complete">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Expedition I Complete!</h2>
              <p class="modal-subtitle">Echoes of a Lost Story — Uncovered</p>
            </div>
          </div>
          <div class="modal-body">
            <div class="discovery-hero">
              <div class="discovery-icon-frame">${getIconSvg('surya_astrolabe')}</div>
              <div>
                <p>
                  You unsealed the <strong>Concealed Surya Chamber</strong> and recovered the copper-plate charter and solar astrolabe of Suryagarh—preserving the story of a peaceful community of ancient astronomers.
                </p>
                <div class="badge-row" style="margin-top:10px;">
                  <span class="badge badge-xp">Explorer Level ${progression.level} (${progression.xp} XP)</span>
                  <span class="badge badge-historical">${discoveryProgress.discovered} of ${discoveryProgress.total} Discoveries</span>
                </div>
              </div>
            </div>
            <div class="info-box">
              <div class="info-box-label">What Lies Ahead</div>
              <p>Your progress has been saved. You can keep exploring Suryagarh to find any remaining artifacts and journal notes, or return to the Main Menu.</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" id="comp-menu-btn">Main Menu</button>
            <button type="button" class="btn btn-primary" id="comp-explore-btn">Keep Exploring</button>
          </div>
        </div>
      </div>
    `;

    this.modalLayer.querySelector('#comp-explore-btn')?.addEventListener('click', () => {
      this.closeModal();
      onKeepExploring?.();
    });
    this.modalLayer.querySelector('#comp-menu-btn')?.addEventListener('click', () => {
      this.closeModal();
      onReturnMenu?.();
    });
  }
}
