// _afjoker.mjs - worker AF: the joker path's real extra length per joker level (raceest.ts jokerExtraM)
import * as L from '../../src/lab.ts';
import { jokerExtraM } from '../../src/raceest.ts';
for (const lv of L.LEVELS) {
  L.setLevel(lv.id);
  if (!L.LEVEL.joker) continue;
  console.log(lv.id.padEnd(20), 'extra', jokerExtraM(L.LEVEL).toFixed(1), 'm; lap', L.LEVEL.subtrack.totalDist.toFixed(0), 'm');
}
