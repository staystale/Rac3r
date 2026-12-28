// story/highwayrun.ts - STORY HIGHWAY RUNS (?storymoney; owner 12-22): you against the
// traffic, no entry fee, always one on offer. The offer is a VERSION - a name and a mood, a
// length, the traffic, the litter, the time of day - made from the Story day's seed
// (story/storyday.ts), so it is the same all day and across a reload, and a new one comes at the
// player's midnight. The pay comes
// from this one small table (length, traffic, litter, night, difficulty, rep). The first run after
// the driving test is the fixed "just survive 5 km". Every number and name here is a PROPOSAL for
// the owner. No DOM: node tests it (tools/storysavecheck.mjs).
import { addPayment, payFromPrize, sharesOfPrize } from './bank.ts';
import { countRepGain } from './repbykind.ts';
import { seededRandom } from './storyday.ts';
import { bonusOf } from './hwbonus.ts';
import { careerPoint, offTrackRep } from './repscale.ts';
import { FIX } from '../core/fixes.ts';
import { RUN_SHARE, streetPerMinute } from './streetclimb.ts';
import type { StoryDiff, StorySave } from './save.ts';

/** The id kept in the save's done list once the first run is finished. */
export const FIRST_RUN_ID = 'hw-first';
// rep: what the first run gives with ?firstrun, and so where the first rung opens (owner 12-26:
// everything that opened at rep 0 opens at 5, the run being the way to it)
export const FIRST_RUN_REP = 5;
// pounds: pay rounds to this
const PAY_ROUND = 5;
// the rep that adds one whole base pay to every run (pay grows slowly through Story)
const REP_PER_BASE = 500;
// rep: a finished run's base gain, and how many times that a hardest run gives (x1 .. x3)
const REP_BASE = 2, REP_HARDEST = 3;
// ?runrep (owner 12-28: "longer runs can offer more rep"): a run of at least this many km gives at
// least this much rep, never less than its hardness gave: [km from, rep]; the first run is its own
export const RUN_REP_BY_KM: [number, number][] = [[7, 3], [11, 4]];
// how much of the hardness (0 easiest .. 1 hardest) each part makes up: they add to 1
const HARD_TRAFFIC = 0.5, HARD_LITTER = 0.25, HARD_NIGHT = 0.25;
// the longest a version's name may be: the bank line "Highway run - NAME" is 32 characters at most
export const NAME_MAX = 18;

// the base pay (£) at a few lengths (km); the lengths between are on the straight line between
// them, so a longer run always pays more (5 km 250, 10 km 300, 20 km 340 as before)
const BASE_AT: [number, number][] = [[1, 150], [5, 250], [10, 300], [20, 340]];

/**
 * A run's base pay.
 * @param distance its length, km, 1-20
 * @returns pounds
 */
export function baseOf(distance: number): number {
  const next = BASE_AT.findIndex(([anchor]) => anchor >= distance);
  if (next <= 0) return BASE_AT[Math.max(0, next)][1];
  const [from, payFrom] = BASE_AT[next - 1], [until, payUntil] = BASE_AT[next];
  return payFrom + (payUntil - payFrom) * (distance - from) / (until - from);
}

/** The length's finish code (highway/finish.ts): "km" and the whole km. */
export const codeOf = (distance: number): string => 'km' + distance;

/** The km a finish code stands for. */
const kmOf = (code: string): number => +code.slice(2) || 5;

/** The share of the offers each span of lengths gets, from a rep on: [from km, to km, weight]. */
type Span = [number, number, number];
/** The lengths on offer from a rep up to the next row's. */
export interface LengthRow { rep: number; spans: Span[] }

// the lengths on offer by rep (owner 12-23: usually 3-10 km, rarely above 10, 1-20 possible,
// shorter early in a career, 20 km the longest, only at the top rep and very rare): a row
// applies from its rep up to the next row's. Weights are per km of the span.
const LENGTH_ROWS: LengthRow[] = [
  { rep: 0, spans: [[1, 2, 2], [3, 6, 20], [7, 8, 6]] },
  { rep: 150, spans: [[1, 2, 2], [3, 6, 14], [7, 10, 9], [11, 12, 1.5]] },
  { rep: 300, spans: [[1, 2, 2], [3, 6, 12], [7, 10, 10], [11, 12, 2], [13, 16, 1]] },
  { rep: 500, spans: [[1, 2, 2], [3, 6, 10], [7, 10, 10], [11, 12, 2], [13, 16, 1.2],
    [17, 19, 0.6]] },
  { rep: 1000, spans: [[1, 2, 2], [3, 6, 10], [7, 10, 10], [11, 12, 2], [13, 16, 1.2],
    [17, 19, 0.6], [20, 20, 0.3]] },
];

/**
 * The lengths on offer at a rep, each with its weight.
 * @param rep the player's rep
 * @param rows the lengths by rep (the highway runs' own, unless given)
 * @returns the km and weight of each length
 */
export function lengthsAt(rep: number, rows = LENGTH_ROWS): [number, number][] {
  const point = careerPoint(rep);
  const row = [...rows].reverse().find((each) => point >= each.rep) ?? rows[0];
  return row.spans.flatMap(([from, until, weight]) => Array.from({ length: until - from + 1 },
    (unused, step): [number, number] => [from + step, weight]));
}

// the most the highway's sliders go to (menu/setup.ts): traffic 1.5, litter 3
const TRAFFIC_TOP = 1.5, LITTER_TOP = 3;
// the share of the base that a full slider adds, and night adds (heavier traffic pays more)
const TRAFFIC_PAY = 0.25, LITTER_PAY = 0.1, NIGHT_PAY = 0.1;
// easier difficulties pay slightly more, harder ones slightly less (owner 12-21)
export const DIFF_PAY: Record<StoryDiff, number> = { mobile: 1.1, game: 1.05, realish: 1,
  rich: 0.95, real: 0.9 };

/** A version's character: its name and mood, and the bands its traffic and litter come from. */
export interface Mood {
  name: string; mood: string; isNight: boolean;
  traffic: [number, number]; litter: [number, number];
  style?: string;   // the traffic's style (ai/trafficStyle.ts TRAFFIC_PRESETS), none = today's
  drivers?: string;   // the words for who is on the road, where the style's own do not fit
  extra?: 'litter' | 'cones' | 'town';   // a road extra: see ROAD_EXTRAS
}

// the road extras a version may have: the litter at the slider's top, cone tapers on the hard
// shoulder (the highway lays them wherever the litter is above 0: highway/litter.ts), and dense
// town traffic (the traffic slider's top)
export const ROAD_EXTRAS: Record<string, { traffic?: number; litter?: number }> = {
  litter: { litter: LITTER_TOP }, cones: { litter: 1 },
  town: { traffic: TRAFFIC_TOP } };

// the versions on offer, one a day in turn (a name is never offered twice within the list);
// names are short for the bank line, the mood line says the rest
export const MOODS: Mood[] = [
  { name: 'BAD BOYS AT NIGHT', mood: 'NIGHT RUN WITH THE BAD BOYS', isNight: true,
    traffic: [0.6, 1.0], litter: [1, 2],
    style: 'Mquick+Dfast' },
  { name: 'XMAS SHOPPERS', mood: 'SWIMMING THROUGH CHRISTMAS SHOPPERS', isNight: false,
    traffic: [1.1, 1.5], litter: [0.5, 1.5],
    style: 'Dsudden' },
  { name: 'SUNDAY DRIVERS', mood: 'NOBODY IS IN A HURRY BUT YOU', isNight: false,
    traffic: [0.4, 0.7], litter: [0, 0.5],
    style: 'Dslow' },
  { name: 'THE MILK RUN', mood: 'EMPTY ROAD IN THE EARLY LIGHT', isNight: false,
    traffic: [0.2, 0.4], litter: [0, 0.5] },
  { name: 'CARAVAN CONVOY', mood: 'HOLIDAYMAKERS, ALL IN A ROW', isNight: false,
    traffic: [0.8, 1.2], litter: [0.5, 1],
    style: 'Mcaravan+Dslow' },
  { name: 'LAST TRAIN HOME', mood: 'EVERYONE IS TIRED, SOME ARE ASLEEP', isNight: true,
    traffic: [0.3, 0.6], litter: [0.5, 1.5],
    style: 'Ddrift', drivers: 'TIRED, SOME ASLEEP' },
  { name: 'BANK HOLIDAY CRAWL', mood: 'EVERYBODY LEFT AT ONCE', isNight: false,
    traffic: [1.2, 1.5], litter: [1, 2],
    extra: 'town',
    style: 'Dslow' },
  { name: 'VAN DERBY', mood: 'VANS, VANS AND ONE MORE VAN', isNight: false,
    traffic: [0.9, 1.3], litter: [0.5, 1.5],
    style: 'Mvan' },
  { name: 'CHIPS AT MIDNIGHT', mood: 'THE ROAD IS EMPTY, THE FOOTWELL IS NOT', isNight: true,
    traffic: [0.2, 0.5], litter: [1.5, 3],
    style: 'Ddrift' },
  { name: 'COMMUTER SCRUM', mood: 'EVERYONE IS LATE FOR SOMETHING', isNight: false,
    traffic: [0.9, 1.3], litter: [0.5, 1],
    style: 'Dfast', extra: 'town' },
  { name: 'ROADWORKS SEASON', mood: 'CONES AS FAR AS YOU CAN SEE', isNight: false,
    traffic: [0.6, 1.0], litter: [2, 3],
    extra: 'cones' },
  { name: 'THE STAG DO', mood: 'LOUD VANS AND LOUDER PASSENGERS', isNight: true,
    traffic: [0.8, 1.2], litter: [1, 2],
    style: 'Mvan+Ddrift' },
  { name: 'HOLIDAY EXODUS', mood: 'THE WHOLE COUNTRY, GOING SOUTH', isNight: false,
    traffic: [1.0, 1.4], litter: [0.5, 1.5],
    style: 'Dslow' },
  { name: 'POST-PUB DRIVERS', mood: 'CLOSING TIME, EVERY LANE AT ONCE', isNight: true,
    traffic: [0.5, 0.9], litter: [1, 2],
    style: 'Ddrift' },
  { name: 'MARKET DAY', mood: 'TRACTORS, VANS AND A GOAT', isNight: false,
    traffic: [0.7, 1.1], litter: [1, 2],
    style: 'Mvan' },
  { name: 'WEDDING CONVOY', mood: 'RIBBONS ON THE BONNET, RAGE IN THE MIRROR', isNight: false,
    traffic: [0.8, 1.1], litter: [0.5, 1],
    style: 'Dslow' },
  { name: 'TRUCKERS TUESDAY', mood: 'ARTICULATED ARGUMENTS', isNight: false,
    traffic: [1.0, 1.4], litter: [1, 2],
    style: 'Mrig' },
  { name: 'FOOTBALL FANS', mood: 'COACHES, SCARVES AND CHANTING', isNight: false,
    traffic: [1.1, 1.5], litter: [1, 2],
    style: 'Mbus' },
  { name: 'GRAVEYARD SHIFT', mood: 'TIRED NURSES AND TIRED VANS', isNight: true,
    traffic: [0.2, 0.5], litter: [0.5, 1],
    style: 'Ddrift', drivers: 'TIRED DRIVERS' },
  { name: 'SEASIDE RUSH', mood: 'THE SUN IS OUT, SENSE IS NOT', isNight: false,
    traffic: [1.0, 1.4], litter: [0.5, 1.5],
    style: 'Dsudden' },
  { name: 'FESTIVAL TRAFFIC', mood: 'TENTS ON EVERY ROOF', isNight: false,
    traffic: [0.9, 1.3], litter: [1.5, 2.5],
    style: 'Dslow' },
  { name: 'RUSH HOUR PANIC', mood: 'ONE GAP, TWENTY DRIVERS', isNight: false,
    traffic: [1.3, 1.5], litter: [0.5, 1], extra: 'town',
    style: 'Dsudden' },
  { name: 'LEARNER DRIVERS', mood: 'L PLATES AS FAR AS YOU CAN SEE', isNight: false,
    traffic: [0.6, 1.0], litter: [0, 0.5],
    style: 'Dwobble' },
  { name: 'MIDNIGHT MOVERS', mood: 'A SOFA ON EVERY SECOND VAN', isNight: true,
    traffic: [0.5, 0.9], litter: [2, 3],
    style: 'Mvan', extra: 'litter' },
  { name: 'SKIP LORRY ALLEY', mood: 'THINGS FALL OFF THINGS', isNight: false,
    traffic: [0.5, 0.9], litter: [2.5, 3],
    style: 'Mrig', extra: 'litter' },
  { name: 'MOTORHOME MARCH', mood: 'SLOW, WIDE AND CHEERFUL', isNight: false,
    traffic: [0.8, 1.2], litter: [0.5, 1],
    style: 'Dslow' },
  { name: 'LITTER LOUTS', mood: 'THE ROAD IS THE BIN', isNight: false,
    traffic: [0.4, 0.8], litter: [2.5, 3],
    extra: 'litter' },
  { name: 'NIGHT OWLS', mood: 'FULL BEAM, NO APOLOGIES', isNight: true,
    traffic: [0.4, 0.8], litter: [0.5, 1.5],
    style: 'Dfast' },
  { name: 'BOY RACER NIGHT', mood: 'BIG EXHAUSTS, SMALL ENGINES', isNight: true,
    traffic: [0.7, 1.1], litter: [1, 2],
    style: 'Mquick' },
  { name: 'THE LONG WAY ROUND', mood: 'NOBODY KNOWS THE WAY', isNight: false,
    traffic: [0.4, 0.7], litter: [0, 1],
    style: 'Dwobble' },
];

// the roads a version may be on (highway/presets.ts HW_ROADS), all open from the start
export const ROADS = ['motorway', 'interstate', 'dual', 'walled', 'twisty'];
// the sceneries (highway/presets.ts HW_SCENERY) and the rep that opens each: a PROPOSAL
export const SCENERY_REP: [string, number][] = [['countryside', 0], ['stockholm', 30],
  ['canyon', 80]];

// THE HIGHWAY LADDER (?storyevents; owner 12-24: the wide interstate first, then motorway; walled,
// then single lane and dual (the hardest) later; Stockholm and the far scenery much later; no
// banner, the offers just widen). Nothing is locked: each road and scenery is
// [key, the rep it opens at, its weight once open, the share of that weight it already has below
// its rep]. All a PROPOSAL.
type Rung = [string, number, number, number];
export const ROAD_REP: Rung[] = [['interstate', 0, 10, 1], ['motorway', 0, 4, 1],
  ['walled', 150, 4, 0.1], ['dual', 250, 4, 0.08], ['twisty', 250, 4, 0.03]];
export const SCENERY_LADDER: Rung[] = [['countryside', 0, 10, 1], ['stockholm', 300, 3, 0.04],
  ['canyon', 500, 3, 0.02]];
// a road or scenery that came up before its rep is GENTLE: the traffic and litter sliders stop
// here until the rep gets there (a PROPOSAL)
const GENTLE_TRAFFIC = 0.5, GENTLE_LITTER = 0.5;

/**
 * One key from a ladder, by weight (below its rep a key has only its early share).
 * @param ladder the keys with the rep that opens each, the weight and the early share
 * @param rep the player's rep
 * @param roll a random number, 0 up to 1
 * @returns the key and whether it is ahead of the rep
 */
export function pickRung(ladder: Rung[], rep: number, roll: number): { key: string;
  isAhead: boolean } {
  const point = careerPoint(rep);
  const weightOf = ([, need, weight, early]: Rung): number => (point >= need ? weight
    : weight * early);
  let pick = roll * ladder.reduce((sum, rung) => sum + weightOf(rung), 0);
  const rung = ladder.find((each) => (pick -= weightOf(each)) < 0) ?? ladder[0];
  return { key: rung[0], isAhead: point < rung[1] };
}

/**
 * An offer's road and scenery (two draws, in this order). With ?storyevents the ladders above;
 * without, every road evenly and the sceneries open at SCENERY_REP evenly.
 * @param random the seeded source
 * @param rep the player's rep
 * @returns the road and scenery keys, and whether either is ahead of the rep
 */
export function pickRoadScenery(random: () => number, rep: number): { road: string;
  scenery: string; isAhead: boolean } {
  if (FIX.storyevents) {
    const road = pickRung(ROAD_REP, rep, random());
    const scenery = pickRung(SCENERY_LADDER, rep, random());
    return { road: road.key, scenery: scenery.key, isAhead: road.isAhead || scenery.isAhead };
  }
  const road = ROADS[Math.floor(random() * ROADS.length)];
  const open = SCENERY_REP.filter(([, need]) => careerPoint(rep) >= need);
  return { road, scenery: open[Math.floor(random() * open.length)][0], isAhead: false };
}

/**
 * Whether a version's mood suits a gentle run: no road extra, and traffic and litter bands that
 * start under the caps.
 * @param mood the version's character
 * @returns true when it fits
 */
export const isGentleMood = (mood: Mood): boolean => !mood.extra
  && mood.traffic[0] <= GENTLE_TRAFFIC && mood.litter[0] <= GENTLE_LITTER;

/**
 * The sliders of an offer on a road or scenery ahead of the rep: held low.
 * @param sliders the traffic and litter drawn
 * @param sliders.traffic the traffic slider
 * @param sliders.litter the litter slider
 * @param isAhead the road or scenery is ahead of the rep
 * @returns the traffic and litter to use
 */
export function gentleOf(sliders: { traffic: number; litter: number }, isAhead: boolean):
{ traffic: number; litter: number } {
  if (!isAhead) return sliders;
  return { traffic: Math.min(sliders.traffic, GENTLE_TRAFFIC),
    litter: Math.min(sliders.litter, GENTLE_LITTER) };
}

/** The game clock as the offer reads it: the hour (0-24) and whether it is dark. */
export interface ClockNow { hour: number; isNight: boolean;
  day?: number;   // game days since the clock's start
}
// no clock (the node tests, the clock off): midday
export const MIDDAY: ClockNow = { hour: 12, isNight: false };

/** One highway run on offer. */
export interface HighwayVersion {
  isFirst: boolean;   // the fixed first run after the driving test
  key: number;   // which offer it is (OFFER_SLOTS a window and the slot): finished ones are listed
  expires: number;   // ms since 1970 it times out (0: never); not finishing it keeps it till then
  name: string; mood: string;
  finishCode: string; km: number;   // the highway's finish code (highway/finish.ts), and its km
  road: string; scenery: string;   // the road type and its scenery (highway/presets.ts)
  traffic: number; litter: number;   // the highway's sliders (traffic 0-1.5, litter 0-3)
  isNight: boolean; hour: number;   // dark by the game clock when offered; the hour then
  style: string;   // the traffic's style ('' = today's: ai/trafficStyle.ts)
  drivers?: string;   // the words for the drivers on the panel, where the style's own do not fit
  pay: number;   // pounds for finishing
  rep: number;   // the rep a finish gives
  target?: number;   // ?hwbonus: the target time, seconds; beating it adds a bonus to the pay
}

/** The fixed first run: just survive 5 km, light traffic, by day. */
const FIRST_RUN = { name: 'FIRST RUN', mood: 'JUST SURVIVE 5 KILOMETRES', finishCode: 'km5',
  road: 'motorway', scenery: 'countryside', km: 5, traffic: 0.4, litter: 0.5, isNight: false,
  hour: 11 };

// THE TARGET TIME (?hwbonus): the start's seconds from the green to up to speed, the seconds a km
// takes the bot driving the road clean (19.5), and the share of the bot's pace a player is
// expected to keep (0.7: the owner's own runs took 0.55 to 0.7 of it); then a factor for how
// slow the traffic band, the road and the night make a run. A PROPOSAL; measured with
// tools/scratch/_hwtarget.mjs.
const START_S = 14, BOT_S_PER_KM = 19.5, PACE = 0.7;
const TRAFFIC_FACTOR: Record<string, number> = { LIGHT: 1, MEDIUM: 1.05, HEAVY: 1.12,
  PACKED: 1.2 };
const ROAD_FACTOR: Record<string, number> = { motorway: 1, interstate: 1, dual: 1.1, walled: 1.1,
  twisty: 1.6 };
const NIGHT_FACTOR = 1.1;

/**
 * A run's target time.
 * @param spec its length, traffic, road and whether it is at night
 * @param spec.km the length, km
 * @param spec.traffic the traffic slider
 * @param spec.road the road type (ROADS)
 * @param spec.isNight a night run
 * @returns whole seconds
 */
export function targetOf(spec: { km: number; traffic: number; road: string; isNight: boolean }):
number {
  const raw = (START_S + spec.km * BOT_S_PER_KM / PACE) * TRAFFIC_FACTOR[trafficWords(
    spec.traffic)] * (ROAD_FACTOR[spec.road] ?? 1) * (spec.isNight ? NIGHT_FACTOR : 1);
  return Math.round(raw);
}

/** The minutes a run of a length takes the bot, on a plain motorway in light traffic. */
const runMinutes = (length: number): number => targetOf({ km: length, traffic: 0,
  road: 'motorway', isNight: false }) / 60;

/**
 * ?streetclimb: a run's base pay: RUN_SHARE of what a street win pays a minute (the one prize
 * climb), for the minutes the run takes; rounded to the run's own £5.
 * @param length the run's length, km
 * @param rep the player's rep
 * @returns pounds
 */
function runBase(length: number, rep: number): number {
  return RUN_SHARE * streetPerMinute(rep, runMinutes) * runMinutes(length);
}

/**
 * What a run pays: the length's base, more for heavier traffic, more litter and night, then the
 * difficulty's share and a slow rise with rep; rounded to £5.
 * @param spec the run's length, traffic, litter and whether it is at night
 * @param spec.code the length's finish code ("km" and the km)
 * @param spec.traffic the traffic slider
 * @param spec.litter the litter slider
 * @param spec.isNight a night run
 * @param diff the Story difficulty
 * @param rep the player's rep
 * @returns pounds
 */
export function payOf(spec: { code: string; traffic: number; litter: number; isNight: boolean },
  diff: StoryDiff, rep: number): number {
  const length = kmOf(spec.code);
  const base = FIX.streetclimb ? runBase(length, rep) : baseOf(length);
  const extra = TRAFFIC_PAY * spec.traffic / TRAFFIC_TOP + LITTER_PAY * spec.litter / LITTER_TOP
    + (spec.isNight ? NIGHT_PAY : 0);
  const raw = base * (1 + extra) * DIFF_PAY[diff]
    * (FIX.streetclimb ? 1 : 1 + Math.max(0, careerPoint(rep)) / REP_PER_BASE);
  return Math.round(raw / PAY_ROUND) * PAY_ROUND;
}

/**
 * The rep a finished run gives: REP_BASE, times 1 (the easiest) up to REP_HARDEST (the hardest) by
 * how hard it is - the traffic and litter against the sliders' tops, and night - rounded.
 * @param spec the run's traffic, litter and whether it is at night
 * @param spec.traffic the traffic slider
 * @param spec.litter the litter slider
 * @param spec.isNight a night run
 * @param length the run's km (?runrep lifts a long run to RUN_REP_BY_KM's rep)
 * @returns rep points
 */
export function repOf(spec: { traffic: number; litter: number; isNight: boolean },
  length?: number): number {
  const hardness = Math.min(1, spec.traffic / TRAFFIC_TOP) * HARD_TRAFFIC
    + Math.min(1, spec.litter / LITTER_TOP) * HARD_LITTER + (spec.isNight ? HARD_NIGHT : 0);
  const own = offTrackRep(Math.round(REP_BASE * (1 + (REP_HARDEST - 1) * Math.min(1, hardness))));
  if (!FIX.runrep || length === undefined) return own;
  const floor = RUN_REP_BY_KM.filter(([from]) => length >= from).map(([, rep]) => rep);
  return Math.max(own, ...floor);
}

/** A number from a band, to a tenth. */
const between = (random: () => number, band: [number, number]): number =>
  Math.round((band[0] + random() * (band[1] - band[0])) * 10) / 10;

// OFFERS: up to OFFER_SLOTS runs at once on the card; each slot turns over every OFFER_WINDOW_MS,
// the slots staggered by a third of it so a new run comes about every 80 minutes (a PROPOSAL; the
// owner 12-23: up to 3 offers, refreshed more often, quit one and it stays till it times out).
export const OFFER_SLOTS = 3;
export const OFFER_WINDOW_MS = 4 * 3600000;
const OFFER_STAGGER_MS = OFFER_WINDOW_MS / OFFER_SLOTS;
// the finished offers kept in the save (older ones are past their window)
const DONE_KEPT = 12;

// ?earlyevents: the street races have these slots in all; the first OFFER_SLOTS keep their keys
// (window * OFFER_SLOTS + slot) so a save's done and paid keys mean the same offers, the others
// have keys of their own far above them (and below the elusive races'): a multiple of 3 plus 0
// (slot 3: the car at home's class, drawSpec's key % 3) and plus 1 (slot 4)
export const STREET_SLOTS = FIX.earlyevents ? 5 : OFFER_SLOTS;
const EXTRA_KEY_BASE = 12_000_000, EXTRA_KEY_STEP = 6;
// where the extra slots' windows start, as shares of OFFER_WINDOW_MS (the first three: thirds)
const EXTRA_OFFSETS = [1 / 6, 1 / 2];

/**
 * When an offer slot's current offer is: its window, its key and when it times out - one clock for
 * the highway runs and the street races. Slots from OFFER_SLOTS up are the street races' extra
 * ones (?earlyevents).
 * @param nowMs the time, ms since 1970
 * @param slot which slot
 * @returns the window number, the offer's key and its timeout, ms since 1970
 */
export function offerTiming(nowMs: number, slot: number): { window: number; key: number;
  expires: number } {
  const extra = slot - OFFER_SLOTS;
  const offset = extra >= 0 ? EXTRA_OFFSETS[extra] * OFFER_WINDOW_MS : slot * OFFER_STAGGER_MS;
  const window = Math.floor((nowMs + offset) / OFFER_WINDOW_MS);
  const key = extra >= 0 ? EXTRA_KEY_BASE + window * EXTRA_KEY_STEP + extra
    : window * OFFER_SLOTS + slot;
  return { window, key, expires: (window + 1) * OFFER_WINDOW_MS - offset };
}

/**
 * A length drawn from the lengths on offer at a rep, by their weights.
 * @param random the seeded source
 * @param rep the player's rep
 * @param rows the lengths by rep (the highway runs' own, unless given)
 * @returns whole km
 */
export function pickLength(random: () => number, rep: number, rows = LENGTH_ROWS): number {
  const lengths = lengthsAt(rep, rows);
  let pick = random() * lengths.reduce((sum, [, weight]) => sum + weight, 0);
  return (lengths.find(([, weight]) => (pick -= weight) < 0) ?? lengths[0])[0];
}

/**
 * One slot's run: the name from the slot's turn in the list of versions that suit the time of day
 * by the game clock (night versions at night, day versions by day), the rest drawn from the
 * offer's own seed; the same all window and across a reload. A finished run is gone and the next
 * in line takes its place at once. The run starts at the live clock time, so the night pay is the
 * clock's.
 * @param nowMs the time, ms since 1970
 * @param slot which of the OFFER_SLOTS
 * @param save the save (difficulty and rep set the pay; the finished offers)
 * @param now the game clock now
 * @returns the version
 */
export function versionOf(nowMs: number, slot: number, save: StorySave,
  now: ClockNow = MIDDAY): HighwayVersion {
  const { window, key, expires } = offerTiming(nowMs, slot);
  const finished = (save.hw?.done ?? []).filter((each) => each === key).length;
  const seed = Math.imul(key + 1, 0x9e3779b1) ^ Math.imul(finished + 1, 0x85ebca6b);
  const random = seededRandom(seed >>> 0);
  const distance = pickLength(random, save.rep);
  // (?storyevents draws the road and scenery here, so a gentle run's mood can be one that fits;
  // off, they come after the rest as they always did)
  const placed = FIX.storyevents ? pickRoadScenery(random, save.rep) : null;
  const pool = MOODS.filter((each) => each.isNight === now.isNight
    && (!placed?.isAhead || isGentleMood(each)));
  // (the window steps 4 names along the list - a step that shares no factor with the lists'
  // 21 and 9 - and a slot is one name beyond the last, so the three on offer differ)
  const turn = window * 4 + slot + finished * 7;
  const mood = pool[((turn % pool.length) + pool.length) % pool.length];
  const extra = ROAD_EXTRAS[mood.extra ?? ''] ?? {};
  const drawn = { traffic: between(random, mood.traffic), litter: between(random, mood.litter) };
  const { road, scenery, isAhead } = placed ?? pickRoadScenery(random, save.rep);
  const spec = { code: codeOf(distance), isNight: now.isNight, ...gentleOf({
    traffic: Math.max(drawn.traffic, extra.traffic ?? 0),
    litter: Math.max(drawn.litter, extra.litter ?? 0) }, isAhead) };
  return { isFirst: false, key, expires,
    name: mood.name, mood: mood.mood, finishCode: codeOf(distance), km: distance, road, scenery,
    traffic: spec.traffic, litter: spec.litter, isNight: now.isNight, hour: now.hour,
    style: mood.style ?? '', ...(mood.drivers ? { drivers: mood.drivers } : {}),
    pay: payOf(spec, save.diff, save.rep), rep: repOf(spec, distance),
    ...targetField({ km: distance, traffic: spec.traffic, road, isNight: now.isNight }) };
}

/**
 * The runs on offer now: the fixed first run alone until the first one is finished (it comes with
 * the driving licence), then OFFER_SLOTS versions.
 * @param nowMs the time, ms since 1970
 * @param save the save
 * @param now the game clock now
 * @returns the runs, the soonest to time out first
 */
export function offersNow(nowMs: number, save: StorySave, now: ClockNow = MIDDAY):
HighwayVersion[] {
  if (!save.licences.includes('driving') || save.done.includes(FIRST_RUN_ID)) {
    return Array.from({ length: OFFER_SLOTS }, (unused, slot) => versionOf(nowMs, slot, save, now))
      .sort((first, second) => first.expires - second.expires);
  }
  const spec = { code: FIRST_RUN.finishCode, traffic: FIRST_RUN.traffic,
    litter: FIRST_RUN.litter, isNight: false };
  const road = FIX.storyevents ? 'interstate' : FIRST_RUN.road;
  return [{ isFirst: true, key: -1, expires: 0, ...FIRST_RUN, road, style: '',
    pay: payOf(spec, save.diff, save.rep), rep: FIX.firstrun ? FIRST_RUN_REP : repOf(spec),
    ...targetField({ km: FIRST_RUN.km, traffic: FIRST_RUN.traffic, road, isNight: false }) }];
}

/**
 * The version field for a run's target time: none while ?hwbonus is off.
 * @param spec the run (see targetOf)
 * @param spec.km the length, km
 * @param spec.traffic the traffic slider
 * @param spec.road the road type
 * @param spec.isNight a night run
 * @returns the field, or nothing
 */
const targetField = (spec: { km: number; traffic: number; road: string; isNight: boolean }):
{ target?: number } => (FIX.hwbonus ? { target: targetOf(spec) } : {});

/**
 * What a finished run gave: the money paid (the bonus with it) and the rep gained; the finish
 * time, the target and the bonus (0 when there was none).
 */
export interface RunPay {
  paid: number; loanShare: number; mortgageShare?: number; rep: number;
  bonus?: number; timeS?: number; targetS?: number;
}

/**
 * Pays a finished run: the pay as a BARCLUNKS line "Highway run - NAME" less the loan's share of
 * it while a loan is held (story/bank.ts payFromPrize: one system with every other prize), the
 * rep onto the save; the offer is used up (the next in its slot is offered at once), the first
 * run marked
 * done. Resets are free. A run not finished pays nothing and costs
 * nothing: this is never called for it.
 * With ?hwbonus a finish under the run's target time adds the time bonus (story/hwbonus.ts), its
 * own bank line, and the loan takes its share of pay and bonus together (one event of its term).
 * @param save the save, changed in place
 * @param version the run
 * @param timeS the finish time from the green, seconds (0: not timed)
 * @returns what was paid and gained
 */
export function payRun(save: StorySave, version: HighwayVersion, timeS = 0): RunPay {
  const bonus = bonusOf(version.pay, timeS, version.target ?? 0);
  const shares = sharesOfPrize(save, version.pay + bonus);
  const kept = payFromPrize(save, version.pay + bonus);
  if (version.pay > 0) addPayment(save, `Highway run - ${version.name}`, version.pay);
  if (bonus > 0) addPayment(save, `Time bonus - ${version.name}`, bonus);
  save.money += kept;
  countRepGain(save, 'highway', version.rep);
  save.rep += version.rep;
  if (version.isFirst) {
    if (!save.done.includes(FIRST_RUN_ID)) save.done.push(FIRST_RUN_ID);
  } else {
    save.hw = { done: [...(save.hw?.done ?? []), version.key].slice(-DONE_KEPT) };
  }
  return { paid: kept, loanShare: shares.loan, mortgageShare: shares.mortgage, rep: version.rep,
    ...(version.target ? { bonus, timeS, targetS: version.target } : {}) };
}

const TRAFFIC_WORDS = [[0.35, 'LIGHT'], [0.8, 'MEDIUM'], [1.15, 'HEAVY'], [9, 'PACKED']] as const;
const LITTER_WORDS = [[0.3, 'NONE'], [1.0, 'A LITTLE'], [2.0, 'SOME'], [9, 'LOTS']] as const;

/**
 * A slider in words.
 * @param words the bands, each with the value it runs up to
 * @param value the slider
 * @returns the words
 */
const wordsOf = (words: readonly (readonly [number, string])[], value: number): string =>
  (words.find(([upTo]) => value < upTo) ?? words[words.length - 1])[1];

/** @returns the traffic in words: LIGHT, MEDIUM, HEAVY, PACKED */
export const trafficWords = (traffic: number): string => wordsOf(TRAFFIC_WORDS, traffic);
/** @returns the litter in words: NONE, A LITTLE, SOME, LOTS */
export const litterWords = (litter: number): string => wordsOf(LITTER_WORDS, litter);
