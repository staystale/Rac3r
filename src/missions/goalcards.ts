// missions/goalcards.ts - THE GOAL CARD OF EVERY MISSION (?advlessons2): one card for the learner
// driving tests, the advanced lessons and the ARDS legs: WHAT, PASS IF, then FAILS IF with one line
// for each thing that really fails that mission (read from its own rules, in the words and with the
// figures the end sheet uses), then the TIME. The first time a mission is started it comes first,
// before the walkthrough as it is; a RESTART or a RETRY brings up this card alone (guidepause.ts
// restartCards), the clock and the car held until it is closed; a RESET shows no card. Every number
// is read from the tables the rules live in, never typed here.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import { ARDS_LEGS, ARDS_MISSIONS, lapText } from './ardsdata.ts';
import { LESSON_FAILS } from './lessoncore.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import type { GuideCard } from '../guide.ts';
import type { Mission } from './types.ts';

// m/s in a mile an hour; km/h in a mile an hour (the sheet's own rounding)
const MPS_PER_MPH = 0.44704, KMH_PER_MPH = 1.609;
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

/** One goal: what to do, what passes, the time. The fail lines come from the rules. */
interface Goal { what: string; pass: string; time: string }

/** @returns the goals of the learner driving tests, the ARDS legs and the advanced lessons */
function goals(): Record<string, Goal> {
  const lineMph = Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH), none = 'NO TIME LIMIT';
  const out: Record<string, Goal> = {
    tc1: { what: 'Pull out of the bay, head east and stop in the painted box.',
      pass: 'the whole car is in the box and still for a second.', time: none },
    tc2: { what: 'Drive once round the ring road, keeping left.',
      pass: 'you cross the start line again, keeping to 30 MPH.', time: none },
    tc3: { what: 'Park nose first in the marked bay, pull out, then reverse into the next bay.',
      pass: 'each park is inside the lines and still.', time: none },
    tc4: { what: 'Weave the five cones, then reverse straight into the coned box.',
      pass: 'no cone down, each passed on the right side, the car in the box.', time: none },
    tc6: { what: 'Weave the five cones, one side then the other, then stop in the box.',
      pass: 'no cone down, each passed on the right side, the car in the box.', time: none },
    tc5: { what: 'Drive the examiner\'s route to the office, following his calls and the signs.',
      pass: 'you finish the route with a small number of minor faults.', time: none },
    adv1: { what: 'Brake after the white line, round the cone, stop before the barrier. Then catch '
      + NUM.L1_CATCHES + ' slides on the pan.',
    pass: lineMph + ' MPH or more at the line, stopped, ' + NUM.L1_CATCHES + ' slides caught.',
    time: none },
    adv2: { what: 'In through the gate, handbrake round, out the same gate. Left first, then '
      + 'right.', pass: 'both turns done and out nose first.',
    time: NUM.L2_TIME_S + ' SECONDS FOR BOTH' },
    adv3: { what: 'Slide the car sideways right round the island of cones.',
      pass: 'a slide held ' + NUM.DRIFT_CHAIN_S + ' seconds in a row and 300 degrees round.',
      time: NUM.DRIFT_TIMEOUT_S + ' SECONDS AT MOST' },
    adv4: { what: 'Drive the lap in the dark and wet to the teacher\'s calls, then stop in the '
      + 'box.', pass: 'the whole lap done and the car stopped in the box.',
    time: NUM.L4_TIME_S + ' SECONDS' },
  };
  for (const leg of ARDS_LEGS) {
    out[leg.id] = { what: 'One clean lap of ' + leg.name + ' in the ' + leg.carName + '.',
      pass: 'you beat ' + lapText(leg.targetS) + '.', time: 'BEAT ' + lapText(leg.targetS) };
  }
  return out;
}

/** The figures a lesson's fails carry, by lesson and fail key (the words are the sheet's own). */
const LESSON_FIGURES: Record<string, string> = {
  'adv1.slow': ' · UNDER ' + Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH) + ' MPH',
  'adv1.late': ' · OVER ' + NUM.REACT_S + ' S AFTER THE LINE',
  'adv1.notcaught': ' · OVER ' + NUM.SKID_LONG_S + ' S',
  'adv2.cones': ' · OVER ' + NUM.L2_CONES_MAX,
  'adv2.out': ' · OVER ' + NUM.L2_OUT_S + ' S FROM THE PULL',
  'adv2.time': ' · OVER ' + NUM.L2_TIME_S + ' S',
  'adv3.cones': ' · OVER ' + NUM.L3_CONES_MAX,
  'adv3.short': ' · OVER ' + NUM.DRIFT_TIMEOUT_S + ' S',
  'adv4.lights': ' · AFTER ' + NUM.LIGHTS_S + ' S',
  'adv4.cones': ' · OVER ' + NUM.L4_CONES_MAX,
  'adv4.time': ' · OVER ' + NUM.L4_TIME_S + ' S',
  'adv4.lost': ' · OVER ' + NUM.L4_LOST_M + ' M AWAY',
};

/**
 * One line for each thing that fails a mission, read from its rules and steps.
 * @param mission the mission
 * @returns the lines, in the sheet's words with its figures
 */
export function failLinesOf(mission: Mission): string[] {
  if (mission.advanced) {
    const keys = Object.entries(LESSON_FAILS[mission.id]);
    return keys.filter(([key]) => key !== 'reset' || !FIX.licflow)
      .map(([key, way]) => way.why + (LESSON_FIGURES[mission.id + '.' + key] ?? ''));
  }
  const { rules, goal } = mission, out: string[] = [];
  if (rules.contact) out.push('YOU HIT SOMETHING');
  if (rules.cones) out.push('YOU KNOCKED A CONE');
  if (rules.courseCones) out.push('TOO MANY CONES · MAX ' + coneRule());
  if (goal.kind === 'steps') out.push(...stepFails(goal.steps));
  if (goal.kind === 'stop') out.push('PAST THE END OF THE BOX');
  if (rules.speed) {
    out.push('OVER ' + Math.round(rules.speed.failKmh / KMH_PER_MPH) + ' MPH · MAX '
      + rules.speed.graceS + ' S');
  }
  if (rules.road) {
    out.push((rules.road.allWheels ? 'OFF THE TRACK' : 'OFF THE ROAD') + ' · MAX '
      + rules.road.graceS + ' S');
  }
  if (rules.cuts) out.push('TRACK LIMITS');
  if (rules.keepLeft) {
    out.push('YOU DROVE ON THE WRONG SIDE OF THE ROAD · OVER ' + rules.keepLeft.failS + ' S');
  }
  if (rules.minors !== undefined) out.push('MINOR FAULTS · FAIL AT ' + rules.minors);
  if (rules.reset && (!FIX.licflow || mission.lent)) out.push('YOU USED RESET');
  return out;
}

/** @returns the fails the steps of a goal carry: a cone on the wrong side, a bay crossed, a gate */
function stepFails(steps: { kind: string; soft?: boolean; keepOut?: unknown }[]): string[] {
  const out: string[] = [];
  if (steps.some((step) => step.kind === 'weave')) out.push('YOU DID NOT WEAVE THE CONES');
  if (steps.some((step) => step.kind === 'park' && step.keepOut)) out.push('ACROSS THE NEXT BAY');
  if (steps.some((step) => step.kind === 'park')) out.push('BADLY PARKED');
  if (steps.some((step) => step.kind === 'gate' && !step.soft)) out.push('YOU MISSED A GATE');
  return out;
}

/** @returns every mission that has a goal card */
export const goalMissions = (): Mission[] => [...TEST_CENTRE_MISSIONS, ...ARDS_MISSIONS,
  ...ADV_MISSIONS].filter((mission) => mission.id in goals());

/** The mission ids that have a goal card. */
export const GOAL_IDS: string[] = goalMissions().map((mission) => mission.id);

/**
 * The goal of a mission as the card's words: WHAT, PASS IF, FAILS IF with a line for each fail,
 * TIME.
 * @param missionId the mission
 * @returns the text, or null when it has no goal card
 */
export function goalText(missionId: string): string | null {
  const goal = goals()[missionId], mission = goalMissions().find((one) => one.id === missionId);
  if (!goal || !mission) return null;
  const minors = mission.rules.minors;
  const pass = minors === undefined ? goal.pass : 'you finish the route with fewer than ' + minors
    + ' minor faults.';
  return ['WHAT: ' + goal.what, 'PASS IF: ' + pass, 'FAILS IF:', ...failLinesOf(mission),
    'TIME: ' + goal.time].join('\n');
}

/**
 * The goal card of a mission.
 * @param missionId the mission
 * @returns the card (its words are read when it opens)
 */
export const goalCard = (missionId: string): GuideCard => ({ title: 'THE GOAL',
  text: () => goalText(missionId) ?? '', target: null });

/**
 * The decks with the goal cards in: each mission's deck begins with its goal card, and
 * `<id>goal` is that card alone (what a restart or a retry shows).
 * @param decks the decks as they are
 * @returns the decks to use
 */
export function withGoalCards(decks: Record<string, GuideCard[]>): Record<string, GuideCard[]> {
  const out = { ...decks };
  for (const id of GOAL_IDS) {
    const deck = decks[id] ?? [];
    // (a lesson's last card, how it should end, is the goal's PASS IF: it is not said twice)
    const rest = id.startsWith('adv') ? deck.filter((card) => card.title !== 'HOW IT SHOULD END')
      : deck;
    out[id] = [goalCard(id), ...rest];
    out[id + 'goal'] = [goalCard(id)];
  }
  return out;
}
