export const PUZZLE_SYMBOLS = [
  {
    id: 'sun',
    name: 'Rising Sun',
    sanskrit: 'Surya',
    hintTag: 'Dawn & Awakening'
  },
  {
    id: 'river',
    name: 'Flowing River',
    sanskrit: 'Nadi',
    hintTag: 'Sustenance & Valley'
  },
  {
    id: 'lotus',
    name: 'Blooming Lotus',
    sanskrit: 'Padma',
    hintTag: 'Stillness & Wisdom'
  },
  {
    id: 'wheel',
    name: 'Solar Wheel',
    sanskrit: 'Chakra',
    hintTag: 'Turning Seasons'
  },
  {
    id: 'moon',
    name: 'Crescent Moon',
    sanskrit: 'Chandra',
    hintTag: 'Night Sky'
  }
];

export const CHAMBER_PUZZLE_CONFIG = {
  id: 'western_sanctum_lock',
  title: 'Sanctum Dial Mechanism',
  prompt:
    'Three weathered stone rings await alignment. Select three emblems in the sacred sequence carved on the sanctuary pillar.',
  solution: ['sun', 'river', 'lotus'],
  xpReward: 100
};
