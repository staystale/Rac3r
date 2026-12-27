// _repdump.mjs ROOT - the Story's rep numbers as one hash, from the src under ROOT: the same run on
// the code before ?repfloor and on this one (switch off) must print the same line.
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

for (const name of ['TICKETLOG', 'STORY', 'STORYMONEY', 'STORYCOSTS', 'STREETRACES', 'STORYEVENTS',
  'CAREERRAMP', 'REPLADDER']) process.env[name] ??= '1';
const from = (name) => import(pathToFileURL(resolve(process.argv[2], 'src', name + '.ts')).href);
// (the save code was in save.ts until 12-27)
const S = { ...await from('story/save'), ...await from('story/savecode').catch(() => ({})) };
const R = await from('story/runcosts');
const Q = await from('story/streetrace'), H = await from('story/highwayrun');
const E = await from('story/eventrun'), { EVENTS, lockReasonOf } = await from('story/events');
const L = await from('story/eventladder'), { nextHome } = await from('story/homes');
const { openEventsFor } = await from('story/suitsevent'), { stockLevels } = await from('carlevels');
const hash = createHash('sha256'), DAY = { hour: 12, isNight: false };
let lines = 0;
const add = (value) => { lines++; hash.update(JSON.stringify(value) + '\n'); };
add([S.newSave('game'), S.CODE_MAX, S.CODE_WHY_TEXT]);
// a rich save, wild fields and broken codes: the same save, code or refusal
const rich = S.sanitise({ v: 1, diff: 'rich', money: 4321, rep: 55, licences: ['driving', 'ards', 'x'],
  owned: ['hatch-fwd', { id: 'c9', carId: 'yawris-xp90', owed: 20, hurt: [0.2, 0, 0, 1], uses: 3 }],
  done: ['tc5', '<b>', 'hw-first'], loan: { term: 'long', borrowed: 900, owed: 700, share: 5, left: 9 },
  payments: [{ what: 'Repairs', amount: -20 }], card: { helmet: 1, visor: 2, day: 3 },
  tickets: ['b1.300.0.c.FIRST RUN'], market: { seed: 5, bought: [], saved: [] }, pick: 'hatch-fwd' });
const code = S.encodeSave(rich, { name: 'Ann Racer', raceNum: 42 });
for (const text of [code, code.toLowerCase(), code.slice(0, -9), code.replace('A', 'B'), '', 'R3S', 'x!',
  'R3SB1-0-0', 'R3S1-AAAA-' + S.checkOf('AAAA'), 'R3S1-' + 'A'.repeat(130000)]) {
  add([text.length, S.decodeSave(text)]);
}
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
