// game/leaverun.ts - LEAVING A STORY RUN FROM THE PAUSE MENU (HOME, MAIN MENU): a track day shows
// its costs, and (?midrace) a race with something owed shows RACE LEFT, ACCEPT settling them. The
// run's costs for every results screen are made here too.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { game, shared } from './state.ts';
import { saveTyreWear } from './session.ts';
import { eventCardOf } from '../story/eventrun.ts';
import { isTrackDay } from '../story/trackday.ts';
import {
  acceptStoryRun, endStoryRunAs, keepFlowResults, leaveRunningRace, storyRunNow, storySettlement,
} from '../story/storyrun.ts';
import type { StoryCosts } from '../menu/menutypes.ts';

/**
 * ?storycosts: a Story run's costs for the results (the run has ended), or null.
 * @returns the costs, or null (not a Story run, or the switch is off)
 */
export function storyCostsOf(): StoryCosts | null {
  const run = storyRunNow();
  if (!FIX.storycosts || !run?.ended) return null;
  return { name: run.version.name, settlement: () => storySettlement()!,
    eventId: eventCardOf(run.version),
    accept: () => {
      acceptStoryRun();
    } };
}


/**
 * Leaving a Story track day from the pause menu: the run ends (its damage on the bill) and its
 * costs show, ACCEPT settling them.
 * @returns it was a track day under way (the costs are showing)
 */
function leaveTrackDay(): boolean {
  const run = storyRunNow();
  if (!FIX.storycosts || !run || run.ended || !isTrackDay(run.version)) return false;
  saveTyreWear();
  endStoryRunAs('finish', game.car);
  keepFlowResults(LEVEL.name, null, true);
  shared.menu!.costs(storyCostsOf()!);
  return true;
}

/**
 * HOME and MAIN MENU of the pause menu: a track day shows its costs; ?midrace: a Story race with
 * something owed shows RACE LEFT first (its ACCEPT goes on to where it was leaving for).
 * @param dest where the way out leads
 * @returns it showed the costs (the screen after is theirs)
 */
export function leaveBilled(dest: 'home' | 'menu'): boolean {
  if (leaveTrackDay()) return true;
  if (!leaveRunningRace(game.car)) return false;
  saveTyreWear();
  shared.menu!.costs({ ...storyCostsOf()!, isLeft: true, dest });
  return true;
}
