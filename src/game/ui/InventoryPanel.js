import { escapeHtml } from './GameHUD.js';
import { getIconSvg } from './icons.js';

export function renderInventoryPanel(container, { items, discoveryProgress, onClose }) {
  const cardsHtml = items
    .map((item) => {
      if (!item.collected) {
        return `
          <div class="artifact-card locked">
            <div class="artifact-card-head">
              <div class="artifact-thumb">${getIconSvg('emblem')}</div>
              <div>
                <div class="artifact-name">Undiscovered Artifact</div>
                <div class="artifact-loc">Region: ${escapeHtml(item.locationName)}</div>
              </div>
            </div>
            <div class="artifact-desc">Explore the sanctuary ruins to uncover and catalog this artifact.</div>
          </div>
        `;
      }

      const classBadge =
        item.classification === 'Historical Inspiration'
          ? '<span class="badge badge-historical">Historical Fact</span>'
          : '<span class="badge badge-fictional">Story Lore</span>';

      return `
        <div class="artifact-card collected">
          <div class="artifact-card-head">
            <div class="artifact-thumb">${getIconSvg(item.iconKey)}</div>
            <div>
              <div class="artifact-name">${escapeHtml(item.name)}</div>
              <div class="artifact-loc">${escapeHtml(item.locationName)}</div>
            </div>
          </div>
          <div class="badge-row">${classBadge}</div>
          <div class="artifact-desc">${escapeHtml(item.description)}</div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="modal-backdrop fade-in" id="inventory-backdrop">
      <div class="modal-panel wide" role="dialog" aria-modal="true" aria-label="Explorer Inventory">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">Field Satchel & Artifacts</h2>
            <p class="modal-subtitle">
              Collected ${discoveryProgress.collectedCount} of ${discoveryProgress.totalCollectibles} artifacts · Overall Discoveries: ${discoveryProgress.discovered} of ${discoveryProgress.total}
            </p>
          </div>
          <button type="button" class="btn btn-sm" id="inv-close-btn">Close (Esc)</button>
        </div>
        <div class="modal-body">
          <div class="inventory-grid">
            ${cardsHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#inv-close-btn')?.addEventListener('click', onClose);
  container.querySelector('#inventory-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'inventory-backdrop') onClose();
  });
}
