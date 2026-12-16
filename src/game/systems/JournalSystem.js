import { DISCOVERY_BY_ID } from '../data/artifacts.js';
import { LOCATIONS } from '../data/locations.js';
import { QUESTS } from '../data/quests.js';

export class JournalSystem {
  constructor(state) {
    this.state = state;
  }

  unlockLocation(locationId) {
    if (!locationId || !LOCATIONS[locationId]) return false;
    if (!this.state.unlockedLocations.includes(locationId)) {
      this.state.unlockedLocations.push(locationId);
      return true;
    }
    return false;
  }

  recordInscription(id) {
    if (!this.state.examinedInscriptions.includes(id)) {
      this.state.examinedInscriptions.push(id);
    }
  }

  recordClue(clueId, title, text, sourceName) {
    if (!this.state.cluesFound.some((c) => c.id === clueId)) {
      this.state.cluesFound.push({
        id: clueId,
        title,
        text,
        sourceName
      });
      return true;
    }
    return false;
  }

  recordDiscoveryEntry(discovery) {
    if (!discovery) return;
    if (!this.state.journalNotes.some((n) => n.id === discovery.id)) {
      this.state.journalNotes.push({
        id: discovery.id,
        title: discovery.name,
        kind: discovery.kind,
        locationName: discovery.locationName,
        classification: discovery.classification,
        summary: discovery.description,
        historicalNote: discovery.journalNote
      });
    }
    if (discovery.kind === 'inscription') {
      this.recordInscription(discovery.id);
    }
    if (discovery.clueText) {
      this.recordClue(
        `clue_${discovery.id}`,
        discovery.name,
        discovery.clueText,
        discovery.locationName
      );
    }
  }

  getJournalData() {
    const discoveries = this.state.discoveredIds
      .map((id) => DISCOVERY_BY_ID[id])
      .filter(Boolean);

    const inscriptions = discoveries.filter(
      (d) => d.kind === 'inscription' || d.kind === 'landmark'
    );

    const locations = this.state.unlockedLocations
      .map((id) => LOCATIONS[id])
      .filter(Boolean);

    const completedQuests = QUESTS.filter((q) =>
      this.state.completedQuestIds.includes(q.id)
    );

    return {
      discoveries,
      inscriptions,
      clues: this.state.cluesFound,
      locations,
      completedQuests,
      puzzleSolved: this.state.puzzle.solved
    };
  }
}
