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

/** @returns the decks: `<id>prog` is the card alone */
export function progressDecks(): Record<string, GuideCard[]> {
  return Object.fromEntries(PROGRESS_IDS.map((mission) =>
    [mission + 'prog', [progressCard(mission)]]));
}

/** @returns whether a mission has the card */
export const hasProgressCard = (missionId: string): boolean => PROGRESS_IDS.includes(missionId);
