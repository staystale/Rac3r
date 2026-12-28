// story/legalbuild.ts - THE STRONGEST BUILD OF A CAR THAT IS STILL ONE OF AN EVENT'S CLASSES
// (?inclass, ?fieldblend): a rival never races a build the player would be refused in. More
// ENGINE can make a car one of another class (carclass.ts racingClassOf), so the builds are tried
// from the strongest down.
import { racingClassOf } from '../carclass.ts';
import { LEVEL_MAX } from '../carlevels.ts';
import { specAt } from '../seriesspec.ts';
import { bandKeyOf } from './eventladder.ts';
import type { CarLevels } from '../carlevels.ts';

/** What a build may be: the event's classes, its top ENGINE and BODY, and kW per tonne at most. */
export interface BuildRule {
  bands: readonly string[]; engine: number; body: number; most: number;
}

/** A build, its power to weight and (once asked) its class's key. */
export interface Build { levels: CarLevels; kwPerTonne: number; band?: string }

// each car's builds (by its other levels) from its stock ENGINE and BODY up, strongest first (one
// level's figures cost a few ms on a phone, so they are kept)
const BUILDS = new Map<string, Build[]>();

/**
 * A car's builds, strongest first. ENGINE moves only the power and BODY only the weight, so each
 * level is worked out once and the two are multiplied.
 * @param carId the roster id
 * @param stock its stock levels
 * @returns the builds
 */
function buildsOf(carId: string, stock: CarLevels): Build[] {
  const key = carId + '/' + Object.values(stock).join('/'), kept = BUILDS.get(key);
  if (kept) return kept;
  const figureAt = (levels: CarLevels) => specAt(carId, levels)?.kwPerTonne ?? 0;
  const base = figureAt(stock) || 1, builds: Build[] = [], bodies: number[] = [];
  for (let body = stock.body; body <= LEVEL_MAX; body++) {
    bodies.push(figureAt({ ...stock, body }) / base);
  }
  for (let engine = stock.engine; engine <= LEVEL_MAX; engine++) {
    const power = figureAt({ ...stock, engine });
    bodies.forEach((share, above) => builds.push({ kwPerTonne: power * share,
      levels: { ...stock, engine, body: stock.body + above } }));
  }
  builds.sort((one, two) => two.kwPerTonne - one.kwPerTonne);
  BUILDS.set(key, builds);
  return builds;
}

/**
 * A car's strongest build inside the rule.
 * @param carId the roster id
 * @param stock its stock ENGINE and BODY, with the other levels it races at
 * @param rule the rule
 * @returns the build, or null when none is inside
 */
export function strongestBuild(carId: string, stock: CarLevels, rule: BuildRule): Build | null {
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
  return buildsOf(carId, stock).find(isInside) ?? null;
}

/**
 * A rival's dealt levels, or when they make its car one of another class (the player would be
 * refused in it) the strongest build of the same car, no stronger than the dealt one, that is of
 * the event's classes; none, its stock ENGINE and BODY when those are (on a DS3 RX more BODY is
 * weight, and only the stock car is still a hatch).
 * @param carId the roster id
 * @param stock its stock levels
 * @param dealt the levels it was dealt
 * @param bands the event's classes
 * @returns the levels (the dealt ones when no build of it is of the classes)
 */
export function heldToBands(carId: string, stock: CarLevels, dealt: CarLevels,
  bands: readonly string[]): CarLevels {
  const own = racingClassOf(carId, dealt);
  if (own && bands.includes(bandKeyOf(own))) return dealt;
  const base = { ...dealt, engine: stock.engine, body: stock.body };
  const held = strongestBuild(carId, base, { bands, engine: dealt.engine, body: dealt.body,
    most: specAt(carId, dealt)?.kwPerTonne ?? 0 })
    ?? strongestBuild(carId, base, { bands, engine: stock.engine, body: stock.body,
      most: Infinity });
  return held?.levels ?? dealt;
}
