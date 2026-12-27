// story/legalbuild.ts - THE STRONGEST BUILD OF A CAR THAT IS STILL ONE OF AN EVENT'S CLASSES
// (?fieldblend): a rival never races a build the player would be refused in. More ENGINE can make a
// car one of another class (carclass.ts racingClassOf), so the builds are tried from the strongest
// down.
import { racingClassOf } from '../carclass.ts';
import { LEVEL_MAX } from '../carlevels.ts';
import { specAt } from '../seriesspec.ts';
import { bandKeyOf } from './eventladder.ts';
import type { CarLevels } from '../carlevels.ts';

/** What a build may be: the event's classes, its top ENGINE and BODY, and kW per tonne at most. */
export interface BuildRule { bands: readonly string[]; engine: number; body: number; most: number }

/** A build, its power to weight and (once asked) its class's key. */
export interface Build { levels: CarLevels; kwPerTonne: number; band?: string }

// each car's builds from its stock ENGINE and BODY up, strongest first (one level's figures cost
// a few ms on a phone, so they are kept)
const BUILDS = new Map<string, Build[]>();

/**
 * A car's builds, strongest first. ENGINE moves only the power and BODY only the weight, so each
 * level is worked out once and the two are multiplied.
 * @param carId the roster id
 * @param stock its stock levels
 * @returns the builds
 */
function buildsOf(carId: string, stock: CarLevels): Build[] {
  const kept = BUILDS.get(carId);
  if (kept) return kept;
  const figureAt = (levels: CarLevels) => specAt(carId, levels)?.kwPerTonne ?? 0;
  const base = figureAt(stock) || 1, builds: Build[] = [], bodies: number[] = [];
  for (let body = stock.body; body <= LEVEL_MAX; body++) {
    bodies.push(figureAt({ ...stock, body }) / base);
  }
  for (let engine = stock.engine; engine <= LEVEL_MAX; engine++) {
    const power = figureAt({ ...stock, engine });
    bodies.forEach((share, up) => builds.push({ kwPerTonne: power * share,
      levels: { ...stock, engine, body: stock.body + up } }));
  }
  builds.sort((one, two) => two.kwPerTonne - one.kwPerTonne);
  BUILDS.set(carId, builds);
  return builds;
}

/**
 * A car's strongest build inside the rule.
 * @param carId the roster id
 * @param stock its stock levels
 * @param rule the rule
 * @returns the build (none inside: its stock)
 */
export function strongestBuild(carId: string, stock: CarLevels, rule: BuildRule): Build {
  const isInside = (build: Build): boolean => {
    const { levels, kwPerTonne } = build;
    if (kwPerTonne > rule.most || levels.engine > Math.max(stock.engine, rule.engine)
      || levels.body > Math.max(stock.body, rule.body)) return false;
    if (build.band === undefined) {
      const own = racingClassOf(carId, levels);
      build.band = own ? bandKeyOf(own) : '';
    }
    return rule.bands.includes(build.band);
  };
  return buildsOf(carId, stock).find(isInside)
    ?? { levels: stock, kwPerTonne: specAt(carId, stock)?.kwPerTonne ?? 0 };
}
