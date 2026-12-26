// THE WORLD WEATHER (?worldweather; owner 12-24: "one consistent time / weather that changes and
// progresses"): the UK weather as a PURE FUNCTION of the game clock's time, so it needs no save
// and is the same everywhere - the home hub reads it and a Story event at home starts in it and
// follows it.
//
// The day is split into SPELLS of six game hours (a quarter of an hour of play). A spell's kind is
// dealt from seasonOdds ('north', the same chances the event setup shows) with a seed from the
// spell's number, so a season's long run of spells keeps those shares. The air temperature is the
// season's range, a smooth value each day (it drifts, no step at midnight), plus the kind's
// offset and the sun's swing; the kinds' look and heat are weather.ts's own (no second table).
// A new spell eases in over BLEND_S, so rain, snow and the temperatures never jump. WETNESS is
// stepped hourly over the last LOOKBACK_H hours from the same soak and dry rates as a race, so
// the ground is wet while it rains and dries after.

import { calendarAt, DAY_S, GAME_PER_REAL, sunTimes } from "./clock.ts";
import type { OddsKind, WeatherKind } from "./weather.ts";
import { AIR_DAY_SWING_C, DRY_PER_S_PER_C, HOT_AIR_MIN_C, KINDS, seasonOdds, SOAK_PER_S,
  WINTER_SUN } from "./weather.ts";
import { hash2d } from "../core/random.ts";
import { FIX } from "../core/fixes.ts";
import { finerKindAt } from "./finerweather.ts";

/** The weather of the world at a moment. */
export interface WorldWeather {
  kind: WeatherKind;
  /** 0 .. 1 */
  rain: number;
  /** 0 .. 1 */
  snow: number;
  /** air, C */
  tempC: number;
  /** track surface, C */
  trackC: number;
  /** water on the ground, 0 .. 1 (weatherAt only; worldNow leaves it 0) */
  wetness: number;
}

/** A spell is six game hours; a new one eases in over one. */
const SPELL_S = 6 * 3600, BLEND_S = 3600;
/** ?finerweather: a spell is one game hour, the sky eases in over its first half hour */
const HOUR_S = 3600, FINER_BLEND_S = 1800;
/**
 * Hours of the past stepped for the wetness. A rain spell soaks the ground to 1 whatever came
 * before, and a track dries from 1 to 0 in at most 36 hours (the slowest rate, FREEZE_DRY_C), so
 * from 48 hours back the start does not show.
 */
export const LOOKBACK_H = 48;
/** a freezing track (0 C or less) dries at the rate of this many C (a race's does not dry) */
const FREEZE_DRY_C = 2;
/** real seconds in a game hour (the race's soak and dry rates are per real second) */
const REAL_S_PER_HOUR = 3600 / GAME_PER_REAL;

/** A number dealt 0 .. 1 from a number and a salt (a hash, so neighbours are unrelated). */
const dealt = (num: number, salt: number): number => hash2d(salt)(num, 0);

/** rain may fall a little below freezing; colder than this it comes down as snow, C */
const RAIN_LEAST_C = -2;
/** what each rain comes down as in air colder than that */
const AS_SNOW: Partial<Record<WeatherKind, WeatherKind>> = { drizzle: 'flurry', rain: 'snow',
  heavy: 'snow' };

/**
 * The spell of a number, its rain turned to snow when the middle of it is too cold for rain (one
 * answer for the whole spell, so the clock, the race and the forecast all say the same).
 * @param index the spell's number
 * @returns its kind, season (0 winter .. 3 autumn) and air range
 */
function spellOf(index: number): ReturnType<typeof dealtSpell> {
  const spell = dealtSpell(index), frozen = AS_SNOW[spell.kind];
  const lengthS = FIX.finerweather ? HOUR_S : SPELL_S;
  return frozen && moodOf(spell, (index + 0.5) * lengthS).tempC < RAIN_LEAST_C
    ? { ...spell, kind: frozen } : spell;
}

/** The spell of a number as dealt: its kind, season (0 winter .. 3 autumn) and air range. */
function dealtSpell(index: number) {
  if (FIX.finerweather) {
    const hourSeason = calendarAt(index * HOUR_S).season;
    return { kind: finerKindAt(index), season: hourSeason,
      airC: seasonOdds(hourSeason, false, 'north').airC };
  }
  const season = calendarAt(index * SPELL_S).season;
  const { chance, airC } = seasonOdds(season, false, 'north');
  let roll = dealt(index, 1), kind: WeatherKind = 'dry';
  for (const name of Object.keys(chance) as OddsKind[]) {
    roll -= chance[name];
    if (roll < 0) {
      kind = name;
      break;
    }
  }
  return { kind, season, airC };
}

/** Where in the season's air range the day's weather sits, 0 .. 1: smooth from noon to noon. */
function airUnit(timeS: number): number {
  const pos = timeS / DAY_S - 0.5, day = Math.floor(pos), frac = pos - day;
  const ease = frac * frac * (3 - 2 * frac), from = dealt(day, 7);
  return from + (dealt(day + 1, 7) - from) * ease;
}

/** How much of the sun's heat reaches the ground (clock.ts sunShareNow, at any time). */
function sunShare(timeS: number): number {
  const when = calendarAt(timeS), sun = sunTimes(when.yearFraction);
  const share = (when.hour - sun.sunrise) / (sun.sunset - sun.sunrise);
  return share <= 0 || share >= 1 ? 0 : Math.sin(Math.PI * share);
}

/** What a spell's kind makes of the weather at a time (the race's aimAt and aimTemps rules). */
function moodOf(spell: ReturnType<typeof dealtSpell>, timeS: number): WorldWeather {
  const spec = KINDS[spell.kind], share = sunShare(timeS);
  const [low, high] = spell.airC, base = low + (high - low) * airUnit(timeS);
  const aim = spec.snow > 0 ? Math.min(0, base + spec.airC)
    : Math.max(HOT_AIR_MIN_C[spell.kind] ?? -50, base + spec.airC);
  const lowSun = spell.season === 0 && !HOT_AIR_MIN_C[spell.kind] ? WINTER_SUN : 1;
  const tempC = aim + AIR_DAY_SWING_C * (2 * share - 1);
  return { kind: spell.kind, rain: spec.rain, snow: spec.snow, tempC,
    trackC: tempC + spec.sunC * lowSun * share, wetness: 0 };
}

/**
 * The sky and the temperatures of the world at a time (no wetness: cheap enough to read every
 * second).
 * @param timeS game seconds (CLOCK.globalS)
 * @returns the weather; its kind is the spell's, the rest eases in from the spell before
 */
export function worldNow(timeS: number): WorldWeather {
  if (FIX.finerweather) return finerNow(timeS);
  const index = Math.floor(timeS / SPELL_S), into = timeS - index * SPELL_S;
  const here = moodOf(spellOf(index), timeS);
  if (into >= BLEND_S) return here;
  const was = moodOf(spellOf(index - 1), timeS), share = into / BLEND_S;
  const mixed = (from: number, toward: number) => from + (toward - from) * share;
  return { kind: here.kind, rain: mixed(was.rain, here.rain), snow: mixed(was.snow, here.snow),
    tempC: mixed(was.tempC, here.tempC), trackC: mixed(was.trackC, here.trackC), wetness: 0 };
}

/**
 * The finer weather: an hour's kind, its rain and snow easing in from the hour before over the
 * first half hour, and the temperatures moving across each hour's turn (half an hour before it to
 * half an hour after), so the air and track start to fall before the rain that follows.
 */
function finerNow(timeS: number): WorldWeather {
  const index = Math.floor(timeS / HOUR_S), into = timeS - index * HOUR_S;
  const here = moodOf(spellOf(index), timeS);
  const sky = into >= FINER_BLEND_S ? 1 : into / FINER_BLEND_S;
  const early = into < HOUR_S / 2;
  const other = moodOf(spellOf(early ? index - 1 : index + 1), timeS);
  const skyFrom = sky < 1 ? other : here;
  const lean = early ? 0.5 + into / HOUR_S : into / HOUR_S - 0.5;
  const mixed = (from: number, toward: number, share: number) => from + (toward - from) * share;
  const tempFrom = early ? other : here, tempTo = early ? here : other;
  return { kind: here.kind, rain: mixed(skyFrom.rain, here.rain, sky),
    snow: mixed(skyFrom.snow, here.snow, sky),
    tempC: mixed(tempFrom.tempC, tempTo.tempC, lean),
    trackC: mixed(tempFrom.trackC, tempTo.trackC, lean), wetness: 0 };
}

/**
 * The wetness of the ground at a time, stepped hourly through the hours before it.
 * @param timeS game seconds
 * @param hours how far back to start, from a dry track
 * @returns 0 .. 1
 */
export function worldWetness(timeS: number, hours = LOOKBACK_H): number {
  let wet = 0;
  for (let back = hours; back > 0; back--) {
    const state = worldNow(timeS - (back - 0.5) * 3600);
    const soak = state.rain * SOAK_PER_S;
    const dryC = state.trackC > 0 ? state.trackC : FREEZE_DRY_C;
    const dry = state.rain > 0.05 ? 0 : dryC * DRY_PER_S_PER_C;
    wet = Math.max(0, Math.min(1, wet + (soak - dry) * REAL_S_PER_HOUR));
  }
  return wet;
}

/**
 * The whole weather of the world at a time.
 * @param timeS game seconds (CLOCK.globalS)
 * @returns the kind, rain, snow, air and track temperatures and the wetness
 */
export function weatherAt(timeS: number): WorldWeather {
  return { ...worldNow(timeS), wetness: worldWetness(timeS) };
}
