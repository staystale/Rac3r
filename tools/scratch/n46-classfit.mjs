// n46-classfit.mjs - ?classfit: every road class's cars and band (low, high kW/t, drives), the
// events each moved car may enter at stock, and the cars in each event's pool. Run with and without
// CLASSFIT=1 and compare.
//   [CLASSFIT=1] node tools/scratch/n46-classfit.mjs
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'grassovals',
  'ownlimits']) process.env[name.toUpperCase()] = '1';
const { CAR_CLASSES, bandOfClass, classLabel } = await import('../../src/carclass.ts');
const { EVENTS, fitsBracket, poolOf, rawPoolOf } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const MOVED = ['lamburghini-countash', 'lamburghini-diabolo', 'lotuss-espree', 'jagwar-etype', 'aston-db5',
  'corolla-gr', 'citrone-ds3rx', 'renolt-cinqt2', 'cleo-rs200', 'renolt-meggarnrs', 'renolt-cleo5', 'ordi-aye1'];
console.log('==CLASSES');
for (const each of CAR_CLASSES.filter((one) => one.family === 'road')) {
  const band = bandOfClass(each);
  console.log(classLabel(each).padEnd(30), String(each.cars.length).padStart(3), 'cars | band', Math.round(band.low) + '-' + Math.round(band.high), 'kW/t', band.drives.join('/'));
}
console.log('==MOVED CARS: events open at stock');
const events = EVENTS.filter((event) => !event.coming && event.bands.length);
for (const id of MOVED) {
  const stock = stockLevels(id);
  console.log(id.padEnd(22), events.filter((event) => fitsBracket(event, id, stock)).map((event) => event.id).join(', '));
}
console.log('==EVENT POOLS (cars): raw / spread rule');
for (const event of events.filter((one) => one.rivals)) console.log(event.id.padEnd(26), rawPoolOf(event).length, poolOf(event).length);
