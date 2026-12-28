// _n31sell.mjs - selling the car a season is locked to (?onecard): the season is found by its car,
// BAIL OUT ends it by the existing rules, the sale pays once, a car in no season is not asked about.
import { newSave } from '../../src/story/save.ts';
import { seasonsHoldingCar, bailOut } from '../../src/story/eventbail.ts';
import { sellCar } from '../../src/story/sell.ts';
import { EVENTS } from '../../src/story/events.ts';
import { stockLevels } from '../../src/carlevels.ts';

const save = newSave('game');
const event = EVENTS.find((each) => each.venues.length > 1);
save.owned = [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: stockLevels('coarsa-c') },
  { id: 'c2', carId: 'coarsa-c', condition: 'good', levels: stockLevels('coarsa-c') }];
save.events = { [event.id]: { season: 1, paid: true, dealt: 30, places: [2], pts: [12], best: [],
  bonus: false, rv: [], carUid: 'c1' } };
let bad = 0;
const check = (ok, words) => { console.log(ok ? 'ok  ' : 'FAIL', words); if (!ok) bad++; };
check(seasonsHoldingCar(save, 'c1').length === 1, 'c1 is held by the season');
check(seasonsHoldingCar(save, 'c2').length === 0, 'c2 is in no season: no question');
const held = seasonsHoldingCar(save, 'c1');
held.forEach((each) => bailOut(save, each.event));
check(seasonsHoldingCar(save, 'c1').length === 0, 'after BAIL OUT the season is gone');
check(save.events[event.id].season === 2 && save.events[event.id].places.length === 0,
  'the record is a fresh season 2, as BAIL OUT leaves it');
const before = save.money, paid = sellCar(save, 'c1', 'Vaxhaul Coarsa');
check(paid !== null && save.money === before + paid, 'the sale pays once: ' + before + ' + '
  + paid + ' = ' + save.money);
check(save.owned.length === 1 && save.owned[0].id === 'c2', 'the car left, the other stays');
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
