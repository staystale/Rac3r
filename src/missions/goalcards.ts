// missions/goalcards.ts - THE GOAL CARD OF EVERY MISSION (?advlessons2): one card for the learner
// driving tests, the advanced lessons and the ARDS legs: the GOAL, what PASSES it, and one short
// row for each thing that fails it (goalfails.ts, read from the mission's own rules); guidegoal.ts
// lays it out. The first time a mission is started it comes first, before the walkthrough as it
// is; a RESTART or a RETRY brings up this card alone (guidepause.ts restartCards), the clock and
// the car held until it is closed; a RESET shows no card. Every number is read from the tables the
// rules live in, never typed here.
import { NUM } from './advanced.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import { ARDS_LEGS, ARDS_MISSIONS, lapText } from './ardsdata.ts';
import { cardFails } from './goalfails.ts';
import { MPS_PER_MPH } from './lessoncore.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import type { GuideCard } from '../guide.ts';
import type { GoalView } from '../guidegoal.ts';
import type { Mission } from './types.ts';

/** One goal: what to do and what passes. The fails come from the rules. */
interface Goal { what: string; pass: string }

/** @returns the goals of the learner driving tests, the ARDS legs and the advanced lessons */
function goals(): Record<string, Goal> {
  const lineMph = Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH);
  const out: Record<string, Goal> = {
    tc1: { what: 'Pull out of the bay, then stop in the painted box.',
      pass: 'The whole car stands still in the box.' },
    tc2: { what: 'One lap of the ring road, on the left.',
      pass: 'You cross the start line again.' },
    tc3: { what: 'Park nose first, pull out, then reverse into the next bay.',
      pass: 'Both parks are inside the lines.' },
    tc4: { what: 'Weave the five cones, then reverse into the coned box.',
      pass: 'The car stands still in the box.' },
    tc6: { what: 'Weave the five cones, then stop in the box.',
      pass: 'The car stands still in the box.' },
    tc5: { what: 'Drive to the office. Follow the examiner\'s calls and the signs.',
      pass: 'You get there with few faults.' },
    adv1: { what: 'Brake after the white line, go round the cone, stop before the barrier. Then '
      + 'catch ' + NUM.L1_CATCHES + ' slides.',
    pass: lineMph + ' MPH at the line, a full stop, ' + NUM.L1_CATCHES + ' slides caught.' },
    adv2: { what: 'In through the gate, handbrake round, back out. Left first, then right.',
      pass: 'Both turns done, out nose first.' },
    adv3: { what: 'Slide the car right round the island of cones.',
      pass: 'One slide held for ' + NUM.DRIFT_CHAIN_S + ' seconds, nearly all the way round.' },
    adv4: { what: 'One lap in the dark and wet. Follow the teacher\'s calls.',
      pass: 'The lap done, the car stopped in the box.' },
  };
  for (const leg of ARDS_LEGS) {
    out[leg.id] = { what: 'One clean lap of ' + leg.name + '.',
      pass: 'You beat ' + lapText(leg.targetS) + '.' };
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
 * @returns the goal, what passes and the rows that fail, or null when it has no goal card
 */
export function goalView(missionId: string): GoalView | null {
  const goal = goals()[missionId], mission = goalMissions().find((one) => one.id === missionId);
  return goal && mission ? { ...goal, fails: cardFails(mission) } : null;
}

/** @returns the card's words as plain text, for a reader that does not draw it */
const plainWords = (view: GoalView | null): string => (view ? ['GOAL: ' + view.what,
  'PASS IF: ' + view.pass, 'WHAT FAILS YOU:', ...view.fails.map(({ why, limit }) =>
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
