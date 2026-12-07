// dakarfield.ts - THE DAKAR DESERT'S GROUND MATERIALS (?dakar, owner 12-07: the ground "too harsh
// in the transitions and too specific - random patches of different materials and surface
// changes"): the stage's ground field (world/groundfield.ts) - seeded noise bands of sand,
// gravel, hardpan (the level's own dirt), rock and, in pans, salt, soft and ragged at their
// edges, grip following the material; the dune fields, hills, bowls and wadis pull sand round
// themselves as anchors.
import type { FieldAnchor, FieldSpec } from './world/groundfield.ts';

// the main layer's bands (noise 0..1): sand, gravel, hardpan, rock; the salt pans' threshold; the
// feature sizes (m); the dithered edge's width (noise units)
const BANDS = { sand: 0.33, gravel: 0.40, hardpan: 0.62, rock: 0.70 }, SALT_BELOW = 0.745;
const MAIN_M = 160, SALT_M = 110, MAIN_EDGE = 0.025, SALT_EDGE = 0.03;

/**
 * A Dakar stage's ground field.
 * @param seed the stage's seed
 * @param anchors the places sand or gravel is pulled round
 * @returns the field's spec
 */
export function dakarField(seed: number, anchors: FieldAnchor[]): FieldSpec {
  return { seed, anchors, layers: [
    { scaleM: MAIN_M, octaves: 3, seedShift: 0, edge: MAIN_EDGE, bands: [
      { below: BANDS.sand, surface: 'sand' }, { below: BANDS.gravel, surface: 'gravel' },
      { below: BANDS.hardpan, surface: null }, { below: 9, surface: 'broken' }] },
    { scaleM: SALT_M, octaves: 2, seedShift: 7, edge: SALT_EDGE, bands: [
      { below: SALT_BELOW, surface: null }, { below: 9, surface: 'concrete' }] },
  ] };
}
