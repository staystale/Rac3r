// figurescheck.mjs - THE GARAGE'S MEASURED FIGURES REACH EVERY SCREEN THAT ASKED (menu/statrows.ts
// levelFigures): the upgrade screen asks for a level's top speed and 0-100, the player buys it, and
// the garage asks for the same before the run is over: both are told, and then the figures stand.
import { levelFigures } from '../src/menu/statrows.ts';

const CAR = 'hatch-fwd', saved = { [CAR]: { engine: 9 } }, WAIT_MS = 60000;
const told = { upgrades: 0, garage: 0 };
const first = levelFigures(saved, CAR, () => { told.upgrades++; });
levelFigures(saved, CAR, () => { told.garage++; });
const began = Date.now();
while (!told.upgrades && Date.now() - began < WAIT_MS) await new Promise((done) => setTimeout(done, 20));
const figures = levelFigures(saved, CAR, () => undefined);
const isRight = first.topKph === undefined && told.upgrades === 1 && told.garage === 1
  && figures.topKph > 100 && figures.zeroTo100 > 0;
console.log('garage figures: ' + (isRight ? 'ok' : 'FAILED'), JSON.stringify({ told, figures }));
process.exit(isRight ? 0 : 1);
