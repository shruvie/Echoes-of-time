export const WORLD_CONFIG = {
  width: 2400,
  height: 1728,
  tileSize: 48,
  spawnX: 1196,
  spawnY: 1046
};

export const EXPEDITION_META = {
  id: 'lost_sun_temple',
  title: 'THE LOST SUN TEMPLE',
  bannerTitle: 'The Lost Sun Temple',
  subtitle: 'Expedition I: The Lost Sun Temple'
};

export const LOCATIONS = {
  southern_gate: {
    id: 'southern_gate',
    name: 'Outer Temple Courtyard',
    subtitle: 'Weathered sandstone approach to the Lost Sun Temple',
    bounds: { x: 780, y: 900, w: 820, h: 420 },
    historicalContext:
      'Early Indian temple complexes typically oriented gateways toward cardinal directions, welcoming travelers along stone-paved approach paths.',
    storyLore:
      'Sunlit flagstones and fallen pillars mark the outer threshold of the Lost Sun Temple, hidden for centuries beneath encroaching forest.'
  },
  expedition_camp: {
    id: 'expedition_camp',
    name: 'Abandoned Expedition Camp',
    subtitle: 'Weathered canvas tent, field notes & glowing lanterns',
    bounds: { x: 690, y: 950, w: 370, h: 290 },
    historicalContext:
      'Early 20th-century archaeological surveys across central India relied on portable canvas camps, hand-drawn site plans, and kerosene lanterns.',
    storyLore:
      'Dr. Kavita Rao’s 1924 field tent still stands beside a cold campfire ring, crates, and a parchment map pointing toward the temple inscriptions.'
  },
  eastern_pavilion: {
    id: 'eastern_pavilion',
    name: 'Eastern Excavation Trench',
    subtitle: 'Roped dig site & buried carved sun-disc',
    bounds: { x: 1236, y: 1076, w: 300, h: 200 },
    historicalContext:
      'Stratified excavation pits with grid ropes allow archaeologists to document buried architectural reliefs without disturbing surrounding masonry.',
    storyLore:
      'Shovels, pickaxes, and wooden crates surround a half-uncovered solar wheel buried beneath centuries of silt.'
  },
  central_mandapa: {
    id: 'central_mandapa',
    name: 'Central Mandapa Courtyard',
    subtitle: 'Heart of the sunken sandstone sanctuary',
    bounds: { x: 250, y: 900, w: 540, h: 370 },
    historicalContext:
      'Gupta-era and early medieval mandapas featured raised plinths, carved sandstone pillars, and central solar motifs aligned with seasonal equinoxes.',
    storyLore:
      'Moss creeps across the worn flagstones, yet the carved stone rosette at the courtyard center still catches the afternoon sun.'
  },
  pillar_terrace: {
    id: 'pillar_terrace',
    name: 'Pillar Inscription Terrace',
    subtitle: 'Northern sandstone dais & edict column',
    bounds: { x: 250, y: 290, w: 540, h: 360 },
    historicalContext:
      'Monolithic polished sandstone pillars bearing Brahmi edicts date back to the Mauryan period (3rd century BCE), inspiring centuries of commemorative stambhas.',
    storyLore:
      'A tall sandstone stambha rises between flickering stone braziers, its weathered script revealing the sequence that unseals the Sun Temple.'
  },
  surya_kund: {
    id: 'surya_kund',
    name: 'Waterfall Stream & Surya Kund',
    subtitle: 'Cascading forest stream, wooden bridge & stepped basin',
    bounds: { x: 1680, y: 310, w: 560, h: 390 },
    historicalContext:
      'Stepped kunds—like those at Modhera and Chand Baori—stored rainwater and channeled forest streams for ritual cleansing beside sacred shrines.',
    storyLore:
      'Clear mountain water spills over mossy sandstone ledges beneath a sturdy wooden rope bridge leading toward the sacred grove.'
  },
  banyan_grove: {
    id: 'banyan_grove',
    name: 'Sacred Banyan Grove',
    subtitle: 'Shaded eastern sanctuary beneath ancient roots',
    bounds: { x: 1716, y: 860, w: 560, h: 420 },
    historicalContext:
      'Banyan (Ficus benghalensis) and neem groves were traditionally protected as sacred commons adjoining village shrines and water reservoirs.',
    storyLore:
      'Golden light filters through ancient canopy leaves, illuminating carved stones half-buried in soft loam.'
  },
  western_sanctum: {
    id: 'western_sanctum',
    name: 'Lost Sun Temple Entrance',
    subtitle: 'Carved sandstone gateway, guardian relief & dial lock',
    bounds: { x: 1010, y: 896, w: 370, h: 106 },
    historicalContext:
      'Indian temple entrances (toranas and garbhagriha thresholds) paired guardian reliefs and stone steps with deeply carved geometric masonry.',
    storyLore:
      'Flickering fire braziers guard the sealed temple steps while a silent sandstone guardian looks out beside the rotating dial mechanism.'
  },
  hidden_chamber: {
    id: 'hidden_chamber',
    name: 'Inner Sun Sanctum',
    subtitle: 'Sealed vault housing The Sun Relic',
    bounds: { x: 1015, y: 610, w: 270, h: 284 },
    historicalContext:
      'Inner sanctums preserved sacred cosmological emblems, astronomical instruments, and royal grants away from weather and intrusion.',
    storyLore:
      'Bathed in warm golden light inside the temple’s hidden chamber, The Sun Relic rests atop an intricately carved sandstone pedestal.'
  }
};

// Nested areas first: the camp, trench and temple steps all sit inside the outer courtyard
const LOOKUP_ORDER = [
  'hidden_chamber', 'western_sanctum', 'expedition_camp', 'eastern_pavilion', 'southern_gate',
  'central_mandapa', 'pillar_terrace', 'surya_kund', 'banyan_grove'
];

export function getLocationAt(x, y) {
  for (const id of LOOKUP_ORDER) {
    const loc = LOCATIONS[id];
    const { bounds } = loc;
    if (
      x >= bounds.x &&
      x <= bounds.x + bounds.w &&
      y >= bounds.y &&
      y <= bounds.y + bounds.h
    ) {
      return loc;
    }
  }
  return {
    id: 'ruined_grounds',
    name: 'Lost Sun Temple Grounds',
    subtitle: 'Sunlit sandstone ruins & dense forest paths',
    historicalContext:
      'Across northern and central India, abandoned sandstone temples often blended into surrounding forest while preserving stratified clues of multiple eras.',
    storyLore:
      'Warm breezes stir the wild grass and forest mist between fallen masonry blocks.'
  };
}
