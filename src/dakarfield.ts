// dakarfield.ts - THE DAKAR DESERT'S GROUND MATERIALS (owner 12-07: the ground "too harsh
// in the transitions and too specific - random patches of different materials and surface changes"
// "mostly gravel and sand, maybe bits of mud", "fade or speckle into each other, not circles"):
// the stage's ground field (world/groundfield.ts) - seeded noise bands of sand and gravel with a
// little hardpan (the level's own dirt), small bits of mud and rare salt pans, soft and speckled at
// their edges, grip following the material; the dune fields, hills, bowls and wadis pull sand
// round themselves (a noise-wobbled pull, never a circle).
import type { FieldAnchor, FieldSpec } from './world/groundfield.ts';
import type { DakarGroundMix } from './dakartheme.ts';
import { FIX } from './core/fixes.ts';

// the mud bits' feature size (m); the main layer's bands, the mud bits' and the salt pans'
// thresholds and the main and salt sizes are the theme's (dakartheme.ts DakarGroundMix)
const MUD_M = 40;
// the dithered edge's width (noise units): wide, so a material speckles into the next
const MAIN_EDGE = 0.07, MUD_EDGE = 0.05, SALT_EDGE = 0.04;
// a salt pan's ground: the salt crust (?saltsplit), else the grey hard ground it was
const SALT_PAN = FIX.saltsplit ? 'salt' : 'concrete';
// ?saltsplit: the bigger SALT PANS over the speckle (owner 12-22: "the proper surface for salt crust
// in random places, not just the speckles, but use both"): a coarser noise layer, a little rarer
// than the speckle's, so each pan is a solid white middle with a speckled rim - EST, by picture
const PAN_SCALE = 2.4, PAN_RARER = 0.04, PAN_SEED_SHIFT = 17;

/**
 * A Dakar stage's ground field.
 * @param seed the stage's seed
 * @param anchors the places sand is pulled round
 * @param mix the theme's bands and sizes
 * @returns the field's spec
 */
export function dakarField(seed: number, anchors: FieldAnchor[], mix: DakarGroundMix): FieldSpec {
  return { seed, anchors, layers: [
    { scaleM: mix.mainScaleM, octaves: 3, seedShift: 0, edge: MAIN_EDGE, bands: [
      { below: mix.sandBelow, surface: 'sand' }, { below: mix.gravelBelow, surface: 'gravel' },
      { below: 9, surface: null }] },
    { scaleM: MUD_M, octaves: 2, seedShift: 11, edge: MUD_EDGE, bands: [
      { below: mix.mudAbove, surface: null }, { below: 9, surface: 'mud' }] },
    { scaleM: mix.saltScaleM, octaves: 2, seedShift: 13, edge: SALT_EDGE, bands: [
      { below: mix.saltAbove, surface: null }, { below: 9, surface: SALT_PAN }] },
    ...(FIX.saltsplit ? [{ scaleM: mix.saltScaleM * PAN_SCALE, octaves: 2,
      seedShift: PAN_SEED_SHIFT, edge: SALT_EDGE, bands: [
        { below: mix.saltAbove + PAN_RARER, surface: null }, { below: 9, surface: 'salt' }] }] : []),
  ] };
}
