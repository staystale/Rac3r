// game/eventend.ts - A STORY CHAMPIONSHIP ROUND ENDS (?storyevents; story/eventrun.ts): the
// classified results (raceflow.ts endRace: the order the results table shows, penalties in, cars
// that did not finish last; on a stage the rivals still on the road ranked by their projected
// time, as the table shows them) give your place and each rival's place, which go on the run's
// costs so the results screen can settle the round.
import { game, shared } from './state.ts';
import { endStoryRunAs, noteRoundFacts, storyRunNow } from '../story/storyrun.ts';
import { isEvent } from '../story/eventrun.ts';
import { startedInLastPlaces } from '../story/diamond.ts';
import type { RaceFlow } from '../raceflow.ts';

/**
 * The round's facts for the diamond: whether you started in the last places (the real slot you
 * were dealt) and the best rival's time with penalties.
 * @param rows the classified results
 */
function noteDiamondFacts(rows: RaceFlow['results']): void {
  const list = rows ?? [];
  const rivals = list.filter((row) => !row.player && !row.dnf && row.total > 0);
  const bestRival = rivals.reduce((best, row) => Math.min(best, row.total), Infinity);
  noteRoundFacts(startedInLastPlaces(shared.gridSlot ?? 0, list.length),
    Number.isFinite(bestRival) ? bestRival : 0);
}

/**
 * The flow has just ended: when a Story championship round is under way its places go on the
 * run's costs (a car that did not finish scores place 0). A rival is told by its place in the
 * dealt field, so a stage rival that finished before your start (not on game.ai) counts too.
 */
export function noteCircuitRoundEnd(): void {
  const run = storyRunNow(), flow = game.flow as RaceFlow | null;
  if (!run || !isEvent(run.version) || !flow?.results) return;
  const rows = flow.results;
  const mine = rows.find((row) => row.player && !row.dnf);
  const rivalPlaces: number[] = Array(rows.length - 1).fill(0);
  for (const row of rows) {
    const slot = row.car._dealIx;
    if (!row.player && slot != null && slot < rivalPlaces.length && !row.dnf) {
      rivalPlaces[slot] = row.pos ?? 0;
    }
  }
  noteDiamondFacts(rows);
  endStoryRunAs('finish', game.car, mine?.pos ?? 0, rivalPlaces, mine?.total ?? 0);
}
