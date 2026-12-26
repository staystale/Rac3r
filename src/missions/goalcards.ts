// missions/goalcards.ts - THE GOAL CARD OF EVERY MISSION (?advlessons2): one card, four short lines
// (WHAT, PASS IF, FAILS IF, TIME or COUNT) for the learner driving tests, the advanced lessons and
// the ARDS legs. The first time a mission is started it comes first, before the walkthrough as it
// is; a RESTART or a RETRY brings up this card alone (guidepause.ts restartCards), the clock and
// the car
// held until it is closed (guidepause.ts); a RESET shows no card. The numbers are read from the
// tables the rules live in (NUM, the ARDS legs, the cone rule), never typed here.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import { ARDS_LEGS, lapText } from './ardsdata.ts';
import type { GuideCard } from '../guide.ts';

// m/s in a mile an hour
const MPS_PER_MPH = 0.44704;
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

/** The words for RESET: where it fails the mission, and where (?licflow) it starts again. */
const resetFails = (): string => (FIX.licflow ? '' : ', RESET');

/** One goal: what to do, what passes, what fails, the time or the count. */
interface Goal { what: string; pass: string; fail: string; time: string }

/** @returns the goals of the learner driving tests and the advanced lessons, by mission id */
function missionGoals(): Record<string, Goal> {
  const reset = resetFails();
  return {
    tc1: { what: 'Pull out of the bay, head east and stop in the painted box.',
      pass: 'the whole car is in the box and still for a second.',
      fail: 'you hit anything, knock a cone, roll past the end line' + reset + '.',
      time: 'NO TIME LIMIT' },
    tc2: { what: 'Drive once round the ring road, keeping left.',
      pass: 'you cross the start line again, keeping to 30 MPH.',
      fail: 'you hit anything, have a wheel off the tarmac for over a second' + reset + '.',
      time: 'NO TIME LIMIT' },
    tc3: { what: 'Park nose first in the marked bay, pull out, then reverse into the next bay.',
      pass: 'each park is inside the lines and still.',
      fail: 'you hit anything, knock a cone, park across the next bay' + reset + '.',
      time: 'NO TIME LIMIT' },
    tc4: { what: 'Weave the five cones, then reverse straight into the coned box.',
      pass: 'no cone down, each passed on the right side, the car in the box.',
      fail: 'a cone is knocked or passed on the wrong side, you hit anything' + reset + '.',
      time: 'NO TIME LIMIT' },
    tc6: { what: 'Weave the five cones, one side then the other, then stop in the box.',
      pass: 'no cone down, each passed on the right side, the car in the box.',
      fail: 'a cone is knocked or passed on the wrong side, you hit anything' + reset + '.',
      time: 'NO TIME LIMIT' },
    tc5: { what: 'Drive the examiner\'s route to the office, following his calls and the signs.',
      pass: 'you finish with fewer than five minor faults.',
      fail: 'one big mistake (a hit, a cone, 35 MPH, off the road over 2 s' + reset
        + ') or five minors.',
      time: 'NO TIME LIMIT' },
    ...lessonGoals(reset),
  };
}

/** @returns the goals of the four advanced lessons */
function lessonGoals(reset: string): Record<string, Goal> {
  const lineMph = Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH);
  return {
    adv1: { what: 'Down the road at 40 MPH, brake after the white line, round the cone, stop '
      + 'short of the barrier. Then catch ' + NUM.L1_CATCHES + ' slides on the wet pan.',
    pass: lineMph + ' MPH or more at the line, stopped before the barrier, '
      + NUM.L1_CATCHES + ' slides caught.',
    fail: 'you brake before the line or over a second after it, hit the cone or barrier, spin'
      + reset + '.',
    time: 'NO TIME LIMIT' },
    adv2: { what: 'In through the gate, handbrake round, out the same gate. Left first, then '
      + 'right.',
      pass: 'both turns done and out nose first.',
      fail: 'the wrong way round first, over ' + Math.round(NUM.L2_MAX_RAD * 57.3)
        + ' degrees, more than ' + NUM.L2_CONES_MAX + ' cones down' + reset + '.',
      time: NUM.L2_TIME_S + ' SECONDS FOR BOTH' },
    adv3: { what: 'Slide the car sideways right round the island of cones.',
      pass: 'a slide held ' + NUM.DRIFT_CHAIN_S + ' seconds in a row and 300 degrees round.',
      fail: 'you spin, stop, or knock more than ' + NUM.L3_CONES_MAX + ' cones' + reset + '.',
      time: NUM.DRIFT_TIMEOUT_S + ' SECONDS AT MOST' },
    adv4: { what: 'Drive the lap in the dark and wet to the teacher\'s calls, then stop in the '
      + 'box.',
      pass: 'the whole lap done and the car stopped in the box.',
      fail: 'lights off after ' + NUM.LIGHTS_S + ' s, more than ' + NUM.L4_CONES_MAX
        + ' cones down, off the route, past the box' + reset + '.',
      time: NUM.L4_TIME_S + ' SECONDS' },
  };
}

/** @returns the goal of an ARDS leg (its car, circuit and time, the cone rule as it stands now) */
function ardsGoal(legId: string): Goal | null {
  const leg = ARDS_LEGS.find((one) => one.id === legId);
  if (!leg) return null;
  return { what: 'One clean lap of ' + leg.name + ' in the ' + leg.carName + '.',
    pass: 'you beat ' + lapText(leg.targetS) + '.',
    fail: (coneRule() ? 'you knock more than ' + coneRule() + ' cones' : 'you knock a cone')
      + ', have all four wheels off the track for 2 s, cut the track, hit anything or use RESET.',
    time: 'BEAT ' + lapText(leg.targetS) };
}

/**
 * The goal of a mission as the card's four lines.
 * @param missionId the mission
 * @returns the text, or null when it has no goal card
 */
export function goalText(missionId: string): string | null {
  const goal = missionGoals()[missionId] ?? ardsGoal(missionId);
  if (!goal) return null;
  return 'WHAT: ' + goal.what + '\nPASS IF: ' + goal.pass + '\nFAILS IF: ' + goal.fail
    + '\nTIME: ' + goal.time;
}

/** The mission ids that have a goal card. */
export const GOAL_IDS: string[] = [...Object.keys(missionGoals()),
  ...ARDS_LEGS.map((leg) => leg.id)];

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
