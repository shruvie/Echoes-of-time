import { COLLECTIBLE_ARTIFACTS, DISCOVERY_BY_ID, TOTAL_DISCOVERIES } from '../data/artifacts.js';

export class InventorySystem {
  constructor(state) {
    this.state = state;
  }

  hasDiscovered(id) {
    return this.state.discoveredIds.includes(id);
  }

  hasCollected(id) {
    return this.state.collectedArtifactIds.includes(id);
  }

  markDiscovered(id) {
    if (!this.state.discoveredIds.includes(id)) {
      this.state.discoveredIds.push(id);
      return true;
    }
    return false;
  }

  collectArtifact(id) {
    const item = DISCOVERY_BY_ID[id];
    if (!item || !item.collectible) return false;
    if (this.hasCollected(id)) return false;
    this.state.collectedArtifactIds.push(id);
    return true;
  }

  getCollectedArtifacts() {
    return COLLECTIBLE_ARTIFACTS.filter((item) => this.hasCollected(item.id));
  }

  getAllCollectiblesWithStatus() {
    return COLLECTIBLE_ARTIFACTS.map((item) => ({
      ...item,
      collected: this.hasCollected(item.id)
    }));
  }

  getDiscoveryProgress() {
    const discoveredCount = this.state.discoveredIds.filter((id) => {
      const entry = DISCOVERY_BY_ID[id];
      return entry && entry.countsTowardDiscovery;
    }).length;
    return {
      discovered: discoveredCount,
      total: TOTAL_DISCOVERIES,
      collectedCount: this.state.collectedArtifactIds.length,
      totalCollectibles: COLLECTIBLE_ARTIFACTS.length
    };
  }
}
