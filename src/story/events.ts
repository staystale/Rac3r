// story/events.ts - THE SHARED EVENTS TABLE (?storyevents; owner 12-24; docs/specs/
// story-events-table.md): the 18 FIXED events of the first list as data - kind, venues and
// rounds, the car bracket (adjacent class bands of one type), rivals, the driver mix, licence,
// rep lock - and what they derive: the pool, the laps, the fee and the prizes (story/payout.ts,
// the one pay rule). Data and pure lookups only: no DOM, no save. Nothing starts from here yet.
// node tests it (tools/storyeventscheck.mjs).
import { CAR_CLASSES, classLabel, racingClassOf } from '../carclass.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { payoutOf } from './payout.ts';
import {
  DRIFT_REP_PLACEHOLDER, RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_START, bandKeyOf,
} from './eventladder.ts';
import type { CarClass } from '../carclass.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Payout } from './payout.ts';

/** What an event is. */
export type EventKind = 'trackday' | 'grass' | 'hill' | 'rally' | 'rx' | 'skill' | 'drift'
  | 'circuit';

/** The driver kinds a grid is dealt from (their dials come with the mixes step). */
export type DriverKind = 'AMATEURS' | 'LOCALS' | 'AGGRESSIVE' | 'DIRTY' | 'PROS' | 'HOTHEADS'
  | 'VETERANS';

/** A grid's mix: the base kind for the rest, and how many drivers of each extra kind. */
export interface DriverMix { base: DriverKind; extra: [DriverKind, number][] }

/** One fixed event. */
export interface StoryEvent {
  id: string; name: string; mood: string; kind: EventKind;
  venues: string[];   // level ids, one per round (the same id again = the same circuit again)
  bands: string[];   // the bracket: class band keys ("road/Hatch 1.3-1.4 L"), adjacent, one type
  rivals: number;   // the cars against you
  mix: DriverMix;
  licence: 'driving' | 'ards';
  rep: number;   // the rep it opens at
}

// OPEN (owner asked 12-24): banger-bash pools City cars with 1.2 L hatches whose 0-100 times
// differ by 27 s. null = no cap; a kW/t ceiling for the pool is the owner's call.
export const BANGER_KW_PER_TONNE_CAP: number | null = null;

// the lap lengths of a round are set so a round takes about this long at this average speed
// (PLACEHOLDER from a typical club-circuit average, to be replaced by measured lap times; the
// owner tunes by phone); a stage kind runs its one pass
const ROUND_SECONDS = 210, ROUND_SPEED_METRES_PER_SECOND = 22;
const LAPS_MIN = 2, LAPS_MAX = 10;
// the series fee: this share of the first-place total, rounded to MONEY_STEP, at least FEE_MIN
const FEE_SHARE = 0.2, MONEY_STEP = 5, FEE_MIN = 10;
// the series bonus on the last round, as a multiple of the first prize (owner 12-24)
const BONUS_TIMES = 1.5;

const HATCH_TO_14 = ['road/Hatch up to 1.2 L', 'road/Hatch 1.3-1.4 L'];
const HATCH_13_16 = ['road/Hatch 1.3-1.4 L', 'road/Hatch 1.5-1.6 L'];
const HATCH_17_20 = ['road/Hatch 1.7-1.9 L', 'road/Hatch 2.0 L'];
const SPORTS_20_UP = ['road/Sports 2.0 L', 'road/Sports over 2.0 L'];
const mix = (base: DriverKind, ...extra: [DriverKind, number][]): DriverMix => ({ base, extra });
const times = (venue: string, count: number): string[] => Array(count).fill(venue);

/** The first event list (steps 2-4 of the plan). */
export const EVENTS: StoryEvent[] = [
  { id: 'trackday', name: 'TRACK DAY', mood: 'ANY CAR, ANY OPEN TRACK, NO PRESSURE',
    kind: 'trackday', venues: [], bands: [], rivals: 0, mix: mix('LOCALS'),
    licence: 'driving', rep: RUNG_START },
  { id: 'mud-monday', name: 'MUD MONDAY AUTOGRASS', mood: 'WELLIES ARE COMPULSORY',
    kind: 'grass', venues: times('grass-track', 3), bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['DIRTY', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'banger-bash', name: 'BANGER BASH', mood: 'BRING THE ONE YOU CAN AFFORD TO LOSE',
    kind: 'grass', venues: times('grass-track', 2),
    bands: ['road/Hatch up to 1.2 L City', 'road/Hatch up to 1.2 L'], rivals: 12,
    mix: mix('AMATEURS', ['DIRTY', 1]), licence: 'driving', rep: RUNG_START },
  { id: 'squalls-sprint', name: 'SQUALLS SPRINT', mood: 'UP THE HILL BEFORE THE RAIN',
    kind: 'hill', venues: ['shelsley-squalls', 'prescot-free'], bands: HATCH_13_16, rivals: 8,
    mix: mix('LOCALS', ['AMATEURS', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'hilltop-hustle', name: 'HILLTOP HUSTLE', mood: 'SMALL SPORTS CARS, STEEP LANES',
    kind: 'hill', venues: ['shelsley-squalls', 'prescot-free'],
    bands: ['road/Sports up to 1.2 L', 'road/Sports 1.5-1.6 L', 'road/Sports 2.0 L'], rivals: 9,
    mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'sheep-stages', name: 'SHEEP STAGES', mood: 'THE FLOCK HAS RIGHT OF WAY', kind: 'rally',
    venues: ['stage-llanfairsheepdip', 'stage-pen-y-cowpatt', 'sweaty-lamb'],
    bands: ['road/Hatch 1.5-1.6 L', 'road/Hatch 1.5-1.6 L Sport'], rivals: 9,
    mix: mix('LOCALS', ['AMATEURS', 2]), licence: 'driving', rep: RUNG_LOCAL },
  { id: 'forest-fastlane', name: 'FOREST FAST LANE', mood: 'TREES: MANY. BRAKES: FEW',
    kind: 'rally', venues: ['killder', 'stage-pen-y-cowpatt', 'sweaty-lamb'], bands: HATCH_17_20,
    rivals: 14, mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'driving', rep: RUNG_LOCAL },
  // OPEN (owner asked 12-24): the estates are not the Folkrace type; whether a cross-type pool is
  // allowed here is the owner's call
  { id: 'folk-friday', name: 'FOLK FRIDAY CROSS', mood: 'FAMILY CARS, FULL SEND', kind: 'rx',
    venues: ['knobhill', 'croughedrx', 'blightyrx'],
    bands: ['road/Estate 1.5-1.6 L', 'road/Estate 1.7-1.9 L', 'road/Estate 2.0 L',
      'rx/Folkrace'], rivals: 10, mix: mix('AMATEURS', ['DIRTY', 1]), licence: 'ards',
    rep: RUNG_ARDS },
  { id: 'club-cross-cup', name: 'CLUB CROSS CUP', mood: 'LITTLE CARS, BIG SPRAY', kind: 'rx',
    venues: ['knobhill', 'slidden-hill', 'pembreezyrx'], bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['AGGRESSIVE', 2]), licence: 'ards', rep: RUNG_ARDS },
  // OPEN (owner asked 12-24): the ladder is silent on parking and drift; rep is the placeholder
  { id: 'car-park-cup', name: 'CAR PARK CUP', mood: 'MIND THE TROLLEYS', kind: 'skill',
    venues: ['testcentre'], bands: [], rivals: 0, mix: mix('LOCALS'), licence: 'driving',
    rep: DRIFT_REP_PLACEHOLDER },
  { id: 'minimart-slide', name: 'MINIMART SLIDE', mood: 'SIDEWAYS PAST THE SANDWICHES',
    kind: 'drift', venues: times('ebisoo', 2), bands: ['drift/Pro'], rivals: 0,
    mix: mix('LOCALS'), licence: 'driving', rep: DRIFT_REP_PLACEHOLDER },
  { id: 'cheap-hatch-cup', name: 'CHEAP HATCH CUP', mood: 'FOUR ROUNDS, ONE CIRCUIT, NO EXCUSES',
    kind: 'circuit', venues: times('croughed-club', 4), bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['AGGRESSIVE', 2]), licence: 'ards', rep: RUNG_ARDS },
  { id: 'supermini-series', name: 'SUPERMINI SERIES', mood: 'SMALL CARS, LARGE OPINIONS',
    kind: 'circuit', venues: ['cadwallop-club', 'snotterton-100', 'dongington-national'],
    bands: HATCH_13_16, rivals: 9, mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'ards',
    rep: RUNG_ARDS },
  { id: 'hot-hatch-trophy', name: 'HOT HATCH TROPHY', mood: 'EVERYONE KNOWS A GUY WHO HAS ONE',
    kind: 'circuit', venues: ['brands-snatch-indy', 'snotterton-200', 'castle-cum', 'thruston'],
    bands: HATCH_17_20, rivals: 14, mix: mix('LOCALS', ['AGGRESSIVE', 3], ['PROS', 1]),
    licence: 'ards', rep: RUNG_ARDS },
  { id: 'saloon-series', name: 'TIN-TOP SERIES', mood: 'FOUR DOORS, ZERO MERCY', kind: 'circuit',
    venues: ['dongington', 'sillystone-national', 'cadwallop', 'croughed', 'pembreezy'],
    bands: ['road/Saloon 2.0 L', 'road/Saloon over 2.0 L'], rivals: 12,
    mix: mix('LOCALS', ['DIRTY', 3]), licence: 'ards', rep: RUNG_BIG },
  { id: 'big-hatch-challenge', name: 'BIG HATCH CHALLENGE',
    mood: 'BIGGER ENGINE, SAME SHOPPING BAG',
    kind: 'circuit', venues: ['brands-snatch', 'sillystone', 'oultonpork', 'anglesleazy'],
    bands: ['road/Hatch over 2.0 L'], rivals: 12,
    mix: mix('PROS', ['AGGRESSIVE', 3], ['HOTHEADS', 2]), licence: 'ards', rep: RUNG_BIG },
  { id: 'badge-sports-cup', name: 'BADGE SPORTS CUP', mood: 'THE BADGE IS DOING MOST OF THE WORK',
    kind: 'circuit', venues: ['goodwoody', 'oultonpork-island', 'snotterton', 'dongington'],
    bands: SPORTS_20_UP, rivals: 10, mix: mix('PROS', ['HOTHEADS', 2]), licence: 'ards',
    rep: RUNG_BIG },
  { id: 'van-cup', name: 'VAN CUP', mood: 'MAN WITH A VAN, WOMAN WITH A PLAN', kind: 'circuit',
    venues: ['oultonpork-fosters', 'malarkey', 'blighty', 'anglesleazy-national'],
    bands: ['road/Van'], rivals: 8, mix: mix('LOCALS', ['AMATEURS', 3]), licence: 'ards',
    rep: RUNG_ARDS },
];

/**
 * The classes of an event's bracket.
 * @param event the event
 * @returns the classes (a band key no class has is left out; the check tool names it)
 */
export function bandClassesOf(event: StoryEvent): CarClass[] {
  return event.bands.map((key) => CAR_CLASSES.find((each) => bandKeyOf(each) === key))
    .filter((each): each is CarClass => !!each);
}

/**
 * The cars an event's grid is dealt from: its bracket's natives and builds, each once.
 * @param event the event
 * @returns roster ids and build keys
 */
export function poolOf(event: StoryEvent): string[] {
  return [...new Set(bandClassesOf(event).flatMap((each) => [...each.cars,
    ...(each.builds ?? [])]))];
}

/**
 * Whether a car at its levels races in an event's bracket.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns true when its class is one of the bracket's
 */
export function fitsEvent(event: StoryEvent, carId: string, levels: CarLevels): boolean {
  const own = racingClassOf(carId, levels);
  return !!own && event.bands.includes(bandKeyOf(own));
}

/**
 * The bracket in words for a card ("HATCH UP TO 1.2 L TO 1.3-1.4 L").
 * @param event the event
 * @returns the words, capitals
 */
export function bracketWords(event: StoryEvent): string {
  const labels = bandClassesOf(event).map((each) => classLabel(each).toUpperCase());
  if (!labels.length) return 'ANY CAR';
  return labels.length === 1 ? labels[0] : labels[0] + ' TO ' + labels[labels.length - 1];
}

/**
 * The laps of one round at a venue: a stage or a hill is one pass; a circuit is set so a round
 * takes about ROUND_SECONDS.
 * @param event the event
 * @param venueId the round's level id
 * @returns laps
 */
export function lapsOf(event: StoryEvent, venueId: string): number {
  if (event.kind === 'hill' || event.kind === 'rally') return 1;
  const length = LAP_METRES[venueId];
  if (!length) return 1;
  return Math.max(LAPS_MIN, Math.min(LAPS_MAX,
    Math.round(ROUND_SECONDS * ROUND_SPEED_METRES_PER_SECOND / length)));
}

/** What an event pays at a rep: the grid, the ladder per round, the paid places, fee, bonus. */
export interface EventMoney { field: number; pay: Payout | null; fee: number; bonus: number }

/**
 * An event's money: the one payout rule at the rep it opens at or the rep you have, the series
 * fee once, the series bonus on the last round.
 * @param event the event
 * @param rep the player's rep
 * @returns the money (zeros for an event with no field: a track day, a skill event)
 */
export function eventMoney(event: StoryEvent, rep: number): EventMoney {
  if (!event.rivals) return { field: 0, pay: null, fee: 0, bonus: 0 };
  const pay = payoutOf(Math.max(rep, event.rep), event.rivals + 1), first = pay.ladder[0];
  const total = first * Math.max(1, event.venues.length);
  const fee = Math.max(FEE_MIN, Math.round(total * FEE_SHARE / MONEY_STEP) * MONEY_STEP);
  return { field: event.rivals + 1, pay, fee, bonus: Math.round(first * BONUS_TIMES
    / MONEY_STEP) * MONEY_STEP };
}

/**
 * Why an event is locked, in the card's words ('' when open).
 * @param event the event
 * @param licences the licences held
 * @param rep the player's rep
 * @returns the reason: the licence first, then the rep
 */
export function lockReasonOf(event: StoryEvent, licences: readonly string[], rep: number): string {
  if (!licences.includes('driving')) return 'NEEDS LICENCE';
  if (!licences.includes(event.licence)) return 'NEEDS ARDS RACE LICENCE';
  return rep >= event.rep ? '' : 'REP ' + event.rep;
}

/**
 * A mix in words ("LOCALS +2 AGGRESSIVE +1 PROS").
 * @param driverMix the mix
 * @returns the words
 */
export const mixWords = (driverMix: DriverMix): string => [driverMix.base,
  ...driverMix.extra.map(([kind, count]) => '+' + count + ' ' + kind)].join(' ');
