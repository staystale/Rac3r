// story/milestones.ts - THE CAREER'S MILESTONES (owner 12-25: a pop-up tells you when you step up
// or your rivals change): each is told once, at the first return to the menus with its rep. What
// was told is kept in the save's done list. No DOM: node tests it (tools/storysavecheck.mjs).
import type { StorySave } from './save.ts';

/** One milestone: the rep it comes at and its words, short. */
export interface Milestone {
  rep: number; title: string; lines: string[];
  isStage?: boolean;   // a new stage of the career: only with the grid rule (?repgrid) on
}

// lowest rep first; the reps are the ladder's (story/eventladder.ts)
const MILESTONES: Milestone[] = [
  { rep: 100, title: 'MOVING UP', lines: ['DEARER CARS, BIGGER CIRCUIT SERIES.',
    'SUPERCARS JOIN THE STREET RACES.'] },
  { rep: 400, title: 'WELCOME TO THE NEXT STEP', isStage: true, lines: ['YOU ARE THE ROOKIE AGAIN.',
    'NEW EVENTS START YOU AT THE FRONT.', 'IN THE SMALL ONES THEY KNOW YOU: START AT THE BACK.'] },
];
const idOf = (milestone: Milestone): string => 'step-' + milestone.rep;

/**
 * The milestone to tell now. It and every lower one count as told from here.
 * @param save the save, its done list changed in place
 * @param hasStages the grid rule is on, so the stage milestones are true
 * @returns the highest one reached and not told, or null
 */
export function takeMilestone(save: StorySave, hasStages: boolean): Milestone | null {
  const reached = MILESTONES.filter((each) => save.rep >= each.rep
    && (hasStages || !each.isStage));
  const fresh = reached.filter((each) => !save.done.includes(idOf(each)));
  save.done.push(...fresh.map(idOf));
  const top = reached[reached.length - 1];
  return top && fresh.includes(top) ? top : null;
}
