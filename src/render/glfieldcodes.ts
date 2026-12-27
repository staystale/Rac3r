// render/glfieldcodes.ts - THE MASK CODES OF THE COVER FIELD (glfield.ts): what a mask square holds
// when the tiles show it (255), or the field draws a cover of its own (a tyre's water, ice,
// snow, cracked ice, oil, fuel, milk, glass, a stain), or the ground is frosted mud.
import { cellCoverOnGpu, frostKindOf } from "../world/coverfield.ts";
import { isStain } from "../world/soak.ts";
import { CRACK_STEPS, crackStep } from "../world/icecrack.ts";
import type { WearCell } from "../world/types.ts";

// a cell's tyre-made cover is drawn as its code: FORCED_CODE (water) + its index in FORCED_COVERS
export const FORCED_CODE = 7;
// a cell's cracked ice (world/icecrack.ts): CRACK_CODE + its crack step - 1 (11..14); a cell's
// oil (world/oil.ts): OIL_CODE, drawn as kind 5; its glass (world/debris.ts): GLASS_CODE, kind 6
export const CRACK_CODE = 11, OIL_CODE = CRACK_CODE + CRACK_STEPS, GLASS_CODE = OIL_CODE + 1;
// a tanker's fuel (kind 7) and milk (kind 8), drawn as the oil is (render/coverlooks.ts)
export const FUEL_CODE = GLASS_CODE + 1, MILK_CODE = FUEL_CODE + 1;
// a liquid soaked into soft ground (?fluidsoak): oil, fuel, milk stains, kinds 9, 10, 11
export const OIL_STAIN_CODE = MILK_CODE + 1, FUEL_STAIN_CODE = OIL_STAIN_CODE + 1;
export const MILK_STAIN_CODE = FUEL_STAIN_CODE + 1;
// a tyre-thinned square of a liquid (?oneliquid): water, oil, fuel, milk, kinds 12 .. 15
export const THIN_CODE = MILK_STAIN_CODE + 1;
// the mask codes of water, oil, fuel and milk cells, in the order of their thinned codes
export const LIQUID_CODES = [FORCED_CODE, OIL_CODE, FUEL_CODE, MILK_CODE];

// the mask codes of bare mud and thick mud (after the level areas' 1..4)
export const MUD_CODE = 5, THICK_MUD_CODE = 6;
// a cell's tyre-made cover, drawn as is: FORCED_CODE + its index in FORCED_COVERS
export const FORCED_COVERS = ['wet', 'ice', 'snow', 'packedSnow'];

/**
 * The mask code of a wear cell: its tyre-made cover drawn by the field, else 255
 * (the tiles show it).
 * @param cell the wear cell (one the tyres own)
 * @returns the code
 */
export function ownedCode(cell: WearCell): number {
  const step = crackStep(cell);
  if (step) return CRACK_CODE + step - 1;
  const cover = cellCoverOnGpu(cell);
  if (isStain(cell)) {
    return cover === 'oil' ? OIL_STAIN_CODE : cover === 'fuel' ? FUEL_STAIN_CODE
      : MILK_STAIN_CODE;
  }
  if (cover === 'oil') return OIL_CODE;
  if (cover === 'fuel') return FUEL_CODE;
  if (cover === 'milk') return MILK_CODE;
  if (cover === 'glass') return GLASS_CODE;
  return cover ? FORCED_CODE + FORCED_COVERS.indexOf(cover) : 255;
}

/**
 * The mask code of a ground surface by its frost kind: mud, thick mud, else 0.
 * @param surfaceId the ground surface id
 * @returns the code
 */
export function mudCode(surfaceId: string): number {
  const kind = frostKindOf(surfaceId);
  return kind === 'mud' ? MUD_CODE : kind === 'thickMud' ? THICK_MUD_CODE : 0;
}

