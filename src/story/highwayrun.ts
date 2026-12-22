// story/highwayrun.ts - STORY HIGHWAY RUNS (?storymoney; owner 12-22): you against the
// traffic, no entry fee, always one on offer. The offer is a VERSION - a name and a mood, a
// length, the traffic, the litter, the time of day - made from the Story day's seed
// (story/storyday.ts), so it is the same all day and across a reload, and a new one comes at the
// player's midnight. The pay comes
// from this one small table (length, traffic, litter, night, difficulty, rep). The first run after
// the driving test is the fixed "just survive 5 km". Every number and name here is a PROPOSAL for
// the owner. No DOM: node tests it (tools/storysavecheck.mjs).
import { moveMoney } from './bank.ts';
import { seededRandom } from './storyday.ts';
import type { StoryDay } from './storyday.ts';
import type { StoryDiff, StorySave } from './save.ts';

/** The id kept in the save's done list once the first run is finished. */
export const FIRST_RUN_ID = 'hw-first';
// pounds a reset costs: it mends the car and puts it back on the road, so it comes off the pay
export const RESET_COST = 25;
// pounds: pay rounds to this
const PAY_ROUND = 5;
// the rep that adds one whole base pay to every run (pay grows slowly through Story)
const REP_PER_BASE = 500;
// the longest a version's name may be: the bank line "Highway run - NAME" is 32 characters at most
export const NAME_MAX = 18;

/** A run's length: the finish code the highway uses (highway/finish.ts), km and base pay (£). */
export interface RunLength { code: string; km: number; base: number; weight: number }

// the three distances the highway offers; a longer run pays more, a shorter one is more common
export const LENGTHS: RunLength[] = [
  { code: 'km5', km: 5, base: 250, weight: 45 },
  { code: 'km10', km: 10, base: 300, weight: 35 },
  { code: 'km20', km: 20, base: 340, weight: 20 },
];

// the most the highway's sliders go to (menu/setup.ts): traffic 1.5, litter 3
const TRAFFIC_TOP = 1.5, LITTER_TOP = 3;
// the share of the base that a full slider adds, and night adds (heavier traffic pays more)
const TRAFFIC_PAY = 0.25, LITTER_PAY = 0.1, NIGHT_PAY = 0.1;
// easier difficulties pay slightly more, harder ones slightly less (owner 12-21)
const DIFF_PAY: Record<StoryDiff, number> = { mobile: 1.1, game: 1.05, realish: 1, rich: 0.95,
  real: 0.9 };

/** A version's character: its name and mood, and the bands its traffic and litter come from. */
export interface Mood {
  name: string; mood: string; isNight: boolean;
  traffic: [number, number]; litter: [number, number];
}

// the versions on offer, one a day in turn (a name is never offered twice within the list);
// names are short for the bank line, the mood line says the rest
export const MOODS: Mood[] = [
  { name: 'BAD BOYS AT NIGHT', mood: 'NIGHT RUN WITH THE BAD BOYS', isNight: true,
    traffic: [0.6, 1.0], litter: [1, 2] },
  { name: 'XMAS SHOPPERS', mood: 'SWIMMING THROUGH CHRISTMAS SHOPPERS', isNight: false,
    traffic: [1.1, 1.5], litter: [0.5, 1.5] },
  { name: 'SUNDAY DRIVERS', mood: 'NOBODY IS IN A HURRY BUT YOU', isNight: false,
    traffic: [0.4, 0.7], litter: [0, 0.5] },
  { name: 'THE MILK RUN', mood: 'EMPTY ROAD IN THE EARLY LIGHT', isNight: false,
    traffic: [0.2, 0.4], litter: [0, 0.5] },
  { name: 'CARAVAN CONVOY', mood: 'HOLIDAYMAKERS, ALL IN A ROW', isNight: false,
    traffic: [0.8, 1.2], litter: [0.5, 1] },
  { name: 'LAST TRAIN HOME', mood: 'EVERYONE IS TIRED, SOME ARE ASLEEP', isNight: true,
    traffic: [0.3, 0.6], litter: [0.5, 1.5] },
  { name: 'BANK HOLIDAY CRAWL', mood: 'EVERYBODY LEFT AT ONCE', isNight: false,
    traffic: [1.2, 1.5], litter: [1, 2] },
  { name: 'VAN DERBY', mood: 'VANS, VANS AND ONE MORE VAN', isNight: false,
    traffic: [0.9, 1.3], litter: [0.5, 1.5] },
  { name: 'CHIPS AT MIDNIGHT', mood: 'THE ROAD IS EMPTY, THE FOOTWELL IS NOT', isNight: true,
    traffic: [0.2, 0.5], litter: [1.5, 3] },
  { name: 'COMMUTER SCRUM', mood: 'EVERYONE IS LATE FOR SOMETHING', isNight: false,
    traffic: [0.9, 1.3], litter: [0.5, 1] },
  { name: 'ROADWORKS SEASON', mood: 'CONES AS FAR AS YOU CAN SEE', isNight: false,
    traffic: [0.6, 1.0], litter: [2, 3] },
  { name: 'THE STAG DO', mood: 'LOUD VANS AND LOUDER PASSENGERS', isNight: true,
    traffic: [0.8, 1.2], litter: [1, 2] },
  { name: 'HOLIDAY EXODUS', mood: 'THE WHOLE COUNTRY, GOING SOUTH', isNight: false,
    traffic: [1.0, 1.4], litter: [0.5, 1.5] },
];

// the start hours (0-23) a night run and a day run begin at
const NIGHT_HOURS = [22, 23, 0, 1, 2], DAY_HOURS = [9, 10, 11, 12, 13, 14, 15, 16];

/** One highway run on offer. */
export interface HighwayVersion {
  isFirst: boolean;   // the fixed first run after the driving test
  name: string; mood: string;
  finishCode: string; km: number;   // the highway's finish code (highway/finish.ts), and its km
  traffic: number; litter: number;   // the highway's sliders (traffic 0-1.5, litter 0-3)
  isNight: boolean; hour: number;   // the start hour the event's clock begins at
  pay: number;   // pounds for finishing, before any resets are taken off
}

/** The fixed first run: just survive 5 km, light traffic, by day. */
const FIRST_RUN = { name: 'FIRST RUN', mood: 'JUST SURVIVE 5 KILOMETRES', finishCode: 'km5',
  km: 5, traffic: 0.4, litter: 0.5, isNight: false, hour: 11 };

/**
 * What a run pays: the length's base, more for heavier traffic, more litter and night, then the
 * difficulty's share and a slow rise with rep; rounded to £5.
 * @param spec the run's length, traffic, litter and whether it is at night
 * @param spec.code the length's code (LENGTHS)
 * @param spec.traffic the traffic slider
 * @param spec.litter the litter slider
 * @param spec.isNight a night run
 * @param diff the Story difficulty
 * @param rep the player's rep
 * @returns pounds
 */
export function payOf(spec: { code: string; traffic: number; litter: number; isNight: boolean },
  diff: StoryDiff, rep: number): number {
  const base = (LENGTHS.find((length) => length.code === spec.code) ?? LENGTHS[0]).base;
  const extra = TRAFFIC_PAY * spec.traffic / TRAFFIC_TOP + LITTER_PAY * spec.litter / LITTER_TOP
    + (spec.isNight ? NIGHT_PAY : 0);
  const raw = base * (1 + extra) * DIFF_PAY[diff] * (1 + Math.max(0, rep) / REP_PER_BASE);
  return Math.round(raw / PAY_ROUND) * PAY_ROUND;
}

/** A number from a band, to a tenth; a whole pick from a list. */
const between = (random: () => number, band: [number, number]): number =>
  Math.round((band[0] + random() * (band[1] - band[0])) * 10) / 10;

/**
 * Today's version: the name from the day's turn in the list, the rest drawn from the day's seed.
 * @param today the Story day
 * @param save the save (difficulty and rep set the pay)
 * @returns the version
 */
export function versionOf(today: StoryDay, save: StorySave): HighwayVersion {
  const random = seededRandom(today.seed);
  const mood = MOODS[((today.day % MOODS.length) + MOODS.length) % MOODS.length];
  let pick = random() * LENGTHS.reduce((sum, length) => sum + length.weight, 0);
  const length = LENGTHS.find((each) => (pick -= each.weight) < 0) ?? LENGTHS[0];
  const hours = mood.isNight ? NIGHT_HOURS : DAY_HOURS;
  const spec = { code: length.code, traffic: between(random, mood.traffic),
    litter: between(random, mood.litter), isNight: mood.isNight };
  return { isFirst: false, name: mood.name, mood: mood.mood, finishCode: length.code,
    km: length.km, traffic: spec.traffic, litter: spec.litter, isNight: mood.isNight,
    hour: hours[Math.floor(random() * hours.length)], pay: payOf(spec, save.diff, save.rep) };
}

/**
 * The run on offer now: the fixed first run until the first one is finished (it comes with the
 * driving licence), then today's version.
 * @param today the Story day
 * @param save the save
 * @returns the version
 */
export function offerNow(today: StoryDay, save: StorySave): HighwayVersion {
  if (!save.licences.includes('driving') || save.done.includes(FIRST_RUN_ID)) {
    return versionOf(today, save);
  }
  const spec = { code: FIRST_RUN.finishCode, traffic: FIRST_RUN.traffic,
    litter: FIRST_RUN.litter, isNight: false };
  return { isFirst: true, ...FIRST_RUN, pay: payOf(spec, save.diff, save.rep) };
}

/** What a finished run paid: the pay, the resets taken off it and what the player got. */
export interface RunPay { gross: number; resets: number; taken: number; paid: number }

/**
 * Pays a finished run: the pay less the resets (never below nothing), as a BARCLUNKS line
 * "Highway run - NAME"; the first run is marked done. A run not finished pays nothing: this is
 * never called for it.
 * @param save the save, changed in place
 * @param version the run
 * @param resets how many times RESET was used in the run
 * @returns what was paid
 */
export function payRun(save: StorySave, version: HighwayVersion, resets: number): RunPay {
  const taken = Math.min(version.pay, resets * RESET_COST);
  const paid = version.pay - taken;
  if (paid > 0) moveMoney(save, `Highway run - ${version.name}`, paid);
  if (version.isFirst && !save.done.includes(FIRST_RUN_ID)) save.done.push(FIRST_RUN_ID);
  return { gross: version.pay, resets, taken, paid };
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
