// dakartheme.ts - THE DAKAR STAGES' THEMES (?dakar456: a rocky canyon, a dune sea and a dried
// salt-lake plain, each its own time of day, no extra hazards): how much of each of the
// generator's existing features a stage lays - DATA only, read by dakar.ts, dakarterrain.ts,
// dakarhills.ts, dakarjunk.ts and dakarfield.ts. No theme adds a feature the three first stages do
// not have; CLASSIC holds the numbers they always used, so they build exactly as before.

/** The ground field's mix (noise 0..1 bands: dakarfield.ts) and its feature sizes (m). */
export interface DakarGroundMix {
  /** sand below this noise value, gravel below the next, the level's own hardpan above */
  sandBelow: number; gravelBelow: number;
  /** mud bits above the first, salt pans above the second */
  mudAbove: number; saltAbove: number;
  /** m: the main layer's and the salt pans' feature size */
  mainScaleM: number; saltScaleM: number;
}

/** How many of each piece of terrain dakarterrain.ts lays. */
export interface DakarTerrainCounts {
  hills: number; ridges: number; largeDunes: number; steepBits: number; bowls: number;
  pits: number; potholes: number; wadis: number; ditches: number; drops: number; oases: number;
}

/** The playa's patches: a jittered grid of ellipses over the ground within reach of the route. */
export interface DakarPlaya {
  /** m: the grid's step; m: an ellipse's mean width and height; m: how far from the route */
  stepM: number; widthM: number; heightM: number; reachM: number;
}

/** One stage's character. */
export interface DakarTheme {
  /** m: the tightest bend the route wanders into; rad: how far its heading may stray */
  curveRadiusM: number; wanderRad: number;
  /** m: nothing but the wadis is laid within this of the route's line (the AI run wide in a fast
   * bend: a wider band keeps what they could hit away from the line) */
  routeClearM: number;
  /** the rock formations (butte, hoodoo, arch in turn): how many, a size scale, m clear of the
   * route past their own half size (0: the classic reach), m the nearest and the span they lie */
  formations: number; formationSizeK: number; formationClearK: number;
  formationNearM: number; formationSpanM: number;
  /** the dune fields beside the route: least, extra by chance, m size and size span, m off the
   * route (near, span), humps in each, a height scale for them, m across the shortcut's field */
  duneFields: number; duneExtra: number; duneSizeM: number; duneSizeSpanM: number;
  duneNearM: number; duneOffSpanM: number; duneHumps: number; duneHeightK: number;
  shortcutFieldM: number;
  /** the scatter: tries, the share of them that are rocks, the rock fields and rocks in each */
  scatterTries: number; rockShare: number; rockFields: number; fieldRocks: number;
  /** the tries a rock field gets to find a free spot */
  fieldTries: number;
  /** the terrain, the hills and pits a km (a multiple of the classic count), the loose junk and
   * stones (a multiple of the classic count) */
  terrain: DakarTerrainCounts; hillsK: number; pitsK: number; junkK: number;
  ground: DakarGroundMix;
  /** a pale playa laid as big overlapping patches (null: none) */
  playa: DakarPlaya | null;
}

/** Stages 1-3: the numbers the generator always used. */
export const CLASSIC: DakarTheme = {
  curveRadiusM: 85, wanderRad: 1.0, routeClearM: 9,
  formations: 6, formationSizeK: 1, formationClearK: 0, formationNearM: 70, formationSpanM: 150,
  duneFields: 3, duneExtra: 3, duneSizeM: 150, duneSizeSpanM: 120, duneNearM: 95,
  duneOffSpanM: 90, duneHumps: 16, duneHeightK: 1, shortcutFieldM: 120,
  scatterTries: 900, rockShare: 0.3, rockFields: 3, fieldRocks: 14, fieldTries: 1,
  terrain: { hills: 9, ridges: 3, largeDunes: 5, steepBits: 44, bowls: 6, pits: 34,
    potholes: 70, wadis: 3, ditches: 2, drops: 6, oases: 2 },
  hillsK: 1, pitsK: 1, junkK: 1,
  ground: { sandBelow: 0.50, gravelBelow: 0.72, mudAbove: 0.76, saltAbove: 0.81, mainScaleM: 150,
    saltScaleM: 110 },
  playa: null,
};

/** Rocky canyon: formations and rock fields dense either side of the route, little sand. */
export const CANYON: DakarTheme = {
  ...CLASSIC,
  curveRadiusM: 70, wanderRad: 1.1,
  formations: 40, formationSizeK: 1.5, formationClearK: 0.5, formationNearM: 20,
  formationSpanM: 70,
  duneFields: 1, duneExtra: 2, duneSizeM: 110, duneSizeSpanM: 60, shortcutFieldM: 90,
  scatterTries: 700, rockShare: 0.5, rockFields: 9, fieldRocks: 22, fieldTries: 10,
  terrain: { hills: 6, ridges: 0, largeDunes: 0, steepBits: 60, bowls: 2, pits: 34,
    potholes: 80, wadis: 5, ditches: 3, drops: 10, oases: 0 },
  hillsK: 1.3, junkK: 0.8,
  ground: { sandBelow: 0.22, gravelBelow: 0.62, mudAbove: 0.78, saltAbove: 0.9, mainScaleM: 120,
    saltScaleM: 110 },
};

/** Dune sea: big dune fields and soft sand the main fight, few rocks, a bigger shortcut field. */
export const DUNE_SEA: DakarTheme = {
  ...CLASSIC,
  curveRadiusM: 85, wanderRad: 1.2,
  formations: 3, duneFields: 8, duneExtra: 4, duneSizeM: 220, duneSizeSpanM: 160,
  duneNearM: 80, duneHumps: 30, duneHeightK: 1.9, shortcutFieldM: 230,
  scatterTries: 420, rockShare: 0.15, rockFields: 1, fieldRocks: 10, fieldTries: 6,
  terrain: { hills: 4, ridges: 8, largeDunes: 22, steepBits: 20, bowls: 8, pits: 20,
    potholes: 30, wadis: 1, ditches: 1, drops: 1, oases: 1 },
  hillsK: 0.7, pitsK: 0.6, junkK: 0.6,
  ground: { sandBelow: 0.64, gravelBelow: 0.84, mudAbove: 0.95, saltAbove: 0.97, mainScaleM: 200,
    saltScaleM: 110 },
};

/** Salt lake: a wide flat pale playa, fast, few features, a gentle route. */
export const SALT_LAKE: DakarTheme = {
  ...CLASSIC,
  curveRadiusM: 130, wanderRad: 0.9, routeClearM: 60,
  formations: 2, duneFields: 1, duneExtra: 1, duneSizeM: 120, duneSizeSpanM: 60,
  shortcutFieldM: 100, scatterTries: 200, rockShare: 0.2, rockFields: 0, fieldRocks: 0,
  terrain: { hills: 2, ridges: 0, largeDunes: 1, steepBits: 6, bowls: 3, pits: 6, potholes: 20,
    wadis: 2, ditches: 0, drops: 1, oases: 0 },
  hillsK: 0.3, pitsK: 0.3, junkK: 0.3,
  ground: { sandBelow: 0.35, gravelBelow: 0.45, mudAbove: 0.99, saltAbove: 9, mainScaleM: 300,
    saltScaleM: 400 },
  playa: { stepM: 120, widthM: 260, heightM: 190, reachM: 420 },
};
