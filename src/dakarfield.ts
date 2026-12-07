// dakarfield.ts - THE DAKAR DESERT'S GROUND MATERIALS (?dakar, owner 12-07: the ground "too harsh
// in the transitions and too specific - random patches of different materials and surface changes"
// "mostly gravel and sand, maybe bits of mud", "fade or speckle into each other, not circles"):
// the stage's ground field (world/groundfield.ts) - seeded noise bands of sand and gravel with a
// little hardpan (the level's own dirt), small bits of mud and rare salt pans, soft and speckled at
// their edges, grip following the material; the dune fields, hills, bowls and wadis pull sand
// round themselves (a noise-wobbled pull, never a circle).
import type { FieldAnchor, FieldSpec } from './world/groundfield.ts';

// the main layer's bands (noise 0..1): sand below the first, gravel below the second, hardpan above
const SAND_BELOW = 0.50, GRAVEL_BELOW = 0.72;
// the mud bits' and the salt pans' thresholds (noise above them), their feature sizes (m)
const MUD_ABOVE = 0.76, SALT_ABOVE = 0.81, MAIN_M = 150, MUD_M = 40, SALT_M = 110;
// the dithered edge's width (noise units): wide, so a material speckles into the next
const MAIN_EDGE = 0.07, MUD_EDGE = 0.05, SALT_EDGE = 0.04;

/**
 * A Dakar stage's ground field.
 * @param seed the stage's seed
 * @param anchors the places sand is pulled round
 * @returns the field's spec
 */
export function dakarField(seed: number, anchors: FieldAnchor[]): FieldSpec {
  return { seed, anchors, layers: [
    { scaleM: MAIN_M, octaves: 3, seedShift: 0, edge: MAIN_EDGE, bands: [
      { below: SAND_BELOW, surface: 'sand' }, { below: GRAVEL_BELOW, surface: 'gravel' },
      { below: 9, surface: null }] },
    { scaleM: MUD_M, octaves: 2, seedShift: 11, edge: MUD_EDGE, bands: [
      { below: MUD_ABOVE, surface: null }, { below: 9, surface: 'mud' }] },
    { scaleM: SALT_M, octaves: 2, seedShift: 13, edge: SALT_EDGE, bands: [
      { below: SALT_ABOVE, surface: null }, { below: 9, surface: 'concrete' }] },
  ] };
}
