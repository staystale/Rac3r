// game/driftdeal.ts - HOW A DRIFT EVENT DEALS ITS CARS (?driftevent, docs/specs/drift.md 10): a
// pro drift event is run by DRIFT-SPEC cars at their race levels, the field and you. Dealt without
// it (the plain VS AI deal) every AI was your own car id (AI CARS: same) or your class's, each at
// its ROAD stock (a road car's physics: 151 kW with ?s13road), because a build is only dealt at its
// race levels where the player is in a class with builds or ?buildlist names builds, and the Drift
// Pro class has plain cars. Pure but for the reads of the roster and the levels.
import { FIX } from "../core/fixes.ts";
import { LEVEL } from "../world/state.ts";
import { lcg } from "../core/random.ts";
import { CAR_CLASSES } from "../carclass.ts";
import { faultMods, levelMods, levelsOf, rallyLevels, stockLevels } from "../carlevels.ts";
import { levelSpecOf } from "../levelspec.ts";
import { GAINS } from "../ai/driftControl.ts";
import type { CarLevels } from "../carlevels.ts";

/**
 * The Drift Pro series' cars (carclass.ts: family drift, type Pro): its own cars and, with the road
 * versions moved out (?s13road ...), its builds.
 * @returns roster ids
 */
function seriesCars(): string[] {
  const series = CAR_CLASSES.find((each) => each.family === 'drift' && each.type === 'Pro');
  return series ? [...series.cars, ...(series.builds || [])] : [];
}

/** @returns the drift event is on: the switches and a drift level */
export const driftDealOn = (): boolean => FIX.drift && FIX.driftevent && !!LEVEL.drift;

/**
 * The field's cars: the Drift Pro series' cars, each series' car dealt in turn from a shuffled
 * deck (as the class deal), by the race's seed.
 * @param count how many AI
 * @param seed the spawn's seed
 * @returns roster ids
 */
export function driftFieldIds(count: number, seed: number): string[] {
  const pool = seriesCars(), rnd = lcg(seed >>> 0), out: string[] = [];
  while (out.length < count) {
    const deck = pool.slice();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    out.push(...deck);
  }
  return out.slice(0, count);
}

/** The car fields a drift build sets. */
interface BuildCar { mods: Record<string, number>; spec: Record<string, unknown>;
  levels?: CarLevels | null }

/**
 * Whether a car is the series' and sits at its stock levels (not one the player has upgraded
 * himself): it is fitted at its race levels.
 * @param carId the roster id
 * @param levels the car's levels now
 * @returns true when it should be fitted
 */
export function wantsDriftBuild(carId: string, levels: CarLevels | null | undefined): boolean {
  const race = rallyLevels(carId), stock = stockLevels(carId);
  if (!race || !stock || !seriesCars().includes(String(carId).split('#')[0])) {
    return false;
  }
  const now = levels ?? stock;
  return (Object.keys(stock) as (keyof CarLevels)[]).every((key) => now[key] === stock[key]);
}

/**
 * Fits a car at its drift build: its race levels' mods, faults and spec (the steering lock, rear
 * axle and no aids with ?driftspec).
 * @param car the car
 * @param carId the roster id
 * @returns the levels it is fitted at, or null (not a series car)
 */
export function fitDriftBuild(car: BuildCar, carId: string): CarLevels | null {
  const race = rallyLevels(carId);
  if (!race || !wantsDriftBuild(carId, car.levels ?? levelsOf(carId, null))) return null;
  Object.assign(car.mods, levelMods(carId, race), faultMods(race));
  Object.assign(car.spec, levelSpecOf(carId, race));
  car.levels = race;
  return race;
}

// ---- THE AI KNOWS ITS SCORE: once a bend a driver compares its running total with its target ----
// the best score of any finished run of this event so far (the field's leader)
const field = { best: 0 };
/** A new event: nobody has scored. */
export const resetFieldBest = (): void => {
  field.best = 0;
};
/**
 * A finished run's points, for the leader's best.
 * @param points the points
 */
export const noteFieldBest = (points: number): void => {
  if (points > field.best) field.best = points;
};

// behind by this share of the target (or more) a driver pushes; ahead by this share it plays safe
const BEHIND_SHARE = 0.1, AHEAD_SHARE = 0.25;
// it pushes only with this many bends or fewer to go
const PUSH_BENDS = 3;

/**
 * How hard a driver pushes: its running total (the judges' reading to here, whole lap's scale)
 * projected over the lap, against its target - the leader's best so far or its own earlier run.
 * One call a bend, never a step.
 * @param total the judges' running total now (ai/driftJudge.ts splitOf)
 * @param bendsDone bends passed
 * @param bends bends in the lap
 * @param own the driver's own earlier run's points (0: none)
 * @returns -1 (safe) .. 1 (all in); 0 with no target
 */
export function driftPush(total: number, bendsDone: number, bends: number, own: number): number {
  const target = Math.max(field.best, own);
  if (!GAINS.push || target <= 0 || bendsDone < 1 || bends < 1) return 0;
  const projected = total * bends / bendsDone, gap = (target - projected) / target;
  if (gap > BEHIND_SHARE && bends - bendsDone <= PUSH_BENDS) return Math.min(1, 2 * gap);
  if (gap < -AHEAD_SHARE) return -Math.min(1, -gap);
  return 0;
}
