// story/fieldblend.ts - A FIELD THAT IS A BLEND, in the events of BLEND_CARS (?fieldblend), with
// ?allblend in every event with rivals and the street races, by one rule (FIELD_BY_REP;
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
import { streetRangeAt } from './streetclimb.ts';
import { bandOfClass } from '../carclass.ts';
import { climbDials, climbShare } from './careerramp.ts';
import { KIND_DIALS, kindsOfField } from './eventmix.ts';
import { bandClassesOf, classTops, kwPerTonneOf, poolOf } from './events.ts';
import { LEVEL_MAX, stockLevels } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import { FIX } from '../core/fixes.ts';
import { strongestBuild } from './legalbuild.ts';
import { lookOfRank, rankAt, rankWords } from './ranks.ts';
import type { Rank } from './ranks.ts';
import { carRangeOf } from '../game/aiupgrades.ts';
import { groundOf, paceFigure } from './carpace.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import type { Ground } from './carpace.ts';
import { withRankCars } from './rankcars.ts';
import { heatOf } from './rivalmix2.ts';
import { MANNER_KINDS } from './packstyle.ts';
import type { AiTune, KindDials } from '../ai/tune.ts';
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
export const OWN_SPREAD = 0.25;
// how far a driver strays from its even place in its level's stretch, as a share of a place
const STRAY = 0.5;
const MANNERS: DriverKind[] = MANNER_KINDS;

// the event kind each level's car looks like (rivallooks.ts typesOfField: a plain, faded car to a
// full race design)
const KIND_OF_LEVEL: Record<DriverLevel, DriverKind> = { ROOKIES: 'AMATEURS', AMATEURS: 'LOCALS',
  LOCALS: 'LOCALS', VETERANS: 'VETERANS', PROS: 'PROS' };

/**
 * The event kind whose look a driver's car wears (?rivallooks).
 * @param driver the driver
 * @returns the kind
 */
export const kindOfDriver = (driver: BlendDriver): DriverKind => (driver.rank
  ? lookOfRank(driver.rank) : KIND_OF_LEVEL[driver.level]);

/** One driver of a blended field: its level, its point on the climb and its manner (none: null);
 * ?allblend: its rank, where that point really is once the rep has moved it. */
export interface BlendDriver { level: DriverLevel; point: number; manner: DriverKind | null;
  rank?: Rank }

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

/** A field by the rep it is for: the front runners' point on the climb, the slowest driver's as a
 * share of it, and the front cars' figure as a multiple of the pool's middle stock car's. */
interface FieldStep { rep: number; front: number; slowest: number; share: number }

// ?allblend: THE FIELD BY REP, one rule for every event (owner 12-27: "lower opening events have
// chiller lower rank ai. But as your rank climbs that can climb too"); straight lines between the
// rows. rep: the higher of the rep the field was dealt at and the rep the event opens at. front:
// .72 on is an AMATEUR, .85 a SEMI-PRO, 1 a PRO (story/ranks.ts RIVAL_RANKS); past 700 it follows
// the career climb to VETERAN and EXPERT (careerramp.ts climbShare). slowest: the rest stand
// between it and the front, so they fall and rise in step with it.
export const FIELD_BY_REP: FieldStep[] = [
  { rep: 0, front: 0.8, slowest: 0.45, share: 1.25 },
  { rep: 150, front: 0.9, slowest: 0.38, share: 1.3 },
  { rep: 400, front: 0.97, slowest: 0.38, share: 1.4 },
  { rep: 700, front: 1, slowest: 0.48, share: 1.5 },
  { rep: 900, front: 1, slowest: 0.62, share: 1.5 },
];
// ?statlimits: THE SAME BY REP WITH EVERY RANK ON THE GRID (owner 12-28: "a range of rookies and
// amateurs and pros"): the front is a PRO from the start, the rest stand between it and slowest.
// So an early field is chiller by how few are up there (PROS_OF_FRONT), not by having none
export const RANKED_BY_REP: FieldStep[] = [
  { rep: 0, front: 1, slowest: 0.52, share: 1.25 },
  { rep: 150, front: 1, slowest: 0.52, share: 1.3 },
  { rep: 400, front: 1, slowest: 0.52, share: 1.4 },
  { rep: 700, front: 1, slowest: 0.48, share: 1.5 },
  { rep: 900, front: 1, slowest: 0.62, share: 1.5 },
];
// the share of the front runners that are PROS, to the first rep and from the second (at least
// one is); the others are SEMI-PROS, each this much of the climb behind the one before
const PROS_OF_FRONT = { from: 400, half: 0.5, all: 700 }, SEMI_STEP = 0.06;

/**
 * ?statlimits: the front runners' points, quickest first: one or two PROS early, all of them late.
 * @param rep the rep the field is for
 * @param many the front runners
 * @returns each one's share of the front's point
 */
function frontPoints(rep: number, many: number): number[] {
  const { from, half, all } = PROS_OF_FRONT;
  const along = Math.min(1, Math.max(0, (rep - from) / (all - from)));
  const pros = FIX.statlimits ? Math.max(1, Math.round(many * (half + (1 - half) * along))) : many;
  return Array.from({ length: many }, (unused, order) =>
    1 - SEMI_STEP * Math.max(0, order - pros + 1));
}

/** How far a field's cars are built by the rep it is for (?statlimits). */
interface BuildStep { rep: number; front: number; last: number; bow: number }

// ?statlimits: HOW MUCH OF A FIELD IS UPGRADED BY REP (owner 12-27: early "stock cars are more
// suitable, but there's probably still people in your class with more upgraded cars", late "you
// have to have them upgraded as well to keep up"); straight lines between the rows. front: how far
// from stock to the event's limit the front cars are built (1: all the way, on all four stats).
// last: the slowest driver's car, as a part of that (below 0: slower than the middle stock car,
// so a weak one as it left the shop). bow: 1 spreads the rest evenly between the
// two; more keeps most of the field near the last car, with a few well upgraded ones
export const BUILD_BY_REP: BuildStep[] = [
  { rep: 0, front: 0.85, last: -0.25, bow: 1.5 },
  { rep: 150, front: 0.85, last: -0.15, bow: 1.4 },
  { rep: 400, front: 0.85, last: 0.3, bow: 1.2 },
  { rep: 700, front: 0.85, last: 0.6, bow: 1 },
  { rep: 900, front: 0.95, last: 0.7, bow: 1 },
];

/**
 * How far a field's cars are built, by place (?statlimits).
 * @param rep the rep it is for
 * @param points the drivers' points (1: the front's)
 * @returns each place's part of the way from stock to the limit
 */
export function buildParts(rep: number, points: readonly number[]): number[] {
  const rows = BUILD_BY_REP, held = Math.min(rows[rows.length - 1].rep, Math.max(0, rep));
  const index = Math.max(1, rows.findIndex((row) => held <= row.rep));
  const low = rows[index - 1], high = rows[index], along = (held - low.rep) / (high.rep - low.rep);
  const between = (key: 'front' | 'last' | 'bow') => low[key] + (high[key] - low[key]) * along;
  const front = between('front'), last = between('last'), bow = between('bow');
  const slowest = Math.min(...points);
  return points.map((point) => front * (last + (1 - last)
    * (slowest < 1 ? (point - slowest) / (1 - slowest) : 1) ** bow));
}

// the most two neighbours stand apart in a small field, on the climb
const STEP_MOST = 0.13;

/**
 * The field's figures at a rep.
 * @param rep the rep
 * @returns the front's point, the slowest's share of it and the front cars' share
 */
export function fieldStepAt(rep: number): FieldStep {
  const rows = FIX.statlimits ? RANKED_BY_REP : FIELD_BY_REP, last = rows[rows.length - 1];
  const held = Math.min(last.rep, Math.max(0, rep));
  const index = Math.max(1, rows.findIndex((row) => held <= row.rep));
  const low = rows[index - 1], high = rows[index];
  const along = (held - low.rep) / (high.rep - low.rep);
  const between = (key: 'front' | 'slowest' | 'share') => low[key] + (high[key] - low[key]) * along;
  return { rep, front: Math.max(between('front'), climbShare(rep) > 1 ? climbShare(rep) : 0),
    slowest: between('slowest'), share: between('share') };
}

/**
 * The step of an event's field.
 * @param event the event
 * @param rep the rep it was dealt at
 * @returns the figures at the higher of that rep and the event's opening one
 */
const stepOf = (event: StoryEvent, rep: number): FieldStep =>
  fieldStepAt(Math.max(rep, event.rep));

// the front runners' point on the climb, which every driver's is a share of: ?allblend by the
// field's step, else past the chosen difficulty with the rep
const headAt = (event: StoryEvent, rep: number): number => (FIX.allblend
  ? stepOf(event, rep).front : Math.max(1, climbShare(rep)));

/**
 * ?allblend: the blend between its slowest driver and the front, closer in a small field.
 * @param event the event
 * @param rep the rep it was dealt at
 * @param many the drivers behind the front runners
 * @returns what a driver's share of the front's point becomes
 */
function drawnIn(event: StoryEvent, rep: number, many: number): (point: number) => number {
  const [lowest] = LEVEL_BANDS.ROOKIES;
  if (!FIX.allblend) return (point) => point;
  const slowest = Math.max(stepOf(event, rep).slowest, 1 - STEP_MOST * many);
  return (point) => 1 - (1 - point) * (1 - slowest) / (1 - lowest);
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
  frontPoints(Math.max(rep, event.rep), fronts.length).forEach((point, order) => {
    if (field[fronts[order]]) field[fronts[order]].point = point;
  });
  const drawn = drawnIn(event, rep, open.length);
  let next = 0;
  levelCounts(event, rep, open.length).forEach((many, rank) => {
    const level = LEVELS[rank], [from, upto] = LEVEL_BANDS[level];
    for (let i = 0; i < many; i++) {
      const place = open[next++], along = (i + 0.5 + (rnd() - 0.5) * STRAY) / many;
      field[place] = { level, point: drawn(from + (upto - from) * along),
        manner: MANNERS.includes(kinds[place]) && !FIX.packstyle ? kinds[place] : null };
    }
  });
  const head = headAt(event, rep);
  return FIX.allblend ? field.map((each) => ({ ...each, rank: rankAt(each.point * head) })) : field;
}

/**
 * The drivers' own dials of a blended field (AiTune.kinds). Without ?allblend the front runners'
 * places are filled by their own rule (menu/eventcard.ts) and, past the chosen difficulty, the
 * whole blend climbs with them.
 * @param event the event
 * @param diff the difficulty, 0..4
 * @param rep the rep it was dealt at
 * @param field the drivers (blendOfField)
 * @returns the dials by place
 */
export function blendDials(event: StoryEvent, diff: number, rep: number,
  field: readonly BlendDriver[]): KindDials[] {
  const heat = heatOf(event, rep), head = headAt(event, rep);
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
// no hole behind it), without ?allblend; an event with no row deals its rivals as without the
// switch. No front figure:
// the front runners at the event's limit; no rest: up to the front runners' middle figure
export const BLEND_CARS: Record<string, BlendCars> = {
  'cheap-hatch-cup': { front: 90 },
  'five-to-survive': { front: 190 },
};

/**
 * Whether an event's field is a blend.
 * @param event the event
 * @returns true with ?fieldblend on and a row of its own, or ?allblend and rivals
 */
export const isBlended = (event: StoryEvent): boolean => FIX.fieldblend
  && (event.id in BLEND_CARS || (FIX.allblend && event.rivals > 0));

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
  const figure = cars.front;
  let { quick, pick } = front;
  if (figure !== undefined) {
    // (the models whose best build comes nearest the figure, each once before any comes twice)
    const ranked = pool.map((entry) => ({ entry, reach: reachOf(entry, figure) }))
      .sort((one, two) => two.reach - one.reach);
    const near = ranked.filter(({ reach }) => reach >= ranked[0].reach * (1 - NEAR_FIGURE)).length;
    quick = ranked.slice(0, Math.max(near, slots.length + 1)).map(({ entry }) => entry);
    pick = slots.map((unused, order) => front.pick[0] + order);
  }
  const most = figure ?? Infinity;
  const high = Math.max(low, cars.rest ?? middleOf(quick.map((entry) => reachOf(entry, most))));
  const evenly = FIX.evenfront ? high : most;
  return { ...front, quick, pick, bands: event.bands,
    aims: field.map(({ point }, place) => (slots.includes(place) ? evenly
      : low + (high - low) * point)) };
}

// how far over the front runners' figure a car may be at stock and still be in the field (about 1 %
// of a lap)
const OVER_FRONT = 1.1;

/**
 * The cars a graded field is dealt from: those not quicker at stock than the front runners' cars.
 * @param pool the cars
 * @param front the field's rule
 * @param most the front runners' figure
 * @returns the cars (all of them when none is slow enough)
 */
function slowEnough(pool: readonly string[], front: AiFront, most: number): string[] {
  const kept = pool.filter((entry) => (carRangeOf(front, entry)?.[0] ?? 0) <= most * OVER_FRONT);
  return kept.length ? kept : pool.slice();
}

/**
 * The cars of a graded field (?allblend), each place's by its FIGURE (story/carpace.ts), not by
 * power to weight alone: the front runners' at the share of the field's step over the pool's
 * middle stock car, the others' between the two by their point. A road-car series' cars stand
 * from its band's bottom, as far up to its top as that share is on its way to its most.
 * @param event the event
 * @param front its front runners
 * @param field the drivers (blendOfField)
 * @param rep the rep it was dealt at
 * @param share the front cars' share (none: the step's)
 * @returns the front runners with every place's figure and the cars the field is dealt from
 * (unchanged when the event limits no build)
 */
export function withGradedCars(event: StoryEvent, front: AiFront, field: readonly BlendDriver[],
  rep: number, share = stepOf(event, rep).share): AiFront {
  const { slots } = front, isFolk = front.bandHigh !== undefined;
  if (!isFolk && !front.engine) return front;
  const ground = groundOf(event), pool = poolOf(event);
  const graded: AiFront = { ...front, ground, bands: event.bands };
  let low: number, high: number;
  if (isFolk) {
    const band = bandOfClass(bandClassesOf(event)[0]);
    const usual = middleOf(pool.map((entry) => paceFigure(roadIdOf(entry), 1, ground)));
    const most = FIELD_BY_REP[FIELD_BY_REP.length - 1].share, worth = usual * paceFigure('',
      band.low + (band.high - band.low) * (share - 1) / (most - 1), ground);
    [low, high] = [usual * paceFigure('', band.low, ground), worth];
  } else {
    low = middleStock(pool, ground);
    high = low * share;
  }
  let aims = field.map(({ point }, place) => (slots.includes(place) ? high
    : low + (high - low) * point));
  if (graded.suspension !== undefined) {
    // (?statlimits: up to the middle car's figure at the event's limit; a folk race's at its
    // band's top with the other two parts at theirs)
    const most = middleOf(pool.map((entry) => carRangeOf(graded, entry)?.[1] ?? 0));
    aims = buildParts(Math.max(rep, event.rep), field.map(({ point }) => point))
      .map((part) => low * Math.max(1, most / low) ** part);
    high = Math.max(...aims);
  }
  // (the models whose best build comes nearest the figure, each once before any comes twice)
  const cars = slowEnough(pool, graded, high);
  const reachOf = (entry: string) => {
    const range = carRangeOf(graded, entry);
    return range ? Math.min(range[1], high) : 0;
  };
  const ranked = cars.map((entry) => ({ entry, reach: reachOf(entry) }))
    .sort((one, two) => two.reach - one.reach);
  const near = ranked.filter(({ reach }) => reach >= ranked[0].reach * (1 - NEAR_FIGURE)).length;
  const dealt = { ...graded, pool: cars,
    quick: ranked.slice(0, Math.max(near, slots.length + 1)).map(({ entry }) => entry),
    pick: slots.map((unused, order) => front.pick[0] + order), aims };
  return graded.suspension === undefined ? dealt : withRankCars(dealt, field,
    { pool, low, rep: Math.max(rep, event.rep) });
}

/**
 * The middle figure of some cars at stock.
 * @param pool the cars
 * @param ground the ground
 * @returns the figure
 */
function middleStock(pool: readonly string[], ground: Ground): number {
  return middleOf(pool.map((entry) => {
    const kwPerTonne = kwPerTonneOf(entry);
    return kwPerTonne === null ? null : paceFigure(roadIdOf(entry), kwPerTonne, ground);
  }).filter((each): each is number => each !== null));
}

// the levels a card names besides the PROS
const LEVELS_NAMED = 3;

/**
 * The words of a blended field, slowest first: its three biggest levels, its pros, its manners
 * ("4 ROOKIES · 5 AMATEURS · 2 PROS +2 AGGRESSIVE"); ?allblend: all its ranks.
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
    .map(({ manner, many }) => ' +' + many + (FIX.allblend ? '\u00a0' : ' ') + manner);
  const ranks = field.map((each) => each.rank).filter((rank): rank is Rank => !!rank);
  return (ranks.length ? rankWords(ranks) : levels.join(' · ')) + manners.join('');
}


// how far the quickest and the slowest driver of a street race stand from its field's own place on
// the climb (?allblend): about one rank each way
const STREET_REACH = 0.15;

/** A street race's field, graded (?allblend): its drivers' dials and its cars. */
export interface StreetBlend { tune: AiTune; front: AiFront }

/**
 * Where a street race's drivers stand on the climb: the field's centre, the slowest and quickest
 * driver's reach, and each driver's share of that reach (shuffled by the race's key).
 * @param race the race: its key, rivals and the rep it was dealt at
 * @returns the centre, the least and the most, and the shares by place
 */
function streetSpread(race: { key: number; rivals: number; rampRep: number }):
{ centre: number; least: number; most: number; along: number[] } {
  const { key, rivals } = race;
  const climb = FIX.streetclimb ? streetRangeAt(race.rampRep, fieldStepAt(race.rampRep)) : null;
  const centre = climb?.centre ?? Math.min(1, Math.max(0, careerPoint(race.rampRep)) / 1000);
  const least = climb?.least ?? Math.max(0, centre - STREET_REACH);
  const most = climb?.most ?? centre + STREET_REACH;
  let state = (Math.floor(key) * 69621 + 17) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const along = Array.from({ length: rivals }, (unused, i) => (rivals > 1 ? i / (rivals - 1) : 1));
  for (let i = along.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [along[i], along[swap]] = [along[swap], along[i]];
  }
  return { centre, least, most, along };
}

/**
 * The ranks of a street race's rivals (?allblend): each driver's place on the climb, as blendStreet
 * deals it, in the rank words the events use.
 * @param race the race: its key, rivals and the rep it was dealt at
 * @returns the ranks, one per rival
 */
export const streetRanks = (race: { key: number; rivals: number; rampRep: number }): Rank[] =>
  streetPoints(race).map(rankAt);

/**
 * Where a street race's rivals stand on the climb, as blendStreet deals them.
 * @param race the race: its key, rivals and the rep it was dealt at
 * @returns the points, one per rival
 */
export function streetPoints(race: { key: number; rivals: number; rampRep: number }): number[] {
  const { least, most, along } = streetSpread(race);
  return along.map((part) => least + (most - least) * part);
}

/**
 * A street race's field, graded (?allblend): the drivers evenly from a little slower to a little
 * quicker than its deal (which climbs with the rep by itself, from the beginners' floor), their
 * cars from the class's middle stock figure up in step to the share of the field's step, no build
 * out of the class.
 * @param race the race: its key, rivals and the rep it was dealt at, and its dials
 * @param race.key the offer's key
 * @param race.rivals the cars against you
 * @param race.rampRep the rep it was dealt at
 * @param race.tune the field's dials
 * @param diff the difficulty, 0..4
 * @param mates the class's cars (carclass.ts classMates)
 * @param band the class's key (story/eventladder.ts bandKeyOf)
 * @param share the best car's figure, x the middle stock one
 * @returns the dials and the cars
 */
export function blendStreet(race: { key: number; rivals: number; rampRep: number; tune: AiTune },
  diff: number, mates: readonly string[], band: string,
  share = fieldStepAt(race.rampRep).share): StreetBlend {
  const { tune } = race;
  const { centre, least, most, along } = streetSpread(race);
  const low = middleStock(mates, 'tarmac');
  // (the race's own dials - its little variation, a rougher field - moved along the climb)
  const middle = climbDials(diff, centre);
  const kinds = along.map((part): KindDials => {
    const dials = climbDials(diff, least + (most - least) * part);
    const moved = (dial: 'skill' | 'pace' | 'risk' | 'aggression' | 'mistakes') => Math.min(1,
      Math.max(0, (tune[dial] ?? 0.5) + (dials[dial] ?? 0.5) - (middle[dial] ?? 0.5)));
    return { own: { ...dials, spread: OWN_SPREAD, skill: moved('skill'), pace: moved('pace'),
      risk: moved('risk'), aggression: moved('aggression'), mistakes: moved('mistakes') } };
  });
  // (?statlimits: all four parts, as far as an event of this rep lets them, inside the class)
  const front: AiFront = { slots: [], quick: [], pick: [], engine: LEVEL_MAX, body: LEVEL_MAX,
    restEngine: LEVEL_MAX, restBody: LEVEL_MAX, bands: [band], ground: 'tarmac',
    ...(FIX.statlimits ? classTops(mates, race.rampRep) : {}) };
  let aims = along.map((part) => low * (1 + (share - 1) * part));
  if (FIX.statlimits) {
    const best = middleOf(mates.map((entry) => carRangeOf(front, entry)?.[1] ?? 0));
    aims = buildParts(race.rampRep, along).map((part) => low * Math.max(1, best / low) ** part);
  }
  const pool = slowEnough(mates, front, Math.max(low, ...aims));
  return { tune: { ...tune, kinds }, front: { ...front, pool, aims } };
}
