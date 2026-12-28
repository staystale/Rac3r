// story/careerramp.ts - THE CAREER DIFFICULTY RAMP (?careerramp; owner 12-23/24): the chosen
// difficulty is the CEILING. At rep 0 the rivals are beginners (a floor row below Mobile, fewer
// skills, more mistakes), rising in a straight line with rep to the chosen difficulty at rep 1000.
// Each event varies a little round the curve, from its own key. Also the field's WORDS, read from
// the real drivers it will be dealt.
import { aiTraits, climbTune, DIFFICULTIES } from '../ai/traits.ts';
import { tuneOf } from '../ai/tune.ts';
import { careerPoint } from './repscale.ts';
import type { AiTune, RowDials } from '../ai/tune.ts';

// the rep where the field reaches the chosen difficulty
const REP_CEILING = 1000;
// the floor: the difficulty row's dials of a beginner field
const FLOOR_ROW: RowDials = { pace: 0.7, lineQ: 0.4, wander: 2.6, mistake: 0.3, slip: 0.2 };
// the floor's racing dials: skill (rises 0.06 a difficulty), pace, mistakes, aggression, risk
const FLOOR_SKILL = 0.12, FLOOR_SKILL_STEP = 0.06, FLOOR_PACE = 0.3, FLOOR_MISTAKES = 0.85;
const FLOOR_AGGRESSION = 0.25, FLOOR_RISK = 0.3;
// THE CLIMB (?frontrunners; owner 12-26): rep and the share of the way along it, in straight
// pieces: 0 = the beginners' floor, 1 = the chosen difficulty in full, 2 = the NEXT one in full
export const CLIMB: [number, number][] = [[0, 0], [100, 0.5], [600, 1], [1000, 2]];

/**
 * How far along the climb a rep is.
 * @param rep the rep
 * @returns 0 (the floor) .. 1 (the chosen difficulty) .. 2 (the next one)
 */
export function climbShare(rep: number): number {
  const clamped = Math.min(CLIMB[CLIMB.length - 1][0], Math.max(0, careerPoint(rep)));
  const index = Math.max(1, CLIMB.findIndex(([from]) => clamped <= from));
  const [from, low] = CLIMB[index - 1], [upto, high] = CLIMB[index];
  return low + (high - low) * (clamped - from) / (upto - from);
}
// how far one event's skill and pace stray from the curve, each way
const EVENT_VARY = 0.05;

/**
 * The dials a share of the way along the climb, straight lines from the beginners' floor to the
 * chosen difficulty and on to the next one's.
 * @param diff the difficulty, 0..4
 * @param along 0 (the floor) .. 1 (the chosen difficulty) .. 2 (the next one)
 * @returns the dials, with the row they ride on and the ceiling's pace
 */
export function climbDials(diff: number, along: number): AiTune {
  if (along > 1) return { ...climbTune(diff, along - 1), along };
  const ceiling = tuneOf(diff), top = DIFFICULTIES[Math.max(0, Math.min(4, diff | 0))];
  const lerp = (floor: number, goal: number) => floor + (goal - floor) * along;
  const row = Object.fromEntries((Object.keys(FLOOR_ROW) as (keyof RowDials)[]).map((name) => [
    name, lerp(FLOOR_ROW[name], top[name])])) as unknown as RowDials;
  return { ...ceiling, row, ceilPace: top.pace, custom: true, along,
    skill: lerp(FLOOR_SKILL + FLOOR_SKILL_STEP * diff, ceiling.skill),
    pace: lerp(FLOOR_PACE, ceiling.pace ?? 0.5),
    mistakes: lerp(FLOOR_MISTAKES, ceiling.mistakes),
    aggression: lerp(FLOOR_AGGRESSION, ceiling.aggression), risk: lerp(FLOOR_RISK, ceiling.risk) };
}

/**
 * Where on the climb a skill sits (the inverse of climbDials' and climbTune's skill): a driver's
 * rank is read from it where no rank was dealt (?ranklooks).
 * @param diff the difficulty, 0..4
 * @param skill the driver's skill, 0..1
 * @returns 0 (the floor) .. 1 (the chosen difficulty) .. 2 (the next one)
 */
export function climbOfSkill(diff: number, skill: number): number {
  const row = Math.max(0, Math.min(4, diff | 0)), floor = FLOOR_SKILL + FLOOR_SKILL_STEP * row;
  const ceiling = tuneOf(row).skill, next = tuneOf(Math.min(4, row + 1)).skill;
  if (skill <= ceiling) return Math.max(0, (skill - floor) / Math.max(1e-6, ceiling - floor));
  return next > ceiling ? Math.min(2, 1 + (skill - ceiling) / (next - ceiling)) : 1;
}

/**
 * The field a street race or event at this rep is dealt.
 * @param diff the owner's difficulty, 0 (mobile) .. 4 (real): the ceiling
 * @param rep the rep the event was set up at
 * @param key the event's key (the variation is drawn from it)
 * @param start the share of the way the field is at rep 0 (0: the plain line, rep / 1000)
 * @param bent the climb above (?frontrunners) in place of the plain line
 * @returns the dials, with the row they ride on and the ceiling's pace
 */
export function rampTune(diff: number, rep: number, key: number, start = 0,
  bent = false): AiTune {
  const plain = Math.min(1, Math.max(0, careerPoint(rep)) / REP_CEILING);
  const along = climbShare(rep);
  const share = bent ? Math.min(1, along) : start + (1 - start) * plain;
  const vary0 = (salt: number) => (((Math.imul(key + salt, 0x9e3779b1) >>> 8) % 1000) / 1000
    - 0.5) * 2 * EVENT_VARY;
  // (past the chosen difficulty: on towards the next one's drivers, driving dials only)
  if (bent && along > 1) {
    const past = climbTune(diff, along - 1);
    return { ...past, custom: true, skill: Math.min(1, Math.max(0, past.skill + vary0(1))),
      pace: Math.min(1, Math.max(0, (past.pace ?? 0.5) + vary0(2))) };
  }
  const dials = climbDials(diff, share);
  const unit = (value: number) => Math.max(0, Math.min(1, value));
  return { ...dials, skill: unit(dials.skill + vary0(1)),
    pace: unit((dials.pace ?? 0.5) + vary0(2)) };
}

/**
 * ?streetclimb: a street field's dials at a place on the climb, each race's little variation from
 * its own key (the events' way: rampTune).
 * @param diff the difficulty, 0..4
 * @param along the field's centre on the climb, 0 .. 2
 * @param key the offer's key
 * @returns the dials
 */
export function tuneAtClimb(diff: number, along: number, key: number): AiTune {
  const dials = climbDials(diff, along), unit = (value: number) => Math.max(0, Math.min(1, value));
  const vary = (salt: number) => (((Math.imul(key + salt, 0x9e3779b1) >>> 8) % 1000) / 1000 - 0.5)
    * 2 * EVENT_VARY;
  return { ...dials, custom: true, skill: unit(dials.skill + vary(1)),
    pace: unit((dials.pace ?? 0.5) + vary(2)) };
}

// the field's skill words by its place on its own difficulty's ramp (equal sevenths), and its
// style words by the drivers' mean aggression
const SKILL_WORDS = ['ROOKIES', 'WEEKENDERS', 'LOCALS', 'REGULARS', 'HOT SHOTS', 'VETERANS',
  'PROS'];
const STYLE_WORDS: [number, string][] = [[0.35, 'CLEAN'], [0.55, 'ROUGH'], [Infinity, 'DIRTY']];
type Driver = ReturnType<typeof aiTraits>;

/** The words of a field: its skill, and its style. */
export interface FieldWords { skill: string; style: string }

const wordOf = (table: [number, string][], value: number): string => (table.find(([under]) =>
  value < under) ?? table[table.length - 1])[1];

/**
 * The words of the field the dials will deal: the skill word from where the real drivers' mean
 * skill sits between the same deal at rep 0 and at rep 1000; the style word from their mean
 * aggression.
 * @param diff the difficulty row it is dealt on, 0..4
 * @param tune the dials
 * @param rivals the cars against you
 * @param seed the deal's seed, also the event key the ramp varies from
 * @returns the words
 */
export function fieldWords(diff: number, tune: AiTune, rivals: number, seed: number): FieldWords {
  const meanOf = (dials: AiTune, read: (driver: Driver) => number) => {
    const drivers = Array.from({ length: rivals }, (unused, i) => aiTraits(diff, i, rivals, seed,
      dials));
    return drivers.reduce((sum, driver) => sum + read(driver), 0) / Math.max(1, drivers.length);
  };
  const skillOf = (driver: Driver) => driver.skill;
  const low = meanOf(rampTune(diff, 0, seed), skillOf);
  const span = meanOf(rampTune(diff, REP_CEILING, seed), skillOf) - low;
  const share = span > 0 ? Math.min(1, Math.max(0, (meanOf(tune, skillOf) - low) / span)) : 0;
  const rank = Math.min(SKILL_WORDS.length - 1, Math.floor(share * SKILL_WORDS.length));
  return { skill: SKILL_WORDS[rank],
    style: wordOf(STYLE_WORDS, meanOf(tune, (driver) => driver.aggression)) };
}
