import { CHAMBER_PUZZLE_CONFIG, PUZZLE_SYMBOLS } from '../data/puzzle.js';
import { escapeHtml } from './GameHUD.js';
import { getIconSvg } from './icons.js';

export function renderPuzzlePanel(
  container,
  {
    selectedSequence,
    solved,
    feedback,
    hasInscriptionClue,
    onSelectSymbol,
    onClear,
    onSubmit,
    onClose
  }
) {
  const symbolById = Object.fromEntries(PUZZLE_SYMBOLS.map((s) => [s.id, s]));

  const slotsHtml = [0, 1, 2]
    .map((idx) => {
      const symId = selectedSequence[idx];
      const sym = symId ? symbolById[symId] : null;
      return `
        <div class="puzzle-slot ${sym ? 'filled' : ''}">
          ${
            sym
              ? `${getIconSvg(sym.id)}<span style="font-size:0.78rem;font-weight:700">${escapeHtml(sym.name)}</span>`
              : `<span style="font-size:0.78rem;color:#b68d5c">Ring ${idx + 1}</span>`
          }
        </div>
      `;
    })
    .join('');

  const symbolsHtml = PUZZLE_SYMBOLS.map(
    (sym) => `
      <button
        type="button"
        class="symbol-btn"
        data-symbol="${sym.id}"
        ${solved || selectedSequence.length >= 3 ? 'disabled' : ''}
      >
        ${getIconSvg(sym.id)}
        <strong style="font-size:0.84rem">${escapeHtml(sym.name)}</strong>
        <span style="font-size:0.72rem;color:#dcc39a">${escapeHtml(sym.sanskrit)}</span>
      </button>
    `
  ).join('');

  const clueReminder = hasInscriptionClue
    ? `<div class="puzzle-feedback hint"><strong>Journal Clue:</strong> "First honor the Rising Sun; second trace the Flowing River; third rest within the Blooming Lotus."</div>`
    : `<div class="puzzle-feedback hint"><strong>Tip:</strong> If you are unsure of the sequence, investigate the Edict Pillar on the Northern Terrace first.</div>`;

  const feedbackHtml = feedback
    ? `<div class="puzzle-feedback ${feedback.type}">${escapeHtml(feedback.message)}</div>`
    : '';

  container.innerHTML = `
    <div class="modal-backdrop fade-in" id="puzzle-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Sanctum Dial Mechanism">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">${escapeHtml(CHAMBER_PUZZLE_CONFIG.title)}</h2>
            <p class="modal-subtitle">Western Sanctum Stone Lock</p>
          </div>
          <button type="button" class="btn btn-sm" id="puzzle-close-btn">Close (Esc)</button>
        </div>

        <div class="modal-body">
          <p>${escapeHtml(CHAMBER_PUZZLE_CONFIG.prompt)}</p>

          <div class="puzzle-slots">${slotsHtml}</div>

          <div style="font-size:0.82rem;color:#dcc39a;margin-top:8px;">Select carved emblems in sequence:</div>
          <div class="puzzle-symbols">${symbolsHtml}</div>

          ${feedbackHtml}
          ${clueReminder}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn" id="puzzle-clear-btn" ${solved || selectedSequence.length === 0 ? 'disabled' : ''}>
            Reset Rings
          </button>
          <button type="button" class="btn btn-primary" id="puzzle-submit-btn" ${solved || selectedSequence.length < 3 ? 'disabled' : ''}>
            ${solved ? 'Sanctum Unsealed' : 'Align Mechanism'}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.symbol-btn').forEach((btn) => {
    btn.addEventListener('click', () => onSelectSymbol(btn.dataset.symbol));
  });
  container.querySelector('#puzzle-clear-btn')?.addEventListener('click', onClear);
  container.querySelector('#puzzle-submit-btn')?.addEventListener('click', onSubmit);
  container.querySelector('#puzzle-close-btn')?.addEventListener('click', onClose);
  container.querySelector('#puzzle-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'puzzle-backdrop') onClose();
  });
}
