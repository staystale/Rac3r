// missions/goalcards.ts - THE GOAL CARD OF EVERY MISSION (?advlessons2), for a player who skips:
// the goal as a big headline, one short line on how, then the other ways to fail (goalfails.ts,
// read from the mission's own rules). Nothing is said twice; guidegoal.ts lays it out. The learner
// driving tests, the advanced lessons and the ARDS legs have one. The first time a mission is
// started it comes first, before the walkthrough; every later start, RESTART and RETRY brings up
// this card alone (guidepause.ts), the clock and the car held until it is closed; a RESET shows no
// card. Every number is read from the tables the rules live in.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import { ARDS_LEGS, ARDS_MISSIONS, lapText } from './ardsdata.ts';
import { cardFails } from './goalfails.ts';
import { MPS_PER_MPH } from './lessoncore.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import type { GuideCard } from '../guide.ts';
import type { GoalView } from '../guidegoal.ts';
import type { Mission } from './types.ts';

/** One goal: the headline, one line on how, and the rules the two already say. */
interface Goal { head: string; how: string; covers?: string[] }

/** @returns the four lessons' goals as a training course (?clearlessons): a headline and a line
 * each */
function courseGoals(lineMph: number): Record<string, Goal> {
  return {
    adv1: { head: 'WEAVE THE CONES', how: lineMph + ' mph at the line, brake, then weave.',
      covers: ['early', 'slow'] },
    adv2: { head: 'HANDBRAKE TURN IN THE BOX', how: 'Drive in, spin round, drive back out.',
      covers: ['way', 'nose', 'out', 'spun', 'time'] },
    adv3: { head: 'DRIFT ROUND THE CONES', how: 'One full lap. Stay inside the ring.',
      covers: ['short', 'spin', 'lost', 'time'] },
    adv4: { head: 'ONE LAP IN THE DARK', how: 'Lights on. Follow the arrows.',
      covers: ['lights', 'time', 'box'] },
  };
}

/** @returns the goals of the learner driving tests, the ARDS legs and the advanced lessons */
function goals(): Record<string, Goal> {
  const lineMph = Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH);
  const out: Record<string, Goal> = {
    tc1: { head: 'STOP IN THE BOX', how: 'Pull out of the bay first.', covers: ['stop'] },
    tc2: { head: 'ONE CLEAN LAP', how: 'Keep left.' },
    tc3: { head: 'PARK TWICE', how: 'Nose first, then reverse. Inside the lines.',
      covers: ['park', 'keepOut'] },
    tc4: { head: 'WEAVE, THEN REVERSE', how: 'Five cones, then back into the box.',
      covers: ['weave'] },
    tc6: { head: 'WEAVE THE CONES', how: 'All five, then stop in the box.', covers: ['weave'] },
    tc5: { head: 'DRIVE TO THE OFFICE', how: 'Follow the examiner. Park inside the lines.',
      covers: ['park', 'keepOut'] },
    adv1: FIX.lessonpath ? { head: lineMph + ' MPH, THEN DODGE THE CONES',
      how: 'Brake after the white line. Stay in the path.',
      covers: ['early', 'slow', 'cone', 'path'] }
      : { head: 'HIT ' + lineMph + ' MPH, THEN BRAKE', how: 'After the white line. Round the '
      + 'cone, stop before the barrier, then catch ' + NUM.L1_CATCHES + ' slides.',
      covers: ['early', 'slow', 'barrier'] },
    adv2: { head: '2 HANDBRAKE TURNS', covers: ['way', 'nose'],
      how: FIX.lessonpath ? 'Left, then right. Pull in the painted box.'
        : 'Left, then right. In the gate, out nose first.' },
    adv3: { head: 'DRIFT THE ISLAND', how: 'All the way round, ' + NUM.DRIFT_CHAIN_S
      + ' seconds in one go.', covers: ['short'] },
    adv4: { head: 'ONE DARK, WET LAP', how: 'Follow the teacher. Stop in the box.',
      covers: ['lost', 'box'] },
  };
  if (FIX.clearlessons) Object.assign(out, courseGoals(lineMph));
  for (const leg of ARDS_LEGS) {
    out[leg.id] = { head: 'BEAT ' + lapText(leg.targetS), how: 'One lap of ' + leg.name + '.' };
  }
  return out;
}

/** @returns every mission that has a goal card */
export const goalMissions = (): Mission[] => [...TEST_CENTRE_MISSIONS, ...ARDS_MISSIONS,
  ...ADV_MISSIONS].filter((mission) => mission.id in goals());

/** The mission ids that have a goal card. */
export const GOAL_IDS: string[] = goalMissions().map((mission) => mission.id);

/**
 * What a mission's goal card says.
 * @param missionId the mission
 * @returns the headline, the how, the rules they say, and the other ways to fail; null = no card
 */
export function goalView(missionId: string): (GoalView & { covers?: string[] }) | null {
  const goal = goals()[missionId], mission = goalMissions().find((one) => one.id === missionId);
  return goal && mission ? { ...goal, fails: cardFails(mission) } : null;
}

/** @returns the card's words as plain text, for a reader that does not draw it */
const plainWords = (view: GoalView | null): string => (view ? [view.head, view.how, 'YOU FAIL FOR:',
  ...view.fails.map(({ why, limit }) =>
    why + (limit ? ' · ' + limit : ''))].join('\n') : '');

/**
 * The goal card of a mission.
 * @param missionId the mission
 * @returns the card (its words are read when it opens)
 */
export const goalCard = (missionId: string): GuideCard => ({
  title: 'THE GOAL', text: () => plainWords(goalView(missionId)),
  goal: () => goalView(missionId), target: null });

/**
 * The decks with the goal cards in: each mission's deck begins with its goal card, and
 * `<id>goal` is that card alone (what a restart or a retry shows).
 * @param decks the decks as they are
 * @returns the decks to use
 */
export function withGoalCards(decks: Record<string, GuideCard[]>): Record<string, GuideCard[]> {
  const out = { ...decks };
  for (const missionId of GOAL_IDS) {
    const deck = decks[missionId] ?? [];
    // (a lesson's last card, how it should end, is the goal's PASS IF: it is not said twice)
    const rest = missionId.startsWith('adv')
      ? deck.filter((card) => card.title !== 'HOW IT SHOULD END') : deck;
    out[missionId] = [goalCard(missionId), ...rest];
    out[missionId + 'goal'] = [goalCard(missionId)];
  }
  return out;
}
