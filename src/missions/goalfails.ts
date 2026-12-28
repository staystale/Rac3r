// missions/goalfails.ts - WHAT FAILS A MISSION, IN THE GOAL CARD'S FEW WORDS (goalcards.ts): the
// rules with a figure as short rows (the card sets the figure on the right), the others as words
// for one line together. Read from the mission's own rules and the lessons' ways of failing
// (lessoncore.ts LESSON_FAILS), the figures from the tables those are judged by. What the goal's
// own sentence already says is not said again here (goalcards.ts Goal.covers). The end sheet keeps
// its full words.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonId } from './advanced.ts';
import { LESSON_FAILS } from './lessoncore.ts';
import type { Mission } from './types.ts';

/** One way to fail: the words, its figure, and the rules it stands for (the check reads those). */
export interface CardFail { why: string; limit?: string; covers: string[] }

// km/h in a mile an hour (the sheet's own rounding)
const KMH_PER_MPH = 1.609;
const DEG_PER_RAD = 180 / Math.PI;

// the cone rule at the game's difficulty, registered by missions/ardscones.ts (this file takes no
// part in the game's state: the guide imports it)
let coneRule: () => number = () => 0;

/**
 * Registers the rule that says how many cones an ARDS lap may knock.
 * @param rule the rule (cones allowed at the Story difficulty)
 */
export function registerConeRule(rule: () => number): void {
  coneRule = rule;
}

/** @returns a row with its figure */
const over = (why: string, figure: number | string, rule: string): CardFail =>
  ({ why, limit: 'OVER ' + figure, covers: [rule] });
/** @returns the row of a cone limit */
const conesOver = (count: number, rule: string): CardFail => over('CONES DOWN', count, rule);

const CONTACT = 'ANY CONTACT';
// s: the ring lap's time with a wheel off the road with ?lessontips
const RING_LAP_ID = 'tc2', RING_OFF_S = 2;

/**
 * How long a wheel may be off the road.
 * @param mission the mission
 * @returns s (Infinity: no road rule)
 */
export const roadGraceS = (mission: Mission): number => (FIX.lessontips
  && mission.id === RING_LAP_ID ? RING_OFF_S : mission.rules.road?.graceS ?? Infinity);

// the lessons' ways of failing that their goal's sentence does not say
const COURSE_ROWS: Record<LessonId, CardFail[]> = {
  adv1: [{ why: 'LEAVING THE AREA', covers: ['area'] },
    { why: 'ANY CONE OR CONTACT', covers: ['cone', 'contact', 'rolled'] }],
  adv2: [conesOver(NUM.L2_CONES_MAX, 'cones'),
    { why: 'LEAVING THE AREA OR ANY CONTACT', covers: ['area', 'contact', 'rolled'] }],
  adv3: [conesOver(NUM.L3_CONES_MAX, 'cones'),
    { why: 'LEAVING THE RING OR ANY CONTACT', covers: ['area', 'contact', 'rolled'] }],
  adv4: [{ why: 'LEAVING THE ROAD OR ANY CONTACT', covers: ['area', 'contact', 'rolled'] }],
};
const LESSON_ROWS: Record<LessonId, CardFail[]> = FIX.clearlessons ? COURSE_ROWS : {
  adv1: FIX.lessonpath ? [{ why: CONTACT, covers: ['contact'] }]
    : [over('LATE ON THE BRAKE', NUM.REACT_S + ' S', 'late'),
      over('A SLIDE NOT CAUGHT', NUM.SKID_LONG_S + ' S', 'notcaught'),
      { why: 'A SPIN', covers: ['spin'] }, { why: CONTACT, covers: ['cone', 'contact'] }],
  adv2: [over('TIME', NUM.L2_TIME_S + ' S', 'time'),
    over('EACH TURN', NUM.L2_OUT_S + ' S', 'out'),
    over('SPIN', Math.round(NUM.L2_MAX_RAD * DEG_PER_RAD) + ' DEG', 'spun'),
    conesOver(NUM.L2_CONES_MAX, 'cones'), { why: CONTACT, covers: ['contact'] }],
  adv3: [over('TIME', NUM.DRIFT_TIMEOUT_S + ' S', 'time'), conesOver(NUM.L3_CONES_MAX, 'cones'),
    { why: 'A SPIN', covers: ['spin'] }, { why: 'A STOP', covers: ['lost'] },
    { why: CONTACT, covers: ['contact'] }],
  adv4: [over('TIME', NUM.L4_TIME_S + ' S', 'time'),
    over('LIGHTS OFF', NUM.LIGHTS_S + ' S', 'lights'), conesOver(NUM.L4_CONES_MAX, 'cones'),
    { why: CONTACT, covers: ['contact'] }],
};

/** @returns the rows of the cone, speed, road, side and minor fault rules */
function limitRows(mission: Mission): CardFail[] {
  const { courseCones, speed, road, keepLeft, minors } = mission.rules, out: CardFail[] = [];
  if (courseCones) out.push(conesOver(coneRule(), 'courseCones'));
  if (speed) out.push(over('SPEED', Math.round(speed.failKmh / KMH_PER_MPH) + ' MPH', 'speed'));
  if (road) {
    out.push(over(road.allWheels ? 'OFF THE TRACK' : 'OFF THE ROAD',
      roadGraceS(mission) + ' S', 'road'));
  }
  if (keepLeft) out.push(over('WRONG SIDE', keepLeft.failS + ' S', 'keepLeft'));
  if (minors !== undefined) out.push(over('MINOR FAULTS', minors - 1, 'minors'));
  return out;
}

/** @returns the ways without a figure: contact, cones, a gate, a corner cut */
function plainFails(mission: Mission): CardFail[] {
  const { rules, goal } = mission, out: CardFail[] = [];
  if (rules.contact) {
    out.push(rules.cones ? { why: CONTACT + ', CONES TOO', covers: ['contact', 'cones'] }
      : { why: CONTACT, covers: ['contact'] });
  } else if (rules.cones) out.push({ why: 'ANY CONE', covers: ['cones'] });
  if (goal.kind === 'steps' && goal.steps.some((step) => step.kind === 'gate' && !step.soft)) {
    out.push({ why: 'A MISSED GATE', covers: ['gate'] });
  }
  if (rules.cuts) out.push({ why: 'A CUT CORNER', covers: ['cuts'] });
  return out;
}

/**
 * The ways to fail on a mission's goal card.
 * @param mission the mission
 * @returns the rows with a figure first, then the others
 */
export function cardFails(mission: Mission): CardFail[] {
  const lessonId = mission.advanced ? mission.id as LessonId : null;
  const out = lessonId ? [...LESSON_ROWS[lessonId]]
    : [...limitRows(mission), ...plainFails(mission)];
  const isResetFail = lessonId ? !!LESSON_FAILS[lessonId].reset : mission.rules.reset;
  if (isResetFail && (!FIX.licflow || mission.lent)) out.push({ why: 'RESET', covers: ['reset'] });
  // (the course's four cards do not say it: their contact row covers it, the rule stays)
  if (FIX.rolledit && !(lessonId && FIX.clearlessons)) {
    out.push({ why: 'ROLLING IT', covers: ['rolled'] });
  }
  return out;
}
