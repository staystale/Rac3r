// upgradevariety.ts - UPGRADE VARIETY (?upvariety, owner 12-15): every car takes all 10 levels of
// every upgrade and improves at each, within its OWN limit - the profile (upgradeprofiles.ts) sets
// what level 10 is worth to that car in total, and the levels from where the car starts climbing
// up to 10 share that gain in equal steps (power: equal ratios; weight, grip, gear change: equal
// shares of the gain), so each level is a real gain and none is zero.
// WHERE THE SPREAD STARTS: at the car's stock level, or - for a road version with a race build
// (rally / RX / GT3 / BTCC rows) - at its race level on that stat: up to it the game's own path
// stands (the car is exactly its race build at its race levels, and below stock the car is worn as
// before), past it the profile's spread carries on to 10. The Fiester's RX engine swap is the
// game's own engine path, untouched.
import { ROSTER } from './cars.ts';
import { CAGE_LEVEL } from './carchassis.ts';
import {
  levelModsToday, rallyLevels, rallyRowOf, stockLevels, hasRallyBox, RACE_BUILDS,
  LEVEL_MAX, type CarLevels, type LevelMods, type StatName,
} from './carlevels.ts';
import { RACE_VERSIONS, roadIdOf } from './raceversions.ts';
import { FIX } from './core/fixes.ts';
import { LOCK_STOCK, lockLimitOf, profileOf, type UpgradeProfile } from './upgradeprofiles.ts';

// the least a level adds to the power over the one before: as the game's ladder (carlevels.ts
// MIN_STEP), so no two levels are the same
const MIN_POWER_STEP = 0.03;
// the share of the road -> race grip gap that is the suspension's today (carchassis.ts
// SUSPENSION_GRIP_SHARE): a profile's grip share is read against it
const TODAY_GRIP_SHARE = 0.5;
// the car whose power path is an engine swap, left exactly as the game has it
const SWAP_CAR = 'fiester-mk7';

/**
 * The levels the profile's spread starts from, stat by stat: the stock level, or the race build's
 * level on it where that is higher.
 * @param ref the roster id, or a build key (the race version it climbs through)
 * @param stock its stock levels
 * @returns the start levels
 */
export function spreadStartOf(ref: string, stock: CarLevels): CarLevels {
  const buildId = RACE_BUILDS[roadIdOf(ref)];
  const race = rallyLevels(ref) ?? (buildId ? stockLevels(buildId) : null);
  const start = { ...stock };
  if (!race) return start;
  for (const stat of Object.keys(start) as StatName[]) {
    start[stat] = Math.max(stock[stat], Math.min(LEVEL_MAX, race[stat]));
  }
  // (?raceownstats: a race version's ENGINE spread starts at its own race level)
  if (FIX.raceownstats && ref in RACE_VERSIONS) start.engine = Math.min(LEVEL_MAX, race.engine);
  return start;
}

/**
 * Something that falls (or rises) from `from` toward its today's-ladder value, scaled: the
 * profile's share of the ladder's gain past the start level.
 * @param todayValue the value the game's ladder gives at the level
 * @param startValue the ladder's value at the start level
 * @param share the profile's share of the ladder's gain
 * @returns the value
 */
const sharedGain = (todayValue: number, startValue: number, share: number): number =>
  startValue + share * (todayValue - startValue);

/**
 * ENGINE: the power multiplier at a level. Up to the spread's start the game's own; past it equal
 * ratios up to the profile's total at level 10 (at least MIN_POWER_STEP a level).
 * @param ref the roster id, or a build key
 * @param levels the levels
 * @param start the spread's start levels
 * @param profile the car's profile
 * @returns the multiplier
 */
function powerAt(ref: string, levels: CarLevels, start: CarLevels, profile: UpgradeProfile):
  number {
  const today = levelModsToday(ref, levels).power;
  const from = start.engine;
  if (roadIdOf(ref) === SWAP_CAR || levels.engine <= from || from >= LEVEL_MAX) return today;
  const fromPower = levelModsToday(ref, { ...levels, engine: from }).power;
  const steps = LEVEL_MAX - from;
  const total = Math.max(profile.power, fromPower * (1 + MIN_POWER_STEP) ** steps);
  return fromPower * (total / fromPower) ** ((levels.engine - from) / steps);
}

/**
 * BODY: the mass multiplier at a level - the profile's strip shared over the levels from stock to
 * 10; a road version's rally mass (the class's floor) from its race BODY level, the strip's step
 * carrying on from it.
 * @param ref the roster id, or a build key
 * @param levels the levels
 * @param stock the stock levels
 * @param profile the car's profile
 * @returns the multiplier
 */
function massAt(ref: string, levels: CarLevels, stock: CarLevels, profile: UpgradeProfile):
  number {
  if (levels.body <= stock.body || stock.body >= LEVEL_MAX) return 1;
  const stepShare = profile.strip / (LEVEL_MAX - stock.body);
  const rally = rallyLevels(ref), rallyRow = rallyRowOf(ref);
  const road = ROSTER.find((row) => row.id === roadIdOf(ref));
  const stripped = 1 - stepShare * (levels.body - stock.body);
  if (!rally || !rallyRow || !road || rally.body <= stock.body) return stripped;
  const raceShare = rallyRow.mass / road.mass;
  if (levels.body >= rally.body) return raceShare * (1 - stepShare * (levels.body - rally.body));
  // (?cageweight: a race version heavier than the stripped road car - the cage, the wide shell -
  // brings the extra in from the cage's level, in equal steps)
  const cage = Math.max(CAGE_LEVEL, stock.body + 1);
  const extra = raceShare - (1 - stepShare * (rally.body - stock.body));
  if (!FIX.cageweight || levels.body < cage || extra <= 0) return stripped;
  return stripped + extra * (levels.body - cage + 1) / (rally.body - cage + 1);
}

/**
 * The mods a car's levels set under the upgrade profiles: the game's own mods with the profile's
 * ENGINE power, BODY weight, SUSPENSION grip and DRIVETRAIN gain over them. A car with no profile
 * or at fixed spec keeps the game's own.
 * @param carId the roster id (an AI's "id#n" too), or a build key (the race version it runs)
 * @param levels its levels (null: fixed spec)
 * @returns the mods
 */
export function varietyMods(carId: string, levels: CarLevels | null): LevelMods {
  const ref = String(carId).split('#')[0], base = roadIdOf(ref);
  const stock = stockLevels(base), profile = profileOf(base);
  const today = levelModsToday(ref, levels);
  if (!levels || !stock || !profile) return today;
  const start = spreadStartOf(ref, stock);
  const todayAt = (stat: StatName) => levelModsToday(ref, { ...levels, [stat]: start[stat] });
  const gripShare = profile.grip / TODAY_GRIP_SHARE;
  const power = powerAt(ref, levels, start, profile);
  const isPastGrip = levels.suspension > start.suspension;
  const isPastBox = levels.drivetrain > start.drivetrain;
  const gripStart = todayAt('suspension'), boxStart = todayAt('drivetrain');
  const grip = isPastGrip ? sharedGain(today.gripLat, gripStart.gripLat, gripShare) : today.gripLat;
  const gripLong = isPastGrip
    ? sharedGain(today.gripLong, gripStart.gripLong, gripShare) : today.gripLong;
  return {
    ...today, power, mass: massAt(ref, levels, stock, profile),
    gripLat: grip, gripLong,
    shiftTime: isPastBox
      ? sharedGain(today.shiftTime, boxStart.shiftTime, profile.drivetrain) : today.shiftTime,
    inertia: isPastBox
      ? sharedGain(today.inertia, boxStart.inertia, profile.drivetrain) : today.inertia,
    finalDrive: power > 1 && !hasRallyBox(ref, levels.drivetrain) ? power ** (-1 / 3) : 1,
  };
}

/**
 * STEERING LOCK at a SUSPENSION level (an upgrade, not a mode rule): from the car's stock lock in
 * equal steps to its own limit at level 10 (upgradeprofiles.ts LOCK_LIMITS, EST). Null where the
 * car is at or below its stock suspension, has no profile, or its limit is no more than its stock.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels
 * @returns rad, or null (its own spec stands)
 */
export function steerLockAt(carId: string, levels: CarLevels | null): number | null {
  const base = roadIdOf(carId), stock = stockLevels(base);
  const row = ROSTER.find((each) => each.id === base);
  if (!levels || !stock || !row || !profileOf(base) || levels.suspension <= stock.suspension) {
    return null;
  }
  const own = row.steerMax ?? LOCK_STOCK, limit = lockLimitOf(base, row.drive);
  if (limit <= own || stock.suspension >= LEVEL_MAX) return null;
  const share = (levels.suspension - stock.suspension) / (LEVEL_MAX - stock.suspension);
  return own + (limit - own) * Math.min(1, share);
}
