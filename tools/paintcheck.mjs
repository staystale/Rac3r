// tools/paintcheck.mjs - PAINT AND RIMS IN STORY (story/paintprice.ts): only what changed is paid
// for, once; a dearer car pays more; short money buys nothing; the stickers stay on the car.
//   node tools/paintcheck.mjs
import { buyPaint, paintPrice } from '../src/story/paintprice.ts';
import { newSave, sanitise } from '../src/story/save.ts';
import { CAR_VALUES } from '../src/carvalues.ts';

let failed = 0;
const check = (name, isOk) => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + name);
  if (!isOk) failed++;
};
const stock = { paint: '#111111', trim: '#222222', third: '#333333', rims: '', spokes: '' };
const red = { ...stock, paint: '#c8372d' };
const byValue = Object.keys(CAR_VALUES).filter((carId) => CAR_VALUES[carId].used)
  .sort((one, two) => CAR_VALUES[one].used - CAR_VALUES[two].used);
const cheap = byValue[0], dear = byValue[byValue.length - 1];
const row = (carId) => `${carId} £${CAR_VALUES[carId].used}: body £${paintPrice(carId, stock, red)}`
  + `, all £${paintPrice(carId, stock, { paint: 'a', trim: 'b', third: 'c' })}`
  + `, rims £${paintPrice(carId, stock, { ...stock, rims: 'a' })}`
  + `, gold body £${paintPrice(carId, stock, { ...stock, paint: '#c9a227' })}`;
for (const share of [0, 0.25, 0.5, 0.75, 1]) {
  console.log(row(byValue[Math.round((byValue.length - 1) * share)]));
}
check('nothing changed costs nothing', paintPrice(cheap, stock, { ...stock }) === 0);
check('a dear car pays more than a cheap one',
  paintPrice(dear, stock, red) > paintPrice(cheap, stock, red));
const save = newSave('realish');
const car = { id: 'c1', carId: cheap, levels: {}, paint: { stickers: { doorR: 'spum' } } };
save.money = paintPrice(cheap, stock, red) - 1;
check('short money buys nothing', buyPaint(save, car, stock, red, 'Respray') === null
  && !car.paint.paint);
save.money = 1000;
const paid = buyPaint(save, car, stock, red, 'Respray');
check('the money goes once, with a BANK line', save.money === 1000 - paid
  && save.payments[0].amount === -paid && save.payments[0].what === 'Respray');
check('the car keeps the colour and its stickers', car.paint.paint === red.paint
  && car.paint.stickers.doorR === 'spum');
check('the same colour again is not sold', buyPaint(save, car, red, red, 'Respray') === null);
check('the save still loads', sanitise(JSON.parse(JSON.stringify(save))).money === save.money);
console.log(failed ? failed + ' BAD' : 'ALL OK');
process.exit(failed ? 1 : 0);
