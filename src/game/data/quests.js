export const QUESTS = [
  {
    id: 'quest_1',
    order: 1,
    title: 'A Forgotten Place',
    description: 'Explore the outer courtyard or abandoned camp and examine your first point of interest.',
    objectiveText: 'Discover 1 point of interest',
    xpReward: 50,
    targetCount: 1,
    type: 'discover_any'
  },
  {
    id: 'quest_2',
    order: 2,
    title: 'Traces of the Past',
    description: 'Search the courtyard, expedition camp, and sacred grove to collect three distinct artifacts.',
    objectiveText: 'Collect 3 artifacts',
    xpReward: 90,
    targetCount: 3,
    type: 'collect_artifacts'
  },
  {
    id: 'quest_3',
    order: 3,
    title: 'The Ancient Inscription',
    description: 'Investigate the Brahmi-inspired Edict Pillar on the Northern Terrace for the entrance sequence.',
    objectiveText: 'Read the Edict Pillar Inscription',
    xpReward: 80,
    targetCount: 1,
    type: 'inspect_inscription',
    targetId: 'pillar_inscription'
  },
  {
    id: 'quest_4',
    order: 4,
    title: 'The Hidden Chamber',
    description: 'Use the inscription clue on the Temple Dial Lock to unseal the Lost Sun Temple entrance.',
    objectiveText: 'Solve the Sun Temple Dial Lock',
    xpReward: 120,
    targetCount: 1,
    type: 'solve_puzzle'
  },
  {
    id: 'quest_5',
    order: 5,
    title: 'Echoes of a Lost Story',
    description: 'Enter the Inner Sun Sanctum and collect The Sun Relic from its sandstone pedestal.',
    objectiveText: 'Collect The Sun Relic',
    xpReward: 180,
    targetCount: 1,
    type: 'discover_target',
    targetId: 'surya_astrolabe'
  }
];
