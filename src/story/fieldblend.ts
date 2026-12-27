// story/fieldblend.ts - A FIELD THAT IS A BLEND, in the events of BLEND_CARS only (?fieldblend;
// owner 12-26: "balance the fields, so
// there's people to race all the way through ... a good gap between first and last still ... the
// head of the pack nearly as quick as we can be ... some amateurs, some rookies, and a couple of
// pros ... mix it, blend it, because that's what rookies and pros refers to: their skill level and
// speed"). Each driver behind the front runners (story/frontrunners.ts, unchanged: they are the
// PROS) gets a LEVEL: its own point on the difficulty climb (story/careerramp.ts climbDials: 0 =
// the beginners' floor, 1 = the chosen difficulty in full), so pace, skill, line and mistakes go
// together, and its car is built as far from the pool's stock power to weight towards the front
// runners' (withBlendCars; game/aiupgrades.ts fits ENGINE and BODY to it, within the event's limit
// and classes, and gives a car that cannot reach it to a slower driver). Rep and the event move
// only the SHARES of the levels. DIRTY, AGGRESSIVE and HOTHEADS are manners on top of any level:
// the event's own number of them (eventmix.ts), their aggression and defence only. Seeded by the
// round: a retry meets the same field.
import { careerPoint } from './repscale.ts';
import { climbDials, climbShare } from './careerramp.ts';
import { KIND_DIALS, kindsOfField } from './eventmix.ts';
import { kwPerTonneOf, poolOf } from './events.ts';
import { stockLevels } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import { FIX } from '../core/fixes.ts';
import { strongestBuild } from './legalbuild.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import { heatOf } from './rivalmix2.ts';
import type { KindDials } from '../ai/tune.ts';
import type { DriverKind, StoryEvent } from './events.ts';

/** A driver's level, slowest first. */
export type DriverLevel = 'ROOKIES' | 'AMATEURS' | 'LOCALS' | 'VETERANS' | 'PROS';
const LEVELS: DriverLevel[] = ['ROOKIES', 'AMATEURS', 'LOCALS', 'VETERANS', 'PROS'];

// each level's stretch of the climb, [from, to], end to end: its drivers are spread evenly along it
export const LEVEL_BANDS: Record<DriverLevel, [number, number]> = { ROOKIES: [0.45, 0.58],
  AMATEURS: [0.58, 0.72], LOCALS: [0.72, 0.84], VETERANS: [0.84, 0.93], PROS: [0.93, 1] };
// the shares behind the front runners by career point: [point, rookies, amateurs, locals, veterans,
// more pros] (each row sums to 1); straight lines between the rows, flat past the last
export const LEVEL_SHARES: number[][] = [[0, 0.35, 0.35, 0.2, 0.1, 0],
  [100, 0.28, 0.32, 0.24, 0.16, 0], [400, 0.18, 0.26, 0.27, 0.21, 0.08],
  [700, 0.12, 0.2, 0.26, 0.25, 0.17], [1000, 0.08, 0.15, 0.25, 0.27, 0.25]];
// to this career point the front runners are the only pros ("a couple of pros" early)
const FRONT_ONLY_TO = 100;
// how far along the shares an event's own mix leans, in career points: its base kind's, and each
// extra driver's
const BASE_LEAN: Partial<Record<DriverKind, number>> = { AMATEURS: -60, PROS: 150 };
const EXTRA_LEAN: Partial<Record<DriverKind, number>> = { AMATEURS: -15, VETERANS: 25, PROS: 40 };
// a driver's personal scatter (AiTune.spread; 0.5 = all of it): half, so the levels stay apart
const OWN_SPREAD = 0.25;
// how far a driver strays from its even place in its level's stretch, as a share of a place
const STRAY = 0.5;
const MANNERS: DriverKind[] = ['DIRTY', 'AGGRESSIVE', 'HOTHEADS'];

// the event kind each level's car looks like (rivallooks.ts typesOfField: a plain, faded car to a
// full race design)
const KIND_OF_LEVEL: Record<DriverLevel, DriverKind> = { ROOKIES: 'AMATEURS', AMATEURS: 'LOCALS',
  LOCALS: 'LOCALS', VETERANS: 'VETERANS', PROS: 'PROS' };

/**
 * The event kind whose look a level's car wears (?rivallooks).
 * @param level the driver's level
 * @returns the kind
 */
export const kindOfLevel = (level: DriverLevel): DriverKind => KIND_OF_LEVEL[level];

/** One driver of a blended field: its level, its point on the climb and its manner (none: null). */
export interface BlendDriver { level: DriverLevel; point: number; manner: DriverKind | null }

/**
 * The shares of the levels behind the front runners at a career point.
 * @param point the career point, the event's lean added
 * @returns the five shares, slowest level first
 */
function sharesAt(point: number): number[] {
  const last = LEVEL_SHARES[LEVEL_SHARES.length - 1][0];
  const clamped = Math.min(last, Math.max(0, point));
  const index = Math.max(1, LEVEL_SHARES.findIndex((row) => clamped <= row[0]));
  const low = LEVEL_SHARES[index - 1], high = LEVEL_SHARES[index];
  const along = (clamped - low[0]) / (high[0] - low[0]);
  return low.slice(1).map((value, i) => value + (high[i + 1] - value) * along);
}

/**
 * How many drivers of each level stand behind the front runners: the shares by largest remainder,
 * at least one rookie.
 * @param event the event
 * @param rep the rep it was dealt at
 * @param many the drivers behind the front runners
 * @returns the counts, slowest level first
 */
function levelCounts(event: StoryEvent, rep: number, many: number): number[] {
  const point = careerPoint(rep), { base, extra } = event.mix;
  const lean = extra.reduce((sum, [kind, count]) => sum + (EXTRA_LEAN[kind] ?? 0) * count,
    BASE_LEAN[base] ?? 0);
  const shares = sharesAt(point + lean);
  if (point <= FRONT_ONLY_TO) {
    shares[3] += shares[4];
    shares[4] = 0;
  }
  const wanted = shares.map((share) => share * many), counts = wanted.map(Math.floor);
  const order = wanted.map((value, i) => [value - counts[i], i])
    .sort((one, two) => two[0] - one[0] || one[1] - two[1]);
  const left = many - counts.reduce((sum, each) => sum + each, 0);
  for (let i = 0; i < left; i++) counts[order[i][1]]++;
  if (many && !counts[0]) {
    counts[counts.indexOf(Math.max(...counts))]--;
    counts[0] = 1;
  }
  return counts;
}

/**
 * An event's field as a blend: who stands at each place.
 * @param event the event
 * @param rep the rep it was dealt at
 * @param seed the deal's seed (event, season, round)
 * @param fronts the front runners' places (story/frontrunners.ts)
 * @returns the drivers by place in the field
 */
export function blendOfField(event: StoryEvent, rep: number, seed: number,
  fronts: readonly number[]): BlendDriver[] {
  const kinds = kindsOfField(event.mix, event.rivals, seed);
  const field: BlendDriver[] = kinds.map(() => ({ level: 'PROS', point: 1, manner: null }));
  const open = kinds.map((unused, place) => place).filter((place) => !fronts.includes(place));
  let state = (Math.floor(seed) * 69621 + 17) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  for (let i = open.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [open[i], open[swap]] = [open[swap], open[i]];
  }
  let next = 0;
  levelCounts(event, rep, open.length).forEach((many, rank) => {
    const level = LEVELS[rank], [from, upto] = LEVEL_BANDS[level];
    for (let i = 0; i < many; i++) {
      const place = open[next++], along = (i + 0.5 + (rnd() - 0.5) * STRAY) / many;
      field[place] = { level, point: from + (upto - from) * along,
        manner: MANNERS.includes(kinds[place]) ? kinds[place] : null };
    }
  });
  return field;
}

/**
 * The drivers' own dials of a blended field (AiTune.kinds; the front runners' places are filled by
 * their own rule, menu/eventcard.ts). Past the chosen difficulty the whole blend climbs with the
 * front runners.
 * @param event the event
 * @param diff the difficulty, 0..4
 * @param rep the rep it was dealt at
 * @param field the drivers (blendOfField)
 * @returns the dials by place
 */
export function blendDials(event: StoryEvent, diff: number, rep: number,
  field: readonly BlendDriver[]): KindDials[] {
  const heat = heatOf(event, rep), head = Math.max(1, climbShare(rep));
  return field.map(({ point, manner }) => {
    const rough = manner ? KIND_DIALS[manner] : {};
    return { ...heat, own: { ...climbDials(diff, point * head), spread: OWN_SPREAD },
      aggression: (heat.aggression ?? 0) + (rough.aggression ?? 0),
      defence: (heat.defence ?? 0) + (rough.defence ?? 0) };
  });
}

/** @returns the middle value of some figures (NaN: none) */
const middleOf = (values: number[]): number => values.sort((one, two) => one - two)[
  Math.floor(values.length / 2)] ?? NaN;

/** The rivals' cars in one event's blend, kW per tonne: the front runners' and the best other's. */
export interface BlendCars { front?: number; rest?: number }

// THE BLENDED EVENTS and their figures (owner 12-27, on the measured tables: a leader to race for,
// no hole behind it); an event with no row deals its rivals as without the switch. No front figure:
// the front runners at the event's limit; no rest: up to the front runners' middle figure
export const BLEND_CARS: Record<string, BlendCars> = {
  'cheap-hatch-cup': { front: 90 },
  'five-to-survive': { front: 190 },
};

/**
 * Whether an event's field is a blend.
 * @param event the event
 * @returns true with ?fieldblend on and a row of its own
 */
export const isBlended = (event: StoryEvent): boolean => FIX.fieldblend && event.id in BLEND_CARS;

// a model may be a front runner when its best build is within this share of the figure they are at
const NEAR_FIGURE = 0.1;

/**
 * The cars of a blended field (?fieldblend): each driver's is built to its own power to weight, its
 * point of the way from the pool's middle stock figure to the best other rival's; the front
 * runners' at theirs. (By power to weight, not by level: one ENGINE level gives some models three
 * times the power it gives others.) No build leaves the event's classes.
 * @param event the event
 * @param front its front runners
 * @param field the drivers (blendOfField)
 * @param cars the event's figures (none: the event's own row)
 * @returns the front runners with every place's figure (unchanged when the event limits no build)
 */
export function withBlendCars(event: StoryEvent, front: AiFront, field: readonly BlendDriver[],
  cars: BlendCars = BLEND_CARS[event.id] ?? {}): AiFront {
  const { engine = 0, body = 0, slots } = front;
  if (!engine) return front;
  const reachOf = (entry: string, most: number): number => {
    const carId = roadIdOf(entry), stock = stockLevels(carId);
    return stock ? strongestBuild(carId, stock, { bands: event.bands, engine, body, most })
      ?.kwPerTonne ?? 0 : 0;
  };
  const pool = poolOf(event);
  const low = middleOf(pool.map(kwPerTonneOf).filter((each): each is number => each !== null));
  let { quick, pick } = front;
  if (cars.front !== undefined) {
    // (the models whose best build comes nearest the figure, each once before any comes twice)
    const ranked = pool.map((entry) => ({ entry, reach: reachOf(entry, cars.front!) }))
      .sort((one, two) => two.reach - one.reach);
    const near = ranked.filter(({ reach }) => reach >= ranked[0].reach * (1 - NEAR_FIGURE)).length;
    quick = ranked.slice(0, Math.max(near, slots.length + 1)).map(({ entry }) => entry);
    pick = slots.map((unused, order) => front.pick[0] + order);
  }
  const most = cars.front ?? Infinity;
  const high = Math.max(low, cars.rest ?? middleOf(quick.map((entry) => reachOf(entry, most))));
  const evenly = FIX.evenfront ? high : most;
  return { ...front, quick, pick, bands: event.bands,
    aims: field.map(({ point }, place) => (slots.includes(place) ? evenly
      : low + (high - low) * point)) };
}

// the levels a card names besides the PROS
const LEVELS_NAMED = 3;

/**
 * The words of a blended field, slowest first: its three biggest levels, its pros, its manners
 * ("4 ROOKIES · 5 AMATEURS · 2 PROS +2 AGGRESSIVE").
 * @param field the drivers (blendOfField)
 * @returns the words
 */
export function blendWords(field: readonly BlendDriver[]): string {
  const countOf = (level: DriverLevel) => field.filter((each) => each.level === level).length;
  const named = LEVELS.slice(0, -1).map((level) => ({ level, many: countOf(level) }))
    .sort((one, two) => two.many - one.many).slice(0, LEVELS_NAMED).map((each) => each.level);
  const levels = LEVELS.filter((level) => countOf(level)
    && (level === 'PROS' || named.includes(level)))
    .map((level) => countOf(level) + ' ' + (countOf(level) === 1 ? level.slice(0, -1) : level));
  const manners = MANNERS.map((manner) => ({ manner,
    many: field.filter((each) => each.manner === manner).length })).filter((each) => each.many)
    .map(({ manner, many }) => ' +' + many + ' ' + manner);
  return levels.join(' · ') + manners.join('');
}

