// menu/leaverace.ts - THE QUESTION BEFORE LEAVING A STORY RACE from the pause menu (HOME, MAIN
// MENU): the race under way is lost, and what is kept. The menu's own question pop-up
// (milestonecard.ts); a track day and a licence run leave as they always did.
import { popQuestion } from './milestonecard.ts';
import { isLeavingBilled, storyRunNow } from '../story/storyrun.ts';
import { isEvent } from '../story/eventrun.ts';
import { isStreet } from '../story/streetrace.ts';
import { isTrackDay } from '../story/trackday.ts';
import type { Menu } from '../menu.ts';
import type { HighwayVersion } from '../story/highwayrun.ts';

/**
 * The question's words for a run.
 * @param version the run under way
 * @returns the title and one short sentence a line
 */
function wordsFor(version: HighwayVersion): { title: string; lines: string[] } {
  if (isEvent(version) && version.rounds > 1) return { title: 'LEAVE THIS ROUND?',
    lines: ['ROUND ' + (version.round + 1) + ' OF ' + version.rounds + ' WILL NOT COUNT.',
      'YOUR CHAMPIONSHIP IS KEPT. YOU CAN RACE THIS ROUND AGAIN.'] };
  if (isEvent(version) || isStreet(version)) return { title: 'LEAVE THE RACE?',
    lines: ['THIS RACE WILL NOT COUNT.', 'YOUR ENTRY STAYS PAID IF YOU RACE IT AGAIN.'] };
  return { title: 'LEAVE THE RUN?', lines: ['THIS RUN WILL NOT COUNT, AND IT PAYS NOTHING.'] };
}

/**
 * Asks before a Story race under way is left; with none (or a track day) it just leaves.
 * @param menu the menu context, the pause menu shown
 * @param leave leaves the race
 */
export function askLeaveRace(menu: Menu, leave: () => void): void {
  const run = storyRunNow();
  if (!run || run.ended || isTrackDay(run.version)) {
    leave();
    return;
  }
  const { title, lines } = wordsFor(run.version);
  // (?midrace: only when something is owed)
  if (isLeavingBilled()) lines.push('REPAIRS AND FINES SO FAR WILL BE CHARGED.');
  popQuestion(menu, title, lines, { safe: 'KEEP RACING', risky: 'LEAVE', onRisky: leave });
}
