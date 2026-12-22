// dig.ts - HOW THE GROUND DENTS: the rut each tyre pass digs into soft ground (wear.ts digRut
// applies it to the wear cells; terrain.ts bumpAt lowers the ground by it), and which bare ground
// gets wear cells when dry so it can dent.
import { SURFACES } from "./surfaces.ts";
import { FIX } from "../core/fixes.ts";
import type { Surface } from "./types.ts";

/** One ground's dig: m per pass, the floor (m), and the chance a pass digs at all. */
export interface DigRule { step: number; max: number; chance: number }

// RUT depth per soft base: m per pass, cap, and the chance a pass digs at all.
// SAND (owner: the easiest ground to dent, dry or wet, with a deep floor so bumps wear down)
// digs every pass, faster than thick mud; GRAVEL (owner: dents like sand but takes more passes);
// mud and thick mud dent dry too, slower than wet; sand and gravel dent faster wet
const RUT: Record<string, DigRule> = {
  mud: { step: 0.025, max: 0.15, chance: 1 },
  thickMud: { step: 0.03, max: 0.22, chance: 1 },
  sand: { step: 0.04, max: 0.45, chance: 1 },
  gravel: { step: 0.02, max: 0.3, chance: 1 },
};
// bare dry ground that gets wear cells (it can dent); dry mud's dig pace; wet sand / gravel's
const DIG_DRY = new Set(['sand', 'thickMud', 'gravel']), DRY_MUD_DIG = 0.5, WET_LOOSE_DIG = 1.5;

/**
 * Whether bare dry ground of this base gets a wear cell (it can dent).
 * @param base the surface id
 * @returns true when it digs dry
 */
export function digsDry(base: string): boolean {
  return DIG_DRY.has(base);
}

/**
 * The dig rule of a base, or undefined for ground that does not dent.
 * @param base the surface id
 * @returns the rule
 */
export function digRuleOf(base: string): DigRule | undefined {
  return RUT[base];
}

/**
 * How fast a pass digs for the ground's dampness: dry mud at DRY_MUD_DIG, wet sand and gravel at
 * WET_LOOSE_DIG, else 1.
 * @param base the cell's base
 * @param wet whether the cell is wet enough to wear faster (wear.ts WET_WEAR_FROM)
 * @returns the step's factor
 */
export function digPace(base: string, wet: boolean): number {
  if (!wet && (base === 'mud' || base === 'thickMud')) return DRY_MUD_DIG;
  if (wet && (base === 'sand' || base === 'gravel')) return WET_LOOSE_DIG;
  return 1;
}

// GROUND WEAR CHANCES (owner): DAMP sand turns to gravel and damp gravel to dirt by
// DAMP_LOOSE_WEAR a pass (a churned puddle still more: wear.ts WATER_CHURN_CHANCE); dry sand and
// gravel keep their surface; worn dirt goes by wornDirtTo below
const DAMP_LOOSE_WEAR = 0.1;
const DAMP_WORN_TO: Record<string, string> = { sand: 'gravel', gravel: 'dirt' };

// WORN DIRT (owner): DRY dirt turns to mud less the hotter the track - DIRT_TO_MUD_COOL
// at DIRT_COOL_C and below, falling evenly to DIRT_TO_MUD_HOT at DIRT_HOT_C (20 C: ~0.18, 30 C:
// ~0.10); damp ground slides from that up to always (wet). It BAKES to gravel more the hotter:
// none at DIRT_BAKE_FROM_C, DIRT_TO_GRAVEL_HOT at DIRT_BAKE_FULL_C and over (35 C: ~0.12), less
// the damper.
const DIRT_TO_MUD_COOL = 0.25, DIRT_TO_MUD_HOT = 0.03, DIRT_COOL_C = 10, DIRT_HOT_C = 40;
// K12 (passed 11-03; MEASURED: in rain every worn dirt cell turned to mud - Knobhill's whole racing
// line on the first lap): packed dirt stays (wet) dirt; a soaked pass churns it with only this
// share of the old chance; puddles on it still churn to mud (wear.ts WATER_MIX)
const DIRT_WET_MUD_K = 0.12;
const DIRT_TO_GRAVEL_HOT = 0.25, DIRT_BAKE_FROM_C = 25, DIRT_BAKE_FULL_C = 45;

/** A share 0..1 of the way from one temperature to another. */
const heatShare = (trackC: number, fromC: number, toC: number) =>
  Math.max(0, Math.min(1, (trackC - fromC) / (toC - fromC)));

/**
 * The chance worn dirt turns to mud when its passes are done.
 * @param wetShare how damp the cell is, 0 (dry) .. 1 (wet enough to wear faster)
 * @param trackC the track temperature, C
 * @returns the chance, 0..1
 */
export function dirtToMudChance(wetShare: number, trackC: number): number {
  const heat = heatShare(trackC, DIRT_COOL_C, DIRT_HOT_C);
  const dry = DIRT_TO_MUD_COOL + (DIRT_TO_MUD_HOT - DIRT_TO_MUD_COOL) * heat;
  const share = Math.max(0, Math.min(1, wetShare)) * DIRT_WET_MUD_K;
  return dry + (1 - dry) * share;
}

/**
 * The chance worn dirt bakes to gravel when its passes are done.
 * @param wetShare how damp the cell is, 0 (dry) .. 1 (wet)
 * @param trackC the track temperature, C
 * @returns the chance, 0..1
 */
export function dirtToGravelChance(wetShare: number, trackC: number): number {
  const dry = 1 - Math.max(0, Math.min(1, wetShare));
  return DIRT_TO_GRAVEL_HOT * heatShare(trackC, DIRT_BAKE_FROM_C, DIRT_BAKE_FULL_C) * dry;
}

/**
 * What worn dirt becomes when its passes are done: mud, gravel or (null) still
 * dirt, from one draw against the two chances.
 * @param wetShare how damp the cell is, 0 (dry) .. 1 (wet)
 * @param trackC the track temperature, C
 * @returns the new surface id, or null to stay dirt
 */
export function wornDirtTo(wetShare: number, trackC: number): string | null {
  const draw = Math.random(), toMud = dirtToMudChance(wetShare, trackC);
  if (draw < toMud) return 'mud';
  return draw < toMud + dirtToGravelChance(wetShare, trackC) ? 'gravel' : null;
}

/**
 * What the salt crust becomes when its passes are done: mud by the dirt's own chance
 * (dirtToMudChance: the crust dissolves when damp, less the hotter the track), else the dirt below.
 * @param wetShare how damp the cell is, 0 (dry) .. 1
 * @param trackC the track temperature, C
 * @returns the new surface id
 */
export function saltWornTo(wetShare: number, trackC: number): string {
  // (?saltsplit: the crust is harder and breaks mostly to the dirt below: half the mud chance)
  const mudChance = dirtToMudChance(wetShare, trackC) * (FIX.saltsplit ? CRUST_MUD_SHARE : 1);
  return Math.random() < mudChance ? 'mud' : 'dirt';
}

// ?saltsplit: the crust's share of the dirt's mud chance; the salt lake's cracked mud bed breaks
// to mud more often, else to dirt or (now and then) gravel - EST, shown to the owner
const CRUST_MUD_SHARE = 0.5, LAKE_TO_MUD = 0.6, LAKE_TO_DIRT = 0.85;

/**
 * What the salt lake becomes when its passes are done (?saltsplit; off, as the crust).
 * @param wetShare how damp the cell is, 0 (dry) .. 1
 * @param trackC the track temperature, C
 * @returns the new surface id
 */
export function saltLakeWornTo(wetShare: number, trackC: number): string {
  if (!FIX.saltsplit) return saltWornTo(wetShare, trackC);
  const draw = Math.random();
  return draw < LAKE_TO_MUD ? 'mud' : draw < LAKE_TO_DIRT ? 'dirt' : 'gravel';
}

/**
 * What a worn cell's base becomes when its passes are done: dirt and the salt crust over it by
 * chance (wornDirtTo, saltWornTo), dry mud stays, else the base's own next step.
 * @param base the surface id
 * @param normal the base's next step (wear.ts BASE_WEAR)
 * @param wet whether the cell is wet enough to wear faster
 * @param wetShare how damp the cell is, 0 (dry) .. 1
 * @param trackC the track temperature, C
 * @returns the new surface id
 */
export function nextBaseOf(base: string, normal: string, wet: boolean, wetShare: number,
  trackC: number): string {
  if (base === 'salt') return saltWornTo(wetShare, trackC);
  if (base === 'saltlake') return saltLakeWornTo(wetShare, trackC);
  if (base === 'dirt') return wornDirtTo(wetShare, trackC) || base;
  return wearHolds(base, wet) ? base : normal;
}

/**
 * Whether ground whose passes are done stays as it is this time: dry mud always (it thickens
 * only with water, levelmud.ts); dirt goes by wornDirtTo instead.
 * @param base the surface id
 * @param wet whether the cell is wet enough to wear faster
 * @returns true to keep the base
 */
export function wearHolds(base: string, wet: boolean): boolean {
  return base === 'mud' && !wet;
}

// GRAVEL TO SAND (owner: "gravel should have a chance to turn into sand when it's
// dry / increased chance when hotter"): a DRY pass over gravel turns it to sand by a chance
// rising with the track's heat - GRAVEL_SAND_COOL at GRAVEL_SAND_COOL_C and below to
// GRAVEL_SAND_HOT at GRAVEL_SAND_HOT_C and over (damp sand turns back to gravel, above)
const GRAVEL_SAND_COOL = 0.02, GRAVEL_SAND_HOT = 0.1, GRAVEL_SAND_COOL_C = 15;
const GRAVEL_SAND_HOT_C = 40;

/**
 * The chance a dry pass turns gravel to sand.
 * @param trackC the track temperature, C
 * @returns the chance, 0..1
 */
export function gravelToSandChance(trackC: number): number {
  const heat = heatShare(trackC, GRAVEL_SAND_COOL_C, GRAVEL_SAND_HOT_C);
  return GRAVEL_SAND_COOL + (GRAVEL_SAND_HOT - GRAVEL_SAND_COOL) * heat;
}

/**
 * What loose ground turns into on this pass: damp sand -> gravel, damp gravel -> dirt, dry
 * gravel -> sand (likelier the hotter).
 * @param base the surface id
 * @param wet whether the cell is wet enough to wear faster
 * @param trackC the track temperature, C
 * @returns the new surface id, or null to stay
 */
export function dampWornTo(base: string, wet: boolean, trackC: number): string | null {
  if (!wet) {
    if (base !== 'gravel') return null;
    return Math.random() < gravelToSandChance(trackC) ? 'sand' : null;
  }
  if (!DAMP_WORN_TO[base]) return null;
  return Math.random() < DAMP_LOOSE_WEAR ? DAMP_WORN_TO[base] : null;
}

// WORN SAND ON A GRAVEL BED (MEASURED, the RWD climbs at Sweaty Lamb: the dry line's gravel worn
// to sand by the rule above, 35-46 % of a climb's worn cells by a race's end, dragged as DEEP sand
// - plough 1.9, 0.19 g on top of a 17 % slope, more than a front-engined RWD car's rear axle gives
// from a standstill): sand worn from other ground is a THIN loose layer on the hard bed it came
// from. It looks, sounds and sprays as sand; the tyre bites through it to the gravel bed - grip
// (mu, peakK, longK) THIN_BED of the way from sand to gravel - and it drags only as the gravel
// (deep sand's plough is the wheel sinking in). The level's own sand, deep or wet, is as it was.
const THIN_BED = 0.5;
let thinSand: Surface | null = null;

/**
 * The thin layer of sand on a gravel bed.
 * @returns the surface
 */
function thinLayer(): Surface {
  const sand = SURFACES.sand, bed = SURFACES.gravel;
  const mix = (thin: number, bedValue: number) => thin + (bedValue - thin) * THIN_BED;
  return { ...sand, mu: mix(sand.mu, bed.mu), peakK: mix(sand.peakK, bed.peakK),
    longK: mix(sand.longK || 1, bed.longK || 1), plough: bed.plough };
}

/**
 * What a worn cell's tyre feels for its base: the thin layer for sand worn from other
 * ground, else the base as it is.
 * @param base the cell's base now
 * @param orig the cell's ground before any wear
 * @returns the thin layer, or null for the base itself
 */
export function wornLayer(base: string, orig: string): Surface | null {
  if (base !== 'sand' || orig === 'sand') return null;
  return thinSand ??= thinLayer();
}
