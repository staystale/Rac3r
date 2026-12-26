// warehousecheck.mjs - node test of the tyre warehouse (?tyrewarehouse): every tyre stands once in
// a bay, the layout holds at both widths, and the three ways a shop tyre can fit your cars
// (story/tyrefit.ts) buy as the owner said: fits the car looked at -> on the car; fits another car
// of yours -> to the rack; fits none -> not sold. node tools/warehousecheck.mjs
import * as S from '../src/story/save.ts';
import * as Y from '../src/story/tyrebuy.ts';
import * as P from '../src/story/spum.ts';
import { fitInfo } from '../src/story/tyrefit.ts';
import { storyDay } from '../src/story/storyday.ts';
import { ROSTER, TYRES, tyreFits, tyreOf } from '../src/cars.ts';
import { BAYS, CELL, layoutFloor } from '../src/menu/whdata.ts';

let bad = 0;
const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad++; };

for (const width of [130, 281]) {
  const floor = layoutFloor(width), seen = new Map();
  for (const item of floor.items) seen.set(item.tyre, (seen.get(item.tyre) ?? 0) + 1);
  check(`layout ${width}: all ${TYRES.length} tyres stand once`, seen.size === TYRES.length
    && [...seen.values()].every((count) => count === 1));
  check(`layout ${width}: every stack inside its bay and the walls`, floor.items.every((item) => {
    const bay = floor.bays.find((each) => each.def.id === item.bay);
    return item.x - CELL / 2 >= bay.x && item.x + CELL / 2 <= bay.x + bay.width + 1
      && item.y + CELL / 2 <= bay.y + bay.height;
  }));
  const counts = BAYS.map((bay) => floor.items.filter((item) => item.bay === bay.id).length);
  console.log(`      bays ${BAYS.map((bay) => bay.id).join('/')}: ${counts.join('/')}`);
}

check('layout: a floor too narrow for one stack still lays out (no endless loop)',
  [1, 5, 20, 60].every((width) => layoutFloor(width).items.length === TYRES.length));

const save = S.newSave('rich');
const hatch = ROSTER.find((row) => row.id === 'hatch-rwd'), rally = ROSTER.find((row) =>
  row.id === 'wrz-awd');
const levels = { engine: 0, body: 0, suspension: 0, drivetrain: 0, quality: 0 };
save.owned = [{ id: 'a', carId: 'hatch-rwd', condition: 'good', levels },
  { id: 'b', carId: 'wrz-awd', condition: 'good', levels }];
save.money = 5000;
const only = (fits, not) => TYRES.find((tyre) => tyre.price > 0 && tyreFits(tyre, fits)
  && not.every((row) => !tyreFits(tyre, row)));
const forRally = only(rally, [hatch]), forNone = TYRES.find((tyre) => !tyreFits(tyre, hatch)
  && !tyreFits(tyre, rally)), forHatch = only(hatch, [rally]);
check('samples found: a tyre for the rally car only, one for the hatch only, one for neither',
  !!forRally && !!forNone && !!forHatch);

check('fits the car looked at', fitInfo(save, 'hatch-rwd', forHatch.id).kind === 'fits');
const other = fitInfo(save, 'hatch-rwd', forRally.id);
check('fits another car of yours', other.kind === 'other' && other.otherCar === 'wrz-awd');
check('fits none of your cars', fitInfo(save, 'hatch-rwd', forNone.id).kind === 'none');

// 1: fits -> on the car, the old set to the rack
const set0 = Y.setOnCar(save.owned[0]).tyre, price1 = Y.setPrice(forHatch.id);
const paid1 = Y.buySet(save, 'hatch-rwd', forHatch.id);
check('fits: bought, paid, on the car, the old set on the rack', paid1 === price1
  && save.money === 5000 - price1 && save.owned[0].set.tyre === forHatch.id
  && save.rack.length === 1 && save.rack[0].tyre === set0);
// 2: other car -> to the rack, no car changes set
const price2 = Y.setPrice(forRally.id), before = save.owned.map((car) => Y.setOnCar(car).tyre);
const money2 = save.money, rack2 = save.rack.length;
const paid2 = Y.buySetForRack(save, forRally.id);
check('other car: paid, on the rack as a new set, no car changed', paid2 === price2
  && save.money === money2 - price2 && save.rack.length === rack2 + 1
  && save.rack.at(-1).tyre === forRally.id && save.rack.at(-1).wear.every((wear) => wear === 0)
  && save.owned.every((car, place) => Y.setOnCar(car).tyre === before[place]));
// too dear
const poor = S.newSave('rich');
poor.owned = save.owned.map((car) => ({ ...car })); poor.money = 1;
check('too dear for the rack: nothing happens', Y.buySetForRack(poor, forRally.id) === null
  && poor.money === 1 && !(poor.rack?.length));
// a full rack sells the oldest, as for any set
const full = S.newSave('rich');
full.owned = save.owned.map((car) => ({ ...car })); full.money = 100000;
const limit = 20;
full.rack = Array.from({ length: limit }, () => ({ tyre: 'road-sport', wear: [0.5, 0.5, 0.5, 0.5] }));
Y.buySetForRack(full, forRally.id);
check('full rack: the oldest is sold, the rack stays its size', full.rack.length === limit
  && full.rack.at(-1).tyre === forRally.id);
// used today
const day = storyDay(), stock = P.todaysStock(day.seed);
const usedSave = S.newSave('rich');
usedSave.owned = save.owned.map((car) => ({ ...car })); usedSave.money = 100000;
const paid3 = P.buyPartWornForRack(usedSave, day, 0);
check('used today for the rack: paid its price, on the rack with its wear, marked bought',
  paid3 === stock[0].price && usedSave.rack.at(-1).tyre === stock[0].set.tyre
  && usedSave.rack.at(-1).wear.join() === stock[0].set.wear.join()
  && P.boughtToday(usedSave, day).includes(0));
check('used today: not bought twice', P.buyPartWornForRack(usedSave, day, 0) === null);
check('used today for the car: still the old way', P.buyPartWorn(usedSave, 'hatch-rwd', day, 1)
  === stock[1].price);
console.log(tyreOf(forRally.id).name, '/', tyreOf(forNone.id).name, '/', tyreOf(forHatch.id).name);
if (bad) { console.log(`FAIL warehousecheck: ${bad}`); process.exit(1); }
console.log('OK warehousecheck');
