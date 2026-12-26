// story/rivalmix2.ts - THE RIVAL MIX OF AN EVENT BY REP (?rivalmix2; owner 12-26: "a balance of
// types, from rookie to pro and anything in between; their aggression and other small traits vary
// with the type; together with upgrades, which control the pace, so that you cannot win without an
// upgraded car ... rivals at higher rep quite a lot more aggressive, above all circuit racing and
// rallycross; F1 less aggressive, neater and fast. We will feel this out and scale it").
// Every number here is the OWNER'S to scale (docs/specs/event-rivals.md). It extends eventmix.ts:
// the kinds and their offsets are its own (ROOKIES = AMATEURS, AMATEURS = LOCALS, PROS = PROS); the
// event's own extra kinds (DIRTY, AGGRESSIVE ...) keep their slots, the base kind's slots are dealt
// again by rep; every driver then takes the event type's HEAT, which grows in a straight line with
// rep. Aggression and defence only move how close, how late and how firmly a driver races: no
// dial makes a driver ram a car (ai/racecraft.ts, ai/driverTraffic.ts).
import { careerPoint } from './repscale.ts';
import type { KindDials } from '../ai/tune.ts';
import type { DriverKind, StoryEvent } from './events.ts';
import { KIND_DIALS, kindsOfField } from './eventmix.ts';

// the field's shares by rep: [rep, rookies, amateurs, pros] (the three sum to 1); straight lines
// between the rows, flat past the last
export const SHARES: [number, number, number, number][] = [[0, 0.8, 0.2, 0],
  [100, 0.55, 0.35, 0.1], [400, 0.25, 0.4, 0.35], [700, 0.1, 0.35, 0.55], [1000, 0, 0.25, 0.75]];
// the kinds of the three shares, in the same order
const SHARE_KINDS: DriverKind[] = ['AMATEURS', 'LOCALS', 'PROS'];

/** What an event type adds to every driver at rep 1000 (less below), by the dials it moves. */
export interface Heat { aggression: number; defence: number; mistakes?: number; skill?: number }

// the HEAT at rep 1000 by event type: circuit racing and rallycross most, the folk races, stock
// cars and grass some, the solo hill climbs and rally stages hardly any (nobody to rub against)
export const HEAT: Record<string, Heat> = {
  circuit: { aggression: 0.3, defence: 0.25 }, rx: { aggression: 0.3, defence: 0.25 },
  folk: { aggression: 0.2, defence: 0.15 }, stock: { aggression: 0.2, defence: 0.15 },
  grass: { aggression: 0.15, defence: 0.1 },
  hill: { aggression: 0.05, defence: 0.05 }, rally: { aggression: 0.05, defence: 0 },
};
// a FORMULA ONE event's heat: neat and fast (low aggression, few mistakes, a little quicker)
export const NEAT_HEAT: Heat = { aggression: -0.2, defence: 0, mistakes: -0.06, skill: 0.04 };
const REP_FULL = 1000;
// how many levels of SUSPENSION and DRIVETRAIN a front runner has on top of the event's ENGINE and
// BODY limit, by rep: [rep, levels] (straight lines between; the owner's pace lever)
export const FRONT_STEPS: [number, number][] = [[0, 0], [100, 0], [400, 0], [700, 0], [1000, 0]];

/**
 * A straight-line table's value at a rep.
 * @param table rows of [rep, ...values]
 * @param rep the rep
 * @returns the values at that rep
 */
function lineAt(table: number[][], rep: number): number[] {
  const clamped = Math.min(table[table.length - 1][0], Math.max(0, rep));
  const index = Math.max(1, table.findIndex((row) => clamped <= row[0]));
  const low = table[index - 1], high = table[index];
  const along = high[0] > low[0] ? (clamped - low[0]) / (high[0] - low[0]) : 1;
  return low.slice(1).map((value, i) => value + (high[i + 1] - value) * along);
}

/**
 * The shares of rookies, amateurs and pros at a rep.
 * @param rep the rep the event was dealt at
 * @returns the three shares (sum 1)
 */
export const sharesAt = (rep: number): number[] => lineAt(SHARES, careerPoint(rep));

/**
 * How many levels of SUSPENSION and DRIVETRAIN a front runner has over the limit at a rep.
 * @param rep the rep the event was dealt at
 * @returns whole levels
 */
export const frontStepsAt = (rep: number): number => Math.round(lineAt(FRONT_STEPS,
  careerPoint(rep))[0]);

/**
 * The heat of an event at a rep: its type's, in a straight line from nothing at rep 0, or the
 * neat heat of a Formula One event.
 * @param event the event
 * @param rep the rep the event was dealt at
 * @returns the offsets added to every driver
 */
export function heatOf(event: StoryEvent, rep: number): KindDials {
  const heat = /F1|FORMULA/i.test(event.bands.join(' ')) ? NEAT_HEAT : HEAT[event.kind];
  const share = Math.min(1, Math.max(0, careerPoint(rep)) / REP_FULL);
  return heat ? { aggression: heat.aggression * share, defence: heat.defence * share,
    ...(heat.mistakes ? { mistakes: heat.mistakes * share } : {}),
    ...(heat.skill ? { skill: heat.skill * share } : {}) } : {};
}

/**
 * Adds two dial offsets.
 * @param one the first
 * @param two the second
 * @returns the sum, dial by dial
 */
function addDials(one: KindDials, two: KindDials): KindDials {
  const out: KindDials = { ...one };
  for (const key of ['skill', 'risk', 'aggression', 'defence', 'mistakes'] as const) {
    if (two[key] !== undefined) out[key] = (one[key] ?? 0) + two[key]!;
  }
  return out;
}

/**
 * The kinds of a field with the base kind's slots dealt again as rookies, amateurs and pros by
 * the rep's shares (largest remainder), in places drawn from the seed.
 * @param event the event
 * @param rep the rep it was dealt at
 * @param seed the deal's seed
 * @returns the kind of each driver by place
 */
export function kindsByRep(event: StoryEvent, rep: number, seed: number): DriverKind[] {
  const kinds = kindsOfField(event.mix, event.rivals, seed);
  const open = kinds.map((kind, place) => (kind === event.mix.base ? place : -1))
    .filter((place) => place >= 0);
  const wanted = sharesAt(rep).map((share) => share * open.length);
  const counts = wanted.map(Math.floor);
  const order = wanted.map((value, i) => [value - counts[i], i])
    .sort((one, two) => two[0] - one[0]);
  for (let left = open.length - counts.reduce((sum, each) => sum + each, 0), i = 0; left > 0;
    left--, i++) counts[order[i % order.length][1]]++;
  let state = (Math.floor(seed) * 69621 + 5) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  for (let i = open.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [open[i], open[swap]] = [open[swap], open[i]];
  }
  let next = 0;
  counts.forEach((many, share) => {
    for (let done = 0; done < many; done++) kinds[open[next++]] = SHARE_KINDS[share];
  });
  return kinds;
}

/**
 * The per-driver dial offsets of an event's field by rep: each driver's kind, plus the event
 * type's heat.
 * @param event the event
 * @param rep the rep it was dealt at
 * @param seed the deal's seed (event, season, round)
 * @returns the offsets by place
 */
export function rivalDialsOfField(event: StoryEvent, rep: number, seed: number): KindDials[] {
  const heat = heatOf(event, rep);
  return kindsByRep(event, rep, seed).map((kind) => addDials(KIND_DIALS[kind], heat));
}
