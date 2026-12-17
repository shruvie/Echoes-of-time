import { escapeHtml, renderGameHUD, renderMainMenu } from './GameHUD.js';
import { renderInventoryPanel } from './InventoryPanel.js';
import { renderJournalPanel } from './JournalPanel.js';
import { renderPuzzlePanel } from './PuzzlePanel.js';
import { getIcon } from './icons.js';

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
    this.minimapBaseCanvas = null;
    this.lastMinimapState = null;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 820);
  }

  /** @param {HTMLCanvasElement} canvas painting of the world; @param {number} scale its px per world px */
  initMinimapBase(canvas, scale) {
    this.minimapBaseCanvas = canvas;
    this.minimapScale = scale;
  }

  /** Local map centred on the player; finds beyond its edge are pinned to the frame. */
  drawMinimap(state) {
    if (!state) return;
    this.lastMinimapState = state;
    const canvas = this.hudLayer.querySelector('#hud-minimap');
    if (!canvas || !this.minimapBaseCanvas) return;
    const ctx = canvas.getContext('2d');
    const { width: cw, height: ch } = canvas;
    const viewW = 1020;
    const viewH = (viewW * ch) / cw;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const x0 = clamp(state.playerX - viewW / 2, 0, state.worldWidth - viewW);
    const y0 = clamp(state.playerY - viewH / 2, 0, state.worldHeight - viewH);
    const k = this.minimapScale;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.minimapBaseCanvas, x0 * k, y0 * k, viewW * k, viewH * k, 0, 0, cw, ch);

    const s = cw / viewW;
    const dot = (x, y, r, fill, stroke) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    };
    for (const m of state.markers || []) {
      if (m.hidden) continue;
      const mx = (m.x - x0) * s;
      const my = (m.y - y0) * s;
      const px = clamp(mx, 8, cw - 8);
      const py = clamp(my, 8, ch - 8);
      const off = px !== mx || py !== my;
      dot(px, py, off ? m.radius * 0.8 : m.radius + 1, m.color, '#1c1209');
    }
    dot((state.playerX - x0) * s, (state.playerY - y0) * s, 5, '#ffffff', '#a8322e');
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

  /** Short contextual line; repeated calls replace the previous hint instead of stacking. */
  showHint(text) {
    this.toastLayer.querySelector('.toast.hint')?.remove();
    this.showToast(text, '', 2200);
    this.toastLayer.lastElementChild.classList.add('hint');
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
    renderGameHUD(this.hudLayer, {
      ...data,
      showMobileControls: showMobile
    });
    if (this.lastMinimapState) {
      this.drawMinimap(this.lastMinimapState);
    }

    if (showMobile) {
      if (!this.joystickMounted) {
        this.mountMobileControls();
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
    const btn = (dir, dx, dy) =>
      `<button type="button" class="dpad-btn dpad-${dir}" data-dx="${dx}" data-dy="${dy}" aria-label="Move ${dir}"></button>`;
    this.mobileLayer.innerHTML = `
      <div class="dpad-cluster" id="mobile-dpad" role="group" aria-label="Directional controls">
        ${btn('up', 0, -1)}${btn('left', -1, 0)}${btn('right', 1, 0)}${btn('down', 0, 1)}
      </div>
    `;
    this.joystickMounted = true;

    const buttons = this.mobileLayer.querySelectorAll('.dpad-btn');
    buttons.forEach((btn) => {
      const dx = Number(btn.dataset.dx);
      const dy = Number(btn.dataset.dy);

      const press = (e) => {
        e.preventDefault();
        btn.classList.add('active');
        this.joystickVectorCallback?.(dx, dy);
      };
      const release = (e) => {
        e.preventDefault();
        btn.classList.remove('active');
        this.joystickVectorCallback?.(0, 0);
      };

      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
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
              <div class="discovery-icon-frame">${getIcon(discovery.iconKey)}</div>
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
                <div style="font-size:0.8rem;color:#dcc39a">On-screen directional pad</div>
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
              <strong>Echoes of Time</strong> is a peaceful 2D historical exploration adventure built with Phaser 3, JavaScript (ES Modules), Vite, and original pixel art generated for this expedition. Lettering: Kreon (SIL Open Font License).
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
              <p class="modal-subtitle">The Lost Sun Temple — Uncovered</p>
            </div>
          </div>
          <div class="modal-body">
            <div class="discovery-hero">
              <div class="discovery-icon-frame">${getIcon('surya_astrolabe')}</div>
              <div>
                <p>
                  You unsealed the <strong>Inner Sun Sanctum</strong> and collected <strong>The Sun Relic</strong>—preserving the astronomical wisdom and story of The Lost Sun Temple.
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
