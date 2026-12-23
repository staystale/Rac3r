// world/countrybiome.ts - THE BIOME OF A LEVEL'S COUNTRYSIDE (?openedge): the land round a level
// matches the level - desert round the Dakar stages, dry Mediterranean round Sardinia, rock and
// pine round the alpine stages, snowfields round the snowy ones, the UK's green fields where they
// fit - and gives way outward to the neutral green fields the Story fly crosses between levels
// (world/countryside.ts picks a piece's biome by its distance from the floor). The biome is the
// level's CLIMATE (world/clock.ts climateOf: the one table of where a level is) and its stage
// theme, base ground and snow flag; BIOME_OF holds the few levels where those say too little.
import { climateOf } from './clock.ts';
import type { Level } from './types.ts';

/** The biomes. */
export type BiomeId = 'green' | 'desert' | 'dry' | 'mountain' | 'snow';
/** A kind of ground: [surface id, the look it is painted with (null: the surface's own)]. */
export type GroundLook = [string, string | null];

// the grounds a piece may be: the existing surfaces and looks (render/ground/art.ts)
export const GROUNDS: Record<string, GroundLook> = {
  sand: ['sand', null], dirt: ['dirt', null], gravel: ['gravel', null],
  dryGrass: ['grassLong', 'wheat'], turned: ['dirt', 'ploughDry'], meadow: ['grass', 'pastureG'],
  tall: ['grassLong', null], snow: ['snow', null], packed: ['packedSnow', null],
};

/** What the land of a biome is made of. */
export interface Biome {
  id: BiomeId;
  /** the ground under every cell of the biome */
  base: string;
  /** the grounds a piece may be, by weight */
  grounds: [string, number][];
  /** the share of pieces that are a wood (twice that for a small one), its trees and floor */
  wood: { share: number; fir: boolean; ground: string } | null;
  /** the chance a piece is a grove of trees in rows (olives) */
  grove: number;
  /** scrub trees to each 10 000 m2 of a ground piece, and the chance of a rock outcrop */
  scrub: number;
  rocks: number;
  /** the outcrops' stone: 'red' (desert) or grey */
  rockPal: string | undefined;
  /** a stone wall round a piece of these grounds (no hedge) */
  walled: string[];
  /** the surface a lane is */
  lane: string;
}

const NO_WALL: string[] = [];
export const BIOMES: Record<Exclude<BiomeId, 'green'>, Biome> = {
  desert: { id: 'desert', base: 'sand',
    grounds: [['sand', 0.45], ['dirt', 0.2], ['gravel', 0.2], ['dryGrass', 0.15]], wood: null,
    grove: 0, scrub: 3, rocks: 0.3, rockPal: 'red', walled: NO_WALL, lane: 'dirt' },
  dry: { id: 'dry', base: 'dryGrass',
    grounds: [['dryGrass', 0.38], ['dirt', 0.14], ['gravel', 0.1], ['meadow', 0.12],
      ['turned', 0.14]],
    wood: { share: 0.08, fir: false, ground: 'dryGrass' }, grove: 0.14, scrub: 2, rocks: 0.12,
    rockPal: undefined, walled: ['dryGrass', 'turned', 'meadow'], lane: 'gravel' },
  mountain: { id: 'mountain', base: 'gravel',
    grounds: [['gravel', 0.32], ['meadow', 0.3], ['dirt', 0.1], ['tall', 0.12]],
    wood: { share: 0.2, fir: true, ground: 'tall' }, grove: 0, scrub: 0.6, rocks: 0.5,
    rockPal: undefined, walled: NO_WALL, lane: 'gravel' },
  snow: { id: 'snow', base: 'snow',
    grounds: [['snow', 0.55], ['packed', 0.15], ['gravel', 0.1]],
    wood: { share: 0.25, fir: true, ground: 'snow' }, grove: 0, scrub: 0.4, rocks: 0.15,
    rockPal: undefined, walled: NO_WALL, lane: 'packedSnow' },
};

// the levels the climate, theme and ground say too little about (the UK's green is the default:
// 'warm' covers Monaco and Estonia alike). Not sure and guessed: the dry ones other than Sardinia
// and the Acropolis (Corsica, Croatia, Mexico, Condor, Safari), the green ones (Fafe, Whaanga,
// Estonia, Japan, Bathurst, Dieatona, the 'warm' circuits and stadiums).
const BIOME_OF: Record<string, BiomeId> = {
  sardinia: 'dry', acropolis: 'dry', corsica: 'dry', croatia: 'dry', mexico: 'dry', condor: 'dry',
  safari: 'dry', yasmarina: 'desert', 'spikes-peak': 'mountain', fafe: 'green',
  whaanga: 'green', estonia: 'green', japan: 'green', moanaco: 'green', bathurst: 'green',
  dieatona: 'green', nitrousnook: 'green', xgayms: 'green', 'sst-lalively': 'green',
  'sst-nitrousnook': 'green',
};
// a generated stage's theme
const BIOME_OF_THEME: Record<string, BiomeId> = { desert: 'desert', alpine: 'mountain',
  snow: 'snow' };

/**
 * The biome of a level's countryside.
 * @param level the level (built: its base ground and snow flag are read)
 * @returns the biome, or null for the UK's green fields
 */
export function biomeOf(level: Level): Biome | null {
  const named = BIOME_OF[level.id] ?? BIOME_OF_THEME[(level as { gen?: { theme: string } })
    .gen?.theme ?? ''];
  let biomeId: BiomeId = named ?? 'green';
  if (!named) {
    const climate = climateOf(level), base = level.base?.id;
    if (level.snowy) biomeId = 'snow';
    else if (climate === 'desert' || base === 'sand') biomeId = 'desert';
    else if (climate === 'alpine') biomeId = 'mountain';
    else if (climate === 'warm' && base === 'dirt') biomeId = 'dry';
  }
  return biomeId === 'green' ? null : BIOMES[biomeId];
}
