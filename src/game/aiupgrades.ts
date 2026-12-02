// game/aiupgrades.ts - THE AI'S UPGRADES (?aiupgrades; owner 12-02: "AI should have random upgrades
// applied for a race, within spec for that race; same for test. In test, AI upgrades should be a
// toggleable switch in the pre-race menu, and it only appears if AI is turned on"). Each AI car
// gets its own levels for the race, drawn from the race's seed: each stat at its anchor plus 0 ..
// AI_UP[stat] (a road version - roadversions.ts - anchored on its rally / RX build, the field it
// races in; any other car on its stock), ENGINE never past AI_ENGINE_TOP (an engine swap is no
// race's spec) unless the anchor is already there. The levels drive the car as yours do - its
// mods (carlevels.ts levelMods: power, gearbox, grip, dampers, weight, toughness), QUALITY's
// faults, and (?upgradelooks) the looks. A fixed-spec car (no levels) is as built.
// INTERIM: the series' own bottom and top limits (docs/specs/upgrades.md "Series") do not exist
// yet - until they do, a race's spec is each car's own anchor and this window above it.
import { FIX } from '../core/fixes.ts';
import { lcg } from '../core/random.ts';
import { faultMods, levelMods, rallyLevels, stockLevels, STAT_NAMES, LEVEL_MAX } from
  '../carlevels.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { looksOf } from '../upgradelooks.ts';
import { game, shared } from './state.ts';
import type { GameCar } from './state.ts';

// levels an AI car may be over its anchor, per stat (QUALITY a little: the field's builds are
// sound, not all of them better finished)
const AI_UP: Record<StatName, number> = { engine: 2, body: 2, suspension: 2, drivetrain: 2,
  quality: 1 };
// the highest ENGINE level a race's AI reaches by upgrades: 9 and 10 are an engine swap
const AI_ENGINE_TOP = 8;

/**
 * Whether this race's AI cars run upgraded: always in a race, in TEST only with the setup's AI
 * UPGRADES on.
 * @returns true when they do
 */
export const aiUpgradesOn = (): boolean => FIX.aiupgrades
  && (!game.testMode || shared.aiUpgrades !== false);

/**
 * One AI car's levels for a race: its anchor (a road version's rally build, else its stock) plus
 * a seeded 0 .. AI_UP a stat.
 * @param carId the roster id (an AI's "id#n" too)
 * @param seed the race's seed
 * @param index the car's place in the field
 * @returns the levels, or null for a fixed-spec car
 */
export function aiLevelsFor(carId: string, seed: number, index: number): CarLevels | null {
  const anchor = rallyLevels(carId) ?? stockLevels(carId);
  if (!anchor) return null;
  const rnd = lcg(((seed * 31 + (index + 1) * 977) >>> 0) || 1);
  const levels = { ...anchor };
  for (const stat of STAT_NAMES) {
    const top = stat === 'engine' ? Math.max(anchor.engine, AI_ENGINE_TOP) : LEVEL_MAX;
    levels[stat] = Math.min(top, anchor[stat] + Math.floor(rnd() * (AI_UP[stat] + 1)));
  }
  return levels;
}

/**
 * Puts an AI car's levels on it: its mods, QUALITY's faults and (?upgradelooks) its looks. Before
 * its fuel is filled (BODY's weight is the fuel's base: game/fuel.ts).
 * @param car the AI car
 * @param carId its roster id
 * @param levels its levels (from aiLevelsFor)
 */
function applyAiLevels(car: GameCar, carId: string, levels: CarLevels): void {
  Object.assign(car.mods, levelMods(carId, levels));
  Object.assign(car.mods, faultMods(levels));
  if (FIX.upgradelooks || FIX.roadversions) car.spec.looks = looksOf(carId, levels);
}

/**
 * An AI car's build for this race when its upgrades are on: its levels drawn and put on it.
 * @param car the AI car
 * @param carId its roster id
 * @param seed the race's seed
 * @param index its place in the field
 * @returns the levels it races at, or null (upgrades off, or a fixed-spec car)
 */
export function aiBuildFor(car: GameCar, carId: string, seed: number, index: number):
  CarLevels | null {
  const levels = aiUpgradesOn() ? aiLevelsFor(carId, seed, index) : null;
  if (levels) applyAiLevels(car, carId, levels);
  return levels;
}
