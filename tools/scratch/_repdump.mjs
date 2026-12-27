// _repdump.mjs ROOT - the Story's rep numbers as one hash, from the src under ROOT: the same run on
// the code before ?repfloor and on this one (switch off) must print the same line.
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

for (const name of ['TICKETLOG', 'STORY', 'STORYMONEY', 'STORYCOSTS', 'STREETRACES', 'STORYEVENTS',
  'CAREERRAMP', 'REPLADDER']) process.env[name] ??= '1';
const from = (name) => import(pathToFileURL(resolve(process.argv[2], 'src', name + '.ts')).href);
const S = await from('story/save'), R = await from('story/runcosts');
const Q = await from('story/streetrace'), H = await from('story/highwayrun');
const E = await from('story/eventrun'), { EVENTS, lockReasonOf } = await from('story/events');
const L = await from('story/eventladder'), { nextHome } = await from('story/homes');
const { openEventsFor } = await from('story/suitsevent'), { stockLevels } = await from('carlevels');
const hash = createHash('sha256'), DAY = { hour: 12, isNight: false };
let lines = 0;
const add = (value) => { lines++; hash.update(JSON.stringify(value) + '\n'); };
for (const rep of [0, 1, 2, 5, 9, 20, 99, 100, 350, 700, 1200]) {
  const made = () => {
    const save = S.newSave('realish', ['driving']);
    Object.assign(save, { rep, money: 90000, done: ['tc5', 'hw-first'] });
    S.addOwnedCar(save, 'hatch-fwd', 'good', stockLevels('hatch-fwd'));
    return save;
  };
  add([nextHome(rep), L.gateRepOf(made()), EVENTS.map((each) => lockReasonOf(each, ['driving'],
    L.gateRepOf(made()))), openEventsFor('hatch-fwd', stockLevels('hatch-fwd'), ['driving'], rep)
    .map((each) => each.id)]);
  for (let slot = 0; slot < 30; slot++) {
    const at = (40 + slot) * H.OFFER_WINDOW_MS + 5, save = made();
    const runs = H.offersNow(at, save, DAY), races = Q.streetOffers(at, save, DAY);
    add([runs, races]);
    for (const [version, end, place, stars] of [[runs[0], 'busted', 0, 1 + slot % 3],
      [runs[0], 'finish', 0, 0], [races[0], 'finish', races[0].rivals + 1, 0],
      [races[0], 'finish', 1, 0], [races[0], 'crashout', 2, 0], [races[0], 'busted', 0, 2]]) {
      const run = made();
      const settled = R.acceptRun(run, version, { ...R.newLedger(), place, stars }, run.owned[0], end);
      add([settled, run, S.encodeSave(run)]);
    }
  }
  for (const event of EVENTS.filter((each) => !each.coming && each.rivals)) {
    for (const place of [0, 1, event.rivals + 1]) {
      const run = made();
      E.takeEventFee(run, event);
      add([E.payEvent(run, event, 0, place, []), S.encodeSave(run)]);
    }
  }
}
console.log('REPDUMP ' + lines + ' ' + hash.digest('hex'));
process.exit(0);
