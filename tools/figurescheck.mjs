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

// MPH picked: a stock car gets its 0-60 MPH measured (the table has none), and it is a little
// quicker than its 0-100 KM/H (60 mph is 96.6 km/h)
let mphTold = 0;
const waiting = levelFigures({}, CAR, () => { mphTold++; }, CAR, true);
const mphBegan = Date.now();
while (!mphTold && Date.now() - mphBegan < WAIT_MS) await new Promise((done) => setTimeout(done, 20));
const stockMph = levelFigures({}, CAR, () => undefined, CAR, true);
const isMphRight = 'zeroTo60Mph' in waiting && waiting.zeroTo60Mph === undefined && mphTold === 1
  && stockMph.zeroTo60Mph > 0 && stockMph.zeroTo60Mph < figures.zeroTo100 + 5;
console.log('mph figure: ' + (isMphRight ? 'ok' : 'FAILED'), JSON.stringify({ waiting, stockMph }));
process.exit(isRight && isMphRight ? 0 : 1);
