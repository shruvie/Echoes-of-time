export const DISCOVERIES = [
  {
    id: 'pottery_sherd',
    kind: 'artifact',
    collectible: true,
    countsTowardDiscovery: true,
    name: 'Red Polished Ware Sherd',
    shortLabel: 'Pottery Fragment',
    actionLabel: 'Collect Artifact',
    iconKey: 'pottery_sherd',
    frame: 'item_vase',
    lift: 47,
    glow: 0.8,
    x: 1488,
    y: 1022,
    locationId: 'southern_gate',
    locationName: 'Outer Temple Courtyard',
    classification: 'Historical Inspiration',
    xp: 40,
    description:
      'A curved terracotta rim fragment finished with a lustrous, burnished crimson slip and fine incised bands.',
    whyInteresting:
      'Red Polished Ware (RPW) was a hallmark luxury ceramic across western and central India during the early centuries CE, proving this quiet ruin once sat along active caravan trade routes.',
    journalNote:
      'Historical Note: Real Red Polished Ware (c. 1st–5th century CE) was wheel-thrown from levigated clay and fired to a glossy red finish reminiscent of Roman terra sigillata, though crafted independently by Indian potters.',
    clueText: null
  },
  {
    id: 'damaged_map',
    kind: 'artifact',
    collectible: true,
    countsTowardDiscovery: true,
    name: 'Surveyor’s Damaged Map',
    shortLabel: 'Expedition Map',
    actionLabel: 'Collect Artifact',
    iconKey: 'damaged_map',
    frame: 'item_map',
    lift: 34,
    glow: 0.7,
    x: 906,
    y: 1148,
    locationId: 'expedition_camp',
    locationName: 'Abandoned Expedition Camp',
    classification: 'Fictional Narrative',
    xp: 45,
    description:
      'A linen-backed 1924 survey parchment torn along its western margin, found beside a lantern on the camp table and signed "Dr. Kavita Rao".',
    whyInteresting:
      'The surviving margin circles the northern pillar terrace and notes: "Sealed sandstone entrance behind the western temple steps—key lies in the stambha inscription."',
    journalNote:
      'Expedition Lore: Dr. Kavita Rao camped outside the Lost Sun Temple in 1924 before monsoon floods washed out the forest road. Her sketch confirms a hidden inner sanctum.',
    clueText:
      'Map Margin Note: "Before approaching the Temple Entrance dial, read the Northern Pillar Inscription carefully."'
  },
  {
    id: 'steatite_seal',
    kind: 'artifact',
    collectible: true,
    countsTowardDiscovery: true,
    name: 'Carved Steatite Bull Seal',
    shortLabel: 'Ancient Seal',
    actionLabel: 'Collect Artifact',
    iconKey: 'steatite_seal',
    frame: 'item_seal',
    lift: 47,
    glow: 0.8,
    x: 512,
    y: 1082,
    locationId: 'central_mandapa',
    locationName: 'Central Mandapa Courtyard',
    classification: 'Historical Inspiration',
    xp: 60,
    description:
      'A square ivory-white soapstone seal bearing a finely carved humped bull and five crisp geometric signs along the upper edge.',
    whyInteresting:
      'Carved millennia before the sandstone temple around it, this heirloom seal must have been treasured by the temple’s astronomers as a relic of an even older river civilization.',
    journalNote:
      'Historical Note: Indus Valley (Harappan, c. 2600–1900 BCE) artisans carved square seals from soft steatite and fired them white. Their short script remains undeciphered today.',
    clueText: null
  },
  {
    id: 'yaksha_statue',
    kind: 'landmark',
    collectible: false,
    countsTowardDiscovery: true,
    name: 'Weathered Yaksha Guardian',
    shortLabel: 'Guardian Statue',
    actionLabel: 'Investigate',
    iconKey: 'yaksha_statue',
    frame: 'guardian',
    radius: 92,
    x: 945,
    y: 925,
    locationId: 'western_sanctum',
    locationName: 'Lost Sun Temple Entrance',
    classification: 'Historical Inspiration',
    xp: 45,
    description:
      'The colossal stone head of a guardian Yaksha, eyes closed in repose, its curled crown softened by moss and centuries of rain.',
    whyInteresting:
      'Yaksha figures predate grand stone temples as protectors of groves, springs, and thresholds. Faint emblems carved along its crown band—a sun, a wave, and a lotus—echo the temple’s sacred triad.',
    journalNote:
      'Historical Note: Monumental Yaksha and Yakshi statues from the Mauryan and Shunga eras (c. 3rd–1st century BCE), such as those from Parkham and Didarganj, represent some of India’s earliest surviving stone portraits.',
    clueText: null
  },
  {
    id: 'lotus_medallion',
    kind: 'artifact',
    collectible: true,
    countsTowardDiscovery: true,
    name: 'Carved Lotus Medallion',
    shortLabel: 'Lotus Medallion',
    actionLabel: 'Collect Artifact',
    iconKey: 'lotus_medallion',
    frame: 'item_medallion',
    lift: 47,
    glow: 0.8,
    x: 2076,
    y: 1086,
    locationId: 'banyan_grove',
    locationName: 'Sacred Banyan Grove',
    classification: 'Historical Inspiration',
    xp: 55,
    description:
      'A palm-sized sandstone roundel sculpted with sixteen symmetrical lotus petals surrounding a raised solar boss.',
    whyInteresting:
      'In classical Indian architecture, the blooming lotus (Padma) symbolizes spiritual clarity emerging untouched from muddy waters—and here it forms the final emblem of the temple’s sequence.',
    journalNote:
      'Historical Note: Lotus medallions adorned Bharhut and Sanchi stupa railings (c. 2nd–1st century BCE) as auspicious emblems of cosmic order and renewal.',
    clueText: null
  },
  {
    id: 'stepwell_shrine',
    kind: 'landmark',
    collectible: false,
    countsTowardDiscovery: true,
    name: 'Surya Kund & Waterfall Shrine',
    shortLabel: 'Stepwell Shrine',
    actionLabel: 'Investigate',
    iconKey: 'stepwell_shrine',
    frame: 'kund',
    radius: 84,
    x: 1960,
    y: 438,
    locationId: 'surya_kund',
    locationName: 'Waterfall Stream & Surya Kund',
    classification: 'Historical Inspiration',
    xp: 45,
    description:
      'A precision-fitted sandstone staircase descending toward clear turquoise groundwater fed by the forest cascade.',
    whyInteresting:
      'Even in dry seasons, this ingenious catchment sustained pilgrims and temple astronomers alike. A wooden rope bridge spans the outflow stream toward the sacred banyan grove.',
    journalNote:
      'Historical Note: Stepped tanks (Kunds and Vavs) across Gujarat and Rajasthan—such as the 11th-century Surya Kund at Modhera—merged hydraulic engineering with sacred geometry.',
    clueText: null
  },
  {
    id: 'pillar_inscription',
    kind: 'inscription',
    collectible: false,
    countsTowardDiscovery: true,
    name: 'Brahmi-Inspired Edict Pillar',
    shortLabel: 'Stone Inscription',
    actionLabel: 'Read Inscription',
    iconKey: 'pillar_inscription',
    frame: 'edict',
    radius: 80,
    x: 500,
    y: 440,
    locationId: 'pillar_terrace',
    locationName: 'Pillar Inscription Terrace',
    classification: 'Historical Inspiration',
    xp: 70,
    description:
      'A tall sandstone stambha engraved with angular Brahmi-inspired glyphs and stylized solar emblems.',
    whyInteresting:
      'This weathered inscription preserves the exact three-symbol invocation required to unseal the Lost Sun Temple’s stone entrance.',
    journalNote:
      'Historical Note: Real Brahmi inscriptions carved on Ashokan sandstone pillars (3rd century BCE) were deciphered in 1837 by James Prinsep, unlocking centuries of forgotten South Asian history.',
    clueText:
      'Inscription Translation: "When Dawn wakes the Stone Gate, first honor the RISING SUN that births the day; second trace the FLOWING RIVER that feeds the valley; third rest within the BLOOMING LOTUS of quiet wisdom."'
  },
  {
    id: 'surya_astrolabe',
    kind: 'artifact',
    collectible: true,
    countsTowardDiscovery: true,
    requiresPuzzleSolved: true,
    name: 'The Sun Relic',
    shortLabel: 'The Sun Relic',
    actionLabel: 'Investigate & Collect',
    iconKey: 'surya_astrolabe',
    frame: 'item_wheel',
    lift: 46,
    glow: 1.7,
    x: 1150,
    y: 762,
    locationId: 'hidden_chamber',
    locationName: 'Inner Sun Sanctum',
    classification: 'Fictional Narrative',
    xp: 120,
    description:
      'An intricately cast golden solar wheel etched with radiant geometric spokes and celestial notches, resting atop a carved sandstone pedestal.',
    whyInteresting:
      'According to temple lore, The Sun Relic aligned equinox light beams across the inner sanctum floor—preserving the astronomical calendar of a forgotten community of sky-watchers.',
    journalNote:
      'Historical & Story Context: While The Sun Relic itself is a fictional centerpiece of the Lost Sun Temple, its brass gearwork honors real classical Indian astronomy (Aryabhata, 499 CE; Brahmagupta, 628 CE) and Yantraraja astrolabes.',
    clueText: null
  }
];

export const MECHANISMS = {
  sun_mechanism: {
    id: 'sun_mechanism',
    kind: 'mechanism',
    name: 'Sun Temple Dial Lock',
    shortLabel: 'Sun-Wheel Dial',
    actionLabel: 'Open Dial',
    iconKey: 'sun_mechanism',
    frame: 'item_wheel',
    lift: 46,
    glow: 1.5,
    description: 'A golden sun-wheel turning upon three rings of ancient emblems. It governs the sealed temple doorway.',
    x: 1322,
    y: 986,
    locationId: 'western_sanctum',
    locationName: 'Lost Sun Temple Entrance'
  },
  sealed_doorway: {
    id: 'sealed_doorway',
    kind: 'doorway',
    name: 'Sealed Temple Entrance',
    shortLabel: 'Sealed Entrance',
    actionLabel: 'Examine Gate',
    iconKey: 'sealed_doorway',
    radius: 62,
    description: 'Heavy carved sandstone slabs block the stepped temple threshold. Solve the nearby golden dial to unseal it.',
    x: 1150,
    y: 908,
    locationId: 'western_sanctum',
    locationName: 'Lost Sun Temple Entrance'
  }
};

// Examinable scenery: gives hints through the same prompt, but is not a counted discovery.
export const LORE_SPOTS = {
  broken_tablet: {
    id: 'broken_tablet',
    kind: 'lore',
    name: 'Broken Edict Tablet',
    actionLabel: 'Examine',
    iconKey: 'broken_tablet',
    frame: 'item_tablet',
    lift: 45,
    glow: 0.7,
    description: 'Four gilded signs survive on this fractured slab; the rest of the verse is missing.',
    loreText: 'The same signs must appear on the intact Edict Pillar. Follow the western path to the Northern Terrace.',
    x: 1406,
    y: 1002,
    locationId: 'western_sanctum',
    locationName: 'Lost Sun Temple Entrance'
  },
  buried_disc: {
    id: 'buried_disc',
    kind: 'lore',
    name: 'Half-Buried Sun Disc',
    actionLabel: 'Examine',
    iconKey: 'buried_disc',
    radius: 84,
    description: 'A great carved wheel, still locked in centuries of silt at the bottom of the survey trench.',
    loreText: 'Three rings, each free to turn against the next. The golden dial beside the temple must work the same way.',
    x: 1384,
    y: 1196,
    locationId: 'eastern_pavilion',
    locationName: 'Eastern Excavation Trench'
  }
};

export const DISCOVERY_BY_ID = Object.fromEntries(DISCOVERIES.map((d) => [d.id, d]));
export const TOTAL_DISCOVERIES = DISCOVERIES.filter((d) => d.countsTowardDiscovery).length;
export const COLLECTIBLE_ARTIFACTS = DISCOVERIES.filter((d) => d.collectible);
