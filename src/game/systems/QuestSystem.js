import { QUESTS } from '../data/quests.js';
import { DISCOVERY_BY_ID } from '../data/artifacts.js';

export class QuestSystem {
  constructor(state) {
    this.state = state;
  }

  isCompleted(questId) {
    return this.state.completedQuestIds.includes(questId);
  }

  getQuestProgress(quest) {
    switch (quest.type) {
      case 'discover_any': {
        const count = this.state.discoveredIds.filter((id) => DISCOVERY_BY_ID[id]?.countsTowardDiscovery).length;
        return Math.min(count, quest.targetCount);
      }
      case 'collect_artifacts': {
        return Math.min(this.state.collectedArtifactIds.length, quest.targetCount);
      }
      case 'inspect_inscription': {
        return this.state.examinedInscriptions.includes(quest.targetId) ? 1 : 0;
      }
      case 'solve_puzzle': {
        return this.state.puzzle.solved ? 1 : 0;
      }
      case 'discover_target': {
        return this.state.discoveredIds.includes(quest.targetId) ? 1 : 0;
      }
      default:
        return 0;
    }
  }

  getActiveQuest() {
    for (const quest of QUESTS) {
      if (!this.isCompleted(quest.id)) {
        const current = this.getQuestProgress(quest);
        return {
          ...quest,
          current,
          isReady: current >= quest.targetCount
        };
      }
    }
    return null;
  }

  getAllQuestsWithStatus() {
    return QUESTS.map((quest) => {
      const completed = this.isCompleted(quest.id);
      const current = completed ? quest.targetCount : this.getQuestProgress(quest);
      return {
        ...quest,
        completed,
        current
      };
    });
  }

  /**
   * Checks all quests in order and completes any whose real conditions are met.
   * Returns newly completed quests so caller can award XP & notify once.
   */
  evaluateQuests() {
    const newlyCompleted = [];
    for (const quest of QUESTS) {
      if (this.isCompleted(quest.id)) continue;
      const progress = this.getQuestProgress(quest);
      if (progress >= quest.targetCount) {
        this.state.completedQuestIds.push(quest.id);
        newlyCompleted.push(quest);
      }
    }
    return newlyCompleted;
  }
}
