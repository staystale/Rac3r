// story/gridplace.ts - WHERE YOU START IN A STORY RACE (?repgrid; owner 12-25): steady over the
// career, not up and down with your last results. A newcomer is put at the front; the higher your
// rep the further back, until at the end game you are always at the back. An event with qualifying
// sets the grid by that instead and does not ask here. No DOM: node tests it
// (tools/storysavecheck.mjs).
import { seededRandom } from './storyday.ts';

// the rep at which you always start last (the end game: owner 12-21), and how far either way the
// slot may fall, a share of the field, half way there (none at either end). Proposals
const LAST_REP = 1000, SPREAD = 0.12;

/**
 * Your start slot.
 * @param rep the player's rep
 * @param rivals the cars against you
 * @param seed the race's own number: the same race always gives the same slot
 * @returns the slot, 0 = pole, `rivals` = last
 */
export function startSlotByRep(rep: number, rivals: number, seed: number): number {
  const share = Math.min(1, Math.max(0, rep) / LAST_REP);
  const luck = (seededRandom(seed)() * 2 - 1) * SPREAD * 4 * share * (1 - share);
  return Math.max(0, Math.min(rivals, Math.round((share + luck) * rivals)));
}
