// _stagepen.mjs - A STAGE'S PENALTIES in its best time and its result: a Dakar run with every gate
// missed (HUD time, best, the results table's sum all the same), then a cleaner one, slower on the
// clock but faster with penalties: NEW BEST; a road stage with a cut.
import * as L from '../../src/lab.ts';
import { game } from '../../src/game/state.ts';
import { stepGates } from '../../src/game/gates.ts';
import { stepStage } from '../../src/game/rules.ts';
import { makeCar } from '../../src/vehicle.ts';
let bad = 0; const check = (ok, words) => { console.log((ok ? 'ok   ' : 'FAIL ') + words); if (!ok) bad++; };
const level = { ...L.LEVELS.find((each) => each.subtrack), id: 'pen', stage: { finish: 500 }, dakar: { penaltyS: 20, gates: [0, 1, 2].map((n) => ({ x: 1e5 + n, y: 0, heading: 0, half: 5 })) } };
L.LEVELS.push(level); L.setLevel('pen');
game.car = makeCar('hatch-rwd');
const run = (seconds, cut = 0) => {
  Object.assign(game.stage, { state: 'ready', prevD: null, pen: 0 }); game.car._cutPen = 0; if (L.LEVEL.dakar) stepGates();
  Object.assign(game.stage, { state: 'running', t: seconds, prevD: 499, pen: cut });
  game.trackD = 501; stepStage(game, 0); if (L.LEVEL.dakar) stepGates();
  return game.stage;
};
game.stage = { state: 'ready', t: 0, best: null, last: null, prevD: null, pen: 0 };
let stage = run(100);
check(stage.last === 160 && stage.best === 160, `3 gates missed: time ${stage.last}, best ${stage.best} (160, 160)`);
check(game.car._cutPen === 60, `on the result ${game.car._cutPen} s (60)`);
level.dakar.gates.length = 1;
stage = run(120);
check(stage.last === 140 && stage.best === 140, `1 missed, slower clock: time ${stage.last}, best ${stage.best} (140, 140: NEW BEST)`);
level.dakar = undefined;
stage = run(130, 30);
check(stage.last === 160 && stage.best === 140, `a cut of 30 s: time ${stage.last}, best stays ${stage.best} (140)`);
console.log(bad ? 'FAILED' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
