// classfitcheck.mjs - ?classfit: a season entered before it is finished with the car it was entered
// with (the old class is accepted while the season is under way), through a real save round trip;
// a season entered with it has the cars in their new classes. node tools/classfitcheck.mjs
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'cars26', 'cars27', 'newevents', 'mixrounds', 'classfit']) process.env[name.toUpperCase()] = '1';
const { EVENTS, fitsBracket, followOldSeasons } = await import('../src/story/events.ts');
const RUN = await import('../src/story/eventrun.ts');
const { newSave } = await import('../src/story/save.ts');
const { toEvents } = await import('../src/story/eventsave.ts');
const { classBeforeFit, carClassOf } = await import('../src/carclass.ts');
const { bandKeyOf } = await import('../src/story/eventladder.ts');
const { stockLevels } = await import('../src/carlevels.ts');
let failed = 0;
const check = (what, isOk, detail = '') => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!isOk) failed++;
};
const MOVED = ['renolt-cinqt2', 'corolla-gr', 'cleo-rs200', 'renolt-meggarnrs', 'citrone-ds3rx',
  'renolt-cleo5', 'ordi-aye1', 'lotuss-espree', 'jagwar-etype'];
const events = EVENTS.filter((each) => !each.coming && each.bands.length && each.rivals);
let tried = 0, bad = 0;
for (const carId of MOVED) {
  const old = classBeforeFit(carId), now = carClassOf(carId);
  if (!old || !now) continue;
  // an event of its old class that its new class is not in
  const event = events.find((each) => each.bands.includes(bandKeyOf(old))
    && !each.bands.includes(bandKeyOf(now)));
  if (!event) continue;
  tried++;
  const stock = stockLevels(carId);
  const save = newSave('realish');
  save.money = 1e6;
  save.rep = Math.max(500, event.rep);
  save.owned.push({ id: 'c1', carId, condition: 'good', levels: stock });
  followOldSeasons(() => false, () => false, (each) => RUN.isSeasonBeforeFit(save, each));
  const fresh = fitsBracket(event, carId, stock);
  // a season entered before the switch: paid, no flag, saved and loaded again
  save.events = { [event.id]: { season: 1, paid: true, dealt: event.rep, places: [], pts: [],
    best: [], bonus: false, rv: [] } };
  save.events = toEvents(JSON.parse(JSON.stringify(save.events)));
  const under = fitsBracket(event, carId, stock);
  save.events[event.id].places = event.venues.map(() => 3);
  const done = fitsBracket(event, carId, stock);
  RUN.takeEventFee(save, event);
  save.events = toEvents(JSON.parse(JSON.stringify(save.events)));
  const next = fitsBracket(event, carId, stock);
  const flagged = save.events[event.id].fit === true;
  if (fresh || !under || done || next || !flagged) {
    bad++;
    console.log('  BAD', carId, event.id, { fresh, under, done, next, flagged });
  }
}
followOldSeasons(() => false);
check('a season entered before ?classfit is finished with its car; the next has the new class',
  tried > 3 && !bad, tried + ' cars tried, ' + bad + ' bad');
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
