// THE FINER LADDER (?finerweather): the world's weather as a step every game hour on a ladder of
// kinds, a pure function of the hour (no save). The weather of an hour is a smooth seeded noise
// (a slow swell, a quicker one and a little hourly dice) read through its own distribution, so it
// is uniform 0 .. 1; the season lays its shares along the ladder as bands, and the hour's kind is
// the band that number falls in. Neighbouring hours are close on the ladder, so the weather stays
// or moves a step, and sometimes two (a sudden storm). The shares of the season are therefore the
// season's own (seasonOdds), whatever the pace of the noise.
//
// The ladder: SUPERHOT, HOT, DRY, DRIZZLE, RAIN, HEAVY, then the snow's FLURRY and SNOW at the far
// end (a rain turning to snow). A winter has no hot days: HEAVY, RAIN, DRIZZLE, DRY, FLURRY, SNOW.
// Dry never jumps to rain, heavy or snow in one hour: it passes through its light kind.

import { calendarAt } from "./clock.ts";
import type { WeatherKind } from "./weather.ts";
import { seasonOdds } from "./weather.ts";
import { hash2d } from "../core/random.ts";

const HOUR_S = 3600;
/**
 * The noise's three layers: lattice spacing in game hours, weight and salt. Tuned so that the
 * same kind lasts about 2-4 game hours (5-10 real minutes) and a four minute race rarely changes
 * between dry and wet tyres (tools/scratch/_weathervary.mjs).
 */
const LAYERS = [
  { hours: 9, weight: 1, salt: 31 },
  { hours: 3.2, weight: 0.6, salt: 32 },
  { hours: 1, weight: 0.14, salt: 33 },
];
/** the light kind takes this share of its family's band (drizzle of rain, flurry of snow) */
const LIGHT_SHARE = 0.4;
/** hours sampled for the distribution of the noise */
const TABLE_HOURS = 60000;
/** kinds that stand on the dry side of the ladder */
const DRY_SIDE: WeatherKind[] = ['superhot', 'hot', 'dry'];
const CACHE_MAX = 2048;

interface Ladder {
  kinds: WeatherKind[];
  /** each kind's share of the season, 0 .. 1 */
  shares: Partial<Record<WeatherKind, number>>;
  /** upper edge of each kind's band, 0 .. 1 */
  edges: number[];
}

const noiseHashes = LAYERS.map((layer) => hash2d(layer.salt));
let sortedNoise: Float64Array | null = null;
const ladders: (Ladder | undefined)[] = [];
const cache = new Map<number, WeatherKind>();

/** The raw noise of an hour: the layers' smooth values added. */
function rawNoise(hour: number): number {
  let sum = 0;
  for (let i = 0; i < LAYERS.length; i++) {
    const place = hour / LAYERS[i].hours, base = Math.floor(place), frac = place - base;
    const ease = frac * frac * (3 - 2 * frac), from = noiseHashes[i](base, 0);
    sum += LAYERS[i].weight * (from + (noiseHashes[i](base + 1, 0) - from) * ease);
  }
  return sum;
}

/** The noise's own distribution, sorted once. */
function noiseTable(): Float64Array {
  if (sortedNoise) return sortedNoise;
  const table = new Float64Array(TABLE_HOURS);
  for (let hour = 0; hour < TABLE_HOURS; hour++) table[hour] = rawNoise(hour);
  sortedNoise = table.sort();
  return sortedNoise;
}

/** An hour's number, uniform 0 .. 1: where its noise sits among all the noise. */
function hourNumber(hour: number): number {
  const table = noiseTable(), value = rawNoise(hour);
  let low = 0, high = table.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (table[mid] < value) low = mid + 1;
    else high = mid;
  }
  return low / table.length;
}

/** The ladder of a season: its kinds in order, with bands as wide as the season's shares. */
function ladderOf(season: number): Ladder {
  const cached = ladders[season];
  if (cached) return cached;
  const { chance } = seasonOdds(season, false, 'north');
  const share: Partial<Record<WeatherKind, number>> = {
    superhot: chance.superhot, hot: chance.hot, dry: chance.dry,
    drizzle: chance.rain * LIGHT_SHARE, rain: chance.rain * (1 - LIGHT_SHARE), heavy: chance.heavy,
    flurry: chance.snow * LIGHT_SHARE, snow: chance.snow * (1 - LIGHT_SHARE),
  };
  const order: WeatherKind[] = season === 0
    ? ['heavy', 'rain', 'drizzle', 'dry', 'flurry', 'snow']
    : ['superhot', 'hot', 'dry', 'drizzle', 'rain', 'heavy', 'flurry', 'snow'];
  const kinds = order.filter((kind) => (share[kind] ?? 0) > 0);
  let total = 0;
  const edges = kinds.map((kind) => (total += share[kind] ?? 0));
  const ladder = { kinds, edges, shares: share };
  ladders[season] = ladder;
  return ladder;
}

/**
 * The shares of a season's kinds on the ladder (the odds of the weather at a time).
 * @param season 0 winter .. 3 autumn
 * @returns each kind's share, 0 .. 1 (kinds the season does not have are missing)
 */
export function finerSharesOf(season: number): Partial<Record<WeatherKind, number>> {
  return ladderOf(season).shares;
}

/** The kind of the band a number falls in. */
function bandOf(ladder: Ladder, number: number): WeatherKind {
  for (let i = 0; i < ladder.edges.length; i++) {
    if (number < ladder.edges[i] - 1e-9) return ladder.kinds[i];
  }
  return ladder.kinds[ladder.kinds.length - 1];
}

/**
 * The kind of weather of a game hour on the season's ladder.
 * @param hour whole game hours since the clock began (floor of globalS / 3600)
 * @returns the kind (a drizzle or a flurry comes between dry and the heavier kinds)
 */
export function finerKindAt(hour: number): WeatherKind {
  const hit = cache.get(hour);
  if (hit) return hit;
  const ladder = ladderOf(calendarAt(hour * HOUR_S).season);
  const before = bandOf(ladderOf(calendarAt((hour - 1) * HOUR_S).season), hourNumber(hour - 1));
  let kind = bandOf(ladder, hourNumber(hour));
  if (DRY_SIDE.includes(before)) {
    if (kind === 'rain' || kind === 'heavy') kind = 'drizzle';
    else if (kind === 'snow') kind = 'flurry';
  }
  if (cache.size >= CACHE_MAX) cache.clear();
  cache.set(hour, kind);
  return kind;
}
