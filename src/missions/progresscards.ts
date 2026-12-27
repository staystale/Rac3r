// missions/progresscards.ts - THE CARD THAT POINTS AT THE PROGRESS BOX (?testprogress): one step
// after the goal card, the lap box ringed, a headline and one short line. Shown in full the first
// time a lesson or learner test is started (guidepause.ts), not on RETRY or later goes; the
// guide remembers it as `<id>prog` in the rules it has seen (guide.ts rulesSeen).
import { ADV_MISSIONS } from './advancedata.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import type { GuideCard, GuideScene } from '../guide.ts';

/** The ids that show progress in the lap box. */
export const PROGRESS_IDS: string[] = [...TEST_CENTRE_MISSIONS, ...ADV_MISSIONS]
  .map((mission) => mission.id);

/** The line under the headline for each mission (the rest say the common one). */
const LINES: Record<string, string> = {
  adv1: 'Lights up part by part.',
  adv3: 'Lit while you drift. Fills as you go round.',
};
const COMMON = 'Fills up as you do it.';

/** @returns the card for a mission */
const progressCard = (missionId: string): GuideCard => ({ title: 'YOUR PROGRESS',
  text: () => LINES[missionId] ?? COMMON, target: (scene: GuideScene) => scene.L.lap });

/**
 * @param decks the missions' decks
 * @returns the decks with the card after each goal card, and `<id>progcard` the card alone (the
 * memory key `<id>prog` has no deck: it only marks the card seen)
 */
export function withProgressCards(decks: Record<string, GuideCard[]>): Record<string, GuideCard[]> {
  const out = { ...decks };
  for (const mission of PROGRESS_IDS) {
    const deck = decks[mission];
    if (deck) out[mission] = [deck[0], progressCard(mission), ...deck.slice(1)];
    out[mission + 'progcard'] = [progressCard(mission)];
  }
  return out;
}

/** @returns whether a mission has the card */
export const hasProgressCard = (missionId: string): boolean => PROGRESS_IDS.includes(missionId);
