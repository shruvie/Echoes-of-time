export const QUESTS = [
  {
    id: 'quest_1',
    order: 1,
    title: 'A Forgotten Place',
    description: 'Explore the sandstone ruins of Suryagarh and examine your first point of interest.',
    objectiveText: 'Discover 1 point of interest',
    xpReward: 50,
    targetCount: 1,
    type: 'discover_any'
  },
  {
    id: 'quest_2',
    order: 2,
    title: 'Traces of the Past',
    description: 'Search the courtyard, ruined pavilion, and sacred grove to collect three distinct artifacts.',
    objectiveText: 'Collect 3 artifacts',
    xpReward: 90,
    targetCount: 3,
    type: 'collect_artifacts'
  },
  {
    id: 'quest_3',
    order: 3,
    title: 'The Ancient Inscription',
    description: 'Head to the Northern Pillar Terrace and investigate the Brahmi-inspired inscription for clues.',
    objectiveText: 'Examine the Edict Pillar Inscription',
    xpReward: 80,
    targetCount: 1,
    type: 'inspect_inscription',
    targetId: 'pillar_inscription'
  },
  {
    id: 'quest_4',
    order: 4,
    title: 'The Hidden Chamber',
    description: 'Use the inscription’s symbol sequence on the Western Sanctum stone mechanism to unseal the hidden chamber.',
    objectiveText: 'Solve the Stone Dial Mechanism',
    xpReward: 120,
    targetCount: 1,
    type: 'solve_puzzle'
  },
  {
    id: 'quest_5',
    order: 5,
    title: 'Echoes of a Lost Story',
    description: 'Step inside the Concealed Surya Chamber and uncover the relic waiting at its heart.',
    objectiveText: 'Discover the Surya Copper-Plate & Astrolabe',
    xpReward: 180,
    targetCount: 1,
    type: 'discover_target',
    targetId: 'surya_astrolabe'
  }
];
