export const WORLD_CONFIG = {
  width: 2400,
  height: 1728,
  tileSize: 48,
  spawnX: 1200,
  spawnY: 1440
};

export const LOCATIONS = {
  southern_gate: {
    id: 'southern_gate',
    name: 'Southern Gatehouse',
    subtitle: 'Weathered sandstone entrance to Suryagarh',
    bounds: { x: 860, y: 1200, w: 680, h: 480 },
    historicalContext:
      'Early Indian temple complexes typically oriented gateways toward cardinal directions, welcoming travelers from stone-paved approach roads.',
    storyLore:
      'Your field notes mark this collapsed torana arch as the outer threshold of Suryagarh—abandoned peacefully centuries ago after the river shifted.'
  },
  eastern_pavilion: {
    id: 'eastern_pavilion',
    name: 'Surveyor’s Ruined Pavilion',
    subtitle: 'Collapsed rest-house & 1920s dig camp',
    bounds: { x: 1620, y: 980, w: 580, h: 480 },
    historicalContext:
      'Open pillared mandapas often served pilgrims and travelling scholars as shaded rest pavilions along trade routes.',
    storyLore:
      'Broken survey stakes suggest an earlier expedition camped here in the 1920s before abandoning their search.'
  },
  central_mandapa: {
    id: 'central_mandapa',
    name: 'Central Mandapa Courtyard',
    subtitle: 'Heart of the sunken sandstone sanctuary',
    bounds: { x: 880, y: 680, w: 640, h: 460 },
    historicalContext:
      'Gupta-era and early medieval mandapas featured raised plinths, carved sandstone pillars, and central solar motifs aligned with seasonal equinoxes.',
    storyLore:
      'Moss creeps across the worn flagstones, yet the carved stone rosette at the courtyard center still catches the afternoon sun.'
  },
  pillar_terrace: {
    id: 'pillar_terrace',
    name: 'Pillar Inscription Terrace',
    subtitle: 'Northern sandstone dais & edict column',
    bounds: { x: 880, y: 200, w: 500, h: 420 },
    historicalContext:
      'Monolithic polished sandstone pillars bearing Brahmi edicts date back to the Mauryan period (3rd century BCE), inspiring centuries of commemorative stambhas.',
    storyLore:
      'A single sandstone stambha rises intact on this terrace, its weathered script whispering instructions for the western sanctum.'
  },
  surya_kund: {
    id: 'surya_kund',
    name: 'Surya Kund Stepwell',
    subtitle: 'Ancient stepped sandstone water basin',
    bounds: { x: 1380, y: 220, w: 520, h: 460 },
    historicalContext:
      'Stepped kunds—like those at Modhera and Chand Baori—stored monsoon rainwater and provided ritual cleansing pools beside sacred shrines.',
    storyLore:
      'Clear groundwater still shimmers inside the mossy steps, reflecting the surrounding sandstone arches.'
  },
  banyan_grove: {
    id: 'banyan_grove',
    name: 'Sacred Banyan Grove',
    subtitle: 'Shaded eastern sanctuary beneath aerial roots',
    bounds: { x: 1740, y: 420, w: 540, h: 480 },
    historicalContext:
      'Banyan (Ficus benghalensis) and neem groves were traditionally protected as sacred commons adjoining village shrines and water reservoirs.',
    storyLore:
      'Golden light filters through ancient canopy leaves, illuminating carved stones half-buried in soft loam.'
  },
  western_sanctum: {
    id: 'western_sanctum',
    name: 'Western Sanctum Approach',
    subtitle: 'Carved stone threshold & astronomical lock',
    bounds: { x: 640, y: 520, w: 260, h: 560 },
    historicalContext:
      'Rock-cut and structural sanctuaries frequently guarded inner garbhagriha chambers with thick dressed-stone masonry fitted without mortar.',
    storyLore:
      'A heavy stone slab seals the western shrine. Beside it stands an unusual rotating sandstone dial.'
  },
  hidden_chamber: {
    id: 'hidden_chamber',
    name: 'Concealed Surya Chamber',
    subtitle: 'Sealed inner vault of the star-keepers',
    bounds: { x: 120, y: 520, w: 520, h: 560 },
    historicalContext:
      'Royal copper-plate grants (Tamrapatra) and brass astronomical instruments (Yantraraja) preserved lineages, solar calendars, and scholarly treaties.',
    storyLore:
      'Untouched for centuries, the inner chamber preserves the observatory’s greatest heirloom bathed in warm amber light.'
  }
};

export function getLocationAt(x, y) {
  for (const loc of Object.values(LOCATIONS)) {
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
    name: 'Suryagarh Sanctuary Grounds',
    subtitle: 'Sunlit sandstone ruins & overgrown paths',
    historicalContext:
      'Across northern and central India, abandoned sandstone temples often blended into surrounding scrubland while preserving stratified clues of multiple eras.',
    storyLore:
      'Warm breezes stir the wild grass between fallen masonry blocks.'
  };
}
