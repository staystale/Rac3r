// story/events.ts - THE SHARED EVENTS TABLE (?storyevents; owner 12-24; docs/specs/
// story-events-table.md): the FIXED events of the first list as data - kind, venues and
// rounds, the car bracket (adjacent class bands of one type), rivals, the driver mix, licence,
// rep lock - and what they derive: the pool, the laps, the fee and the prizes (story/payout.ts,
// the one pay rule). Data and pure lookups only: no DOM, no save. Nothing starts from here yet.
// node tests it (tools/storyeventscheck.mjs).
import { FIX } from '../core/fixes.ts';
import { isManner } from './packstyle.ts';
import { CAR_CLASSES, classBeforeFit, classLabel, meetsSeriesSpec, racingClassOf }
  from '../carclass.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { stockLevels } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import { specAt } from '../seriesspec.ts';
import { payoutOf } from './payout.ts';
import { MORE_CIRCUITS } from './circuitrows.ts';
import { careerPoint } from './repscale.ts';
import { withMoreEvents } from './moreevents.ts';
import { EARLY_EVENTS } from './earlyevents.ts';
import { venuesAreOn } from './moreevents.ts';
import { withMixedRounds } from './mixrounds.ts';
import { ownLimitOf } from './ownlimits.ts';
import { ovalLaps, withOvalRounds } from './ovalrounds.ts';
import {
  RUNG_ARDS, RUNG_BIG, RUNG_START, bandKeyOf,
} from './eventladder.ts';
import type { CarClass } from '../carclass.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Payout } from './payout.ts';

/** What an event is. */
export type EventKind = 'trackday' | 'grass' | 'stock' | 'hill' | 'rally' | 'rx' | 'folk' | 'skill'
  | 'drift' | 'circuit';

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
  roadCars?: string[];   // road cars raced UPGRADED to the bracket's spec (a folk race's field)
  coming?: boolean;   // listed, but no challenge is defined yet (the owner approves each one)
  // up the ladder (?morecircuits): the mix is dealt without ?eventmix, and a round's laps are set
  // from the AI's own lap time on each circuit (lapSeconds, by venue): LADDER_ROUND_SECONDS long
  ladder?: boolean;
  lapSeconds?: Record<string, number>;
  hour?: number;   // the hour every round runs at (22: always at night); none = the live clock
  // levels of ENGINE and BODY above the usual limit (?earlyevents): the rivals are built up that
  // far too, so the event is for UPGRADED cars of its bracket (specOf)
  boost?: number;
}

// similar-spec cars race each other (owner 12-24): a bracket's pool keeps the cars whose stock
// kW/t is within this share of the pool's median (PROPOSAL: 20 %); a car with no figure stays in
export const POOL_SPREAD = 0.2;

// the lap lengths of a round are set so a round takes about this long at this average speed
// (PLACEHOLDER from a typical club-circuit average, to be replaced by measured lap times; the
// owner tunes by phone); a stage kind runs its one pass
// (both climb evenly with the event's rep rung, from the early career's cheap road cars to the top
// classes, F1 and the Naffcar ovals, at LONG_REP: longer races in faster cars)
const ROUND_SECONDS = 210, ROUND_SECONDS_TOP = 480, LONG_REP = 800;
// a ladder round lasts about this long at the AI's own pace (owner 12-25: about 8 minutes)
export const LADDER_ROUND_SECONDS = 480;
const ROUND_SPEED_METRES_PER_SECOND = 22, ROUND_SPEED_TOP = 45;
// at least 3 laps, 2 only where the lap is longer than LONG_LAP_M
const LAPS_MIN = 3, LAPS_MIN_LONG = 2, LONG_LAP_M = 2500, LAPS_MAX = 30;
// a grass track or stock car round is short laps in a pack, so few of them early in the career:
// [laps at the start, laps at the top, the point of the career the top comes at]
const SHORT_LAPS: Partial<Record<EventKind, [number, number, number]>> = {
  grass: [5, 8, 100], stock: [4, 8, 200] };
// the series fee: a share of the first-place total that climbs with rep, from the first at rep 0 to
// the second at FEE_REP_TOP (cheap to enter early, dear late), rounded to MONEY_STEP, at least
// FEE_MIN
const FEE_SHARE_START = 0.08, FEE_SHARE_TOP = 0.25, FEE_REP_TOP = 1000;
const MONEY_STEP = 5, FEE_MIN = 10;
// the series bonus on the last round, as a multiple of the first prize (owner 12-24)
const BONUS_TIMES = 1.5;

const HATCH_TO_14 = ['road/Hatch up to 1.2 L', 'road/Hatch 1.3-1.4 L'];
const HATCH_13_16 = ['road/Hatch 1.3-1.4 L', 'road/Hatch 1.5-1.6 L'];
const HATCH_17_20 = ['road/Hatch 1.7-1.9 L', 'road/Hatch 2.0 L'];
const SPORTS_20_UP = ['road/Sports 2.0 L', 'road/Sports over 2.0 L'];
// FOLK RACE (owner 12-24): cheap ROAD cars upgraded into the Folkrace spec (68-87 kW/t, front or
// rear drive; seriesspec.ts bandOf of the class), not only its 4 dedicated builds. PROPOSED road
// cars, each below the band at stock and able to reach it (canReachBand): small and family hatches,
// three estates and the two Volvos the builds come from
const FOLK_ROAD_CARS = ['seat-ibiza', 'honder-jass', 'darcia-sandyro', 'nissun-mikra13',
  'fjord-fiestah', 'fjord-kar', 'madza-free', 'fjord-fokuss', 'larder-kalina', 'ashtray-j',
  'pugoat-306est', 'darcia-loggan', 'ordi-a4', 'volvoh-240folk', 'volvoh-740folk'];
const mix = (base: DriverKind, ...extra: [DriverKind, number][]): DriverMix => ({ base, extra });
const times = (venue: string, count: number): string[] => Array(count).fill(venue);

/** The first event list (steps 2-4 of the plan). */
const FIRST_EVENTS: StoryEvent[] = [
  { id: 'trackday', name: 'TRACK DAY', mood: 'ANY CAR, ANY OPEN TRACK, NO PRESSURE',
    kind: 'trackday', venues: [], bands: [], rivals: 0, mix: mix('LOCALS'),
    licence: 'driving', rep: RUNG_START },
  { id: 'mud-monday', name: 'MUD MONDAY AUTOGRASS', mood: 'WELLIES ARE COMPULSORY',
    kind: 'grass', venues: times('grass-track', 3), bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['DIRTY', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'banger-bash', name: 'BANGER BASH', mood: 'BRING THE ONE YOU CAN AFFORD TO LOSE',
    kind: 'grass', venues: times('grass-track', 2),
    bands: ['road/Hatch up to 1.2 L City', 'road/Hatch up to 1.2 L'], rivals: 10,
    mix: mix('AMATEURS', ['DIRTY', 1]), licence: 'driving', rep: RUNG_START },
  { id: 'squalls-sprint', name: 'SQUALLS SPRINT', mood: 'UP THE HILL BEFORE THE RAIN',
    kind: 'hill', venues: ['shelsley-squalls', 'prescot-free'], bands: HATCH_13_16, rivals: 8,
    mix: mix('LOCALS', ['AMATEURS', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'hilltop-hustle', name: 'HILLTOP HUSTLE', mood: 'SMALL SPORTS CARS, STEEP LANES',
    kind: 'hill', venues: ['shelsley-squalls', 'prescot-free'],
    bands: ['road/Sports up to 1.2 L', 'road/Sports 1.5-1.6 L', 'road/Sports 2.0 L'], rivals: 5,
    mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'driving', rep: RUNG_START },
  { id: 'sheep-stages', name: 'SHEEP STAGES', mood: 'THE FLOCK HAS RIGHT OF WAY', kind: 'rally',
    venues: ['stage-llanfairsheepdip', 'stage-pen-y-cowpatt', 'sweaty-lamb'],
    bands: ['road/Hatch 1.5-1.6 L', 'road/Hatch 1.5-1.6 L Sport'], rivals: 9,
    mix: mix('LOCALS', ['AMATEURS', 2]), licence: 'ards', rep: RUNG_START },
  { id: 'forest-fastlane', name: 'FOREST FAST LANE', mood: 'TREES: MANY. BRAKES: FEW',
    kind: 'rally', venues: ['killder', 'stage-pen-y-cowpatt', 'sweaty-lamb'], bands: HATCH_17_20,
    rivals: 12, mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'ards', rep: RUNG_START },
  { id: 'folk-friday', name: 'FOLK FRIDAY CROSS', mood: 'FAMILY CARS, FULL SEND', kind: 'folk',
    venues: ['knobhill', 'croughedrx', 'blightyrx'], bands: ['rx/Folkrace'],
    roadCars: FOLK_ROAD_CARS, rivals: 12, mix: mix('AMATEURS', ['DIRTY', 1]), licence: 'ards',
    rep: RUNG_ARDS },
  { id: 'folk-sunday-cup', name: 'FOLK SUNDAY CUP', mood: 'THE ROAST CAN WAIT', kind: 'folk',
    venues: ['slidden-hill', 'pembreezyrx', 'knobhill'], bands: ['rx/Folkrace'],
    roadCars: FOLK_ROAD_CARS, rivals: 14, mix: mix('LOCALS', ['DIRTY', 2]), licence: 'ards',
    rep: RUNG_BIG },
  { id: 'club-cross-cup', name: 'CLUB CROSS CUP', mood: 'LITTLE CARS, BIG SPRAY', kind: 'rx',
    venues: ['knobhill', 'slidden-hill', 'pembreezyrx'], bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['AGGRESSIVE', 2]), licence: 'ards', rep: RUNG_START },
  // PARKING AND DRIFT open at rep 0 but are CHALLENGES the owner approves one by one (Test Centre
  // parking, time-limited, a set car): listed as COMING with nothing defined
  { id: 'parking-challenges', name: 'PARKING CHALLENGES', mood: '', kind: 'skill', venues: [],
    bands: [], rivals: 0, mix: mix('LOCALS'), licence: 'driving', rep: RUNG_START,
    coming: true },
  { id: 'drift-events', name: 'DRIFT EVENTS', mood: '', kind: 'drift', venues: [], bands: [],
    rivals: 0, mix: mix('LOCALS'), licence: 'driving', rep: RUNG_START, coming: true },
  { id: 'cheap-hatch-cup', name: 'CHEAP HATCH CUP', mood: 'FOUR ROUNDS, ONE CIRCUIT, NO EXCUSES',
    kind: 'circuit', venues: times('croughed-club', 4), bands: HATCH_TO_14, rivals: 14,
    mix: mix('AMATEURS', ['AGGRESSIVE', 2]), licence: 'ards', rep: RUNG_ARDS },
  { id: 'supermini-series', name: 'SUPERMINI SERIES', mood: 'SMALL CARS, LARGE OPINIONS',
    kind: 'circuit', venues: ['cadwallop-club', 'snotterton-100', 'dongington-national'],
    bands: HATCH_13_16, rivals: 9, mix: mix('LOCALS', ['AGGRESSIVE', 2]), licence: 'ards',
    rep: RUNG_ARDS },
  { id: 'hot-hatch-trophy', name: 'HOT HATCH TROPHY', mood: 'EVERYONE KNOWS A GUY WHO HAS ONE',
    kind: 'circuit', venues: ['brands-snatch-indy', 'snotterton-200', 'castle-cum', 'thruston'],
    bands: HATCH_17_20, rivals: 12, mix: mix('LOCALS', ['AGGRESSIVE', 3], ['PROS', 1]),
    licence: 'ards', rep: RUNG_ARDS },
  { id: 'saloon-series', name: 'TIN-TOP SERIES', mood: 'FOUR DOORS, ZERO MERCY', kind: 'circuit',
    venues: ['dongington', 'sillystone-national', 'cadwallop', 'croughed', 'pembreezy'],
    bands: ['road/Saloon 2.0 L', 'road/Saloon over 2.0 L'], rivals: 9,
    mix: mix('LOCALS', ['DIRTY', 3]), licence: 'ards', rep: RUNG_BIG },
  { id: 'big-hatch-challenge', name: 'BIG HATCH CHALLENGE',
    mood: 'BIGGER ENGINE, SAME SHOPPING BAG',
    kind: 'circuit', venues: ['brands-snatch', 'sillystone', 'oultonpork', 'anglesleazy'],
    bands: ['road/Hatch over 2.0 L'], rivals: 10,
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

// the table before ?moreevents: the first list, and with ?morecircuits the rows of circuitrows.ts
const BASE_EVENTS: StoryEvent[] = FIX.morecircuits ? [...FIRST_EVENTS, ...MORE_CIRCUITS]
  : FIRST_EVENTS;

// the table with ?moreevents' new rows and bigger grids, and ?earlyevents' rows
const FULL_EVENTS: StoryEvent[] = FIX.earlyevents
  ? [...withMoreEvents(BASE_EVENTS), ...EARLY_EVENTS.filter(venuesAreOn)]
  : FIX.moreevents ? withMoreEvents(BASE_EVENTS) : BASE_EVENTS;

/** The events, with ?mixrounds their rounds on different tracks. */
export const EVENTS: StoryEvent[] = FIX.mixrounds ? FULL_EVENTS.map(withMixedRounds)
  .map((event) => (FIX.grassovals ? withOvalRounds(event) : event)) : FULL_EVENTS;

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
 * A car's stock power to weight.
 * @param carId a roster id or build key
 * @returns kW per tonne, or null when the car has no figure
 */
export function kwPerTonneOf(carId: string): number | null {
  const levels = stockLevels(roadIdOf(carId));
  return levels ? (specAt(roadIdOf(carId), levels)?.kwPerTonne ?? null) : null;
}

/**
 * The cars of an event's bracket, each once, before the spread rule.
 * @param event the event
 * @returns roster ids and build keys
 */
export function rawPoolOf(event: StoryEvent): string[] {
  return [...new Set([...bandClassesOf(event).flatMap((each) => [...each.cars,
    ...(each.builds ?? [])]), ...(event.roadCars ?? [])])];
}

/**
 * The cars an event's grid is dealt from: the bracket's, within POOL_SPREAD of the median stock
 * kW/t (so similar-spec cars race each other); a car with no figure stays.
 * @param event the event
 * @returns roster ids and build keys
 */
export function poolOf(event: StoryEvent): string[] {
  if (event.roadCars) return rawPoolOf(event);
  const raw = rawPoolOf(event), figures = raw.map(kwPerTonneOf);
  const sorted = figures.filter((each): each is number => each !== null)
    .sort((low, high) => low - high);
  if (!sorted.length) return raw;
  const median = sorted[Math.floor(sorted.length / 2)];
  return raw.filter((_id, index) => figures[index] === null
    || Math.abs((figures[index] as number) - median) <= POOL_SPREAD * median);
}

/**
 * Whether a car at its levels races in an event's bracket: its class is one of the bracket's, or
 * the event takes upgraded road cars and it meets the series' spec at its levels.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns true when it does
 */
export function fitsEvent(event: StoryEvent, carId: string, levels: CarLevels): boolean {
  // (the limit first: a car's class costs far more to work out)
  return !limitReasonOf(event, carId, levels) && fitsBracket(event, carId, levels);
}

/**
 * Whether a car at its levels is in an event's bracket (fitsEvent without the ?eventlimit limit).
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns true when its class is one of the bracket's or it meets the road-car series' spec
 */
export function fitsBracket(event: StoryEvent, carId: string, levels: CarLevels): boolean {
  const own = racingClassOf(carId, levels);
  if (own && event.bands.includes(bandKeyOf(own))) return true;
  const old = isBeforeFit(event) ? classBeforeFit(carId) : undefined;
  if (old && event.bands.includes(bandKeyOf(old))) return true;
  return !!event.roadCars && bandClassesOf(event).some((each) =>
    meetsSeriesSpec(carId, levels, each));
}

/** The stats an event may limit (QUALITY never is: it is wear and faults, not pace). */
export type LimitStat = 'engine' | 'body' | 'suspension' | 'drivetrain';

/** An event's limits: the highest level of each stat (?statlimits: all four; else two). */
export type EventLimit = Record<'engine' | 'body', number> & Partial<Record<LimitStat, number>>;

/** The stats that have a limit now, in the garage's order. */
export const LIMIT_STATS: readonly LimitStat[] = FIX.statlimits
  ? ['engine', 'body', 'suspension', 'drivetrain'] : ['engine', 'body'];

// the limits of ?eventlimit, worked out once per event
const LIMITS = new Map<string, EventLimit | null>();

// ?statlimits: HOW FAR OVER THE CLASS'S BEST STOCK CAR AN EVENT LETS A CAR GO, by the rep it opens
// at (owner 12-27: early on "stock cars are more suitable", late "you have to buy quicker cars and
// then have them upgraded as well"): the same number of levels for each of the four stats; straight
// steps between the rows, to the nearest level, flat past the last. An UPGRADED event has its
// boost on top
const LEVELS_OVER_STOCK: { rep: number; over: number }[] = [{ rep: 50, over: 2 },
  { rep: 190, over: 3 }, { rep: 350, over: 3 }, { rep: 600, over: 4 }];
// an event that opens at this rep or later has no limit below the top level
const OPEN_REP = 750;

/**
 * The levels an event allows over its class's best stock car (?statlimits).
 * @param event the event
 * @returns whole levels
 */
const levelsOver = (event: StoryEvent): number => (event.rep >= OPEN_REP ? STAT_LEVEL_MAX
  : levelsAtRep(event.rep) + (event.boost ?? 0));

/**
 * The levels over the best stock car at a rep (LEVELS_OVER_STOCK).
 * @param rep the rep
 * @returns whole levels
 */
function levelsAtRep(rep: number): number {
  if (rep >= OPEN_REP) return STAT_LEVEL_MAX;
  const rows = LEVELS_OVER_STOCK, next = rows.findIndex((row) => rep <= row.rep);
  const high = rows[next < 0 ? rows.length - 1 : next], low = rows[next - 1] ?? high;
  const along = high.rep > low.rep ? (rep - low.rep) / (high.rep - low.rep) : 1;
  return Math.round(low.over + (high.over - low.over) * along);
}

/**
 * How far rivals build their cars where only the class limits a build (?statlimits: a street race,
 * a folk race's SUSPENSION and DRIVETRAIN): as far as an event of the same rep would let them.
 * @param cars the class's cars
 * @param rep the rep the race is for
 * @returns the highest level of each stat
 */
export function classTops(cars: readonly string[], rep: number): Required<EventLimit> {
  const stocks = cars.map((carId) => stockLevels(roadIdOf(carId))).filter((levels) => !!levels);
  const top = (stat: LimitStat) => Math.min(STAT_LEVEL_MAX, levelsAtRep(rep)
    + Math.max(1, ...stocks.map((levels) => levels![stat])));
  return { engine: top('engine'), body: top('body'), suspension: top('suspension'),
    drivetrain: top('drivetrain') };
}

/**
 * An event's level limits (?eventlimit; ?statlimits: for the player and every rival): the level
 * rule's top, never under the strongest STOCK car of the whole bracket (the spread rule can leave a
 * strong car out of the pool, and it must never be shut out of its own event).
 * @param event the event
 * @returns the highest level each stat may be at, or null for an event with no such rule
 */
export const limitOf = (event: StoryEvent): EventLimit | null => limitAs(event, FIX.statlimits);

/**
 * An event's limits by the four-stat rule, or by the one before it.
 * @param event the event
 * @param isFour ?statlimits' rule
 * @returns the limits, or null for an event with no such rule
 */
function limitAs(event: StoryEvent, isFour: boolean): EventLimit | null {
  const key = event.id + (isFour ? '/4' : '');
  if (LIMITS.has(key)) return LIMITS.get(key) ?? null;
  const rule = ruleOf(event, isFour);
  const stocks = rawPoolOf(event).map((carId) => stockLevels(roadIdOf(carId)))
    .filter((levels) => !!levels);
  const top = (stat: LimitStat): number => Math.max(rule?.[stat]?.top ?? 0,
    ...stocks.map((levels) => levels![stat]));
  const limit = rule ? { engine: top('engine'), body: top('body'), ...(isFour
    ? { suspension: top('suspension'), drivetrain: top('drivetrain') } : {}) } : null;
  LIMITS.set(key, limit);
  return limit;
}

// whether the season under way of an event was entered before ?statlimits (followOldSeasons)
let isOldSeason: (event: StoryEvent) => boolean = () => false;
// whether it was entered before ?ownlimits
let isBeforeOwn: (event: StoryEvent) => boolean = () => false;
// whether it was entered before ?classfit
let isBeforeFitFn: (event: StoryEvent) => boolean = () => false;

/**
 * Sets how to tell a season that was entered before ?statlimits (story/eventrun.ts): the player
 * finishes it under the limits it was entered with; the next season has the new ones.
 * @param isOld tells it for an event
 * @param isBefore tells it for an event of a season entered before ?ownlimits
 * @param isBeforeFit tells it for an event of a season entered before ?classfit
 */
export function followOldSeasons(isOld: (event: StoryEvent) => boolean,
  isBefore: (event: StoryEvent) => boolean = () => false,
  isBeforeFit: (event: StoryEvent) => boolean = () => false): void {
  isOldSeason = isOld;
  isBeforeOwn = isBefore;
  isBeforeFitFn = isBeforeFit;
}

/**
 * Whether the season under way of an event was entered before ?classfit: its car is still taken in
 * the class it was in.
 * @param event the event
 * @returns true when it was
 */
export const isBeforeFit = (event: StoryEvent): boolean => FIX.classfit && isBeforeFitFn(event);

/**
 * The limits on the player's car now: the event's, or while a season entered before ?statlimits is
 * under way the ones of then.
 * @param event the event
 * @returns the limits, or null for an event with no such rule
 */
export const playerLimitOf = (event: StoryEvent): EventLimit | null => limitAs(event,
  FIX.statlimits && !isOldSeason(event));

/**
 * Whether a folk race (a field of upgraded road cars) limits SUSPENSION and DRIVETRAIN (?ownlimits;
 * not in a season entered before it). Its level rule stays none (specOf), so rivals are not pinned.
 * @param event the event
 * @returns true when it does
 */
export const isFolkLimited = (event: StoryEvent): boolean => FIX.ownlimits && !!event.roadCars
  && event.rivals > 0 && !isOldSeason(event) && !isBeforeOwn(event);

/**
 * The limits on one car now (?ownlimits: its own, by its pace; a season entered before them keeps
 * the event's): what the player's car and a rival in the same car may be built up to.
 * @param event the event
 * @param carId the car's model
 * @returns the limits, or null for an event with no such rule
 */
export function carLimitOf(event: StoryEvent, carId: string): EventLimit | null {
  if (isFolkLimited(event)) {
    // (a folk race limits SUSPENSION and DRIVETRAIN as its rivals are held; ENGINE and BODY stay
    // with the class. A car's own stock levels are never over: it is never shut out as it came)
    const stock = stockLevels(roadIdOf(carId)), tops = classTops(poolOf(event), event.rep);
    return { engine: STAT_LEVEL_MAX, body: STAT_LEVEL_MAX,
      suspension: Math.max(tops.suspension, stock?.suspension ?? 0),
      drivetrain: Math.max(tops.drivetrain, stock?.drivetrain ?? 0) };
  }
  const shared = playerLimitOf(event);
  const isOwn = FIX.ownlimits && !isOldSeason(event) && !isBeforeOwn(event);
  return shared && isOwn ? ownLimitOf(event, carId) ?? shared : shared;
}

/** The words a card gives a car over its event's limit. */
export const OVER_LIMIT_WORDS = 'TOO FAST FOR THIS ONE';

/**
 * Why a car is over an event's limit (?eventlimit).
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns OVER_LIMIT_WORDS when a stat is above its limit, else ''
 */
export function limitReasonOf(event: StoryEvent, carId: string, levels: CarLevels): string {
  const limit = FIX.eventlimit ? carLimitOf(event, carId) : null;
  return limit && LIMIT_STATS.some((stat) => levels[stat] > (limit[stat] ?? STAT_LEVEL_MAX))
    ? OVER_LIMIT_WORDS : '';
}

// a band's engine size in a label: "up to 1.2 L", "1.3-1.4 L", "over 2.0 L"
const SIZE_WORDS = /(up to |over )?(\d\.\d)(?:-(\d\.\d))? L/;

/**
 * The bracket in words for a card: one type over a joined size ("HATCH UP TO 1.4 L"), one type
 * and size in several tiers ("CITY + HATCH UP TO 1.2 L"), else the band names joined.
 * @param event the event
 * @returns the words, capitals
 */
export function bracketWords(event: StoryEvent): string {
  const classes = bandClassesOf(event);
  if (!classes.length) return 'ANY CAR';
  const labels = classes.map((each) => classLabel(each).toUpperCase());
  if (event.roadCars) return labels[0] + ' · UPGRADED ROAD CARS';
  return bracketBase(classes, labels) + (event.boost ? ' · UPGRADED' : '');
}

/**
 * The bracket's words without the UPGRADED tag (bracketWords).
 * @param classes its classes
 * @param labels their labels, capitals
 * @returns the words
 */
function bracketBase(classes: CarClass[], labels: string[]): string {
  if (labels.length === 1) return labels[0];
  const sizes = classes.map((each) => SIZE_WORDS.exec(each.band));
  const oneType = classes.every((each) => each.type === classes[0].type
    && each.family === classes[0].family);
  const plain = classes.every((each, index) => sizes[index] && each.band === sizes[index][0]
    && sizes[index][1] !== 'over ');
  if (oneType && plain) {
    const parts = sizes as RegExpExecArray[];
    const low = parts.some((part) => part[1] === 'up to ') ? 'UP TO ' : parts[0][2];
    const high = parts[parts.length - 1][3] ?? parts[parts.length - 1][2];
    return classes[0].type.toUpperCase() + ' ' + (low === 'UP TO ' ? low + high : low + '-'
      + high) + ' L';
  }
  const size = sizes[0]?.[0], tiers = classes.map((each, index) => sizes[index]
    ? each.band.slice((sizes[index] as RegExpExecArray)[0].length).trim() : '');
  if (oneType && size && classes.every((each, index) => sizes[index]?.[0] === size
    && each.band.startsWith(size))) {
    return tiers.map((tier) => tier.toUpperCase() || classes[0].type.toUpperCase()).join(' + ')
      + ' ' + size.toUpperCase();
  }
  return labels.map((label, index) => (index && classes[index].type === classes[index - 1].type
    ? label.slice(classes[index].type.length + 1) : label)).join(' + ');
}

/**
 * The laps of one round at a venue: a stage or a hill is one pass; a circuit is set so a round
 * takes about ROUND_SECONDS early in the career, ROUND_SECONDS_TOP at the top.
 * @param event the event
 * @param venueId the round's level id
 * @returns laps
 */
export function lapsOf(event: StoryEvent, venueId: string): number {
  if (event.kind === 'hill' || event.kind === 'rally') return 1;
  const short = SHORT_LAPS[event.kind];
  if (short) return ovalLaps(event.kind, venueId, short[0] + Math.round((short[1] - short[0])
    * Math.min(1, careerPoint(event.rep) / short[2])));
  const aiLap = event.lapSeconds?.[venueId];
  if (aiLap) return Math.max(LAPS_MIN_LONG, Math.min(LAPS_MAX, Math.round(LADDER_ROUND_SECONDS
    / aiLap)));
  const length = LAP_METRES[venueId];
  if (!length) return 1;
  const climbed = Math.min(1, careerPoint(event.rep) / LONG_REP);
  const seconds = ROUND_SECONDS + (ROUND_SECONDS_TOP - ROUND_SECONDS) * climbed;
  const speed = ROUND_SPEED_METRES_PER_SECOND
    + (ROUND_SPEED_TOP - ROUND_SPEED_METRES_PER_SECOND) * climbed;
  const least = length > LONG_LAP_M ? LAPS_MIN_LONG : LAPS_MIN;
  return Math.max(least, Math.min(LAPS_MAX, Math.round(seconds * speed / length)));
}

/** What an event pays at a rep: the grid, the ladder per round, the paid places, fee, bonus. */
export interface EventMoney { field: number; pay: Payout | null; fee: number; bonus: number }

/**
 * The entry fee as a share of a series' first-place total.
 * @param rep the rep the event is dealt at
 * @returns FEE_SHARE_START at rep 0, climbing evenly to FEE_SHARE_TOP
 */
function feeShareAt(rep: number): number {
  const climbed = Math.max(0, Math.min(1, careerPoint(rep) / FEE_REP_TOP));
  return FEE_SHARE_START + (FEE_SHARE_TOP - FEE_SHARE_START) * climbed;
}

/**
 * An event's money: the one payout rule at the rep it opens at or the rep you have, the series
 * fee once, the series bonus on the last round.
 * @param event the event
 * @param rep the player's rep
 * @returns the money (zeros for an event with no field: a track day, a skill event)
 */
export function eventMoney(event: StoryEvent, rep: number): EventMoney {
  if (!event.rivals) return { field: 0, pay: null, fee: 0, bonus: 0 };
  const dealt = Math.max(rep, event.rep);
  const pay = payoutOf(dealt, event.rivals + 1), first = pay.ladder[0];
  const total = first * Math.max(1, event.venues.length);
  const fee = Math.max(FEE_MIN, Math.round(total * feeShareAt(dealt) / MONEY_STEP) * MONEY_STEP);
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
  if (event.coming) return 'COMING';
  if (!licences.includes('driving')) return 'NEEDS LICENCE';
  const hasLicence = licences.includes(event.licence) || (FIX.ards && event.licence === 'ards');
  if (!hasLicence) return 'NEEDS ARDS RACE LICENCE';
  return rep >= event.rep ? '' : 'REP ' + event.rep;
}

/**
 * A mix in words ("LOCALS +2 AGGRESSIVE +1 PROS").
 * @param driverMix the mix
 * @returns the words
 */
export const mixWords = (driverMix: DriverMix): string => [
  ...(isManner(driverMix.base) ? [] : [driverMix.base]),
  ...driverMix.extra.filter(([kind]) => !isManner(kind))
    .map(([kind, count]) => '+' + count + ' ' + kind)].join(' ');

/** One limited stat's levels: the player's top, and the top the rivals usually stop at. */
export interface StatTop { top: number; aiTop: number }

// PLAYER HEADROOM (owner 12-24; not with ?statlimits: one limit for all): the player may go this
// many levels above the rivals' usual top and still fit the class; the rivals draw up to aiTop, and
// only this share of them (rarely) draw up into the player's two levels
export const PLAYER_EXTRA_LEVELS = 2, AI_TOP_CHANCE = 0.1;
// the rivals' usual top is this many levels over the strongest stock car of the pool
const AI_ABOVE_STOCK = 1;
const STAT_LEVEL_MAX = 10;

/** An event's level rule: ENGINE and BODY always, the other two with ?statlimits. */
type LevelRule = Record<'engine' | 'body', StatTop> & Partial<Record<LimitStat, StatTop>>;

/**
 * An event's level rule for ENGINE and BODY (?statlimits: and SUSPENSION and DRIVETRAIN): per stat
 * the player's top and the rivals' usual top (?statlimits: both the event's one limit).
 * Not for a road-car field (folk race): its class spec sets the upgrade.
 * @param event the event
 * @returns the rule, or null for an event with no field or a road-car field
 */
export function specOf(event: StoryEvent): LevelRule | null {
  if (!FIX.statlimits) return ruleOf(event, false);
  const limit = limitOf(event);
  if (!limit) return null;
  const rule = (stat: LimitStat): StatTop => ({ top: limit[stat]!, aiTop: limit[stat]! });
  return { engine: rule('engine'), body: rule('body'), suspension: rule('suspension'),
    drivetrain: rule('drivetrain') };
}

/**
 * The level rule from the pool's stock cars alone (specOf; limitOf widens it to the whole bracket).
 * @param event the event
 * @param isFour all four stats, one limit each (?statlimits)
 * @returns the rule, or null for an event with no field or a road-car field
 */
function ruleOf(event: StoryEvent, isFour: boolean): LevelRule | null {
  if (!event.rivals || event.roadCars) return null;
  const stocks = poolOf(event).map((carId) => stockLevels(roadIdOf(carId)))
    .filter((levels) => !!levels);
  const rule = (stat: LimitStat): StatTop => {
    const best = Math.max(...stocks.map((levels) => levels![stat]));
    if (isFour) {
      const top = Math.min(STAT_LEVEL_MAX, best + levelsOver(event));
      return { top, aiTop: top };
    }
    const aiTop = Math.min(STAT_LEVEL_MAX, best + AI_ABOVE_STOCK + (event.boost ?? 0));
    return { top: Math.min(STAT_LEVEL_MAX, aiTop + PLAYER_EXTRA_LEVELS), aiTop };
  };
  return { engine: rule('engine'), body: rule('body'), ...(isFour
    ? { suspension: rule('suspension'), drivetrain: rule('drivetrain') } : {}) };
}
