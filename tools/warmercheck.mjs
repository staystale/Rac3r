// warmercheck.mjs - node test of the tyre warmer (?tyrewarmer): the lock, the buy through the bank,
// the heat set, the save and the save code (an old save and code load as before), the rep by event
// kind (an old save reads its results), which heat suits a tyre, the rivals' warmers by rank and
// seed. node tools/warmercheck.mjs
import * as Save from '../src/story/save.ts';
import * as Code from '../src/story/savecode.ts';
import * as Bank from '../src/story/bank.ts';
import * as Warm from '../src/story/warmer.ts';
import * as Kind from '../src/story/repbykind.ts';
import { hardnessOf } from '../src/story/represults.ts';
import { repAt } from '../src/story/streetrace.ts';
import { EVENTS } from '../src/story/events.ts';
import { hash2d } from '../src/core/random.ts';
import { TYRES, applyTyre } from '../src/cars.ts';

let bad = 0;
const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad++; };
const fresh = (rep, money) => ({ ...Save.newSave('game', ['driving']), rep, money, started: true });

check('locked below 100 rep, and at 100 with under 30 circuit rep',
  Warm.warmerStateOf(fresh(99, 5000)) === 'locked' && Warm.warmerStateOf(fresh(150, 5000)) === 'locked');
check('open at 200 rep', Warm.warmerStateOf(fresh(200, 5000)) === 'sale');
const lowOpen = { ...fresh(100, 5000), repBy: { circuit: 30 } };
check('open at 100 rep with 30 from circuits, not 29', Warm.warmerStateOf(lowOpen) === 'sale'
  && Warm.warmerStateOf({ ...lowOpen, repBy: { circuit: 29 } }) === 'locked'
  && Warm.warmerStateOf({ ...lowOpen, repBy: { rx: 90 } }) === 'locked');
const rich = fresh(250, 5000);
check('the buy: one payment line through the bank, set to WARM',
  Warm.buyWarmer(rich) && rich.money === 5000 - Warm.WARMER.price && rich.warmer === 60
  && rich.payments[0].amount === -Warm.WARMER.price && Warm.warmerStateOf(rich) === 'owned');
const hotBuy = fresh(250, 5000);
check('the buy can start at the heat that suits the tyres (HOT), a wrong heat falls to WARM',
  Warm.buyWarmer(hotBuy, 90) && hotBuy.warmer === 90
  && (() => { const odd = fresh(250, 5000); Warm.buyWarmer(odd, 75); return odd.warmer === 60; })());
check('not bought twice, nor when too dear, nor locked', !Warm.buyWarmer(rich)
  && !Warm.buyWarmer(fresh(250, 100)) && !Warm.buyWarmer(fresh(10, 9999)));
check('the heat is one of the three only', Warm.setWarmerHeat(rich, 90) && rich.warmer === 90
  && !Warm.setWarmerHeat(rich, 75) && rich.warmer === 90 && !Warm.setWarmerHeat(fresh(250, 0), 30));
const coded = Code.decodeSave(Code.encodeSave({ ...rich, repBy: { circuit: 41, hill: 7 } }));
check('the warmer and the rep by kind survive the save code', 'save' in coded
  && coded.save.warmer === 90 && coded.save.repBy.circuit === 41 && coded.save.repBy.hill === 7);
const mangled = Save.sanitise({ ...fresh(10, 0), warmer: 77, repBy: { 'BAD KEY': 5, hill: -4,
  rx: 'x', circuit: 12 } });
check('a bad heat and bad rep keys are dropped', mangled.warmer === undefined
  && JSON.stringify(mangled.repBy) === '{"hill":0,"rx":0,"circuit":12}');
const plain = fresh(40, 100);
check('an old save loads as before: no new field', !('warmer' in Save.sanitise(plain))
  && !('repBy' in Save.sanitise(plain)));
// the rep an old save's results add up to
const circuitEvent = EVENTS.find((each) => each.kind === 'circuit' && each.venues.length >= 2);
const field = circuitEvent.rivals + 1, hardness = hardnessOf(circuitEvent.rivals);
const old = { ...fresh(300, 0), events: { [circuitEvent.id]: { season: 1, paid: true, dealt: 0,
  places: [1, 3], pts: [0, 0], best: [1, 3], bonus: false, rv: [] } } };
const expected = repAt(1, field, hardness) + repAt(3, field, hardness);
check(`an old save reads its results: ${circuitEvent.id} P1 and P3 = ${expected} circuit rep`,
  Kind.repOfKind(old, 'circuit') === expected && Warm.circuitRepOf(old) === expected);
check('counted rep, once there is a count, is not read from the results again',
  Kind.repOfKind({ ...old, repBy: { circuit: 3 } }, 'circuit') === 3);
// which heat suits which tyre (the grip curve's best of the three)
const suit = (tyreId) => Warm.suitingHeat(applyTyre({ id: 'hatch-rwd' }, tyreId));
const wet = TYRES.find((each) => each.id === 'kum-wet');
check('road tyres want HOT 90, the rain tyre WARM 60', suit('pre-spun') === 90
  && applyTyre({ id: 'hatch-rwd' }, wet.id).tyre?.id === 'kum-wet'
  && Warm.suitingHeat({ tyreOpt: wet.opt, tyrePeak: wet.peak, tyreColdGrip: 0.86 }) === 60);
// the rivals: by rank, by seed, the same on a retry
check('no rookie or amateur has one, veterans and experts all',
  [0, 0.3, 0.99].every((draw) => !Warm.rivalHasWarmer('ROOKIE', draw)
    && !Warm.rivalHasWarmer('AMATEUR', draw) && Warm.rivalHasWarmer('VETERAN', draw)
    && Warm.rivalHasWarmer('EXPERT', draw)));
const draws = Array.from({ length: 400 }, (unused, slot) => hash2d(12345)(slot, 7));
const share = (rank) => draws.filter((draw) => Warm.rivalHasWarmer(rank, draw)).length / 400;
check(`the shares hold over many slots: SEMI-PRO ${share('SEMI-PRO').toFixed(2)}, PRO `
  + `${share('PRO').toFixed(2)}`, Math.abs(share('SEMI-PRO') - 0.5) < 0.08
  && Math.abs(share('PRO') - 0.8) < 0.08);
check('a retry meets the same draws', draws.every((draw, slot) => draw === hash2d(12345)(slot, 7)));
check('PROVIDED FOR ALL by the dealt rep: circuit, rx and folk at 900 yes, 899 no; hill and rally never',
  Warm.eventGivesWarmers('circuit', 900) && !Warm.eventGivesWarmers('circuit', 899)
  && Warm.eventGivesWarmers('rx', 900) && Warm.eventGivesWarmers('folk', 1200)
  && !Warm.eventGivesWarmers('hill', 1500) && !Warm.eventGivesWarmers('rally', 1500));
console.log('rivals by kind and rep: circuit at 100 rep', Warm.rivalsMayWarm('circuit', 100),
  '| circuit at 90', Warm.rivalsMayWarm('circuit', 90), '| hill at 900', Warm.rivalsMayWarm('hill', 900));
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
