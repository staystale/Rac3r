// story/forecast.ts - THE FORECAST FOR A CHAMPIONSHIP (?eventforecast): for each round still to
// run, the chance of rain (or snow) when it would start, and one line on what the rolls ahead look
// like. PURE (no save, no clock read): the caller passes the time and the series.
//
// HONEST: each round has a forecast SIGNAL, a kind of weather. With a share W of it (W falls
// the further ahead the round is) it is the truth, the weather the world will have at the start;
// otherwise it is dealt from the season's shares. Given the signal, the chance of each kind is
// exactly W for the signalled kind plus (1 - W) of the season's own share of it, so a 60 % really
// is rain about 6 times in 10, and the forecast can be wrong. The signal is seeded by the event,
// the series season and the round, and held for a game hour (the hour of the clock is in the seed),
// so a card does not flicker while it is looked at. WHAT YOU CAN SEE IS NEVER DENIED: rain or snow
// falling now is said for the next round, whatever the signal; and cold ground may have snow lying
// under a dry sky (world/coverfield.ts), so its chance counts as snow. A venue abroad has its own
// weather, not the world's: its forecast is the season's odds there, with no signal.

import { calendarAt, GAME_PER_REAL } from '../world/clock.ts';
import type { Climate } from '../world/clock.ts';
import { seasonOdds } from '../world/weather.ts';
import type { WeatherKind } from '../world/weather.ts';
import { worldNow, worldSharesAt } from '../world/worldweather.ts';
import { SNOW_LYING, SNOW_SETTLE_C } from '../world/coverfield.ts';
import { FIX } from '../core/fixes.ts';
import { hash2d } from '../core/random.ts';
import { dealSeedOf } from './eventrun.ts';

/** real seconds a round takes with the minute between rounds (about 4 + 1) */
const ROUND_REAL_S = 5 * 60;
/** the share of the signal that is the truth, by how many rounds ahead (0 = the next round) */
const TRUTH_SHARE = [0.85, 0.65, 0.5, 0.4, 0.3];
/** a game hour in seconds; the signal is held for one */
const HOUR_S = 3600;
const RAIN_KINDS: WeatherKind[] = ['drizzle', 'rain', 'heavy'];
const SNOW_KINDS: WeatherKind[] = ['flurry', 'snow'];
/** chances are shown in steps of this many per cent, never quite 0 or 100 */
const STEP_PCT = 5, MIN_PCT = 5, MAX_PCT = 95;
/**
 * The chances the line reads: a round is wet from WET_AT, dry enough from DRY_LATE, and worth a
 * mention from RISKY_AT (tuned so each line of the event comes true 6 times in 10 or more).
 */
const WET_AT = 0.55, DRY_LATE = 0.4, RISKY_AT = 0.35;
const mean = (list: number[]): number => list.reduce((sum, one) => sum + one, 0) / list.length;
/** below this chance of rain or snow the round is called DRY */
const DRY_BELOW = 0.3;

/** no snow falls on ground this warm, C (measured over 30 years of the world's weather) */
const NO_SNOW_C = 0;
/** rain or snow this hard, 0 .. 1, is seen falling */
const SEEN_FALLING = 0.05;

/** What the series asks of the forecast. */
export interface ForecastInput {
  eventId: string;
  /** the series' own season number (1, 2, ...) */
  seriesSeason: number;
  /** game seconds now (CLOCK.globalS) */
  nowS: number;
  /** the climate of each venue, in round order */
  climates: Climate[];
  /** the first round still to run, 0-based */
  firstRound: number;
}

/** One round's forecast. */
export interface RoundForecast {
  round: number;
  /** game seconds the round would start */
  startS: number;
  /** chance of any rain, 0 .. 1 */
  rain: number;
  /** chance of any snow, 0 .. 1 */
  snow: number;
  /** the kind most likely if it is wet (the heavier family), or null when it is called dry */
  kind: WeatherKind | null;
  /** the chance the words say, per cent, in steps of 5 (rain, snow, or dry) */
  pct: number;
  /** the signal's kind (what the forecast was told; the line reads these) */
  signal: WeatherKind | null;
}

/**
 * The shares of each kind where a round runs: how often it really falls on that day at home,
 * the venue's odds abroad.
 * @param startS when the round would start, game seconds
 * @param climate the venue's climate
 * @returns each kind's share, summing to 1
 */
export function sharesOf(startS: number, climate: Climate):
Partial<Record<WeatherKind, number>> {
  if (climate === 'north' && FIX.finerweather) return worldSharesAt(startS);
  return seasonOdds(calendarAt(startS).season, false, climate).chance;
}

/**
 * How far ahead of the next round a round is, as the share of the signal that is the truth.
 * @param ahead rounds ahead of the next (0 = the next)
 * @returns 0 .. 1
 */
export function truthShareOf(ahead: number): number {
  return TRUTH_SHARE[Math.min(ahead, TRUTH_SHARE.length - 1)];
}

/**
 * The chance of each kind given the signal: the signalled kind's weight plus the rest dealt as the
 * season's shares.
 * @param shares the season's shares
 * @param signal the signalled kind (null: no signal, the shares as they are)
 * @param truth the share of the signal that is the truth
 * @returns the chance of each kind
 */
export function chancesGiven(shares: Partial<Record<WeatherKind, number>>,
  signal: WeatherKind | null, truth: number): Partial<Record<WeatherKind, number>> {
  const out: Partial<Record<WeatherKind, number>> = {};
  for (const kind of Object.keys(shares) as WeatherKind[]) {
    out[kind] = signal ? (1 - truth) * (shares[kind] ?? 0) + (kind === signal ? truth : 0)
      : shares[kind] ?? 0;
  }
  return out;
}

/** A kind dealt from shares by a number 0 .. 1. */
function dealtKind(shares: Partial<Record<WeatherKind, number>>, number: number): WeatherKind {
  let roll = number, last: WeatherKind = 'dry';
  for (const kind of Object.keys(shares) as WeatherKind[]) {
    roll -= shares[kind] ?? 0;
    last = kind;
    if (roll < 0) return kind;
  }
  return last;
}

/**
 * The forecast signal of a round: the truth or a dealt kind, held for the game hour.
 * @param input the series
 * @param round the round, 0-based
 * @param startS when the round would start (game seconds, on the hour grid of the hold)
 * @param truth the share of the signal that is the truth
 * @returns the signalled kind, or null for a venue abroad
 */
function signalOf(input: ForecastInput, round: number, startS: number, truth: number):
WeatherKind | null {
  if (input.climates[round] !== 'north') return null;
  const seed = dealSeedOf(input.eventId + '/forecast', input.seriesSeason, round);
  const hold = Math.floor(input.nowS / HOUR_S);
  const shares = sharesOf(startS, 'north');
  const isTruth = hash2d(seed)(hold, 1) < truth;
  return isTruth ? worldNow(startS).kind : dealtKind(shares, hash2d(seed)(hold, 2));
}

/**
 * What is falling at a time, an easing shower of the hour before included.
 * @param timeS game seconds
 * @returns the kind seen, or null under a dry sky
 */
export function fallingAt(timeS: number): WeatherKind | null {
  const sky = worldNow(timeS);
  if ([...RAIN_KINDS, ...SNOW_KINDS].includes(sky.kind)) return sky.kind;
  if (sky.snow > SEEN_FALLING) return 'flurry';
  return sky.rain > SEEN_FALLING ? 'drizzle' : null;
}

/**
 * The chance of snow lying under a dry sky at a start.
 * @param startS when the round would start, game seconds
 * @param climate the venue's climate (abroad has its own weather: not counted)
 * @returns 0 .. 1
 */
export const lyingChance = (startS: number, climate: Climate): number =>
  (climate === 'north' && worldNow(startS).trackC < SNOW_SETTLE_C ? SNOW_LYING : 0);

/** The sum of the chances of some kinds. */
const sumOf = (chance: Partial<Record<WeatherKind, number>>, kinds: WeatherKind[]): number =>
  kinds.reduce((total, kind) => total + (chance[kind] ?? 0), 0);

/** The kind of a family that is most likely. */
function modeOf(chance: Partial<Record<WeatherKind, number>>, kinds: WeatherKind[]): WeatherKind {
  return kinds.reduce((best, kind) => ((chance[kind] ?? 0) > (chance[best] ?? 0) ? kind : best));
}

/**
 * The chance of snow falling at a start: none on ground too warm for it.
 * @param chance the chance of each kind
 * @param startS when the round would start, game seconds
 * @param climate the venue's climate (abroad has its own weather: the odds as they are)
 * @returns 0 .. 1
 */
const snowFallChance = (chance: Partial<Record<WeatherKind, number>>, startS: number,
  climate: Climate): number => (climate === 'north' && worldNow(startS).trackC >= NO_SNOW_C ? 0
  : sumOf(chance, SNOW_KINDS));

/** A chance as shown: per cent in steps, never 0 or 100. */
const shownPct = (chance: number): number =>
  Math.max(MIN_PCT, Math.min(MAX_PCT, Math.round(chance * 100 / STEP_PCT) * STEP_PCT));

/**
 * The forecast of each round still to run.
 * @param input the series, the time now and where each round is run
 * @returns one forecast per round from the first still to run
 */
export function forecastRounds(input: ForecastInput): RoundForecast[] {
  const out: RoundForecast[] = [];
  const holdS = Math.floor(input.nowS / HOUR_S) * HOUR_S;
  for (let round = input.firstRound; round < input.climates.length; round++) {
    const ahead = round - input.firstRound;
    const startS = holdS + ahead * ROUND_REAL_S * GAME_PER_REAL;
    const climate = input.climates[round];
    const seen = ahead === 0 && climate === 'north' ? fallingAt(input.nowS) : null;
    const truth = seen ? 1 : truthShareOf(ahead);
    const signal = seen ?? signalOf(input, round, startS, truth);
    const shares = sharesOf(startS, climate);
    const chance = chancesGiven(shares, signal, truth);
    const rain = sumOf(chance, RAIN_KINDS), falling = snowFallChance(chance, startS, climate);
    const snow = falling + (1 - rain - falling) * lyingChance(startS, climate);
    const isSnowier = snow > rain, family = isSnowier ? snow : rain;
    const kind = family < DRY_BELOW ? null
      : modeOf(chance, isSnowier ? SNOW_KINDS : RAIN_KINDS);
    out.push({ round, startS, rain, snow, kind, signal,
      pct: shownPct(kind ? family : 1 - rain - snow) });
  }
  return out;
}

const KIND_WORDS: Partial<Record<WeatherKind, string>> = {
  drizzle: 'DRIZZLE', rain: 'RAIN', heavy: 'HEAVY', flurry: 'SNOW', snow: 'SNOW',
};

/**
 * A round's forecast as words: "RAIN 35%", "HEAVY 55%", "SNOW 20%" or "DRY 80%".
 * @param forecast the round's forecast
 * @returns the words
 */
export function forecastWords(forecast: RoundForecast): string {
  return (forecast.kind ? KIND_WORDS[forecast.kind] : 'DRY') + ' ' + forecast.pct + '%';
}

/**
 * Whether a forecast says wet (rain or snow likely).
 * @param forecast the round's forecast
 * @returns true when it is not called dry
 */
export const isForecastWet = (forecast: RoundForecast): boolean => forecast.kind !== null;

/** What the rows show, as the line reads it. */
interface RowsView {
  /** each round's chance of the weather its row says (rain or snow), 0 .. 1 */
  chances: number[];
  rainRows: number;
  snowRows: number;
  /** rounds at WET_AT or more */
  wet: number;
  /** rounds at RISKY_AT or more */
  risky: number;
  heavy: number;
}

/** The rows as the line reads them (the chances shown, never the truth behind them). */
function viewOf(rounds: RoundForecast[]): RowsView {
  const chances = rounds.map((one) => (one.kind ? one.pct : 100 - one.pct) / 100);
  const count = (kinds: WeatherKind[]) =>
    rounds.filter((one) => one.kind && kinds.includes(one.kind)).length;
  return { chances, rainRows: count(RAIN_KINDS), snowRows: count(SNOW_KINDS),
    wet: chances.filter((chance) => chance >= WET_AT).length,
    risky: chances.filter((chance) => chance >= RISKY_AT).length, heavy: count(['heavy']) };
}

/** The line when the rows are dry or mixed rain and snow, or '' when it is about one family. */
function plainLine(view: RowsView): string {
  const { chances, rainRows, snowRows, wet, risky } = view;
  if (Math.max(...chances) < 0.35) return 'STAYING DRY';
  if ((risky < 2 && wet === 0) || rainRows + snowRows === 0) return 'MOSTLY DRY';
  return rainRows > 0 && snowRows > 0 ? 'RAIN AND SNOW, ON AND OFF' : '';
}

/**
 * The one line on the event: what the run of rounds ahead looks like, from the rows as shown
 * (never the truth behind them), and never naming a family the rows do not show.
 * @param rounds the forecasts of the rounds still to run
 * @returns the line, or '' when there is one round or none
 */
export function forecastLine(rounds: RoundForecast[]): string {
  const count = rounds.length;
  if (count < 2) return '';
  const view = viewOf(rounds), plain = plainLine(view);
  if (plain) return plain;
  const { chances, wet, heavy } = view, word = view.rainRows > 0 ? 'RAIN' : 'SNOW';
  if (wet >= Math.ceil(count * 0.6) && wet >= 2) {
    if (heavy * 2 >= wet && word === 'RAIN') return 'HEAVY SPELLS';
    return word + ' SETTLING IN FOR THE EVENT';
  }
  const half = Math.floor(count / 2);
  const early = mean(chances.slice(0, half)), late = mean(chances.slice(count - half));
  if (early >= WET_AT && late < DRY_LATE) return word + ' PASSING, DRYING LATER';
  if (late >= WET_AT && early < DRY_LATE) return word + ' COMING LATER';
  if (view.risky < 2 || Math.min(...chances) >= DRY_LATE) return 'MOSTLY DRY';
  return (word === 'SNOW' ? 'SNOW SHOWERS' : 'SHOWERS') + ', ON AND OFF';
}
