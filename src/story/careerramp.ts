// story/careerramp.ts - THE CAREER DIFFICULTY RAMP (?careerramp; owner 12-23/24): the chosen
// difficulty is the CEILING. At rep 0 the rivals are beginners (a floor row below Mobile, fewer
// skills, more mistakes), rising in a straight line with rep to the chosen difficulty at rep 1000.
// Each event varies a little round the curve, from its own key. Also the field's WORDS, read from
// the real drivers it will be dealt.
import { aiTraits, DIFFICULTIES } from '../ai/traits.ts';
import { tuneOf } from '../ai/tune.ts';
import type { AiTune, RowDials } from '../ai/tune.ts';

// the rep where the field reaches the chosen difficulty
const REP_CEILING = 1000;
// the floor: the difficulty row's dials of a beginner field
const FLOOR_ROW: RowDials = { pace: 0.7, lineQ: 0.4, wander: 2.6, mistake: 0.3, slip: 0.2 };
// the floor's racing dials: skill (rises 0.06 a difficulty), pace, mistakes, aggression, risk
const FLOOR_SKILL = 0.12, FLOOR_SKILL_STEP = 0.06, FLOOR_PACE = 0.3, FLOOR_MISTAKES = 0.85;
const FLOOR_AGGRESSION = 0.25, FLOOR_RISK = 0.3;
// how far one event's skill and pace stray from the curve, each way
const EVENT_VARY = 0.05;

/**
 * The field a street race or event at this rep is dealt.
 * @param diff the owner's difficulty, 0 (mobile) .. 4 (real): the ceiling
 * @param rep the rep the event was set up at
 * @param key the event's key (the variation is drawn from it)
 * @returns the dials, with the row they ride on and the ceiling's pace
 */
export function rampTune(diff: number, rep: number, key: number): AiTune {
  const ceiling = tuneOf(diff), top = DIFFICULTIES[Math.max(0, Math.min(4, diff | 0))];
  const share = Math.min(1, Math.max(0, rep) / REP_CEILING);
  const lerp = (floor: number, goal: number) => floor + (goal - floor) * share;
  const vary = (salt: number) => (((Math.imul(key + salt, 0x9e3779b1) >>> 8) % 1000) / 1000 - 0.5)
    * 2 * EVENT_VARY;
  const unit = (value: number) => Math.max(0, Math.min(1, value));
  const row = Object.fromEntries((Object.keys(FLOOR_ROW) as (keyof RowDials)[]).map((name) => [
    name, lerp(FLOOR_ROW[name], top[name])])) as unknown as RowDials;
  return { ...ceiling, row, ceilPace: top.pace, custom: true,
    skill: unit(lerp(FLOOR_SKILL + FLOOR_SKILL_STEP * diff, ceiling.skill) + vary(1)),
    pace: unit(lerp(FLOOR_PACE, ceiling.pace ?? 0.5) + vary(2)),
    mistakes: lerp(FLOOR_MISTAKES, ceiling.mistakes),
    aggression: lerp(FLOOR_AGGRESSION, ceiling.aggression), risk: lerp(FLOOR_RISK, ceiling.risk) };
}

// the field's skill words by the drivers' mean skill, and its style words by their mean aggression
const SKILL_WORDS: [number, string][] = [[0.2, 'ROOKIES'], [0.3, 'WEEKENDERS'], [0.42, 'LOCALS'],
  [0.54, 'REGULARS'], [0.66, 'HOT SHOTS'], [0.78, 'VETERANS'], [Infinity, 'PROS']];
const STYLE_WORDS: [number, string][] = [[0.35, 'CLEAN'], [0.55, 'ROUGH'], [Infinity, 'DIRTY']];

/** The words of a field: its skill, and its style. */
export interface FieldWords { skill: string; style: string }

const wordOf = (table: [number, string][], value: number): string => (table.find(([under]) =>
  value < under) ?? table[table.length - 1])[1];

/**
 * The words of the field the dials will deal: the mean skill and aggression of its real drivers.
 * @param diff the difficulty row it is dealt on, 0..4
 * @param tune the dials
 * @param rivals the cars against you
 * @param seed the deal's seed
 * @returns the words
 */
export function fieldWords(diff: number, tune: AiTune, rivals: number, seed: number): FieldWords {
  const drivers = Array.from({ length: rivals }, (unused, i) => aiTraits(diff, i, rivals, seed,
    tune));
  const mean = (read: (driver: typeof drivers[number]) => number) => drivers.reduce((sum,
    driver) => sum + read(driver), 0) / Math.max(1, drivers.length);
  return { skill: wordOf(SKILL_WORDS, mean((driver) => driver.skill)),
    style: wordOf(STYLE_WORDS, mean((driver) => driver.aggression)) };
}
