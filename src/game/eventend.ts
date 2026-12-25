// game/eventend.ts - A STORY CHAMPIONSHIP ROUND ENDS (?storyevents; story/eventrun.ts): the
// circuit race's classified results (raceflow.ts endRace: the order the results table shows,
// penalties in, cars that did not finish last) give your place and each rival's place, which go on
// the run's costs so the results screen can settle the round.
import { game } from './state.ts';
import { endStoryRunAs, storyRunNow } from '../story/storyrun.ts';
import { isEvent } from '../story/eventrun.ts';
import type { RaceFlow } from '../raceflow.ts';

/**
 * The circuit flow has just ended: when a Story championship round is under way its places go on
 * the run's costs (a car that did not finish scores place 0).
 */
export function noteCircuitRoundEnd(): void {
  const run = storyRunNow(), flow = game.flow as RaceFlow | null;
  if (!run || !isEvent(run.version) || !flow?.results) return;
  const rows = flow.results;
  const mine = rows.find((row) => row.player);
  const rivalPlaces = game.ai.map((entry) => {
    const row = rows.find((each) => each.car === entry.car);
    return row && !row.dnf ? row.pos ?? 0 : 0;
  });
  endStoryRunAs('finish', game.car, mine && !mine.dnf ? mine.pos ?? 0 : 0, rivalPlaces);
}
