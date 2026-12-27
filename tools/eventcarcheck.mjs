// eventcarcheck.mjs - node test of which of your cars an event takes (src/story/eventcar.ts,
// ?damagelook): the damage shuts an event only when no whole car of yours suits it, and never hides
// the licence, the rep or the class. node tools/eventcarcheck.mjs
Object.assign(process.env, { STORYEVENTS: '1', STORYMONEY: '1', STORYBANK: '1', STORYHUB: '1',
  STORY: '1', STORYCOSTS: '1', DAMAGELOOK: '1' });
const C = await import('../src/story/eventcar.ts');
const S = await import('../src/story/save.ts');
const { EVENTS, fitsEvent } = await import('../src/story/events.ts');
const { gateRepOf } = await import('../src/story/eventladder.ts');
const { ROSTER } = await import('../src/cars.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const { FIX } = await import('../src/core/fixes.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const suited = (event) => ROSTER.filter((row) => stockLevels(row.id)
  && fitsEvent(event, row.id, stockLevels(row.id)));
const event = EVENTS.find((each) => each.bands.length && !each.coming && suited(each).length > 1);
const [first, second] = suited(event);
const wrong = ROSTER.find((row) => stockLevels(row.id)
  && !fitsEvent(event, row.id, stockLevels(row.id)));
const nameOf = (row) => row.name.toUpperCase();
/** A save holding the licence and the rep, with these cars ([row, owed]); the first is at home. */
const garage = (...cars) => {
  const save = S.newSave('game');
  save.licences = ['driving', 'ards'];
  save.rep = Math.max(event.rep, 5000);
  for (const [row, owed] of cars) {
    const car = S.addOwnedCar(save, row.id, 'good', stockLevels(row.id));
    if (owed) car.owed = owed;
  }
  return save;
};
const at = (save) => ({ why: C.shutReasonOf(event, save, save.owned[0]),
  swap: C.swapFor(event, save.owned[0], save.owned)?.carId });

console.log('event ' + event.id + ': ' + first.id + ', ' + second.id + '; wrong ' + wrong.id
  + '; gate ' + gateRepOf(garage()));
const oneOfTwo = at(garage([first, 500], [second, 0]));
check('one of two damaged: open, the whole one offered', oneOfTwo.why === ''
  && oneOfTwo.swap === second.id);
const both = at(garage([first, 500], [second, 300]));
check('both damaged: shut, naming the car at home, none offered', both.why === 'YOUR '
  + nameOf(first) + ' IS DAMAGED. REPAIR IT OR PICK ANOTHER.' && !both.swap, both.why);
const single = at(garage([first, 500]));
check('the only car damaged: repair it, no other to pick', single.why === 'YOUR ' + nameOf(first)
  + ' IS DAMAGED. REPAIR IT.' && !single.swap, single.why);
const spare = at(garage([first, 500], [wrong, 0]));
check('the other car whole but of the wrong class: shut by the damage', spare.why === 'YOUR '
  + nameOf(first) + ' IS DAMAGED. REPAIR IT OR PICK ANOTHER.' && !spare.swap);
const classOnly = garage([wrong, 500]);
check('a damaged car of the wrong class: open, no car suits (NO SUITABLE CAR)',
  at(classOnly).why === '' && !C.suitableCars(event, classOnly.owned).length);
const wrongHome = at(garage([wrong, 500], [second, 0]));
check('a damaged wrong car at home, a whole right one: the right one is offered',
  wrongHome.why === '' && wrongHome.swap === second.id);
const noLicence = garage([first, 500]);
noLicence.licences = [];
check('no licence: NEEDS LICENCE, not the damage', at(noLicence).why === 'NEEDS LICENCE');
// (the highest event of any licence: which licence has one above rep 0 hangs on other switches)
const later = EVENTS.filter((each) => !each.coming).sort((one, two) => two.rep - one.rep)[0];
const lowRep = garage([first, 500]);
lowRep.rep = 0;
const repWhy = C.shutReasonOf(later, lowRep, lowRep.owned[0]);
check('too little rep: the rep, not the damage', repWhy.startsWith('REP '), repWhy);
const mixed = garage([first, 500]);
mixed.rep = event.rep;
mixed.licences = ['driving', event.licence];
check('a type says the damage when a repair alone opens one of its events, the licence when not',
  C.groupReasonOf([event, later], mixed, mixed.owned[0]).startsWith('YOUR ')
  && C.groupReasonOf([event, later], noLicence, noLicence.owned[0]) === 'NEEDS LICENCE');
const other = EVENTS.find((each) => each.bands.length && !each.coming
  && !fitsEvent(each, first.id, stockLevels(first.id))
  && !fitsEvent(each, second.id, stockLevels(second.id)));
const groupOf = (save) => C.groupReasonOf([other, event], save, save.owned[0]);
check('a type with an event for another class: shut by the damage, open again with a whole car',
  groupOf(garage([first, 500])).startsWith('YOUR ') && groupOf(garage([first, 0])) === ''
  && groupOf(garage([first, 500], [second, 0])) === ''
  && C.groupReasonOf([other], garage([first, 500]), garage([first, 500]).owned[0]) === '');
check('no car at all: NEEDS A CAR', C.shutReasonOf(event, garage(), undefined) === 'NEEDS A CAR');
const trackDay = EVENTS.find((each) => each.kind === 'trackday'), mine = garage([wrong, 500],
  [first, 0]);
check('a track day takes any whole car', C.shutReasonOf(trackDay, mine, mine.owned[0]) === ''
  && C.swapFor(trackDay, mine.owned[0], mine.owned)?.carId === first.id
  && C.swapFor(trackDay, mine.owned[1], mine.owned) === undefined);
FIX.damagelook = false;
const off = at(garage([first, 500], [second, 0]));
check('switch off: CAR DAMAGED by the car at home, none offered', off.why === 'CAR DAMAGED'
  && !off.swap);
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
