// world/countryblend.ts - ONE LAND FROM TRACK TO HOME (?flyworld; world/countryside.ts,
// game/flyfields.ts): how a level's own land gives way with the distance from its floor to the
// neutral green farmland the Story fly crosses. The shares change place by place, as the endless
// road's stretches do: a piece of ground, a tree, a field at a time, by a number that belongs to
// that piece, never by a line across the land. A hot or a snowy land goes over a land between the
// two (sand, then dry grass, then green). Everything here follows from the place on the land, so a
// field is the same wherever and whenever it is painted.
import { BIOMES } from './countrybiome.ts';
import type { Biome, BiomeId } from './countrybiome.ts';
import type { Climate } from './clock.ts';
import type { Prop } from './types.ts';

// the lands a biome gives way through, its own first; null the green farmland
const WAY_OUT: Record<Exclude<BiomeId, 'green'>, (Biome | null)[]> = {
  desert: [BIOMES.desert, BIOMES.dry, null], dry: [BIOMES.dry, null],
  snow: [BIOMES.snow, BIOMES.mountain, null], mountain: [BIOMES.mountain, null],
};
// how far two lands of the way reach into each other (1: a step's length, mixed all the way)
const MIX_REACH = 1.3;
// m past the floor's edge from which the fly's sheets may show a field as another crop, and by
// which all of their shares are reached: nearer, the live tiles show the same field as it is
const CROPS_FROM_M = 150, CROPS_WHOLE_M = 500;

/**
 * The land of a piece on the way from a biome to the green fields.
 * @param biome the level's biome
 * @param gone how far on the way the piece is, 0 (the biome's own) .. 1 (green)
 * @param dealt the piece's own number, 0..1
 * @returns the biome it is laid in, or null for the green fields
 */
export function landBetween(biome: Biome, gone: number, dealt: number): Biome | null {
  const lands = WAY_OUT[biome.id as Exclude<BiomeId, 'green'>], last = lands.length - 1;
  const place = gone * (last + MIX_REACH) - MIX_REACH / 2 + (dealt - 0.5) * MIX_REACH;
  return lands[Math.max(0, Math.min(last, Math.round(place)))];
}

/**
 * How much of the fly's own crops a field at a distance may show.
 * @param outM m past the floor's edge
 * @returns 0 near the level .. 1
 */
export const cropsShare = (outM: number): number =>
  Math.max(0, Math.min(1, (outM - CROPS_FROM_M) / (CROPS_WHOLE_M - CROPS_FROM_M)));

/** @returns a tree's own number, 0..1, by its seed and its place in the cell */
function ownNumber(tree: Prop, index: number): number {
  const value = Math.sin((tree.seed || 0) * 12.9898 + index * 78.233 + 4.7) * 43758.5453;
  return value - Math.floor(value);
}

/** The trees of a level's land and of the green farmland. */
export interface TreeLook { climate: Climate; firShare: number }

/**
 * Gives each tree of a cell the climate and the share of firs of the level or of the farmland, by
 * its own number: more of the farmland's further out.
 * @param trees the trees
 * @param near the level's
 * @param far the farmland's
 * @param goneAt how far on the way a tree is, 0..1
 */
export function mixTrees(trees: Prop[], near: TreeLook, far: TreeLook,
  goneAt: (tree: Prop) => number): void {
  trees.forEach((tree, index) => {
    const look = ownNumber(tree, index) < goneAt(tree) ? far : near;
    tree.climate = look.climate;
    tree.firShare = look.firShare;
  });
}
