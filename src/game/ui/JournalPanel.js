import { escapeHtml } from './GameHUD.js';

export function renderJournalPanel(container, { journalData, quests, activeTab = 'discoveries', onTabChange, onClose }) {
  const tabs = [
    { id: 'discoveries', label: `Discoveries (${journalData.discoveries.length})` },
    { id: 'clues', label: `Inscriptions & Clues (${journalData.clues.length + journalData.inscriptions.length})` },
    { id: 'quests', label: `Quests (${journalData.completedQuests.length}/${quests.length})` },
    { id: 'locations', label: `Locations (${journalData.locations.length})` }
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="journal-tab ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">${escapeHtml(t.label)}</button>`
    )
    .join('');

  let bodyHtml = '';

  if (activeTab === 'discoveries') {
    if (journalData.discoveries.length === 0) {
      bodyHtml = `<p>Your field journal is blank. Approach carved stones, ruins, and artifacts across Suryagarh and press <strong>E</strong> to record your first discovery.</p>`;
    } else {
      bodyHtml = journalData.discoveries
        .map(
          (d) => `
          <div class="journal-entry">
            <div class="journal-entry-head">
              <span class="journal-entry-title">${escapeHtml(d.name)}</span>
              <span class="journal-entry-meta">${escapeHtml(d.locationName)} · ${escapeHtml(d.classification)}</span>
            </div>
            <div class="journal-entry-body">${escapeHtml(d.whyInteresting)}</div>
            <div class="journal-fact-note">${escapeHtml(d.journalNote)}</div>
          </div>`
        )
        .join('');
    }
  } else if (activeTab === 'clues') {
    const clueEntries = journalData.clues
      .map(
        (c) => `
        <div class="journal-entry">
          <div class="journal-entry-head">
            <span class="journal-entry-title">Clue: ${escapeHtml(c.title)}</span>
            <span class="journal-entry-meta">${escapeHtml(c.sourceName)}</span>
          </div>
          <div class="journal-entry-body"><em>${escapeHtml(c.text)}</em></div>
        </div>`
      )
      .join('');

    const inscriptionEntries = journalData.inscriptions
      .map(
        (ins) => `
        <div class="journal-entry">
          <div class="journal-entry-head">
            <span class="journal-entry-title">${escapeHtml(ins.name)}</span>
            <span class="journal-entry-meta">${escapeHtml(ins.locationName)}</span>
          </div>
          <div class="journal-entry-body">${escapeHtml(ins.description)}</div>
          <div class="journal-fact-note">${escapeHtml(ins.journalNote)}</div>
        </div>`
      )
      .join('');

    bodyHtml =
      clueEntries || inscriptionEntries
        ? clueEntries + inscriptionEntries
        : `<p>No inscriptions or puzzle clues recorded yet. Seek the Northern Pillar Terrace or the Eastern Pavilion.</p>`;
  } else if (activeTab === 'quests') {
    bodyHtml = quests
      .map(
        (q) => `
        <div class="journal-entry">
          <div class="journal-entry-head">
            <span class="journal-entry-title">${q.completed ? '[Completed] ' : ''}${escapeHtml(q.title)}</span>
            <span class="journal-entry-meta">${q.completed ? 'Done' : `${q.current}/${q.targetCount}`} · +${q.xpReward} XP</span>
          </div>
          <div class="journal-entry-body">${escapeHtml(q.description)}</div>
        </div>`
      )
      .join('');
  } else if (activeTab === 'locations') {
    bodyHtml = journalData.locations
      .map(
        (loc) => `
        <div class="journal-entry">
          <div class="journal-entry-head">
            <span class="journal-entry-title">${escapeHtml(loc.name)}</span>
            <span class="journal-entry-meta">${escapeHtml(loc.subtitle)}</span>
          </div>
          <div class="journal-entry-body">${escapeHtml(loc.storyLore)}</div>
          <div class="journal-fact-note"><strong>Historical Context:</strong> ${escapeHtml(loc.historicalContext)}</div>
        </div>`
      )
      .join('');
  }

  container.innerHTML = `
    <div class="modal-backdrop fade-in" id="journal-backdrop">
      <div class="modal-panel wide journal-panel" role="dialog" aria-modal="true" aria-label="Discovery Journal">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">Explorer’s Field Journal</h2>
            <p class="modal-subtitle">Suryagarh Archaeological Survey · Historical Facts & Expedition Notes</p>
          </div>
          <button type="button" class="btn btn-sm" id="journal-close-btn">Close (Esc)</button>
        </div>
        <div class="journal-tabs">${tabsHtml}</div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;

  container.querySelectorAll('.journal-tab').forEach((btn) => {
    btn.addEventListener('click', () => onTabChange(btn.dataset.tab));
  });
  container.querySelector('#journal-close-btn')?.addEventListener('click', onClose);
  container.querySelector('#journal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'journal-backdrop') onClose();
  });
}
