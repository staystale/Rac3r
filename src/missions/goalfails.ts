// missions/goalfails.ts - WHAT FAILS A MISSION, IN THE GOAL CARD'S FEW WORDS (goalcards.ts): one
// short row for each rule, its figure apart (the card sets it on the right). Rows come from the
// mission's own rules and the lessons' own ways of failing (lessoncore.ts LESSON_FAILS), the
// figures from the tables those are judged by; ways that are one to the driver (a cone, a barrier,
// another car hit) share a row. The end sheet keeps its full words.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonId } from './advanced.ts';
import { LESSON_FAILS, MPS_PER_MPH } from './lessoncore.ts';
import type { Mission } from './types.ts';

/** One row: what fails, its figure, and the rules it stands for (the check reads those). */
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

const HIT = 'HITTING ANYTHING', RESET = 'USING RESET', CONES = 'CONES DOWN',
  HIT_ELSE = HIT + ' ELSE';

// the lessons' ways of failing, keyed by lesson, as rows
const LESSON_ROWS: Record<LessonId, CardFail[]> = {
  adv1: [
    { why: 'BRAKING TOO EARLY', covers: ['early'] },
    { why: 'BRAKING TOO LATE', limit: 'OVER ' + NUM.REACT_S + ' S', covers: ['late'] },
    { why: 'TOO SLOW', limit: 'UNDER ' + Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH) + ' MPH',
      covers: ['slow'] },
    { why: 'SLIDE NOT CAUGHT', limit: 'IN ' + NUM.SKID_LONG_S + ' S', covers: ['notcaught'] },
    { why: 'SPINNING', covers: ['spin'] },
    { why: HIT, covers: ['cone', 'barrier', 'contact'] },
  ],
  adv2: [
    { why: 'TURNING THE WRONG WAY', covers: ['way'] },
    { why: 'SPINNING TOO FAR', limit: 'OVER ' + Math.round(NUM.L2_MAX_RAD * DEG_PER_RAD) + ' DEG',
      covers: ['spun'] },
    { why: 'NOT BACK OUT', limit: 'IN ' + NUM.L2_OUT_S + ' S', covers: ['out'] },
    { why: 'NOT OUT NOSE FIRST', covers: ['nose'] },
    { why: 'OUT OF TIME', limit: 'OVER ' + NUM.L2_TIME_S + ' S', covers: ['time'] },
    { why: CONES, limit: 'OVER ' + NUM.L2_CONES_MAX, covers: ['cones'] },
    { why: HIT_ELSE, covers: ['contact'] },
  ],
  adv3: [
    { why: 'SPINNING', covers: ['spin'] },
    { why: 'STOPPING', covers: ['lost'] },
    { why: 'SLIDE TOO SHORT', limit: 'UNDER ' + NUM.DRIFT_CHAIN_S + ' S', covers: ['short'] },
    { why: 'OUT OF TIME', limit: 'OVER ' + NUM.DRIFT_TIMEOUT_S + ' S', covers: ['time'] },
    { why: CONES, limit: 'OVER ' + NUM.L3_CONES_MAX, covers: ['cones'] },
    { why: HIT_ELSE, covers: ['contact'] },
  ],
  adv4: [
    { why: 'LIGHTS NOT ON', limit: 'IN ' + NUM.LIGHTS_S + ' S', covers: ['lights'] },
    { why: 'LEAVING THE ROUTE', covers: ['lost'] },
    { why: 'GOING PAST THE BOX', covers: ['box'] },
    { why: 'OUT OF TIME', limit: 'OVER ' + NUM.L4_TIME_S + ' S', covers: ['time'] },
    { why: CONES, limit: 'OVER ' + NUM.L4_CONES_MAX, covers: ['cones'] },
    { why: HIT_ELSE, covers: ['contact'] },
  ],
};

/** @returns the rows of the steps a goal carries: a weave, a bay, a gate */
function stepRows(mission: Mission): CardFail[] {
  const { goal } = mission, out: CardFail[] = [];
  if (goal.kind === 'stop') out.push({ why: 'GOING PAST THE BOX', covers: ['stop'] });
  if (goal.kind !== 'steps') return out;
  const { steps } = goal, parks = steps.filter((step) => step.kind === 'park');
  if (steps.some((step) => step.kind === 'weave')) {
    out.push({ why: 'WRONG SIDE OF A CONE', covers: ['weave'] });
  }
  if (parks.length) {
    out.push({ why: 'PARKING OUTSIDE THE LINES', covers: ['park', 'keepOut'] });
  }
  if (steps.some((step) => step.kind === 'gate' && !step.soft)) {
    out.push({ why: 'MISSING A GATE', covers: ['gate'] });
  }
  return out;
}

/** @returns the rows of the speed, road, track limit, side and minor fault rules */
function limitRows(mission: Mission): CardFail[] {
  const { speed, road, cuts, keepLeft, minors } = mission.rules, out: CardFail[] = [];
  if (speed) {
    out.push({ why: 'SPEEDING', limit: 'OVER ' + Math.round(speed.failKmh / KMH_PER_MPH) + ' MPH',
      covers: ['speed'] });
  }
  if (road) {
    out.push({ why: road.allWheels ? 'OFF THE TRACK' : 'OFF THE ROAD',
      limit: 'OVER ' + road.graceS + ' S', covers: ['road'] });
  }
  if (cuts) out.push({ why: 'CUTTING A CORNER', covers: ['cuts'] });
  if (keepLeft) {
    out.push({ why: 'WRONG SIDE OF THE ROAD', limit: 'OVER ' + keepLeft.failS + ' S',
      covers: ['keepLeft'] });
  }
  if (minors !== undefined) {
    out.push({ why: 'MINOR FAULTS', limit: minors + ' OR MORE', covers: ['minors'] });
  }
  return out;
}

/**
 * The rows of a mission's goal card.
 * @param mission the mission
 * @returns one row for each thing that fails it
 */
export function cardFails(mission: Mission): CardFail[] {
  if (mission.advanced) {
    const lessonId = mission.id as LessonId, rows = [...LESSON_ROWS[lessonId]];
    if (!FIX.licflow && LESSON_FAILS[lessonId].reset) rows.push({ why: RESET, covers: ['reset'] });
    return rows;
  }
  const { rules } = mission, out: CardFail[] = [];
  if (rules.courseCones) {
    out.push({ why: CONES, limit: 'OVER ' + coneRule(), covers: ['courseCones'] });
  }
  if (rules.contact) {
    out.push(rules.cones ? { why: HIT + ', CONES TOO', covers: ['contact', 'cones'] }
      : { why: rules.courseCones ? HIT_ELSE : HIT, covers: ['contact'] });
  } else if (rules.cones) out.push({ why: 'KNOCKING A CONE', covers: ['cones'] });
  out.push(...stepRows(mission), ...limitRows(mission));
  if (rules.reset && (!FIX.licflow || mission.lent)) out.push({ why: RESET, covers: ['reset'] });
  return out;
}
