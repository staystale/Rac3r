// carchassis.ts - SUSPENSION AND BODY LEVELS (step 2 of docs/specs/upgrades.md: the
// agreed SUSPENSION - usable grip, how much the ground steers you - and BODY - every damage and
// puncture chance, WEIGHT, a cage from 4-6). Each level reaches the physics only through the mods
// seam (cars.ts Mods): SUSPENSION -> gripLat and gripLong (usable grip) and damping (the dampers,
// physics/loads.ts: how a bump or kerb unsettles it); BODY -> mass (a stripped shell),
// damageTaken (TOUGHNESS: a cage, seam welding, a spaceframe; damage.ts). Not the puncture chance:
// punctures are QUALITY's alone (owner 11-30). At the car's stock levels every one is 1, except
// TOUGHNESS: each car takes a hit by its own build (stockToughness), heavier taking less.
import { FIX } from './core/fixes.ts';
import { type Mods } from './cars.ts';
import { rosterRowOf } from './rosterrow.ts';
import type { CarLevels } from './carlevels.ts';

/** The mods SUSPENSION and BODY set. */
export type ChassisMods = Pick<Mods, 'gripLat' | 'gripLong' | 'damping' | 'mass' | 'damageTaken'>;

// SUSPENSION'S USABLE GRIP by level (index level - 1): the MEASURED stock grip of the roster's cars
// at each stock SUSPENSION level (tools/carstats.mjs gripG, the median: 3 0.95 over 34 cars, 4 1.05
// over 26, 6 1.27 over 3, 7 1.33 over 10, 8 1.36 over 15); 5 between 4 and 6 (its two cars, the
// Seven and the Huracan, sit at 1.33); 1-2 worn (WORN_GRIP); 9-10 the 7 -> 8 step on
const GRIP_BY_LEVEL = [0.95, 0.95, 0.95, 1.05, 1.16, 1.27, 1.33, 1.36, 1.39, 1.42];
// the share of the road -> race grip gap that is the suspension's: the rest is the tyres (the shop)
// and the aero - AGREED (owner 12-01)
const SUSPENSION_GRIP_SHARE = 0.5;
// the grip a worn suspension (level 1: tired dampers, play in the bushes) keeps of its stock
const WORN_GRIP = 0.92;
// SUSPENSION'S DAMPERS by level: the MEASURED damping ratios (spec.susZ median) of the stock road
// cars (level 3: 0.40) and the race builds (6-8: 0.44), even between, the same step on to 10
const DAMPING_BY_LEVEL = [0.40, 0.40, 0.40, 0.408, 0.416, 0.424, 0.432, 0.44, 0.448, 0.456];
// the damping worn dampers (level 1) keep of their stock
const WORN_DAMPING = 0.8;
// BODY'S WEIGHT: the share of its weight a level above stock strips (panels, glass, trim, sound
// deadening); none below stock
const STRIP_PER_LEVEL = 0.015;
// ?cageweight: the BODY level the roll cage goes in at (upgradelooks.ts draws it from there; its
// weight: upgradevariety.ts massAt), and what its stiffness gives the dampers (a proposal)
export const CAGE_LEVEL = 4;
const CAGE_DAMPING = 1.04;
// BODY'S TOUGHNESS by level (index level - 1): the damage a hit does, against an everyday level-3
// shell; 1-2 rust, a cage from 4, seam welding, a spaceframe at 8-10
const DAMAGE_BY_LEVEL = [1.25, 1.1, 1, 0.92, 0.85, 0.78, 0.72, 0.66, 0.62, 0.58];
// a car's own build (TOUGHNESS, the agreed garage): the measured 50 km/h wall hit did the same to
// every car; now a car of REF_MASS_KG takes it as measured, heavier less and lighter more, as the
// square root of the weight (an F1 car 1.28x, a Polo 1.10x, a V70 R 0.88x, a tractor 0.34x)
const REF_MASS_KG = 1300, TOUGHNESS_EXP = 0.5;

/**
 * A car's own toughness, as built: the share of a hit's damage it takes (1 at REF_MASS_KG).
 * @param carId the roster id (an AI's "id#n" too)
 * @returns x the damage
 */
export function stockToughness(carId: string): number {
  const row = rosterRowOf(String(carId).split('#')[0]);
  return row ? (REF_MASS_KG / row.mass) ** TOUGHNESS_EXP : 1;
}

/**
 * A ladder's value at a level against the car's stock level: worn below stock (a straight line
 * from `worn` at level 1 to 1 at stock), the ladder's ratio above it.
 * @param ladder the values by level (index level - 1)
 * @param stock the stock level
 * @param level the level
 * @param worn the multiplier at level 1
 * @returns the multiplier (1 at stock)
 */
function ladderAt(ladder: number[], stock: number, level: number, worn: number): number {
  if (level === stock) return 1;
  if (level < stock) return stock <= 1 ? 1 : worn + (1 - worn) * (level - 1) / (stock - 1);
  return ladder[level - 1] / ladder[stock - 1];
}

/**
 * The mods a car's SUSPENSION and BODY levels set; a fixed-spec car (no levels) its own toughness
 * and 1 on the rest.
 * @param carId the roster id
 * @param levels its levels (null: fixed spec)
 * @param stock its stock levels (null: fixed spec)
 * @returns the mods
 */
export function chassisMods(carId: string, levels: CarLevels | null,
  stock: CarLevels | null): ChassisMods {
  const toughness = stockToughness(carId);
  if (!levels || !stock) {
    return { gripLat: 1, gripLong: 1, damping: 1, mass: 1, damageTaken: toughness };
  }
  const gripRatio = ladderAt(GRIP_BY_LEVEL, stock.suspension, levels.suspension, WORN_GRIP);
  const grip = gripRatio > 1 ? 1 + SUSPENSION_GRIP_SHARE * (gripRatio - 1) : gripRatio;
  const bodyRatio = ladderAt(DAMAGE_BY_LEVEL, stock.body, levels.body,
    DAMAGE_BY_LEVEL[0] / DAMAGE_BY_LEVEL[2]);
  const hasCage = FIX.cageweight && stock.body < CAGE_LEVEL && levels.body >= CAGE_LEVEL;
  return {
    gripLat: grip, gripLong: grip,
    damping: ladderAt(DAMPING_BY_LEVEL, stock.suspension, levels.suspension, WORN_DAMPING)
      * (hasCage ? CAGE_DAMPING : 1),
    mass: 1 - STRIP_PER_LEVEL * Math.max(0, levels.body - stock.body),
    damageTaken: toughness * bodyRatio,
  };
}

// ?rollsense: a SUSPENSION level above stock lowers the car and, from level 7 (the wide-track
// look), widens it: the centre of gravity falls with the level's usable grip, so the tip point
// rises at least as much as the grip does, and the wider track adds to it. A worn level below
// stock changes nothing. m of track per level from level 7:
const WIDE_FROM_LEVEL = 7, WIDE_PER_LEVEL = 0.02;
// the centre of gravity falls by gripLat to this power: a level's tip point must rise at least as
// much as the cornering grip MEASURED at that level (tools/scratch/n39-rolltest.mjs table), which
// runs a little over the gripLat mod (the tyre's own gain and the car's weight transfer)
const CG_PER_GRIP = 1.25;

/**
 * The stance SUSPENSION sets for the rollover (physics/rollstance.ts): the centre of gravity's
 * height as a share of the car's own, and metres of track added.
 * @param levels its levels
 * @param stock its stock levels
 * @param gripLat the usable cornering grip its levels give (the car's own gripLat mod)
 * @returns the fields to set on the spec, or null (switch off, a fixed spec)
 */
export function stanceMods(levels: CarLevels | null, stock: CarLevels | null,
  gripLat: number): { cgScale: number; trackAdd: number } | null {
  if (!FIX.rollsense || !levels || !stock) return null;
  const widened = Math.max(0, Math.max(levels.suspension, WIDE_FROM_LEVEL - 1)
    - Math.max(stock.suspension, WIDE_FROM_LEVEL - 1));
  return { cgScale: gripLat > 1 ? gripLat ** -CG_PER_GRIP : 1,
    trackAdd: WIDE_PER_LEVEL * widened };
}
