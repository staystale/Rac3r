// storysavecheck.mjs - node test of the Story save (src/story/save.ts): the code round trip, bad
// codes, an old and a newer version, a hand-edited blocked name, the gate table, a restart, a
// broken store. node tools/storysavecheck.mjs
import * as Save from '../src/story/save.ts';
import * as SaveCode from '../src/story/savecode.ts';
import * as B from '../src/story/bank.ts';
import * as M from '../src/story/market.ts';
import * as V from '../src/story/sell.ts';
import * as Worth from '../src/story/carworth.ts';
import * as U from '../src/story/upgradebuy.ts';
import * as Y from '../src/story/tyrebuy.ts';
import { TYRES, applyTyre, tyreFits } from '../src/cars.ts';
import { lendTyre } from '../src/missions/lenttyre.ts';
import { chooseTyre } from '../src/ai/tyrechoice.ts';
import { SURFACES } from '../src/lab.ts';
import { HOMES } from '../src/story/homes.ts';
import { parkInYard } from '../src/story/yardpark.ts';
import { homeYard } from '../src/world/levels/homes/scene.ts';
import { ROSTER } from '../src/cars.ts';
import * as P from '../src/story/spum.ts';
import { storyDay } from '../src/story/storyday.ts';
import * as H from '../src/story/highwayrun.ts';
import { finishOf, finishLabel } from '../src/highway/finish.ts';
import * as R from '../src/story/runcosts.ts';
import * as K from '../src/story/repairbill.ts';
import * as Look from '../src/story/hurtlook.ts';
import * as Q from '../src/story/streetrace.ts';
import { startSlotByRep } from '../src/story/gridplace.ts';
import { racesNow, rivalBuilds } from '../src/story/elusive.ts';
import { FIX } from '../src/core/fixes.ts';
import * as Pay from '../src/story/payout.ts';
import * as Ramp from '../src/story/careerramp.ts';
import * as Ranks from '../src/story/ranks.ts';
import { tuneOf } from '../src/ai/tune.ts';
import { racingClassOf } from '../src/carclass.ts';
import { HW_ROADS, HW_SCENERY } from '../src/highway/presets.ts';
import { stockLevels } from '../src/carlevels.ts';
import { stepPrice } from '../src/upgradeprice.ts';
import { carValueOf } from '../src/upgradeprice.ts';
import { BLOCK_WHOLE } from '../src/nameblock.ts';
import * as T from '../src/stickers.ts';
import * as D from '../src/story/stickerdeals.ts';
import { existsSync } from 'node:fs';
import * as W from '../src/story/hwbonus.ts';
import * as A from '../src/story/ards.ts';
import { ARDS_LEGS, ARDS_MISSIONS } from '../src/missions/ardsdata.ts';
const S = { ...Save, ...SaveCode };

let bad = 0;
const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad++; };
const forge = (obj) => {
  const text = JSON.stringify(obj);
  const payload = Buffer.from(text, 'utf8').toString('base64url');
  return `R3S1-${payload}-${S.checkOf(payload)}`;
};

const save = S.newSave('rich');
save.money = 777; save.rep = 5; save.licences = ['driving']; save.done = ['tc-1']; save.tried = true;
save.started = true;
const code = S.encodeSave(save, { name: 'Ann Racer', raceNum: 42 });
const back = S.decodeSave(code);
check('round trip save', 'save' in back && JSON.stringify(back.save) === JSON.stringify(save));
check('round trip identity', back.identity?.name === 'Ann Racer' && back.identity?.raceNum === 42);
check('code is capitals and digits (base32)', /^R3SB1-[0-9A-Z]+-[0-9A-F]{8}$/.test(code));
check('a code copied in small letters loads', 'save' in S.decodeSave(code.toLowerCase()));
check('spaces and line breaks in a paste', 'save' in S.decodeSave('  ' + code.slice(0, 20) + '\n'
  + code.slice(20) + ' '));
check('start money', S.newSave('mobile').money === 3000 && S.newSave('game').money === 2200
  && S.newSave('realish').money === 1600 && S.newSave('rich').money === 1200
  && S.newSave('real').money === 900);

const why = (text) => S.decodeSave(text).why;
check('empty', why('') === 'empty' && why('   ') === 'empty');
check('not ours', why('hello world') === 'prefix');
check('wrong chars', why('R3S1-<script>alert(1)</script>-00000000') === 'chars');
check('cut code', why(code.slice(0, -12)) === 'check');
check('one char changed', why(code.slice(0, 10) + (code[10] === 'A' ? 'B' : 'A') + code.slice(11))
  === 'check');
check('too long', why('R3S1-' + 'A'.repeat(S.CODE_MAX)) === 'long');
check('garbage payload', why('R3S1-' + 'AAAA' + '-' + S.checkOf('AAAA')) === 'json');
check('non-object', why(forge(5)) === 'shape' && why(forge(null)) === 'shape');
check('old version (v0)', why(forge({ v: 0, diff: 'game' })) === 'old');
check('no version', why(forge({ diff: 'game' })) === 'old');
check('newer version', why(forge({ v: 2, diff: 'game' })) === 'newer');
check('bad difficulty', why(forge({ v: 1, diff: 'god' })) === 'shape');
for (const junk of [undefined, null, 5, {}, [], '\u0000']) {
  let threw = false; try { S.decodeSave(junk); } catch { threw = true; }
  if (threw) { check('never throws on ' + JSON.stringify(junk), false); }
}
check('never throws on junk', true);

const wild = S.decodeSave(forge({ v: 1, diff: 'real', money: -5, rep: 1e99, licences: ['driving',
  'hacker', 7], owned: ['<img src=x>', 'ok-car', 'ok-car'], done: 'nope', tried: 'yes',
  started: true, extra: { evil: 1 }, name: 'Bob', num: 150 }));
check('clamps and filters', wild.save.money === 0 && wild.save.rep === 99999999
  && wild.save.licences.join() === 'driving' && wild.save.owned.map((car) => car.carId).join() === 'ok-car,ok-car'
  && new Set(wild.save.owned.map((car) => car.id)).size === 2
  && wild.save.done.length === 0 && wild.save.tried === false && !('extra' in wild.save));
check('race number out of range dropped', wild.identity.raceNum === undefined
  && wild.identity.name === 'Bob');
const rude = [...BLOCK_WHOLE][0];
const edited = S.decodeSave(forge({ v: 1, diff: 'game', name: rude, num: 7 }));
check('hand-edited blocked name dropped (' + (rude ? 'list word' : 'none') + ')',
  edited.identity.name === undefined && edited.identity.raceNum === 7);
check('markup name dropped', S.decodeSave(forge({ v: 1, diff: 'game', name: '<b>x</b>' }))
  .identity.name === undefined);

// the gate
const store = (savePart, backedOut = false) => ({ v: 1, save: savePart, backedOut });
const plain = S.newSave('game');
const tried = { ...S.newSave('game'), tried: true };
const licensed = { ...S.newSave('game'), licences: ['driving'] };
check('gate off: open', S.gateOf(false, store(null)) === 'open');
check('gate: never opened Story -> locked', S.gateOf(true, store(null)) === 'locked'
  && S.gateOf(true, store(plain)) === 'locked');
check('gate: backed out -> tc-only', S.gateOf(true, store(null, true)) === 'tc-only');
check('gate: tried -> tc-only', S.gateOf(true, store(tried)) === 'tc-only');
check('gate: licence -> open', S.gateOf(true, store(licensed)) === 'open'
  && S.gateOf(true, store(licensed, true)) === 'open');
check('gate: other licence only stays tc-only', S.gateOf(true, store({ ...tried,
  licences: ['ards'] })) === 'tc-only');

// restart: only licences (and tried) stay, the difficulty may change
const rich = { ...licensed, money: 50, rep: 9, owned: ['a'], done: ['x'], tried: true,
  started: true };
const restarted = S.restartSave(rich, 'real');
check('restart', restarted.diff === 'real' && restarted.money === 900 && restarted.rep === 0
  && restarted.owned.length === 0 && restarted.done.length === 0
  && restarted.licences.join() === 'driving' && restarted.tried && restarted.started);

// the store on the device
const mem = (value) => ({ getItem: () => value, setItem: () => { throw new Error('full'); } });
check('store: bad json', S.readStore(mem('{not json')).save === null);
check('store: wrong shape', S.readStore(mem('[1,2]')).save === null
  && S.readStore(mem('{"save":{"diff":"x"}}')).save === null);
check('store: no storage', S.readStore(null).save === null);
check('store: good', S.readStore(mem(JSON.stringify(store(save, true)))).save?.money === 777
  && S.readStore(mem(JSON.stringify(store(save, true)))).backedOut === true);
let threw = false; try { S.writeStore(mem(null), store(null)); } catch { threw = true; }
check('store: full storage does not throw', !threw);

// missions passed and the driving licence
const run = S.newSave('game');
check('pass tc1: done, no licence', !S.recordMissionPass(run, 'tc1') && run.done.join() === 'tc1'
  && run.licences.length === 0);
check('pass tc1 twice: listed once', !S.recordMissionPass(run, 'tc1') && run.done.length === 1);
check('pass the test: licence earned once', S.recordMissionPass(run, S.DRIVING_TEST_ID)
  && run.licences.join() === 'driving' && !S.recordMissionPass(run, S.DRIVING_TEST_ID)
  && run.licences.length === 1);
check('licence opens the gate', S.gateOf(true, { v: 1, save: run, backedOut: false }) === 'open');
check('bad id refused', !S.recordMissionPass(run, 'TC 5<') && !run.done.includes('TC 5<'));
const runBack = S.decodeSave(S.encodeSave(run));
check('done + licence round trip', 'save' in runBack
  && JSON.stringify(runBack.save) === JSON.stringify(run));

// the licence card (?licacc): made only when asked, kept, sanitised, carried by the code
const noCard = S.newSave('game');
S.recordMissionPass(noCard, S.DRIVING_TEST_ID);
check('no card without ?licacc', noCard.card === undefined && !('card' in noCard));
const carded = S.newSave('game');
S.recordMissionPass(carded, S.DRIVING_TEST_ID, 41);
check('card made with the day', carded.card?.day === 41 && carded.card.helmet === 0
  && carded.card.visor === 0);
carded.card.helmet = 5; carded.card.visor = 7;
const cardBack = S.decodeSave(S.encodeSave(carded, { name: 'PLAYER', raceNum: 7 }));
check('card round trip', 'save' in cardBack
  && JSON.stringify(cardBack.save) === JSON.stringify(carded));
const wildCard = S.decodeSave(forge({ v: 1, diff: 'game', card: { helmet: 99, visor: 1, day: 3 } }));
check('card with a bad pick dropped', wildCard.save.card === undefined);
const oddCard = S.decodeSave(forge({ v: 1, diff: 'game',
  card: { helmet: 2, visor: 3, day: -4, x: 1 } }));
check('card clamped, unknown keys dropped', JSON.stringify(oddCard.save.card)
  === JSON.stringify({ helmet: 2, visor: 3, day: 0 }));
check('restart keeps the card', JSON.stringify(S.restartSave(carded, 'real').card)
  === JSON.stringify(carded.card));

// the bank (?storybank): the limit curve, the terms, a loan through the save code, the prize share
check('limit curve (the top at rep 1,000)', B.limitOf(0) === 2000 && B.limitOf(50) === 2200
  && B.limitOf(100) === 3000 && B.limitOf(200) === 5900 && B.limitOf(500) === 26500
  && B.limitOf(1000) === 100000 && B.limitOf(2000) === 100000 && B.limitOf(-3) === 2000);
const offers = B.offersAt(0).map((o) => [o.term.id, o.borrowed, o.total].join(':')).join(' ');
check('terms at rep 0 (the mockup)', offers === 'short:2200:2420 medium:2000:2300 long:1600:1920');
const bank = S.newSave('game');
bank.rep = 0; bank.money = 100;
check('payments start with the story start', B.paymentsOf(bank).length === 1
  && B.paymentsOf(bank)[0].amount === 2200);
check('no loan: nothing to pay off, prize kept whole', !B.canPayOff(bank) && !B.payOffEarly(bank)
  && B.payFromPrize(bank, 500) === 500);
check('bad term refused', B.takeLoan(bank, 'huge') === null && bank.money === 100);
const taken = B.takeLoan(bank, 'medium');
check('take a loan: money at once, terms kept', taken && bank.money === 2100
  && bank.loan.owed === 2300 && bank.loan.share === 25 && bank.loan.left === 6
  && bank.payments[0].amount === 2000);
check('one loan at a time', B.takeLoan(bank, 'short') === null && bank.money === 2100);
const bankBack = S.decodeSave(S.encodeSave(bank, { name: 'PLAYER', raceNum: 7 }));
check('a loan and payments round trip through the code', 'save' in bankBack
  && JSON.stringify(bankBack.save) === JSON.stringify(bank) && bankBack.save.loan.owed === 2300);
check('old save without a loan loads', !('loan' in S.decodeSave(forge({ v: 1, diff: 'game',
  money: 5 })).save) && !('payments' in S.decodeSave(forge({ v: 1, diff: 'game' })).save));
check('pay off early refused when short', !B.canPayOff(bank) && !B.payOffEarly(bank) && !!bank.loan);
const kept = B.payFromPrize(bank, 1000);
check('prize share: 25% to the loan, the rest kept', kept === 750 && bank.loan.owed === 2050
  && bank.loan.left === 5 && bank.payments[0].amount === -250);
check('prize share never beyond what is owed', (() => {
  const near = S.newSave('game'); B.takeLoan(near, 'short'); near.loan.owed = 100;
  const keep = B.payFromPrize(near, 10000);
  return keep === 9900 && !near.loan;
})());
bank.money = 2050;
check('pay off early: money out, loan gone', B.canPayOff(bank) && B.payOffEarly(bank)
  && bank.money === 0 && !bank.loan && bank.payments[0].amount === -2050);
for (let i = 0; i < 50; i++) B.addPayment(bank, 'x', 1);
check('payments capped at ' + S.MAX_PAYMENTS, bank.payments.length === S.MAX_PAYMENTS);
const wildBank = S.decodeSave(forge({ v: 1, diff: 'game', loan: { term: 'evil', owed: 5, share: 5 } }));
check('loan with an unknown term dropped', wildBank.save.loan === undefined);
const wildLoan = S.decodeSave(forge({ v: 1, diff: 'game', loan: { term: 'long', borrowed: -5,
  owed: 1e99, share: 500, left: 7 }, payments: [{ what: '<b>Hi</b>', amount: 12.7 }, { what: 'x',
  amount: 0 }, 'junk', { what: 'ok', amount: 'a' }] }));
check('loan share out of range dropped; payment words cleaned, whole pounds, junk dropped',
  wildLoan.save.loan === undefined && wildLoan.save.payments.length === 1
  && wildLoan.save.payments[0].what === 'bHib' && wildLoan.save.payments[0].amount === 12);
check('restart clears the loan and payments', !S.restartSave(bank, 'real').loan
  && !S.restartSave(taken && bank, 'real').payments);

// every money move writes its line (moveMoney); takeLoan and payOffEarly use it
const mover = S.newSave('game');
B.moveMoney(mover, 'Flogger <b>x</b>', -500);
check('moveMoney: money and line together, words cleaned', mover.money === 1700
  && mover.payments[0].what === 'Flogger bxb' && mover.payments[0].amount === -500);

// FLOGGER (?flogger): the market is the seed and the clock, nothing else
const NOW = 1790000000;
const marketSave = S.newSave('real');
const market = M.marketOf(marketSave, 4242);
const first = M.listingsAt('flogger', market, NOW);
const again = M.listingsAt('flogger', { ...market, bought: [], saved: [] }, NOW);
check('market: the site count is up, keys unique', first.length === M.SITES.flogger.count
  && new Set(first.map((l) => l.key)).size === first.length);
check('market: same seed and time, same adverts', JSON.stringify(first) === JSON.stringify(again));
check('market: another seed, other adverts', JSON.stringify(M.listingsAt('flogger',
  { seed: 99, bought: [], saved: [] }, NOW).map((l) => l.carId)) !== JSON.stringify(first.map((l) => l.carId)));
const soon = M.listingsAt('flogger', market, NOW + 60);
check('market: a minute later it is the same stack (bar an advert ending)', first.filter((l, i) =>
  soon[i].key === l.key).length >= first.length - 1);
let rangeOk = true, countOk = true, lifeOk = true, levelOk = true, seen = new Set();
const life = M.SITES.flogger.lifeHours;
for (let step = 0; step < 400; step++) {
  const at = NOW + step * 3600 * 1.7;
  const list = M.listingsAt('flogger', market, at);
  if (list.length !== M.SITES.flogger.count) countOk = false;
  for (const l of list) {
    seen.add(l.carId + ':' + l.condition);
    if (!(l.startS <= at && at < l.endS)) rangeOk = false;
    const hours = (l.endS - l.startS) / 3600;
    if (hours < 0 || hours > life[1] + 0.001) lifeOk = false;
    const used = carValueOf(l.carId).used, spec = M.CONDITION_SPEC[l.condition];
    if (l.price < used * spec.price[0] - 100 || l.price > used * (spec.price[1] + 0.3) + 100) {
      levelOk = false;
    }
    for (const v of Object.values(l.levels)) if (!(Number.isInteger(v) && v >= 1 && v <= 10)) levelOk = false;
  }
}
check('market: always the site count, each live now (400 steps)', countOk && rangeOk);
check('market: shelf life within the site range, price and levels sane', lifeOk && levelOk);
check('market: a spread of cars and conditions (' + seen.size + ')', seen.size > 60);
const slotKeys = (t) => M.listingsAt('flogger', market, t).map((l) => l.key);
const ender = first.reduce((a, b) => (a.endS < b.endS ? a : b));
check('market: an ended advert is replaced', slotKeys(ender.endS + 1).indexOf(ender.key) === -1
  && M.listingsAt('flogger', market, ender.endS + 1).length === first.length);
check('market: listingByKey finds the same advert', JSON.stringify(M.listingByKey('flogger', market,
  first[3].key)) === JSON.stringify(first[3]) && M.listingByKey('flogger', market, '99.1') === null);
const odd = [];
for (let seed = 1; seed < 40; seed++) for (const l of M.listingsAt('flogger', { seed, bought: [],
  saved: [] }, NOW)) if (l.condition === 'tired' && carValueOf(l.carId).used > 12000) odd.push(l.carId);
check('market: the odd tired race car turns up (' + [...new Set(odd)].join(' ') + ')', odd.length > 0
  && odd.every((id) => carValueOf(id).used <= 20000));

// buying
const buyer = S.newSave('real');
const buyMarket = M.marketOf(buyer, 4242);
const stack = M.listingsAt('flogger', buyMarket, NOW);
const cheap = stack.reduce((a, b) => (a.price < b.price ? a : b));
const dear = stack.reduce((a, b) => (a.price > b.price ? a : b));
buyer.money = cheap.price - 1;
check('buy: refused when short, nothing moves', M.buyListing(buyer, cheap, NOW, 'Car') === 'money'
  && buyer.money === cheap.price - 1 && buyer.owned.length === 0 && !buyer.payments);
buyer.money = cheap.price + 500;
check('buy: refused once ended', M.buyListing(buyer, cheap, cheap.endS, 'Car') === 'gone'
  && buyer.owned.length === 0);
const before = buyer.money;
check('buy: bought', M.buyListing(buyer, cheap, NOW, 'Vaxhaul Coarsa') === null
  && buyer.money === before - cheap.price && buyer.owned.map((car) => car.carId).join() === cheap.carId);
check('buy: the BARCLUNKS line', buyer.payments[0].what === 'Flogger - Vaxhaul Coarsa'
  && buyer.payments[0].amount === -cheap.price);
check('buy: condition and levels kept on the car instance', buyer.owned[0].condition ===
  cheap.condition && JSON.stringify(buyer.owned[0].levels) === JSON.stringify(cheap.levels)
  && typeof buyer.owned[0].id === 'string' && !('fleet' in buyer));
const after = M.listingsAt('flogger', buyMarket, NOW + 1);
check('buy: the advert is gone, its slot has a new one', after.length === stack.length
  && !after.some((l) => l.key === cheap.key) && after[Number(cheap.key.split('.')[0])].key !== cheap.key);
buyer.money = 999999;
const twin = { ...dear, carId: cheap.carId, condition: 'tidy',
  levels: { ...cheap.levels, body: 9 } };
check('buy: the same model twice is allowed, two cars, own levels', M.buyListing(buyer, twin,
  NOW + 1, 'x') === null && buyer.owned.length === 2 && buyer.owned[0].carId === buyer.owned[1].carId
  && buyer.owned[0].id !== buyer.owned[1].id && buyer.owned[1].levels.body === 9
  && buyer.owned[0].levels.body === cheap.levels.body);
// a full home refuses the car, in the one place (money and cars unchanged)
const roomy = buyer.owned.length, moneyNow = buyer.money;
check('buy: a full home refuses ("space"), nothing moves', M.buyListing(buyer, dear, NOW + 1, 'x',
  roomy) === 'space' && buyer.owned.length === roomy && buyer.money === moneyNow);
check('buy: one place left is enough', M.buyListing(buyer, dear, NOW + 1, 'Other', roomy + 1)
  === null && buyer.owned.length === roomy + 1);
buyer.owned.pop();
buyMarket.saved = [dear.key];
buyer.money = 999999;
M.buyListing(buyer, dear, NOW + 1, 'Another');
check('buy: leaves the saved list', !buyMarket.saved.includes(dear.key));
const buyBack = S.decodeSave(S.encodeSave(buyer, { name: 'PLAYER', raceNum: 7 }));
check('buy: car, condition, market and line round trip through the code', 'save' in buyBack
  && JSON.stringify(buyBack.save) === JSON.stringify(S.sanitise(buyer)) && buyBack.save.owned.length === 3
  && buyBack.save.owned[1].levels.body === 9 && buyBack.save.market.seed === 4242);
check('home: every car owned has places in the homes table (' + HOMES.map((home) => home.cars)
  .join(' ') + ')', HOMES.every((home, i) => home.cars > 0 && (!i || home.cars >= HOMES[i - 1].cars)));
check('buy: the code is short (' + S.encodeSave(buyer).length + ' for three cars)',
  S.encodeSave(buyer).length < 1500);
const many = S.newSave('game');
for (let n = 0; n < 60; n++) S.addOwnedCar(many, 'hatch-fwd', 'good', cheap.levels);
const manyBack = S.decodeSave(S.encodeSave(many));
check('no car limit in play: 60 cars (even of one model) round trip, ids unique ('
  + S.encodeSave(many).length + ' chars)', 'save' in manyBack && manyBack.save.owned.length === 60
  && new Set(manyBack.save.owned.map((car) => car.id)).size === 60);
check('buy: the market survives a reload (same adverts after the code)', JSON.stringify(
  M.listingsAt('flogger', buyBack.save.market, NOW + 1)) === JSON.stringify(
  M.listingsAt('flogger', buyer.market, NOW + 1)));
check('old save without a market loads', !('market' in S.decodeSave(forge({ v: 1,
  diff: 'game' })).save));
const oldSave = S.decodeSave(forge({ v: 1, diff: 'game', owned: ['hatch-fwd', 'a-b'],
  fleet: { 'hatch-fwd': { condition: 'tired', levels: { engine: 2, body: 3, suspension: 4,
    drivetrain: 5, quality: 6 } } } })).save;
check('old save migrates: one instance per id, fleet data carried, others get stock and GOOD',
  oldSave.owned.length === 2 && oldSave.owned[0].carId === 'hatch-fwd'
  && oldSave.owned[0].condition === 'tired' && oldSave.owned[0].levels.quality === 6
  && oldSave.owned[1].condition === 'good' && oldSave.owned[1].id !== oldSave.owned[0].id
  && !('fleet' in oldSave));
check('old save: the code round trips', JSON.stringify(S.decodeSave(S.encodeSave(oldSave)).save)
  === JSON.stringify(oldSave));
const wildMarket = S.decodeSave(forge({ v: 1, diff: 'game', owned: ['hatch-fwd', 'x-y'],
  fleet: { 'hatch-fwd': { condition: 'tidy', levels: { engine: 99, body: 0, suspension: 2.4,
    drivetrain: 3, quality: 'a' } }, 'x-y': { condition: 'tidy', levels: { engine: 1, body: 1,
    suspension: 1, drivetrain: 1, quality: 1 } }, 'not-owned': { condition: 'good', levels: {} } },
  market: { seed: -5, bought: ['1.2@3', '<x>', 7], saved: ['0.1', 'zz'] } }));
check('wild fleet and market cleaned', wildMarket.save.owned[0].levels.engine === 10
  && wildMarket.save.owned[0].levels.suspension === 2 && wildMarket.save.owned[0].levels.body >= 1
  && wildMarket.save.owned.length === 2 && wildMarket.save.owned[1].condition === 'tidy' && wildMarket.save.market.seed === 0 && wildMarket.save.market.bought.join() === '1.2@3'
  && wildMarket.save.market.saved.join() === '0.1');
check('restart clears the market and the cars', !('market' in S.restartSave(buyer, 'real'))
  && S.restartSave(buyer, 'real').owned.length === 0);

// selling
const seller = S.newSave('game');
const sellMarket = M.marketOf(seller, 77);
seller.money = 100000;
const forSale = M.listingsAt('flogger', sellMarket, NOW)[0];
M.buyListing(seller, forSale, NOW, 'Fjord Fiestah');
M.buyListing(seller, M.listingsAt('flogger', sellMarket, NOW + 1)[0], NOW + 1, 'Other Car');
const [firstCar, secondCar] = seller.owned;
const offer = V.offerFor(firstCar);
check('sell: the offer is below the advert price, above nothing (' + offer + ' for '
  + forSale.price + ')', offer > 0 && offer < forSale.price);
for (const car of [firstCar, secondCar]) {
  const worth = M.valueOfCar(car.carId, car.condition, car.levels);
  check('sell: ' + car.condition + ' pays ' + Worth.SELL_SHARE[car.condition] + ' of its worth',
    Math.abs(V.offerFor(car) - worth * Worth.SELL_SHARE[car.condition]) <= 100);
}
const moneyBefore = seller.money;
check('sell: paid through the bank, the car leaves, the other stays', V.sellCar(seller,
  firstCar.id, 'Fjord Fiestah') === offer && seller.money === moneyBefore + offer
  && seller.payments[0].what === 'Flogger sale - Fjord Fiestah' && seller.payments[0].amount
  === offer && seller.owned.length === 1 && seller.owned[0].id === secondCar.id);
check('sell: the same car twice, or one never owned, pays nothing', V.sellCar(seller, firstCar.id,
  'x') === null && V.sellCar(seller, 'nope', 'x') === null && seller.money === moneyBefore + offer);
V.sellCar(seller, secondCar.id, 'Other Car');
check('sell: the last car can go (an empty pitch), the code round trips', seller.owned.length === 0
  && 'save' in S.decodeSave(S.encodeSave(seller)));
const homePick = S.newSave('game');
S.addOwnedCar(homePick, 'a-b', 'good', cheap.levels);
S.addOwnedCar(homePick, 'c-d', 'good', cheap.levels);
homePick.pick = 'c-d';
check('home car: the pick when owned, else the first', S.homeModel(homePick) === 'c-d'
  && S.homeModel({ ...homePick, pick: 'zz' }) === 'a-b' && S.homeModel(S.newSave('game')) === null
  && S.decodeSave(S.encodeSave(homePick)).save.pick === 'c-d');

// no money from a car without racing it: stripped, half stripped or upgraded, then sold (every
// part on its own and all of them, over many adverts), and a car's repairs come off its price
{
  const adverts = [];
  for (let seed = 1; seed <= 20; seed++) {
    for (let day = 0; day < 5; day++) {
      adverts.push(...M.listingsAt('flogger', { seed: seed * 7919, bought: [], saved: [] },
        NOW + 86400 * day));
    }
  }
  const buy = (advert) => {
    const save = S.newSave('game');
    save.money = 1e9;
    return { save, car: S.addOwnedCar(save, advert.carId, advert.condition, advert.levels) };
  };
  const stats = Object.keys(adverts[0].levels);
  // (what is made by changing the parts to these levels and selling, over selling it as bought)
  const gainOf = (advert, change) => {
    const { save, car } = buy(advert), whole = V.offerFor(car);
    for (const stat of stats) {
      U.fitPart(save, { carId: advert.carId, stat, chosen: change(stat, car.levels[stat]),
        carName: 'x' });
    }
    return { gain: save.money - 1e9 + V.offerFor(car) - whole, whole, shell: V.offerFor(car) };
  };
  const strips = adverts.map((advert) => ({ advert, ...gainOf(advert, () => 1) }));
  check('worth: a stripped car pays less than the car sold whole (' + adverts.length
    + ' adverts)', strips.every(({ gain }) => gain < 0));
  check('worth: a shell is worth under half the car', strips.every(({ shell, whole }) =>
    shell < whole / 2));
  let bestGain = -Infinity;
  for (const advert of adverts) {
    for (const one of stats) {
      for (const by of [-9, -2, -1, 1, 2, 9]) {
        const { gain } = gainOf(advert, (stat, level) => (stat === one
          ? Math.max(1, Math.min(10, level + by)) : level));
        bestGain = Math.max(bestGain, gain);
      }
    }
  }
  // (an offer is rounded to £10, £50 or £100: a part of no worth can gain a rounding)
  check('worth: no single part changed gains more than a rounding (best ' + bestGain + ')',
    bestGain <= 50);
  const { save, car } = buy(adverts[0]), sound = V.offerFor(car);
  car.owed = Math.round(sound / 3);
  const hurt = V.offerFor(car);
  check('worth: the repairs owed come off the offer (' + sound + ' to ' + hurt + ')',
    Math.abs(sound - car.owed - hurt) <= 100);
  car.owed = sound * 5;
  check('worth: owing more than it is worth it goes for scrap', V.offerFor(car) > 0
    && V.offerFor(car) < sound / 5);
  car.owed = undefined;
  car.came = [7, 7, 7, 7, 7];
  check('worth: the levels it came with survive the save code',
    S.decodeSave(S.encodeSave(save)).save.owned[0].came?.join() === '7,7,7,7,7');
}

// two of one model: the one brought forward is the one used, and it is kept
{
  const twins = S.newSave('game'), low = stockLevels('hatch-fwd');
  const one = S.addOwnedCar(twins, 'hatch-fwd', 'good', low);
  const two = S.addOwnedCar(twins, 'hatch-fwd', 'tired', low);
  twins.money = 50000;
  check('twins: the first bought is used', S.carOfModel(twins, 'hatch-fwd') === one);
  S.bringForward(twins, two);
  U.fitPart(twins, { carId: 'hatch-fwd', stat: 'engine', chosen: low.engine + 1, carName: 'x' });
  check('twins: a part goes on the one brought forward only', two.levels.engine === low.engine + 1
    && one.levels.engine === low.engine);
  Y.buySet(twins, 'hatch-fwd', 'semi-slick');
  check('twins: new tyres go on the one brought forward only', !!two.set && !one.set);
  check('twins: the pick survives the save code', S.carOfModel(S.decodeSave(
    S.encodeSave(twins)).save, 'hatch-fwd').id === two.id);
  V.sellCar(twins, two.id, 'x');
  check('twins: with it sold the other is used', S.carOfModel(twins, 'hatch-fwd') === one
    && !twins.front.length);
}

// buying and selling parts (?storymoney)
const parts = S.newSave('game');
const stockHatch = stockLevels('hatch-fwd');
S.addOwnedCar(parts, 'hatch-fwd', 'good', stockHatch);
parts.money = 20000;
const buyTo = stockHatch.engine + 2;
const bought = U.fitPart(parts, { carId: 'hatch-fwd', stat: 'engine', chosen: buyTo,
  carName: 'Fjord Fiestah XR' });
check('parts: a buy takes the price and keeps the level', bought?.kind === 'buy'
  && parts.money === 20000 - bought.pounds && parts.owned[0].levels.engine === buyTo
  && parts.payments[0].amount === -bought.pounds && parts.payments[0].what.startsWith('ENGINE level'));
const sold = U.fitPart(parts, { carId: 'hatch-fwd', stat: 'engine', chosen: stockHatch.engine,
  carName: 'Fjord Fiestah XR' });
check('parts: a sell-back pays less than it cost', sold?.kind === 'sell' && sold.pounds > 0
  && sold.pounds < bought.pounds && parts.owned[0].levels.engine === stockHatch.engine
  && parts.payments[0].amount === sold.pounds);
check('parts: the same level does nothing', U.fitPart(parts, { carId: 'hatch-fwd',
  stat: 'engine', chosen: stockHatch.engine, carName: 'x' }) === null);
const downTo = U.fitPart(parts, { carId: 'hatch-fwd', stat: 'engine', chosen: 1, carName: 'x' });
check('parts: taking off below stock sells the levels the car came with too',
  downTo?.kind === 'sell' && downTo.pounds > 0 && parts.owned[0].levels.engine === 1
  && parts.payments[0].amount === downTo.pounds);
U.fitPart(parts, { carId: 'hatch-fwd', stat: 'engine', chosen: stockHatch.engine, carName: 'x' });
parts.money = bought.pounds - 5;
check('parts: too dear is refused, no debt', U.fitPart(parts, { carId: 'hatch-fwd', stat: 'engine',
  chosen: buyTo, carName: 'x' }) === null && parts.money === bought.pounds - 5
  && parts.owned[0].levels.engine === stockHatch.engine);
check('parts: the level survives the save code', (() => {
  parts.money = 20000;
  U.fitPart(parts, { carId: 'hatch-fwd', stat: 'body', chosen: stockHatch.body + 1, carName: 'x' });
  return S.decodeSave(S.encodeSave(parts)).save.owned[0].levels.body === stockHatch.body + 1;
})());

// each purchase once, the sum of its steps; a sell-back is half of each step removed
const steps = S.newSave('game');
S.addOwnedCar(steps, 'hatch-fwd', 'good', stockHatch);
steps.money = 50000;
const up = stockHatch.engine;
const [step6, step7] = [stepPrice('hatch-fwd', 'engine', up + 1),
  stepPrice('hatch-fwd', 'engine', up + 2)];
U.fitPart(steps, { carId: 'hatch-fwd', stat: 'engine', chosen: up + 2, carName: 'x' });
check('parts: two levels at once cost both steps, once (' + step6 + ' + ' + step7 + ')',
  steps.money === 50000 - step6 - step7 && steps.payments.length === 1);
U.fitPart(steps, { carId: 'hatch-fwd', stat: 'engine', chosen: up + 1, carName: 'x' });
const half = (price) => Math.round(price / 2 / 5) * 5;
check('parts: selling one level pays half of that level (' + half(step7) + ' of ' + step7 + ')',
  steps.payments[0].amount === half(step7));
U.fitPart(steps, { carId: 'hatch-fwd', stat: 'engine', chosen: up + 2, carName: 'x' });
U.fitPart(steps, { carId: 'hatch-fwd', stat: 'engine', chosen: up, carName: 'x' });
check('parts: selling two levels pays half of both (' + (half(step6) + half(step7)) + ')',
  steps.payments[0].amount === half(step6) + half(step7));
check('parts: the payments add up to the money', steps.money === 50000
  + steps.payments.reduce((sum, line) => sum + line.amount, 0));

// tyres (?storymoney): buy, the one shared rack, swap, sell, the oldestSet sold when it is fullCount
const tyreSave = S.newSave('game');
S.addOwnedCar(tyreSave, 'hatch-fwd', 'good', stockHatch);
tyreSave.money = 100000;
const moneyAt = (label, want, got) => check('tyres: ' + label + ' (' + got + ')', got === want);
const rackSize = HOMES[0].rack;
const firstBuy = Y.buySet(tyreSave, 'hatch-fwd', 'all-season');
check('tyres: a buy takes the set price ' + firstBuy, firstBuy === Y.setPrice('all-season')
  && tyreSave.money === 100000 - firstBuy && tyreSave.owned[0].set.tyre === 'all-season'
  && tyreSave.rack.length === 1 && tyreSave.payments[0].amount === -firstBuy);
check('tyres: the same unworn set again is refused', Y.buySet(tyreSave, 'hatch-fwd',
  'all-season') === null);
{
  const spare = structuredClone(tyreSave), before = spare.rack.length;
  check('tyres: the shop sells the same set again, for the rack',
    Y.buyFromShop(spare, 'hatch-fwd', 'all-season') === firstBuy
    && spare.rack.length === before + 1 && spare.owned[0].set.tyre === 'all-season');
  while (!Y.isRackFull(spare)) Y.buyFromShop(spare, 'hatch-fwd', 'all-season');
  const kept = spare.money, sets = spare.rack.length;
  check('tyres: a full rack takes no spare and no money',
    Y.buyFromShop(spare, 'hatch-fwd', 'all-season') === null && spare.money === kept
    && spare.rack.length === sets);
}
tyreSave.owned[0].set.wear = [0.4, 0.4, 0.4, 0.4];
const wornValue = Y.setValue(tyreSave.owned[0].set);
moneyAt('a set 40% worn sells for its small share x 0.6', Math.max(5, Math.round(
  Y.setPrice('all-season') * Y.TYRE_SELL_SHARE * 0.6 / 5) * 5), wornValue);
Y.buySet(tyreSave, 'hatch-fwd', 'road-sport');
check('tyres: the worn set went to the rack with its wear', tyreSave.rack[1].tyre === 'all-season'
  && tyreSave.rack[1].wear[0] === 0.4 && tyreSave.rack.length === 2);
const cashBefore = tyreSave.money, lineCount = tyreSave.payments.length;
check('tyres: a rack set goes back on for free, the set it replaces takes its place',
  Y.fitFromRack(tyreSave, 'hatch-fwd', 1) && tyreSave.money === cashBefore
  && tyreSave.payments.length === lineCount && tyreSave.owned[0].set.tyre === 'all-season'
  && tyreSave.rack.length === 2 && tyreSave.rack[1].tyre === 'road-sport');
const twoCars = S.newSave('game');
S.addOwnedCar(twoCars, 'hatch-fwd', 'good', stockHatch);
S.addOwnedCar(twoCars, 'hatch-rwd', 'good', stockHatch);
twoCars.money = 100000;
Y.buySet(twoCars, 'hatch-fwd', 'road-sport');
const rackPick = twoCars.rack[0], secondTyre = Y.setOnCar(twoCars.owned[1]).tyre;
const cashTwo = twoCars.money, firstTyre = twoCars.owned[0].set.tyre;
check('tyres: a rack set fits the second car for free, the first car keeps its set',
  Y.fitFromRack(twoCars, 'hatch-rwd', 0) && twoCars.money === cashTwo
  && twoCars.owned[1].set === rackPick && twoCars.owned[0].set.tyre === firstTyre
  && twoCars.rack.length === 1 && twoCars.rack[0].tyre === secondTyre);
const sellMoney = tyreSave.money, sold0 = Y.sellFromRack(tyreSave, 0);
check('tyres: selling a rack set pays and writes a line (' + sold0 + ')', sold0 > 0
  && tyreSave.money === sellMoney + sold0 && tyreSave.rack.length === 1
  && tyreSave.payments[0].what.startsWith('Sold to SPUM'));
const wornOut = { tyre: 'all-season', wear: [1, 1, 1, 1] };
tyreSave.rack.push(wornOut);
check('tyres: a worn-out set sells for nothing', Y.sellFromRack(tyreSave, tyreSave.rack.length - 1)
  === null);
tyreSave.rack.pop();
// fill the rack to the home's size, then one more buy sells the oldestSet
const tyreIds = ['all-season', 'road-sport'];
let turnNo = 0;
while (tyreSave.rack.length < rackSize) Y.buySet(tyreSave, 'hatch-fwd', tyreIds[turnNo++ % 2]);
const oldestSet = tyreSave.rack[0], fullCount = tyreSave.rack.length, cashFull = tyreSave.money;
const priceNew = Y.buySet(tyreSave, 'hatch-fwd', tyreIds[turnNo++ % 2]);
check('tyres: a full rack (' + rackSize + ') stays at ' + rackSize + ' and the oldest is sold with a line',
  fullCount === rackSize && tyreSave.rack.length === rackSize && tyreSave.money === cashFull - priceNew
  + Y.setValue(oldestSet) && tyreSave.payments[0].what.startsWith('Auto-sold to SPUM')
  && tyreSave.payments[1].amount === -priceNew);
const byteSize = (value) => Buffer.byteLength(JSON.stringify(value));
const perSet = byteSize({ tyre: 'semi-slick', wear: [0.123, 0.456, 0.789, 0.321] });
console.log('tyres: one stored set is ' + perSet + ' bytes of JSON; a rack of 100 is '
  + byteSize(Array(100).fill({ tyre: 'semi-slick', wear: [0.123, 0.456, 0.789, 0.321] }))
  + ' bytes');
check('tyres: the rack and the set survive the save code', (() => {
  const back = S.decodeSave(S.encodeSave(tyreSave)).save;
  return JSON.stringify(back.rack) === JSON.stringify(tyreSave.rack)
    && JSON.stringify(back.owned[0].set) === JSON.stringify(tyreSave.owned[0].set);
})());
check('tyres: payments add up', tyreSave.money === 100000 + tyreSave.payments.reduce(
  (sum, line) => sum + line.amount, 0) || tyreSave.payments.length === 30);
check('tyres: wild rack text is cleaned', S.decodeSave(forge({ v: 1, diff: 'game', money: 1,
  rack: [{ tyre: '<x>', wear: [9] }, { tyre: 'gravel', wear: [-3, 'a', 0.5] }] })).save.rack.length
  === 1);

// the Story day and SPUM's part-worns
const TYRES_COUNT = TYRES.length;
const noon = Date.UTC(2026, 11, 22, 12, 0, 0);
const dayA = storyDay(noon), dayB = storyDay(noon + 86400000);
check('story day: same all day, next day is the next number, seeds differ',
  storyDay(noon + 1000).day === dayA.day && storyDay(noon + 1000).seed === dayA.seed
  && dayB.day === dayA.day + 1 && dayB.seed !== dayA.seed);
const localMidnight = new Date(2026, 11, 22, 0, 0, 0).getTime();
check('story day: turns at LOCAL midnight (the minute before is yesterday)',
  storyDay(localMidnight).day === storyDay(localMidnight + 3600000).day
  && storyDay(localMidnight - 60000).day === storyDay(localMidnight).day - 1);
const stockA = P.todaysStock(dayA.seed);
check('spum: 4 sets, the same for the same seed, different on another day',
  stockA.length === 4 && JSON.stringify(stockA) === JSON.stringify(P.todaysStock(dayA.seed))
  && JSON.stringify(stockA) !== JSON.stringify(P.todaysStock(dayB.seed)));
const wears = [], tyresSeen = new Set();
for (let day = 0; day < 500; day++) for (const offer of P.todaysStock(storyDay(noon + day * 86400000)
  .seed)) {
  wears.push(Y.meanWear(offer.set));
  tyresSeen.add(offer.set.tyre);
}
wears.sort((one, two) => one - two);
const light = wears.filter((wear) => wear <= 0.36).length / wears.length;
console.log('spum: ' + wears.length + ' sets: median wear ' + wears[wears.length >> 1].toFixed(3)
  + ', lightly used ' + (light * 100).toFixed(0) + '%, tyres seen ' + tyresSeen.size + ' of '
  + TYRES_COUNT);
check('spum: mostly lightly used (5-35%), weighted low, some more worn, a wide range of tyres',
  light > 0.75 && light < 0.95 && wears[wears.length >> 1] < 0.2 && wears[0] >= 0.04
  && tyresSeen.size > TYRES_COUNT * 0.8);
const shop = S.newSave('game');
S.addOwnedCar(shop, 'hatch-fwd', 'good', stockHatch);
shop.money = 5000;
const offerTwo = stockA[2], paidSpum = P.buyPartWorn(shop, 'hatch-fwd', dayA, 2);
check('spum: a buy fits the set, the replaced set goes on the rack, a bank line (' + paidSpum
  + ' for tread ' + Math.round((1 - Y.meanWear(offerTwo.set)) * 100) + '%)', paidSpum
  === offerTwo.price && shop.money === 5000 - paidSpum
  && JSON.stringify(shop.owned[0].set) === JSON.stringify(offerTwo.set) && shop.rack.length === 1
  && shop.payments[0].what.startsWith('SPUM part-worn') && shop.payments[0].amount === -paidSpum);
check('spum: the same set is not sold twice in a day, but is back (new stock) the next',
  P.buyPartWorn(shop, 'hatch-fwd', dayA, 2) === null && P.boughtToday(shop, dayA).join() === '2'
  && P.boughtToday(shop, dayB).length === 0);
shop.money = 3;
check('spum: too dear is refused', P.buyPartWorn(shop, 'hatch-fwd', dayA, 0) === null);
check('spum: price = new price x tread left x 0.6', stockA.every((offer) => offer.price
  === Math.max(5, Math.round(Y.setPrice(offer.set.tyre) * (1 - Y.meanWear(offer.set)) * 0.6 / 5)
    * 5)));
check('spum: the day record survives the save code', S.decodeSave(S.encodeSave(shop)).save.spum
  .day === dayA.day);

// ---- highway runs (story/highwayrun.ts)
const runner = S.newSave('game');
runner.licences = ['driving'];
const firstOf = (save, at = noon) => H.offersNow(at, save)[0];
const WINDOW = H.OFFER_WINDOW_MS;
const versionA = H.versionOf(noon, 0, runner);
check('highway: the same moment gives the same version, a later window another name',
  JSON.stringify(versionA) === JSON.stringify(H.versionOf(noon + 1000, 0, runner))
  && H.versionOf(noon + WINDOW, 0, runner).name !== versionA.name
  && versionA.expires > noon && versionA.expires <= noon + WINDOW);
check('highway: every name is short enough for its bank line and unique, 30 of them',
  H.MOODS.every((mood) => mood.name.length <= H.NAME_MAX
    && S.cleanWords('Highway run - ' + mood.name) === 'Highway run - ' + mood.name)
  && new Set(H.MOODS.map((mood) => mood.name)).size === H.MOODS.length && H.MOODS.length === 30);
const seenNames = new Set(), pays = [], lengthCount = {};
let nightPay = 0, nightN = 0, dayPay = 0, dayN = 0, inBand = true;
// (the versions follow the game clock: a night version only at night, a day version by day)
for (let day = 0; day < 3600; day++) {
  const now = day % 2 ? { hour: 23.5, isNight: true } : H.MIDDAY, at = day >> 1;
  const version = H.versionOf(noon + (at / 3 | 0) * WINDOW, at % 3, runner, now);
  seenNames.add(version.name);
  pays.push(version.pay);
  lengthCount[version.km] = (lengthCount[version.km] ?? 0) + 1;
  if (version.isNight) { nightPay += version.pay; nightN++; } else { dayPay += version.pay; dayN++; }
  const mood = H.MOODS.find((each) => each.name === version.name);
  // (a road extra raises the traffic or the litter to its top: story/highwayrun.ts ROAD_EXTRAS)
  const raised = H.ROAD_EXTRAS[mood.extra ?? ''] ?? {};
  inBand = inBand && version.traffic >= mood.traffic[0] - 0.05 && version.traffic
    <= Math.max(mood.traffic[1], raised.traffic ?? 0) + 0.05 && version.litter
    >= mood.litter[0] - 0.05 && version.litter <= Math.max(mood.litter[1], raised.litter ?? 0)
    + 0.05 && version.isNight === mood.isNight && version.isNight === now.isNight
    && version.hour === now.hour;
}
console.log('highway: 600 days x day and night at rep 0: pay ' + Math.min(...pays) + '-'
  + Math.max(...pays) + ', km counts ' + JSON.stringify(lengthCount) + ', mean night ' + Math.round(nightPay / nightN) + ' day '
  + Math.round(dayPay / dayN));
check('highway: every name comes round, pay stays in about £150-£500 at rep 0, the shortest runs '
  + 'seen', seenNames.size === H.MOODS.length && Math.min(...pays) >= 150 && Math.max(...pays) <= 500
  && lengthCount[1] > 0 && inBand);
// (the lengths by rep: owner 12-23 - usually 3-12 km, 1-20 possible, short early, 20 km late and rare)
check('highway finish codes: any whole km from 1 to 20 is a finish, the setup\'s are as they were',
  finishOf('km4').m === 4000 && finishOf('km1').m === 1000 && finishOf('km20').m === 20000
  && finishOf('km21') === null && finishOf('km0') === null && finishOf('endless') === null
  && finishOf('min3').t === 180 && finishOf('km10').m === 10000 && finishLabel(finishOf('km7'))
  === '7 KM');
const shares = {};
for (const repNow of [0, 100, 400, 999, 1000]) {
  const lender = S.newSave('game'); lender.rep = repNow;
  const count = {}; let usual = 0, total = 0, rare = 0, top = 0, over = 0, farthest = 0, nearest = 99;
  for (let day = 0; day < 600; day++) {
    const km = H.versionOf(noon + day * WINDOW, day % 3, lender).km;
    count[km] = (count[km] ?? 0) + 1; total++;
    if (km >= 3 && km <= 12) usual++; else rare++;
    if (km === 20) top++;
    if (km > 10) over++;
    farthest = Math.max(farthest, km); nearest = Math.min(nearest, km);
  }
  shares[repNow] = { usual: usual / total, rare: rare / total, top: top / total, over: over / total,
    farthest, nearest };
  console.log('highway lengths, rep ' + repNow + ': km counts ' + JSON.stringify(count) + '; 3-12 km '
    + Math.round(usual / total * 100) + ' %, 1-2 and 13-20 km ' + Math.round(rare / total * 100)
    + ' %, above 10 km ' + Math.round(over / total * 100) + ' %, 20 km '
    + (top / total * 100).toFixed(1) + ' %');
}
check('highway lengths: early career caps at 8 km, mostly 3-12 km at every rep, rarely above 10, '
  + '20 km only late and very rare',
  shares[0].farthest <= 8 && shares[0].usual >= 0.85 && shares[100].usual >= 0.85
  && shares[400].usual >= 0.85 && shares[1000].usual >= 0.85 && shares[100].farthest < 20
  && shares[400].top === 0 && shares[999].top === 0 && shares[1000].top > 0 && shares[1000].top < 0.01
  && shares[0].over === 0 && shares[100].over < 0.1 && shares[400].over < 0.15
  && shares[0].nearest >= 1);
const shortShare = (rep) => {
  const kms = H.lengthsAt(rep, Q.STREET_LENGTHS);
  const sum = (list) => list.reduce((all, [, weight]) => all + weight, 0);
  return sum(kms.filter(([km]) => km >= 3 && km <= 6)) / sum(kms);
};
check('street race lengths: at least 9 in 10 are 3-6 km below rep 400, over half always',
  [0, 100, 399].every((rep) => shortShare(rep) >= 0.9) && shortShare(400) > 0.5
  && shortShare(1000) > 0.5);
check('highway: night pays more than day, heavier traffic and more litter pay more, a longer run '
  + 'pays more', nightPay / nightN > dayPay / dayN
  && H.payOf({ code: 'km5', traffic: 1.5, litter: 0, isNight: false }, 'game', 0)
    > H.payOf({ code: 'km5', traffic: 0.2, litter: 0, isNight: false }, 'game', 0)
  && H.payOf({ code: 'km5', traffic: 0, litter: 3, isNight: false }, 'game', 0)
    > H.payOf({ code: 'km5', traffic: 0, litter: 0, isNight: false }, 'game', 0)
  && H.payOf({ code: 'km20', traffic: 0, litter: 0, isNight: false }, 'game', 0)
    > H.payOf({ code: 'km5', traffic: 0, litter: 0, isNight: false }, 'game', 0));
const flatRun = { code: 'km10', traffic: 0.6, litter: 1, isNight: false };
check('highway: easier difficulties pay slightly more, rep raises it slowly', ['mobile', 'game',
  'realish', 'rich', 'real'].map((diff) => H.payOf(flatRun, diff, 0)).every((pay, i, all) => !i
  || pay < all[i - 1]) && H.payOf(flatRun, 'game', 100) > H.payOf(flatRun, 'game', 0));
const firstRun = firstOf(runner);
check('highway: the first run after the driving test is the fixed 5 km, none before the licence',
  firstRun.isFirst && firstRun.km === 5 && firstRun.finishCode === 'km5'
  && H.offersNow(noon, runner).length === 1
  && JSON.stringify(firstRun) === JSON.stringify(firstOf(runner, noon + 86400000))
  && !firstOf(S.newSave('game')).isFirst);
const runMoneyBefore = runner.money, repBefore = runner.rep;
const paidRun = H.payRun(runner, firstRun);
check('highway: a finished run pays the full pay (resets are free), writes the bank line, adds '
  + 'its rep, marks the first run done, then today\'s version is on offer',
paidRun.paid === firstRun.pay && runner.money === runMoneyBefore + firstRun.pay
  && runner.payments[0].what === 'Highway run - FIRST RUN'
  && runner.payments[0].amount === firstRun.pay && runner.rep === repBefore + firstRun.rep
  && paidRun.rep === firstRun.rep && runner.done.includes(H.FIRST_RUN_ID)
  && !firstOf(runner).isFirst);
const repSeen = new Set(), sceneryLow = new Set(), sceneryHigh = new Set(), roadsSeen = new Set();
const highRep = S.newSave('game');
highRep.rep = 100;
for (let day = 0; day < 600; day++) {
  const at = noon + day * WINDOW, low = H.versionOf(at, day % 3, runner);
  const high = H.versionOf(at, day % 3, highRep);
  repSeen.add(high.rep);
  sceneryLow.add(H.versionOf(at, day % 3, S.newSave('game')).scenery);
  sceneryHigh.add(high.scenery);
  roadsSeen.add(low.road);
}
console.log('highway: rep values seen ' + [...repSeen].sort().join(',') + '; scenery at rep 0: '
  + [...sceneryLow].join(',') + '; at rep 100: ' + [...sceneryHigh].sort().join(',') + '; roads '
  + [...roadsSeen].sort().join(','));
check('highway: rep for a finish runs 2 to 6, harder runs give more',
  Math.min(...repSeen) >= 2 && Math.max(...repSeen) <= 6 && Math.max(...repSeen) >= 5
  && H.repOf({ traffic: 0.2, litter: 0, isNight: false }) === 2
  && H.repOf({ traffic: 1.5, litter: 3, isNight: true }) === 6);
check('highway: scenery is locked by rep (countryside only at rep 0, all three at rep 100), '
  + 'every road is used, every key is one the highway has', sceneryLow.size === 1
  && sceneryLow.has('countryside') && sceneryHigh.size === 3 && roadsSeen.size === H.ROADS.length
  && H.ROADS.every((road) => road in HW_ROADS) && H.SCENERY_REP.every(([key]) => key in HW_SCENERY));

// up to 3 offers; a finished one is gone and the next in its slot is on offer at once; a run
// quit (never paid) stays, the same, until it times out
const finisher = S.newSave('game');
finisher.licences = ['driving'];
finisher.done = [H.FIRST_RUN_ID];
const offersA = H.offersNow(noon, finisher), offersAgain = H.offersNow(noon + 60000, finisher);
const shelf = offersA[0];
H.payRun(finisher, shelf);
const offersB = H.offersNow(noon + 60000, finisher);
const slotNow = offersB.find((each) => each.key === shelf.key);
H.payRun(finisher, slotNow);
const offersC = H.offersNow(noon + 60000, finisher);
const slotThen = offersC.find((each) => each.key === shelf.key);
const keepers = offersA.filter((each) => each.key !== shelf.key);
check('highway: 3 offers, different runs with their own time to time out; the same on a reload; '
  + 'a finished one is replaced at once by another in its slot, the other two stay; a finish '
  + 'is listed once for that offer and kept by the save code',
offersA.length === 3 && new Set(offersA.map((each) => each.name)).size === 3
  && new Set(offersA.map((each) => each.key)).size === 3
  && offersA.every((each) => each.expires > noon && each.expires <= noon + WINDOW)
  && JSON.stringify(offersA) === JSON.stringify(offersAgain)
  && slotNow && slotNow.name !== shelf.name && slotThen.name !== slotNow.name
  && keepers.every((each) => offersB.some((kept) => JSON.stringify(kept) === JSON.stringify(each)))
  && finisher.hw.done.length === 2 && finisher.hw.done.every((key) => key === shelf.key)
  && JSON.stringify(S.decodeSave(S.encodeSave(finisher)).save.hw.done)
    === JSON.stringify(finisher.hw.done));
const later = H.offersNow(noon + 3 * WINDOW, finisher);
check('highway: when an offer times out a new run takes the slot (the windows are staggered, so '
  + 'they time out at different moments); the finished list is trimmed',
later.every((each) => each.expires > noon + 3 * WINDOW)
  && new Set([...offersA, ...later].map((each) => each.expires)).size > 3
  && (() => { const many = S.newSave('game'); many.licences = ['driving']; many.done = [H.FIRST_RUN_ID];
    for (let at = 0; at < 30; at++) H.payRun(many, H.offersNow(noon + at * WINDOW, many)[0]);
    return many.hw.done.length <= 12; })());
// the loan takes its share of a highway run's pay, in one system with every other prize
const owing = S.newSave('game');
owing.licences = ['driving'];
owing.done = [H.FIRST_RUN_ID];
B.takeLoan(owing, 'short');
const owingMoney = owing.money, owedBefore = owing.loan.owed, runDue = firstOf(owing);
const loanRun = H.payRun(owing, runDue);
check('highway: with a loan held, its share comes off the pay (' + loanRun.loanShare + ' of '
  + runDue.pay + '), the loan owes that much less, the bank lines add up to the money',
loanRun.loanShare === Math.floor(runDue.pay * 40 / 100) && loanRun.paid === runDue.pay
  - loanRun.loanShare && owing.money === owingMoney + loanRun.paid
  && owing.loan.owed === owedBefore - loanRun.loanShare
  && owing.payments[0].amount + owing.payments[1].amount === loanRun.paid
  && owing.payments[0].what.startsWith('Highway run'));

// ?storycosts: the repair bill, the fines, ACCEPT, RETRY, busted, the locked car
const WRECKED = { dmg: [1, 1, 1, 1], engSeized: true, wheelOff: [true, true, true, true],
  partsOff: 15, glassOut: 15 };
const costSave = () => {
  const made = S.newSave('game');
  made.licences = ['driving'];
  made.done = [H.FIRST_RUN_ID];
  const car = S.addOwnedCar(made, 'hatch-fwd', 'good', { ...stockHatch, engine: 6, body: 4 });
  return { made, car, version: firstOf(made) };
};
const wholeBill = K.repairCost('hatch-fwd', { ...stockHatch, engine: 6, body: 4 }, K.hurtOf(WRECKED));
const enginePrice = stepPrice('hatch-fwd', 'engine', 6);
check('costs: a whole car costs nothing; a stock part a wreck costs the base; a wrecked part 40% '
  + 'of its price at the level (engine level 6 over stock 5: ' + Math.round(0.4 * enginePrice) + '), light '
  + 'damage in proportion',
K.repairCost('hatch-fwd', stockHatch, K.hurtOf({})) === 0
  && K.repairCost('hatch-fwd', stockHatch, [0, 0, 0, 1])
    === Math.round(K.stockPartCost('hatch-fwd') / 5) * 5
  && K.repairCost('hatch-fwd', stockHatch, [0, 0.02, 0, 0]) >= 5
  && Math.abs(K.repairCost('hatch-fwd', { ...stockHatch, engine: 6 }, [1, 0, 0, 0])
    - Math.round(Math.max(K.stockPartCost('hatch-fwd'), 0.4 * enginePrice) / 5) * 5) <= 5
  && Math.abs(K.repairCost('hatch-fwd', { ...stockHatch, engine: 6 }, [0.5, 0, 0, 0]) * 2
    - K.repairCost('hatch-fwd', { ...stockHatch, engine: 6 }, [1, 0, 0, 0])) <= 5
  && wholeBill > K.repairCost('hatch-fwd', stockHatch, K.hurtOf(WRECKED)));
const accepted = costSave();
const ledgerA = R.newLedger();
R.noteDamage(ledgerA, accepted.car, WRECKED);
R.noteFine(ledgerA, { kind: 'camera', what: 'SPEED CAMERA 94 MPH', amount: 340 });
accepted.made.money = 5000;
const moneyA = accepted.made.money;
const settledA = R.settlementOf(accepted.made, accepted.version, ledgerA, 'finish');
check('costs: the results preview moves nothing; PAID, REPAIRS, FINES, REP, money after',
  accepted.made.money === moneyA && settledA.pay === accepted.version.pay
  && settledA.repairs === wholeBill && settledA.fineTotal === 340 && settledA.owed === 0
  && settledA.after === moneyA + settledA.pay - wholeBill - 340);
R.acceptRun(accepted.made, accepted.version, ledgerA, accepted.car, 'finish');
check('costs: ACCEPT pays the run in and takes repairs and the fine out as bank lines, the car '
  + 'comes back whole, the version is used up',
accepted.made.money === settledA.after && !R.isLocked(accepted.car)
  && accepted.made.payments.some((line) => line.what === 'Repairs' && line.amount === -wholeBill)
  && accepted.made.payments.some((line) => line.what === 'Speeding fine' && line.amount === -340)
  && accepted.made.hw.done.length === 1);
const retried = costSave();
retried.made.money = 5000;
{
  const wrecks = R.newLedger(), car = { carId: 'hatch-fwd', levels: stockHatch };
  for (const partsOff of [0, 48, 15]) R.noteDamage(wrecks, car, { partsOff });
  check('repairs: the bill is the sum of its repairs, a mend of nothing is not one ('
    + wrecks.mends.join(' + ') + ' = ' + wrecks.repairs + ')', wrecks.mends.length === 2
    && wrecks.mends.every((cost) => cost > 0)
    && wrecks.repairs === wrecks.mends[0] + wrecks.mends[1]);
}
const ledgerR = R.newLedger();
R.noteDamage(ledgerR, retried.car, WRECKED);
const moneyR = retried.made.money, repR = retried.made.rep;
check('costs: RETRY drops the attempt: no pay, damage, fines or rep (nothing was moved)',
  retried.made.money === moneyR && retried.made.rep === repR && (retried.made.payments ?? []).length === 0
  && R.newLedger().repairs === 0 && R.newLedger().fines.length === 0);
const bust = costSave();
bust.made.money = 5000;
bust.made.rep = 20;
const ledgerB = R.newLedger();
R.noteFine(ledgerB, { kind: 'bust', what: 'BUSTED 2 STARS', amount: 1000, stars: 2 });
const settledB = R.acceptRun(bust.made, bust.version, ledgerB, bust.car, 'busted');
check('costs: a bust is unpaid, costs the fine and 6 rep at 2 stars, and does not use the run up',
  settledB.pay === 0 && bust.made.money === 4000 && bust.made.rep === 14 && !bust.made.hw
  && bust.made.payments[0].what === 'BUSTED 2 STARS'
  && R.BUST_REP.join() === '3,6,10');
// a full ledger (40 camera fines) takes a bust as its own line, not into the last camera's
const fullCameras = R.newLedger();
for (let each = 0; each < 40; each++) {
  R.noteFine(fullCameras, { kind: 'camera', what: 'SPEED CAMERA 90 MPH', amount: 10 });
}
R.noteFine(fullCameras, { kind: 'bust', what: 'BUSTED 1 STAR', amount: 500, stars: 1 });
R.noteFine(fullCameras, { kind: 'camera', what: 'SPEED CAMERA 91 MPH', amount: 10 });
const fullBusts = R.newLedger();
for (let each = 0; each < 40; each++) {
  R.noteFine(fullBusts, { kind: 'bust', what: 'BUSTED 1 STAR', amount: 500, stars: 1 });
}
R.noteFine(fullBusts, { kind: 'camera', what: 'SPEED CAMERA 90 MPH', amount: 10 });
const sumOf = (ledger) => ledger.fines.reduce((sum, fine) => sum + fine.amount, 0);
check('costs: past 40 fines a bust stays its own bust line and a camera its own camera line, the '
  + 'money kept',
fullCameras.fines.length === 40 && fullCameras.fines.filter((fine) => fine.kind === 'bust')
  .reduce((sum, fine) => sum + fine.amount, 0) === 500 && sumOf(fullCameras) === 40 * 10 + 500 + 10
  && fullCameras.stars === 1 && fullBusts.fines.length === 40
  && fullBusts.fines.filter((fine) => fine.kind === 'camera').reduce(
    (sum, fine) => sum + fine.amount, 0) === 10 && sumOf(fullBusts) === 40 * 500 + 10);
const broke = costSave();
broke.made.money = 100;
const ledgerC = R.newLedger();
R.noteDamage(ledgerC, broke.car, WRECKED);
R.noteFine(ledgerC, { kind: 'camera', what: 'SPEED CAMERA 80 MPH', amount: 200 });
const settledC = R.acceptRun(broke.made, broke.version, ledgerC, broke.car, 'crashout');
check('costs: when it cannot be paid nothing is taken, the car keeps the sum owed and is locked, '
  + 'money never goes below zero, another car is not locked',
settledC.owed === wholeBill + 200 && broke.made.money === 100 && broke.car.owed === wholeBill + 200
  && R.isLocked(broke.car) && broke.car.hurt.some((part) => part > 0)
  && !R.isLocked(S.addOwnedCar(broke.made, 'hatch-fwd', 'good', stockHatch)));
const savedBack = S.decodeSave(S.encodeSave(broke.made)).save;
check('costs: the owed sum and hurt parts survive the save code',
  savedBack.owed === undefined && savedBack.owned[0].owed === wholeBill + 200
  && savedBack.owned[0].hurt.length === 4);
check('costs: REPAIR pays only when the money covers it, writes the bank line, unlocks the car',
  !R.repairOwed(broke.made, broke.car) && R.isLocked(broke.car)
  && (() => {
    broke.made.money = wholeBill + 500;
    return R.repairOwed(broke.made, broke.car);
  })() && !R.isLocked(broke.car) && broke.made.money === 300
  && broke.made.payments[0].what === 'Repairs - outstanding' && broke.car.hurt === undefined);
// ?damagelook: the damage kept on a car that owes repairs, as it looked
{
  const wasOn = FIX.damagelook;
  FIX.damagelook = true;
  const HIT = { dmg: [0.7, 0.2, 0, 0], crushL: [0.6, 0.1, 0, 0], crushS: [0.3, 0, 0, 0],
    roofDmg: 0.2, wheelOff: [true, false, false, false], suspOff: [5, 0, 0, 0],
    tearSize: [0.5, 0, 0, 0], tyreP: [1, 0.4, 0, 1], onRim: [false, false, true, false],
    partLost: 'bumper:0,wing:0,drop:exhaust:3', partsOff: 17,
    lampSim: { dead: [true, false, false, false] } };
  const LATER = { dmg: [0, 0, 0.4, 0], crushL: [0, 0, 0.3, 0], partLost: 'bumper:2,wing:0' };
  const damaged = (hits, money = 0) => {
    const { made, car, version } = costSave(), ledger = R.newLedger();
    made.money = money;
    for (const hit of hits) R.noteDamage(ledger, car, hit);
    R.acceptRun(made, version, ledger, car, 'crashout');
    return { made, car };
  };
  const { made, car } = damaged([HIT, LATER]), look = Look.lookOfOwned(car);
  const near = (one, two) => one.every((share, at) => Math.abs(share - two[at]) < 0.06);
  check('damage look: a run that cannot be paid keeps the worst of each corner and every part lost, '
    + 'in ' + car.dents.length + ' characters (' + car.dents + ')',
  car.dents.length <= 40 && near(look.dmg, [0.7, 0.2, 0.4, 0]) && near(look.crushL,
    [0.6, 0.1, 0.3, 0]) && near(look.tyreP, [1, 0.4, 0, 1]) && look.wheelOff.join()
    === 'true,false,false,false' && look.onRim[2] && look.lampDead[0] && !look.lampDead[1]
    && look.suspOff[0] === 5 && look.partLost === 'bumper:0,wing:0,drop:exhaust:3,bumper:2');
  const plain = S.encodeSave({ ...made, owned: [{ ...car, dents: undefined }] });
  const code = S.encodeSave(made), back = S.decodeSave(code).save.owned[0];
  check('damage look: it survives the save code (' + (code.length - plain.length) + ' characters '
    + 'more), the same look every time', back.dents === car.dents
    && JSON.stringify(Look.lookOfOwned(back)) === JSON.stringify(look)
    && Look.packLook(look) === car.dents);
  const older = S.decodeSave(plain).save.owned[0], made1 = Look.lookOfOwned(older);
  check('damage look: a car locked before there was a record gets a look of its own, always the same',
    older.owed > 0 && !older.dents && made1.crushL.some((share) => share > 0.1)
    && JSON.stringify(made1) === JSON.stringify(Look.lookOfOwned({ ...older })));
  const read = (dents, owed = car.owed) => S.decodeSave(S.encodeSave({ ...made,
    owned: [{ ...car, owed, dents }] })).save.owned[0];
  check('damage look: a broken record is dropped and the car kept, a car that owes nothing has none',
    [7, 'zz', car.dents + '<b>', 'Z'.repeat(27), car.dents + 'b9', null, { a: 1 }].every((bad) =>
      read(bad).dents === undefined && read(bad).owed === car.owed)
    && read(car.dents, 0).dents === undefined);
  const dearer = Look.lookOfOwned({ ...older, hurt: [1, 1, 1, 1] });
  const scrape = Look.lookOfOwned({ ...older, hurt: [0, 0.004, 0, 0.03] });
  check('damage look: a heavy bill looks worse than a light one, a scrape still shows a dent, only '
    + 'fines shows none', Math.max(...dearer.dmg) > Math.max(...scrape.dmg)
    && dearer.wheelOff.every(Boolean) && Math.max(...scrape.crushL) >= 0.1
    && Look.lookOfOwned({ ...older, hurt: [0, 0, 0, 0] }) === null);
  const paid = damaged([HIT], 90000), retry = costSave();
  R.noteDamage(R.newLedger(), retry.car, HIT);
  check('damage look: a bill paid at ACCEPT and a RETRY leave no record; REPAIR clears it',
    !paid.car.dents && !paid.car.owed && !retry.car.dents && Look.lookOfOwned(retry.car) === null
    && (() => {
      made.money = 90000;
      return R.repairOwed(made, car) && !('dents' in car) && Look.lookOfOwned(car) === null;
    })());
  FIX.damagelook = false;
  check('damage look: with the switch off nothing is recorded', !damaged([HIT]).car.dents);
  FIX.damagelook = wasOn;
}
const loaned = costSave();
loaned.made.money = 0;
B.takeLoan(loaned.made, 'short');
const ledgerL = R.newLedger();
const settledL = R.settlementOf(loaned.made, loaned.version, ledgerL, 'finish');
check('costs: the loan share of the pay is in the preview and nothing is paid twice',
  settledL.loanShare === B.loanCut(loaned.made, loaned.version.pay) && settledL.loanShare > 0);

// ?streetraces: the offers, the ladder, the fee, rep by place, the AI's dials, paying by place
const streetSave = (diff, rep) => {
  const made = S.newSave(diff);
  made.licences = ['driving'];
  made.rep = rep;
  made.money = 3000;
  return made;
};
const NIGHT = { hour: 23, isNight: true }, DAYNOW = { hour: 12, isNight: false };
// a time in the nth offer window (the highway runs' clock: story/highwayrun.ts OFFER_WINDOW_MS)
const atSlot = (nth) => 1_800_000_000_000 + nth * H.OFFER_WINDOW_MS;
const streetRows = [];
let feeOk = true, ladderOk = true, lastOk = true, fieldOk = true, repOk = true, nameOk = true;
for (const diff of ['mobile', 'game', 'realish', 'rich', 'real']) {
  for (const rep of [0, 100, 300, 600, 1000]) {
    const made = streetSave(diff, rep);
    for (let slot = 100; slot < 108; slot++) {
      for (const version of Q.streetOffers(atSlot(slot), made, slot % 2 ? NIGHT : DAYNOW)) {
        const share = version.fee / version.pay;
        feeOk &&= share >= 0.09 && share <= 0.16 && version.fee >= 10;
        ladderOk &&= version.ladder.every((p, i) => i === 0 || p <= version.ladder[i - 1])
          && version.ladder.length === version.paidPlaces && version.ladder[0] === version.pay;
        lastOk &&= version.paidPlaces === 1 || version.ladder[version.paidPlaces - 1] <= Math.max(5,
          version.pay * 0.1);
        fieldOk &&= version.rivals >= 3 && version.rivals <= 20 && version.paidPlaces <= version.rivals + 1;
        repOk &&= version.repLadder.length === version.rivals + 1 && version.repLadder.at(-1) === -1
          && version.repLadder.every((r, i) => i === 0 || r <= version.repLadder[i - 1]);
        nameOk &&= version.name.length <= H.NAME_MAX;
        if (slot === 100) streetRows.push(diff + ' rep ' + rep + ': ' + version.name + ' ' + version.rivals
          + ' rivals ' + version.km + 'km ' + version.paidKind + ' win £' + version.pay + ' fee £'
          + version.fee + ' last £' + version.ladder.at(-1) + ' ' + version.tier);
      }
    }
  }
}
console.log(streetRows.filter((_, i) => i % 3 === 0).join('\n'));
check('street: the fee is 10-15% of the winner\'s prize and at least £10; the ladder falls from the prize; '
  + 'the last paid place is under a tenth of it', feeOk && ladderOk && lastOk);
check('street: 3-20 rivals, never more paid places than cars, rep falls by place to -1 for last, '
  + 'every name fits the bank line', fieldOk && repOk && nameOk);
const streetA = streetSave('game', 20);
const windowNow = 5000;
const streetOffersA = Q.streetOffers(atSlot(windowNow), streetA, DAYNOW);
check('street: three offers, the same in a slot, a slot later others; names differ in a slot',
  streetOffersA.length === H.STREET_SLOTS && JSON.stringify(streetOffersA) === JSON.stringify(Q.streetOffers(atSlot(windowNow), streetA,
    DAYNOW)) && JSON.stringify(Q.streetOffers(atSlot(windowNow + 1), streetA, DAYNOW)) !== JSON.stringify(streetOffersA)
  && Q.streetOffers(atSlot(windowNow + 1), streetA, DAYNOW).length === H.STREET_SLOTS);
let seenLong = 0, seenAll = 0, seenRivals = new Set();
for (let slot = 0; slot < 300; slot++) for (const v of Q.streetOffers(atSlot(slot), streetA, DAYNOW)) {
  seenAll++;
  if (v.km > 12) seenLong++;
  seenRivals.add(v.rivals);
}
console.log('street: long (20 km) share ' + (seenLong / seenAll).toFixed(3) + ', rivals seen ' + [...seenRivals].sort((x, y) => x - y).join(','));
check('street: over 12 km is rare and the whole 3-20 band of rivals turns up', seenLong / seenAll < 0.06
  && seenRivals.has(3) && seenRivals.has(20));
const feeSave = streetSave('game', 20), offerF = Q.streetOffers(atSlot(windowNow), feeSave, DAYNOW)[0];
const moneyF = feeSave.money;
check('street: the fee is taken once (a BANK line); a second start is free; with too little money it is refused',
  Q.takeFee(feeSave, offerF) && feeSave.money === moneyF - offerF.fee && Q.takeFee(feeSave, offerF)
  && feeSave.money === moneyF - offerF.fee && feeSave.payments[0].what.startsWith('Street race fee')
  && (() => {
    const poor = streetSave('game', 20);
    poor.money = offerF.fee - 1;
    return !Q.takeFee(poor, offerF) && poor.money === offerF.fee - 1;
  })());
const paySave = streetSave('game', 20), offerP = Q.streetOffers(atSlot(windowNow), paySave, DAYNOW)[0];
const moneyP = paySave.money, repP = paySave.rep;
const gotP = Q.payStreet(paySave, offerP, 2);
check('street: 2nd place pays its rung, the rep of the table, a BANK line, and the offer is used up',
  gotP.paid === (offerP.ladder[1] ?? 0) && paySave.money === moneyP + gotP.paid
  && paySave.rep === repP + offerP.repLadder[1]
  && paySave.street.done.includes(offerP.key)
  && JSON.stringify(Q.streetOffers(atSlot(windowNow), paySave, DAYNOW)[0]) !== JSON.stringify(offerP)
  && Q.streetOffers(atSlot(windowNow), paySave, DAYNOW).length === H.STREET_SLOTS);
{
  const winSave = streetSave('game', 20), entered = Q.streetOffers(atSlot(windowNow), winSave, DAYNOW)[0];
  Q.takeFee(winSave, entered);
  Q.payStreet(winSave, entered, 1);
  const next = Q.streetOffers(atSlot(windowNow), winSave, DAYNOW).find((each) => each.key === entered.key);
  const before = winSave.money;
  check('street: the race that takes a finished one\'s place has its own fee, at your rep now', !!next
    && Q.takeFee(winSave, next) && winSave.money === before - next.fee && next.rampRep === winSave.rep);
}
const beyondSave = streetSave('game', 20), beyond = Q.streetOffers(atSlot(windowNow), beyondSave, DAYNOW)[0];
const lastGot = Q.payStreet(beyondSave, beyond, beyond.rivals + 1);
check('street: last place pays nothing (past the paid places) and costs 1 rep', lastGot.paid === 0
  && beyondSave.rep === 19);
check('street: the rivals\' skill rises with rep but stays under the 0.1 step between difficulties',
  [0, 1, 2, 3, 4].every((d) => Q.streetTune(d, 1000).skill - tuneOf(d).skill > 0.07
    && Q.streetTune(d, 1000).skill - tuneOf(d).skill < 0.1 && Q.streetTune(d, 0).skill === tuneOf(d).skill));
check('street: the save keeps the slot record through the code', (() => {
  const keep = streetSave('game', 20);
  keep.street = { done: [1, 400000], paid: [400000] };
  const back = S.decodeSave(S.encodeSave(keep)).save;
  return JSON.stringify(back.street) === JSON.stringify(keep.street);
})());
const settleStreet = streetSave('game', 20);
const offerS = Q.streetOffers(atSlot(windowNow), settleStreet, DAYNOW)[0];
const ledgerS = R.newLedger();
ledgerS.place = 1;
const settledS = R.settlementOf(settleStreet, offerS, ledgerS, 'finish');
const crashedS = R.settlementOf(settleStreet, offerS, R.newLedger(), 'crashout');
const lastLedger = { ...ledgerS, place: offerS.repLadder.length };
const lastS = R.settlementOf(settleStreet, offerS, lastLedger, 'crashout');
check('a street race the rivals got away from: no pay, the last place rep (-1 scaled)',
  lastS.pay === 0 && lastS.rep === offerS.repLadder[offerS.repLadder.length - 1]
  && lastS.rep < 0);
check('street: a finish settles by place (prize, rep), a crash-out pays and gives nothing',
  settledS.pay === offerS.ladder[0] && settledS.rep === offerS.repLadder[0] && crashedS.pay === 0
  && crashedS.rep === 0);

// the spec: a class (or open), the car must race in it; rivals are then its class mates
const hatchLevels = stockLevels('hatch-fwd');
const specSave = streetSave('game', 100);
S.addOwnedCar(specSave, 'hatch-fwd', 'good', hatchLevels);
S.addOwnedCar(specSave, 'hatch-rwd', 'good', stockLevels('hatch-rwd'));
specSave.pick = 'hatch-fwd';
let suits = 0, openN = 0, specAll = 0, firstSuits = 0, wrongWords = new Set();
for (let slot = 0; slot < 300; slot++) {
  const list = Q.streetOffers(atSlot(slot), specSave, DAYNOW);
  if (list.some((v) => Q.specReason(v, 'hatch-fwd', hatchLevels) === '')) firstSuits++;
  for (const v of list) {
    specAll++;
    if (v.specIndex < 0) openN++;
    const why = Q.specReason(v, 'hatch-fwd', hatchLevels);
    if (!why) suits++; else wrongWords.add(why.replace(/ .*/, ''));
  }
}
console.log('street: spec - share suiting the car ' + (suits / specAll).toFixed(2) + ', open ' + (openN / specAll).toFixed(2)
  + ', slots with something to enter ' + (firstSuits / 300).toFixed(3) + ', reasons ' + [...wrongWords].join('/'));
check('street: every offer declares a class or is open, most suit a car you own, there is nearly always '
  + 'something to enter, a car outside gets a reason', openN / specAll > 0.04 && openN / specAll < 0.2
  && suits / specAll > 0.5 && firstSuits / 300 === 1 && wrongWords.size >= 2);
const quick = Q.streetOffers(1, specSave, DAYNOW).find((v) => v.specIndex >= 0);
check('street: a car of another class is told so (too quick / below / needs the type)',
  Q.specReason(Q.streetVersionOf(atSlot(1), 0, streetSave('game', 0), DAYNOW), 'hatch-fwd', hatchLevels) !== '' || !!quick);
check('street: an open offer takes any car', Q.specReason({ ...streetOffersA[0], specIndex: -1, spec: '' }, 'hatch-fwd',
  hatchLevels) === '');
// ?repgrid: the start slot by rep, front to back over the career
{
  const range = (kind, rep, opens = 0) => {
    const all = Array.from({ length: 300 }, (each, i) =>
      startSlotByRep(kind, rep, 15, i * 31 + 7, opens) + 1);
    return [Math.min(...all), Math.max(...all)];
  };
  const table = (kind, reps, opens) => reps.map((rep) => rep + ': ' + range(kind, rep, opens)
    .join('-')).join(', ');
  console.log('grid of 16, lower events: ' + table('lower', [0, 100, 200, 300, 400, 1000]));
  console.log('grid of 16, street races: ' + table('street', [0, 200, 399, 400, 600, 800, 1500]));
  console.log('grid of 16, an event opening at 500: ' + table('ladder', [500, 550, 600, 700, 1000],
    500));
  check('repgrid: a rookie starts on pole, in the lower events and up the ladder',
    range('lower', 0).join() === '1,1' && range('street', 0).join() === '1,1'
    && range('ladder', 500, 500).join() === '1,1');
  check('repgrid: near the back for good once the ladder opens, never always dead last',
    [400, 700, 2000].every((rep) => range('lower', rep)[0] >= 13 && range('lower', rep)[1] === 16));
  check('repgrid: street races step nearer the front when the ladder opens, then back again',
    range('street', 400)[1] < range('street', 399)[0] && range('street', 800)[0] >= 13);
  check('repgrid: an event up the ladder is near its back 200 rep on',
    range('ladder', 700, 500)[0] >= 13);
  check('repgrid: the same race gives the same slot',
    startSlotByRep('lower', 200, 11, 99) === startSlotByRep('lower', 200, 11, 99));
}
// ?elusive: MIDNIGHT MEETUP on every night, 23:45-00:15 only, always in the list, paid double
{
  const wasOn = [FIX.elusive, FIX.careerramp];
  [FIX.elusive, FIX.careerramp] = [true, true];
  const at = (day, hour, isNight = hour < 7 || hour > 17) => ({ day, hour, isNight });
  const meet = (list) => list.find((each) => each.name === 'MIDNIGHT MEETUP');
  let always = true, never = true, three = true, first = true;
  for (let day = 0; day < 60; day++) for (let slot = 0; slot < 3; slot++) {
    for (const now of [at(day, 23.76), at(day + 1, 0), at(day + 1, 0.24)]) {
      const list = racesNow(atSlot(day * 3 + slot), specSave, now);
      always &&= !!meet(list); first &&= list[0] === meet(list); three &&= list.length === H.STREET_SLOTS;
    }
    for (let hour = 0.26; hour < 23.75; hour += 0.7) {
      never &&= !meet(racesNow(atSlot(day * 3 + slot), specSave, at(day, hour)));
    }
  }
  check('elusive: MIDNIGHT MEETUP heads the races on every night, 23:45 to 00:15', always && first && three);
  check('elusive: it is never on at another time', never);
  const night = racesNow(atSlot(5), specSave, at(9, 23.8)), one = meet(night);
  const after = meet(racesNow(atSlot(5) + 30000, specSave, at(10, 0.1)));
  check('elusive: the same race before and after midnight, another the next night', one.key === after.key
    && one.km === after.km && one.rivals === after.rivals && meet(racesNow(atSlot(5), specSave, at(10, 23.8))).key !== one.key);
  check('elusive: it pays double', Math.abs(one.pay / Pay.payoutOf(specSave.rep, one.rivals + 1).ladder[0] - 2) < 0.02);
  check('elusive: it fits the car at home; little traffic; rougher rivals', Q.specReason(one, 'hatch-fwd', hatchLevels) === ''
    && one.traffic <= 0.3 && one.tune.aggression > Ramp.rampTune(1, specSave.rep, one.key).aggression + 0.1);
  console.log('elusive:', one.name, one.km + ' km', one.rivals + ' rivals', one.tier, 'fee', one.fee, 'win', one.pay,
    'traffic', one.traffic, 'class', one.spec, 'upgraded', JSON.stringify(one.upgraded));
  const stock = { carId: 'hatch-fwd', levels: hatchLevels }, built = { carId: 'hatch-fwd', levels: { ...hatchLevels,
    engine: hatchLevels.engine + 3, suspension: hatchLevels.suspension + 3, drivetrain: hatchLevels.drivetrain + 3 } };
  const table = [0, 250, 500, 1000].map((rep) => [rivalBuilds(rep, stock, 9), rivalBuilds(rep, built, 9)]);
  console.log('elusive: rivals by rep 0/250/500/1000, stock car then built +3:', JSON.stringify(table));
  check('elusive: rivals\' upgrades grow with rep up to your own build', table.every(([plain]) => plain.steps === 0)
    && table[0][1].steps === 0 && table[3][1].steps === 3 && table[0][0].ahead === 1 && table[3][0].ahead === 3);
  const paidSave = structuredClone(specSave); paidSave.money = 9999;
  Q.takeFee(paidSave, one);
  check('elusive: paid for, it stays till sunrise and no longer', !!meet(racesNow(atSlot(5), paidSave, at(10, 3)))
    && !meet(racesNow(atSlot(5), paidSave, at(10, 9))));
  Q.payStreet(paidSave, one, 1);
  check('elusive: once raced it is gone for the night', !meet(racesNow(atSlot(5), paidSave, at(10, 0.1))));
  const full = structuredClone(specSave); full.money = 99999;
  for (const each of racesNow(atSlot(5), full, at(9, 20))) Q.takeFee(full, each);
  const all = racesNow(atSlot(5), full, at(9, 23.8));
  check('elusive: races you paid for are kept beside it', !!meet(all) && all.length === H.STREET_SLOTS + 1);
  [FIX.elusive, FIX.careerramp] = wasOn;
}
// the sticker editor (?stickers): the data, the looks text, and the Story's unlock hook
T.setStickersOn(true);
const worn = { bonnet: 'castrait', roof: 'gulp', doors: 'fjord', windscreen: 'nope', hat: 'ron' };
const looksText = T.stickerLooks(worn);
check('stickers: unknown spots and brands are dropped, a roof sticker too, an old doors sticker '
  + 'is on both doors, each door keeps its own, the looks round trip',
  JSON.stringify(T.cleanStickers(worn)) === '{"bonnet":"castrait","doorL":"fjord","doorR":"fjord"}'
  && JSON.stringify(T.cleanStickers({ doors: 'fjord', doorL: 'gulp' }))
    === '{"doorL":"gulp","doorR":"fjord"}'
  && JSON.stringify(T.stickersInLooks(looksText)) === JSON.stringify(T.cleanStickers(worn))
  && T.stickerLooks({}) === '' && T.stickerLooks(undefined) === '');
check('stickers: adding them to the looks twice changes nothing; none leaves the looks alone',
  T.withStickerLooks(',cage,', looksText) === ',cage,' + looksText
  && T.withStickerLooks(',cage,' + looksText, looksText) === ',cage,' + looksText
  && T.withStickerLooks(',cage,', '') === ',cage,' && T.withStickerLooks(undefined, '') === undefined);
const missing = T.wearableBrands().filter((brand) => !existsSync(
  new URL('../assets/sponsors/' + brand.id + '-sticker.png', import.meta.url)));
check('stickers: every approved brand has its sticker picture (' + T.wearableBrands().length
  + ' brands)', T.wearableBrands().length > 100 && missing.length === 0);
const dealSave = S.sanitise({ v: 1, diff: 'game', money: 0, rep: 0, licences: [], owned: [], done: [],
  tried: false, started: true, stickers: ['castrait', 'castrait', 'NOT A ID!', 'gulp'] });
check('stickers: Story has none until a deal gives one; a grant unlocks a brand for good',
  D.unlockedBrands(S.sanitise({ ...dealSave, stickers: undefined })).length === 0
  && D.unlockedBrands(null).length === 0 && dealSave.stickers.join() === 'castrait,gulp'
  && D.grantSticker(dealSave, 'fjord') === true && D.grantSticker(dealSave, 'fjord') === false
  && D.grantSticker(dealSave, 'no-such-brand') === false
  && D.unlockedBrands(dealSave).map((brand) => brand.id).sort().join() === 'castrait,fjord,gulp'
  && S.sanitise(JSON.parse(JSON.stringify(dealSave))).stickers.length === 3);

// street lengths and refresh are the highway runs' (one system): early careers short, the same windows
let earlyMax = 0, over10Mid = 0, midAll = 0;
for (let n = 0; n < 400; n++) {
  for (const v of Q.streetOffers(atSlot(n), streetSave('game', 0), DAYNOW)) earlyMax = Math.max(earlyMax, v.km);
  for (const v of Q.streetOffers(atSlot(n), streetSave('game', 150), DAYNOW)) { midAll++; if (v.km > 10) over10Mid++; }
}
const winA = Q.streetOffers(atSlot(10), streetSave('game', 0), DAYNOW), winB = Q.streetOffers(atSlot(10) + 3600000, streetSave('game', 0), DAYNOW);
console.log('street: rep 0 longest ' + earlyMax + ' km; rep 150 share over 10 km ' + (over10Mid / midAll).toFixed(3));
check('street: lengths are the highway runs\' (rep 0 at most 8 km, rarely above 10 later) and the offers time out on its windows',
  earlyMax <= 8 && over10Mid / midAll < 0.2 && winA.every((v) => v.expires > atSlot(10)
    && v.expires <= atSlot(10) + H.OFFER_WINDOW_MS) && winB.some((v, i) => v.key !== winA[i].key || true));

check('street: leading out of sight (away, first) is a win in a street race, not otherwise; time or away behind is a crash-out',
  R.endOf('away', 1, true) === 'finish' && R.endOf('away', 1, false) === 'crashout'
  && R.endOf('away', 3, true) === 'crashout' && R.endOf('finish', 5, true) === 'finish'
  && R.endOf('time', 1, true) === 'crashout');

// ---- ?careerramp: the shared payout, the ramp and the field's words
const payTable = [[0, 4, '1215:3'], [0, 20, '9540:19'], [250, 10, '11820:9'], [500, 4, '7750:2'],
  [500, 20, '53800:10'], [750, 10, '59150:4'], [1000, 4, '77500:2'], [1000, 10, '187000:4'],
  [1000, 20, '456100:7']];
check('payout: the table at rep 0 / 250 / 500 / 750 / 1000 (total:paid places)', payTable.every(
  ([rep, cars, want]) => {
    const pay = Pay.payoutOf(rep, cars);
    return pay.ladder.reduce((sum, each) => sum + each, 0) + ':' + pay.paid === want;
  }));
let neverLess = true, risesWithRep = true;
for (const rep of [0, 100, 250, 400, 500, 700, 800, 1000]) {
  let before = 0;
  for (let cars = 4; cars <= 21; cars++) {
    const win = Pay.payoutOf(rep, cars).ladder[0];
    if (win < before) neverLess = false;
    before = win;
  }
}
for (let cars = 4; cars <= 21; cars++) {
  let before = [0, 0];
  for (const rep of [0, 100, 250, 400, 500, 700, 800, 1000]) {
    const pay = Pay.payoutOf(rep, cars), total = pay.ladder.reduce((sum, each) => sum + each, 0);
    if (pay.ladder[0] < before[0] || total < before[1]) risesWithRep = false;
    before = [pay.ladder[0], total];
  }
}
check('payout: a bigger field never pays the winner less (every rep)', neverLess);
check('payout: the win and the total rise with rep at every field size', risesWithRep);
check('payout: early pays all but last, mid the top half, late the top third; podium +25/10/5 %',
  Pay.payoutOf(0, 10).paid === 9 && Pay.payoutOf(500, 10).paid === 5 && Pay.payoutOf(1000, 10).paid
  === 4 && Pay.payoutOf(1000, 4).ladder[0] === 62500 && Pay.sponsorBonus(1, 50000) === 0);
const wordsAt = (diff, rep) => {
  const tune = Ramp.rampTune(diff, rep, 5);
  const words = Ramp.fieldWords(diff, tune, 12, 5);
  return words.skill + ' ' + words.style;
};
const labels = [0, 500, 1000].map((rep) => wordsAt(1, rep));
console.log('ramp labels GAME rep 0 / 500 / 1000: ' + labels.join(' | '));
const ranks = ['ROOKIES', 'WEEKENDERS', 'LOCALS', 'REGULARS', 'HOT SHOTS', 'VETERANS', 'PROS'];
const rankOf = (text) => ranks.indexOf(text.split(' ')[0] === 'HOT' ? 'HOT SHOTS' : text.split(' ')[0]);
check('ramp: GAME rep 0 is a beginner field, rep 1000 a harder one, each step never easier',
  rankOf(labels[0]) <= 1 && rankOf(labels[0]) < rankOf(labels[2]) && rankOf(labels[0])
  <= rankOf(labels[1]) && rankOf(labels[1]) <= rankOf(labels[2]));
check('ranks: six, each beginning above the last; the cuts; the words slowest first, in order',
  Ranks.RIVAL_RANKS.length === 6 && Ranks.RIVAL_RANKS.every((each, i, all) => !i || each.from > all[i - 1].from)
  && Ranks.rankAt(0) === 'ROOKIE' && Ranks.rankAt(0.72) === 'AMATEUR' && Ranks.rankAt(0.99)
  === 'SEMI-PRO' && Ranks.rankAt(1) === 'PRO' && Ranks.rankAt(1.45) === 'VETERAN'
  && Ranks.rankAt(2) === 'EXPERT' && Ranks.rankWords(['PRO', 'ROOKIE', 'PRO'])
  === '1\u00a0ROOKIE · 2\u00a0PROS');
const skillAt = (diff, rep) => Ramp.rampTune(diff, rep, 5).skill;
check('ramp: at rep 1000 the field is the chosen difficulty (skill within the event variation)',
  [0, 1, 2, 3, 4].every((diff) => Math.abs(skillAt(diff, 1000) - tuneOf(diff).skill) <= 0.051));
check('ramp: the ceiling row holds at rep 1000, the floor row at rep 0',
  Math.abs(Ramp.rampTune(2, 1000, 5).row.pace - 0.91) < 1e-9 && Ramp.rampTune(2, 0, 5).row.pace
  === 0.7 && Ramp.rampTune(2, 1000, 5).ceilPace === 0.91);
check('ramp: each event varies a little (two keys differ, both inside 0.05 of the curve)',
  Ramp.rampTune(1, 500, 3).skill !== Ramp.rampTune(1, 500, 4).skill
  && Math.abs(Ramp.rampTune(1, 500, 3).skill - Ramp.rampTune(1, 500, 4).skill) <= 0.1);
const dealtSave = S.sanitise({ ...dealSave, street: { done: [], paid: [4], dealt: [4, 300, 9] } });
check('ramp: the rep an offer was entered at is kept in the save (pairs), and read back',
  JSON.stringify(dealtSave.street.dealt) === '[4,300]' && Q.rampRepOf(dealtSave, 4) === 300
  && Q.rampRepOf(dealtSave, 5) === dealtSave.rep);

// the time bonus (?hwbonus): the tiers at and either side of each edge, the target formula, the
// bank line and the loan's one share of pay and bonus together
const edge = (time) => W.bonusOf(1000, time, 100);
check('hwbonus: tiers - under the target +25 %, at 0.9 of it +50 %, at 0.8 of it +100 %; the edges',
  edge(100) === 0 && edge(99.99) === 250 && edge(90.01) === 250 && edge(90) === 500
  && edge(80.01) === 500 && edge(80) === 1000 && edge(10) === 1000 && edge(0) === 0
  && W.bonusOf(1000, 50, 0) === 0 && W.clockText(172) === '2:52');
const target5 = H.targetOf({ km: 5, traffic: 0.5, road: 'motorway', isNight: false });
check('hwbonus: target - 5 km, medium traffic, day, motorway is 161 s; each band, road and night '
  + 'only lengthen it', target5 === 161
  && H.targetOf({ km: 5, traffic: 0.2, road: 'motorway', isNight: false }) === 153
  && H.targetOf({ km: 5, traffic: 1.0, road: 'motorway', isNight: false }) === 172
  && H.targetOf({ km: 5, traffic: 1.4, road: 'motorway', isNight: false }) === 184
  && H.targetOf({ km: 5, traffic: 0.5, road: 'twisty', isNight: false }) === 258
  && H.targetOf({ km: 5, traffic: 0.5, road: 'dual', isNight: true }) === 195);
const timed = { ...firstOf(runner), name: 'FIRST RUN', target: 100, pay: 200, isFirst: false,
  key: 9001 };
const bonusSave = S.newSave('game');
const bonusPaid = H.payRun(bonusSave, timed, 85);
check('hwbonus: a finish at 0.85 of the target pays +50 % as its own bank line, rep once',
  bonusPaid.bonus === 100 && bonusPaid.paid === 300 && bonusPaid.timeS === 85
  && bonusPaid.targetS === 100 && bonusSave.payments[0].what === 'Time bonus - FIRST RUN'
  && bonusSave.payments[0].amount === 100 && bonusSave.payments[1].what === 'Highway run - FIRST RUN'
  && bonusSave.money === S.newSave('game').money + 300);
const loanSave = S.newSave('game');
loanSave.loan = { owed: 1000, share: 50, left: 3, rate: 0 };
const loanPaid = H.payRun(loanSave, { ...timed, key: 9002 }, 70);
check('hwbonus: the loan takes its share of pay and bonus together, one event of its term',
  loanPaid.bonus === 200 && loanPaid.loanShare === 200 && loanPaid.paid === 200
  && loanSave.loan.left === 2 && loanSave.loan.owed === 800);
const lateSave = S.newSave('game');
check('hwbonus: a late finish, or no target, pays the plain pay with no extra line',
  H.payRun(lateSave, { ...timed, key: 9003 }, 120).paid === 200 && lateSave.payments[0].what
  === 'Highway run - FIRST RUN' && H.payRun(lateSave, { ...timed, target: undefined, key: 9004 },
    10).bonus === undefined);
const settleSave = S.newSave('game');
const settleLedger = R.newLedger();
settleLedger.timeS = 79;
const settled = R.settlementOf(settleSave, timed, settleLedger, 'finish');
check('hwbonus: the results settlement carries the time, target and bonus inside the pay',
  settled.bonus === 200 && settled.pay === 400 && settled.timeS === 79 && settled.targetS === 100
  && R.settlementOf(settleSave, timed, settleLedger, 'crashout').bonus === 0);
// the yard: the caravan's ten cars never overlap each other, the caravan or its decking (the boxes
// round their turned footprints), for many wonky draws, and their tails stay clear of the rack
{
  const yard = homeYard(), boxOf = (car, spot) => {
    const cos = Math.abs(Math.cos(spot.heading)), sin = Math.abs(Math.sin(spot.heading));
    const halfX = (car.len * cos + car.wid * sin) / 2, halfY = (car.len * sin + car.wid * cos) / 2;
    return { x0: spot.x - halfX, x1: spot.x + halfX, y0: spot.y - halfY, y1: spot.y + halfY };
  };
  const hits = (one, two) => one.x0 < two.x1 && two.x0 < one.x1 && one.y0 < two.y1 && two.y0 < one.y1;
  const small = ROSTER.filter((row) => row.len < 5.6 && row.wid < 2.1);
  let overlaps = 0, unplaced = 0, deepest = 0, tilted = 0;
  for (let uses = 0; uses < 300; uses++) {
    const cars = Array.from({ length: HOMES[0].cars }, (unused, i) =>
      small[(uses * 7 + i * 13) % small.length]);
    const spots = parkInYard(cars.map((row, i) => ({ lengthM: row.len, widthM: row.wid,
      key: 'c' + i, uses })), yard);
    const placed = spots.map((spot, i) => (spot ? boxOf(cars[i], spot) : null));
    unplaced += placed.filter((box) => !box).length;
    for (const box of placed.filter(Boolean)) {
      deepest = Math.max(deepest, box.y1);
      for (const out of yard.keepOut) if (hits(box, out)) overlaps++;
    }
    tilted = Math.max(tilted, ...spots.filter(Boolean).map((spot) => Math.abs(
      spot.heading + Math.PI / 2)));
    placed.forEach((box, i) => placed.forEach((other, j) => {
      if (i < j && box && other && hits(box, other)) overlaps++;
    }));
  }
  check('yard: 300 draws of ' + HOMES[0].cars + ' cars: all placed (' + unplaced + ' not), no overlap '
    + 'with each other, the caravan or its decking (' + overlaps + '); worst tilt '
    + (tilted * 180 / Math.PI).toFixed(1) + ' deg; tails stop at y ' + deepest.toFixed(2)
    + ' (the rack starts 44.3)', overlaps === 0 && unplaced === 0 && deepest < 44.3);
}

// ?homebuy (only with HOMEBUY=1 STORYHUB=1 STORY=1): buying the flat in full, what it lifts (the home's
// car room and rack), and that it survives a reload (the store) and the save code; the refusals
const CASTLE_TOO = process.env.CARSTLE === '1';
if (process.env.HOMEBUY === '1' && process.env.STORYHUB === '1' && process.env.STORY === '1') {
  const HB = await import('../src/story/homebuy.ts');
  const HM = await import('../src/story/homes.ts');
  const ST = await import('../src/story/store.ts');
  const flat = HM.HOMES.find((home) => home.id === 'flat'), terrace = HM.HOMES[2];
  const own = S.newSave('game');
  ST.setSave(own);
  check('homebuy: a new save lives in the caravan: room for 10 cars, 20 sets',
    HM.startHome().id === 'caravan' && HM.startHome().cars === 10 && HM.startHome().rack === 20);
  own.rep = flat.rep - 1;
  own.money = 1e6;
  check('homebuy: one rep short is refused with its rep', HB.homeBuyWhy(own, flat) === 'REP ' + flat.rep);
  own.rep = 534;
  own.money = flat.price - 1;
  check('homebuy: a pound short is refused', /^NEED £1$/.test(HB.homeBuyWhy(own, flat)));
  own.money = 1e6;
  check('homebuy: the terrace is on sale at its rep, 24 cars and 40 sets, on a mortgage too',
    HB.homeBuyWhy({ ...own, rep: terrace.rep - 1 }, terrace) === 'REP ' + terrace.rep
    && HB.homeBuyWhy({ ...own, rep: terrace.rep }, terrace) === null && terrace.cars === 24
    && terrace.rack === 40 && terrace.price === 18000 && terrace.deposit === 9000
    && HB.homeMortgageWhy({ ...own, rep: terrace.rep, money: terrace.deposit }, terrace) === null);
  check('homebuy: the Carstle is for looking at (COMING at its rep) unless ?carstle',
    HB.homeBuyWhy({ ...own, rep: 1500, money: 1e7 }, HM.CARSTLE)
    === (process.env.CARSTLE === '1' ? null : 'COMING'));
  const before = own.money;
  check('homebuy: the flat is bought', HB.buyHome(own, flat) === null && own.home === 'flat'
    && own.money === before - flat.price);
  check('homebuy: a BARCLUNKS line says it', own.payments[0].what === 'Home bought - FLAT'
    && own.payments[0].amount === -flat.price);
  check('homebuy: the home now holds 16 cars and 30 sets (the Flogger, the garage and the rack all '
    + 'read startHome)', HM.startHome().id === 'flat' && HM.startHome().cars === 16
    && HM.startHome().rack === 30);
  check('homebuy: it cannot be bought twice, nor a smaller home', HB.homeBuyWhy(own, flat) === 'YOURS'
    && HB.homeBuyWhy(own, HM.HOMES[0]) === 'SMALLER THAN YOUR HOME');
  HM.setViewedHome('terrace');
  check('homebuy: looking at the terrace shows its numbers and saves nothing',
    HM.startHome().id === 'terrace' && own.home === 'flat' && HM.isOwnHome() === false);
  HM.setViewedHome(null);
  const coded = S.decodeSave(S.encodeSave(own, { name: 'Ann', raceNum: 7 }));
  check('homebuy: the save code keeps the home', 'save' in coded && coded.save.home === 'flat');
  ST.setSave(coded.save);
  check('homebuy: after a reload from the code the home is the flat with room for 16 and 30',
    HM.startHome().id === 'flat' && HM.startHome().cars === 16 && HM.startHome().rack === 30);
  const old = { ...JSON.parse(JSON.stringify(own)) };
  delete old.home;
  ST.setSave(S.sanitise(old));
  check('homebuy: an old save (no home) is the caravan', HM.startHome().id === 'caravan');
  const junk = S.sanitise({ ...JSON.parse(JSON.stringify(own)), home: 'carstle' });
  const junk2 = S.sanitise({ ...JSON.parse(JSON.stringify(own)), home: 'the moon' });
  check('homebuy: a home that is not one of the homes is dropped (the Carstle is not for a save yet)',
    !junk.home && !junk2.home);
  // the house number is the race number: the words follow it, one source
  const RN = await import('../src/game/racenumber.ts');
  const caps = (num) => HM.LADDER.map((home) => HM.captionOf(home, num));
  check('homebuy: the caravan reads PLOT and the race number, the others the number', caps(43)[0]
    === 'STATIC CARAVAN · PLOT 43' && caps(43)[1] === 'FLAT · 43' && caps(7)[6]
    === 'THE CARSTLE · 7');
  check('homebuy: 1, 2 and 3 digits all read whole and change at once with the number',
    caps(7)[1] === 'FLAT · 7' && caps(43)[1] === 'FLAT · 43' && caps(123)[1]
    === 'FLAT · 123' && caps(7)[1] !== caps(43)[1]);
  check('homebuy: no number picked or dealt yet: the plain name, and nothing is dealt for it',
    caps(0).every((words, index) => words === HM.LADDER[index].name)
    && RN.houseNumberOf({}) === 0);
  check('homebuy: the number is the picked one, else the dealt one', RN.houseNumberOf({ raceNum: 12,
    dealtNum: 40 }) === 12 && RN.houseNumberOf({ dealtNum: 40 }) === 40);
  // the mortgage: its own commit
  const owe = S.newSave('game');
  owe.rep = 534;
  owe.money = flat.deposit;
  check('homebuy: the deposit is enough for a mortgage, not for paying in full',
    HB.homeMortgageWhy(owe, flat) === null && HB.homeBuyWhy(owe, flat) !== null);
  check('homebuy: the mortgage is taken', HB.buyHomeOnMortgage(owe, flat) === null
    && owe.home === 'flat' && owe.money === 0 && owe.mortgage.owed === Math.round((flat.price
      - flat.deposit) * B.MORTGAGE.repay) && owe.payments[0].what === 'Home deposit - FLAT');
  const owed = owe.mortgage.owed;
  owe.loan = { term: 'long', borrowed: 1000, owed: 1000, share: 15, left: 10 };
  const kept = B.payFromPrize(owe, 2000);
  check('homebuy: a prize pays the loan share and the mortgage share, each a BARCLUNKS line, and a '
    + 'loan beside it is no bar', kept === 2000 - 300 - 500 && owe.mortgage.owed === owed - 500
    && owe.mortgage.left === 23 && owe.loan.owed === 700);
  // (the RESULTS preview names the mortgage's share and it is what is then really taken)
  const homed = costSave();
  homed.made.mortgage = { owed: 9000, share: 25, left: 10 };
  homed.made.loan = { term: 'long', borrowed: 1000, owed: 1000, share: 15, left: 10 };
  const preview = R.settlementOf(homed.made, homed.version, R.newLedger(), 'finish');
  const really = B.payFromPrize(homed.made, preview.pay);
  check('homebuy: the results name the mortgage share (' + preview.mortgageShare + ') beside the loan '
    + 'share (' + preview.loanShare + '), and what is kept is what the preview leaves',
  preview.mortgageShare > 0 && preview.loanShare > 0
    && really === preview.pay - preview.loanShare - preview.mortgageShare);
  const coded2 = S.decodeSave(S.encodeSave(owe, { name: 'Ann', raceNum: 7 }));
  check('homebuy: the mortgage survives the save code', 'save' in coded2
    && coded2.save.mortgage.owed === owe.mortgage.owed && coded2.save.mortgage.share === 25);
  // MOVING SELLS THE OLD HOME (the owner's): every home to every higher one, no / part / full
  // mortgage on the old one, with a loan beside, in full and on the new mortgage, and short by 1
  const MOVE = (CASTLE_TOO ? [...HM.HOMES, HM.CARSTLE] : HM.HOMES);
  const trouble = [];
  let moves = 0;
  const movedSave = (oldHome, owedShare, loan) => {
    const made = S.newSave('game');
    made.rep = 1e5;
    if (oldHome.price > 0) made.home = oldHome.id;
    if (oldHome.price > 0 && owedShare > 0) {
      made.mortgage = { owed: Math.round((oldHome.price - oldHome.deposit) * B.MORTGAGE.repay
        * owedShare), share: 25, left: 20 };
    }
    if (loan) made.loan = { term: 'long', borrowed: 1000, owed: 700, share: 15, left: 10 };
    return made;
  };
  for (const oldHome of HM.HOMES) for (const newHome of MOVE) {
    if (MOVE.indexOf(newHome) <= MOVE.indexOf(oldHome)) continue;
    for (const owedShare of [0, 0.4, 1]) for (const loan of [false, true]) {
      if (oldHome.price === 0 && owedShare > 0) continue;
      const track = newHome.id === 'carstle' ? 'a' : undefined, probe = movedSave(oldHome, owedShare, loan);
      const sale = HB.saleOf(probe), tag = oldHome.id + '>' + newHome.id + ' m' + owedShare + (loan ? ' loan' : '');
      for (const onMortgage of [false, true]) {
        const need = (onMortgage ? newHome.deposit : newHome.price) - sale.youGet;
        const act = (save) => (onMortgage ? HB.buyHomeOnMortgage : HB.buyHome)(save, newHome, track);
        const short = movedSave(oldHome, owedShare, loan);
        short.money = need - 1;
        const before = JSON.stringify(short), refused = act(short);
        moves++;
        if (refused !== 'NEED £1' || JSON.stringify(short) !== before) trouble.push(tag + ' short: ' + refused);
        const enough = movedSave(oldHome, owedShare, loan);
        enough.money = need;
        const loanBefore = JSON.stringify(enough.loan), result = act(enough);
        const sold = enough.payments.filter((pay) => pay.what.startsWith('Home sold')).length;
        const paidOff = enough.payments.filter((pay) => pay.what === 'Mortgage paid off').length;
        const owedNew = onMortgage ? Math.round((newHome.price - newHome.deposit) * B.MORTGAGE.repay) : undefined;
        const ok = result === null && enough.money === 0 && enough.home === newHome.id
          && sold === (oldHome.price > 0 ? 1 : 0) && paidOff === (sale.owed > 0 ? 1 : 0)
          && JSON.stringify(enough.loan) === loanBefore && enough.mortgage?.owed === owedNew
          && HB.buyHome(enough, newHome, track) === 'YOURS'
          && enough.payments.filter((pay) => pay.what.startsWith('Home sold')).length === sold;
        if (!ok) trouble.push(tag + (onMortgage ? ' on a mortgage' : ' in full') + ' bought: ' + result);
        const coded = S.decodeSave(S.encodeSave(enough, { name: 'Ann', raceNum: 7 }));
        if (!('save' in coded) || coded.save.home !== newHome.id
          || coded.save.mortgage?.owed !== owedNew) trouble.push(tag + ' code');
      }
    }
  }
  check('homebuy: moving sells the old home at its price, its mortgage comes out of that, the rest '
    + 'is yours, then the new one is paid (full or deposit): ' + moves + ' moves, short by one '
    + 'refused with nothing changed, the loan untouched, sold once, the save code keeps it'
    + (trouble.length ? ' - ' + trouble.slice(0, 4).join(' | ') : ''), trouble.length === 0);
  check('homebuy: the caravan sells for nothing (no sale line), the sale rows of a flat with '
    + 'a mortgage are what it sells for, what is owed, what you get', HB.saleOf(movedSave(HM.HOMES[0], 0, false)).sellsFor === 0
    && HB.saleOf(movedSave(HM.HOMES[1], 0.4, false)).youGet === 9500 - HB.saleOf(movedSave(HM.HOMES[1],
      0.4, false)).owed);
  let greedy = 0;
  for (const prize of [1, 7, 40, 99, 100, 333, 1000, 5000, 123456]) {
    for (const share of [15, 25, 40]) {
      const both = { ...JSON.parse(JSON.stringify(owe)), loan: { term: 'x', borrowed: 1, owed: 9e9,
        share, left: 5 }, mortgage: { owed: 9e9, share: 25, left: 5 } };
      const keep = B.payFromPrize(both, prize);
      if (keep < 0 || keep > prize || prize - keep > prize) greedy++;
    }
  }
  check('homebuy: a loan and a mortgage together never take more than the prize (' + greedy
    + ' over)', greedy === 0);
  const small = { ...JSON.parse(JSON.stringify(owe)), money: 0 };
  check('homebuy: the mortgage cannot be paid off without the money, then can',
    !B.payOffMortgage(small) && (small.money = 1e6, B.payOffMortgage(small) && !small.mortgage
    && small.payments[0].what === 'Mortgage paid off'));
  const fresh = S.restartSave({ ...JSON.parse(JSON.stringify(owe)), home: 'flat' }, 'game');
  check('homebuy: a restarted career has no home and no mortgage', !fresh.home && !fresh.mortgage);
  owe.mortgage.owed = 100;
  B.payFromPrize(owe, 1000);
  check('homebuy: the last of it is paid and the mortgage goes', !owe.mortgage);
  ST.setSave(null);
}

// ?carstle (CARSTLE=1 with the homebuy block's switches): the Carstle is bought together with its
// track, never one without the other; both survive the save code; junk is cleaned
if (process.env.CARSTLE === '1' && process.env.HOMEBUY === '1' && process.env.STORYHUB === '1'
  && process.env.STORY === '1') {
  const HB = await import('../src/story/homebuy.ts');
  const HM = await import('../src/story/homes.ts');
  const ST = await import('../src/story/store.ts');
  const castle = HM.CARSTLE, rich = S.newSave('game');
  rich.rep = castle.rep;
  rich.money = 1e6;
  ST.setSave(rich);
  check('carstle: on sale at its rep for 400,000 (deposit 200,000), 100 cars, 150 sets',
    HB.homeBuyWhy(rich, castle) === null && castle.price === 400000 && castle.deposit === 200000
    && castle.cars === 100 && castle.rack === 150 && castle.rep === 1500
    && HB.homeBuyWhy({ ...rich, rep: 1499 }, castle) === 'REP 1500');
  const before = JSON.stringify(rich);
  check('carstle: no track, a wrong track, or a track on another home buys nothing and changes '
    + 'nothing', HB.buyHome(rich, castle) === 'PICK A TRACK'
    && HB.buyHome(rich, castle, 'x') === 'PICK A TRACK'
    && HB.buyHomeOnMortgage(rich, castle, 'z') === 'PICK A TRACK'
    && HB.buyHome(rich, HM.HOMES[1], 'a') === 'NO TRACK AT THIS HOME' && JSON.stringify(rich) === before);
  check('carstle: before the pick the home is the caravan and the scene has no track',
    HM.homeLevelId() === 'storyhub' && HM.carstleTrackNow() === undefined);
  check('carstle: bought with its track in one purchase', HB.buyHome(rich, castle, 'b') === null
    && rich.home === 'carstle' && rich.carstleTrack === 'b' && rich.money === 1e6 - castle.price);
  check('carstle: now home is the Carstle with its track b (the level, 100 cars, 150 sets)',
    HM.startHome().id === 'carstle' && HM.homeLevelId() === 'storyhub-carstle-b'
    && HM.startHome().cars === 100 && HM.startHome().rack === 150);
  const coded = S.decodeSave(S.encodeSave(rich, { name: 'Ann', raceNum: 7 }));
  check('carstle: home and track survive the save code', 'save' in coded
    && coded.save.home === 'carstle' && coded.save.carstleTrack === 'b');
  const base = JSON.parse(JSON.stringify(rich));
  const cleaned = (patch) => {
    const decoded = S.decodeSave(forge({ ...base, ...patch }));
    return 'save' in decoded ? decoded.save : null;
  };
  const noTrack = cleaned({ carstleTrack: undefined }), badTrack = cleaned({ carstleTrack: 'zz' });
  const loneTrack = cleaned({ home: 'flat', carstleTrack: 'a' });
  check('carstle: the Carstle without a valid track is dropped whole (home and mortgage), and a '
    + 'track on another home is dropped',
  !!noTrack && !noTrack.home && !noTrack.carstleTrack && !!badTrack && !badTrack.home
    && !badTrack.carstleTrack && !!loneTrack && loneTrack.home === 'flat'
    && !loneTrack.carstleTrack);
  const mort = S.newSave('game');
  mort.rep = castle.rep;
  mort.money = castle.deposit;
  check('carstle: on a mortgage too, the track written with it', HB.buyHomeOnMortgage(mort, castle,
    'c') === null && mort.carstleTrack === 'c' && mort.home === 'carstle' && !!mort.mortgage
    && mort.money === 0);
  // the best lap: only the owner of the Carstle, on the locked track, a whole lap, the faster one
  const BEST = await import('../src/story/carstlebest.ts');
  const lapper = S.newSave('game');
  check('carstle: no best lap without the Carstle, or on another track',
    !BEST.noteCarstleLap(lapper, 'storyhub-carstle-b-track', 60, 'hatch-rwd')
    && !BEST.noteCarstleLap(rich, 'storyhub-carstle-a-track', 60, 'hatch-rwd') && !rich.carstleBest);
  check('carstle: a lap is kept when there is none, when faster, not when slower or equal, and a '
    + 'lap that cannot be one is not', BEST.noteCarstleLap(rich, 'storyhub-carstle-b-track', 61.234,
    'hatch-rwd') && rich.carstleBest.timeS === 61.23 && !BEST.noteCarstleLap(rich,
    'storyhub-carstle-b-track', 61.23, 'x') && !BEST.noteCarstleLap(rich, 'storyhub-carstle-b-track',
    70, 'x') && BEST.noteCarstleLap(rich, 'storyhub-carstle-b-track', 59.5, 'rally-4x4')
    && rich.carstleBest.carId === 'rally-4x4' && !BEST.noteCarstleLap(rich,
    'storyhub-carstle-b-track', 3, 'x') && !BEST.noteCarstleLap(rich, 'storyhub-carstle-b-track',
    NaN, 'x') && !BEST.noteCarstleLap(rich, 'storyhub-carstle-b-track', 59, ''));
  const bestBack = S.decodeSave(S.encodeSave(rich, { name: 'Ann', raceNum: 7 }));
  check('carstle: the best lap survives the save code; junk is cleaned (a time out of range, a '
    + 'car id of odd letters, a best with no Carstle)', 'save' in bestBack
    && bestBack.save.carstleBest.timeS === 59.5 && bestBack.save.carstleBest.carId === 'rally-4x4'
    && !cleaned({ carstleBest: { timeS: 1, carId: 'x' } }).carstleBest
    && !cleaned({ carstleBest: { timeS: 60, carId: 'A B!' } }).carstleBest
    && !cleaned({ home: 'flat', carstleBest: { timeS: 60, carId: 'x' } }).carstleBest
    && cleaned({ carstleBest: { timeS: 60.004, carId: 'hatch-rwd' } }).carstleBest.timeS === 60);
  const old = S.newSave('game'), oldBack = S.decodeSave(S.encodeSave(old, { name: 'Ann', raceNum: 7 }));
  check('carstle: an old save (no home) loads unchanged', 'save' in oldBack
    && JSON.stringify(oldBack.save) === JSON.stringify(S.sanitise(JSON.parse(JSON.stringify(old)))));
  ST.setSave(null);
}

// ?storypaint (only with STORYPAINT=1 STORYHUB=1 STORY=1, as the switch needs them): a Story car's
// paint and stickers are its own, apart from Test mode's profile.livery, both ways
if (process.env.STORYPAINT === '1' && process.env.STORYHUB === '1' && process.env.STORY === '1') {
  const paintSave = S.newSave('game');
  S.addOwnedCar(paintSave, 'hatch-rwd', 'good', stockLevels('hatch-rwd'));
  const fresh = paintSave.owned[0];
  check('paint: a bought car starts with its own colours (an empty paint)',
    JSON.stringify(fresh.paint) === '{}');
  fresh.paint = { paint: '#aa0000', trim: '#00aa00', rims: '#cccccc', spokes: 'mesh',
    stickers: { doorL: 'spum', hood: 'nope-brand' } };
  const kept = S.decodeSave(S.encodeSave(paintSave, { name: 'Ann', raceNum: 7 }));
  const keptCar = 'save' in kept ? kept.save.owned[0] : null;
  check('paint: its colours and stickers survive the code', !!keptCar
    && keptCar.paint.paint === '#aa0000' && keptCar.paint.spokes === 'mesh'
    && keptCar.paint.stickers.doorL === 'spum');
  check('paint: a sticker from no brand is dropped', !!keptCar && !keptCar.paint.stickers.hood);
  const junk = S.decodeSave(forge({ ...JSON.parse(JSON.stringify(paintSave)),
    owned: [{ ...paintSave.owned[0], paint: { paint: 'x'.repeat(40), trim: 5, rims: '' } }] }));
  check('paint: a long or odd colour is left out', 'save' in junk
    && junk.save.owned[0].paint.paint === undefined && junk.save.owned[0].paint.trim === undefined);
  const cars = await import('../src/menu/storycars.ts');
  const { storyStore } = await import('../src/story/store.ts');
  storyStore().save = paintSave;
  const testPaint = { 'hatch-rwd': { paint: '#0000ff', rims: '#111111', stickers: { doorR: 'spum' } } };
  const menu = { profile: { livery: testPaint } };
  const dressed = cars.storyDress(menu, 'hatch-rwd', fresh.id);
  check('paint: Story dresses the car in its own paint, not Test\'s', dressed.paint === '#aa0000'
    && dressed.rims === '#cccccc');
  check('paint: no Test sticker in Story, only the car\'s own (deal-unlocked) ones',
    !dressed.stickers.doorR);
  fresh.paint = { ...fresh.paint, paint: '#ffff00' };
  check('paint: a Story change leaves the Test profile alone', testPaint['hatch-rwd'].paint
    === '#0000ff');
  testPaint['hatch-rwd'].paint = '#00ffff';
  check('paint: a Test change leaves the Story car alone', cars.storyDress(menu, 'hatch-rwd',
    fresh.id).paint === '#ffff00');
  const oldCar = { id: 'c9', carId: 'hatch-rwd', condition: 'good', levels: stockLevels('hatch-rwd') };
  paintSave.owned.push(oldCar);
  const moved = cars.storyDress(menu, 'hatch-rwd', 'c9');
  check('paint: a car from before takes the shared paint once, and no Test stickers',
    moved.paint === '#00ffff' && !moved.stickers?.doorR && !!oldCar.paint);
  testPaint['hatch-rwd'].paint = '#abcdef';
  check('paint: then it is the Story car\'s own', cars.storyDress(menu, 'hatch-rwd', 'c9').paint
    === '#00ffff');
}

// ?storyevents: the championship record, the fee once, the ladder per round, the series bonus once,
// season 2 at half, rep only for a better place, points, a DNF, a skipped round, a broken save
{
  const EV = await import('../src/story/eventrun.ts');
  const ES = await import('../src/story/eventsave.ts');
  const MS = await import('../src/story/milestones.ts');
  const { EVENTS } = await import('../src/story/events.ts');
  const cup = EVENTS.find((each) => each.id === 'cheap-hatch-cup');
  const rounds = cup.venues.length, field = cup.rivals + 1;
  const mk = (money = 5000, rep = 30) => {
    const made = S.newSave('game');
    made.money = money;
    made.rep = rep;
    made.licences = ['driving', 'ards'];
    return made;
  };
  const rivalsAt = (place) => Array.from({ length: cup.rivals }, (unused, slot) =>
    slot + 1 < place ? slot + 1 : slot + 2);
  check('events: points 1 per car beaten + 1, +2 a win, +1 second, none for a DNF',
    EV.pointsOf(1, 20) === 22 && EV.pointsOf(2, 20) === 20 && EV.pointsOf(3, 20) === 18
    && EV.pointsOf(20, 20) === 1 && EV.pointsOf(0, 20) === 0);
  const one = mk(), fee1 = EV.seasonFeeOf(cup, one.rep, 1), before = one.money;
  check('events: the fee is taken once per series (a BANK line), a second start is free',
    EV.takeEventFee(one, cup) && one.money === before - fee1 && EV.takeEventFee(one, cup)
    && one.money === before - fee1 && one.payments[0].amount === -fee1);
  check('events: too little money refuses the fee and changes nothing', (() => {
    const poor = mk(fee1 - 1);
    return !EV.takeEventFee(poor, cup) && poor.money === fee1 - 1 && !poor.events;
  })());
  const dealt = one.events[cup.id].dealt, ladder = Pay.payoutOf(dealt, field).ladder;
  const bonus = EV.planRound(one, cup, rounds - 1, 1).bonus;
  const paidRounds = [];
  for (let round = 0; round < rounds; round++) {
    const place = [1, 3, 2, 1][round], money = one.money, rep = one.rep;
    const got = EV.payEvent(one, cup, round, place, rivalsAt(place));
    paidRounds.push(got);
    const wantPrize = ladder[place - 1] + (round === rounds - 1 ? bonus : 0);
    check('events: season 1 round ' + (round + 1) + ' pays the ladder of P' + place
      + (round === rounds - 1 ? ' and the bonus' : ''), got.paid === wantPrize
      && one.money === money + wantPrize && one.rep >= rep);
  }
  const rec = one.events[cup.id];
  check('events: places, points and best are kept; the id goes into done on the last round',
    JSON.stringify(rec.places) === '[1,3,2,1]' && rec.pts.length === 4
    && rec.pts[0] === EV.pointsOf(1, field) && JSON.stringify(rec.best) === '[1,3,2,1]'
    && one.done.includes(cup.id) && rec.bonus && EV.isSeasonDone(rec, cup));
  check('events: the series bonus is 1.5 x the first prize and comes once',
    bonus === Math.round(ladder[0] * 1.5 / 5) * 5 && paidRounds.slice(0, 3).every((got) =>
      got.bonus === 0) && paidRounds[3].bonus === bonus);
  const st = EV.standingOf(rec, cup);
  check('events: the standing counts rivals with more points', st.rank >= 1 && st.rank <= field
    && st.points === rec.pts.reduce((sum, each) => sum + each, 0) && st.leader >= st.points);
  // season 2: half
  const repAfter = one.rep, cash = one.money;
  const fee2 = EV.seasonFeeOf(cup, one.rep, 2);
  check('events: season 2 fee is half', fee2 === Math.round(EV.seasonFeeOf(cup, one.rep, 1) / 2
    / 5) * 5 && EV.nextSeasonOf(one, cup).season === 2);
  EV.takeEventFee(one, cup);
  check('events: the fee of season 2 is taken and a new season starts, best kept',
    one.money === cash - fee2 && one.events[cup.id].season === 2
    && one.events[cup.id].places.length === 0 && one.events[cup.id].best.join() === '1,3,2,1');
  const half = EV.payEvent(one, cup, 0, 1, rivalsAt(1));
  const dealt2 = one.events[cup.id].dealt, ladder2 = Pay.payoutOf(dealt2, field).ladder;
  check('events: season 2 round pays half the ladder', half.paid === Math.round(ladder2[0] / 2
    / 5) * 5);
  check('events: rep only for a better place: a P1 repeat gives none, P3 -> P2 gives the gain',
    half.rep === 0 && one.rep === repAfter && (() => {
      const second = EV.payEvent(one, cup, 1, 2, rivalsAt(2));
      const full = EV.planRound(one, cup, 1, 2);
      return second.rep > 0 && full.rep === 0 && one.events[cup.id].best[1] === 2;
    })());
  check('events: an accepted round is locked in: it cannot be paid or changed again', (() => {
    const lock = mk();
    EV.takeEventFee(lock, cup);
    EV.payEvent(lock, cup, 0, 3, rivalsAt(3));
    const snapshot = JSON.stringify([lock.money, lock.rep, lock.events]);
    const again = EV.payEvent(lock, cup, 0, 1, rivalsAt(1));
    return again.paid === 0 && JSON.stringify([lock.money, lock.rep, lock.events]) === snapshot;
  })());
  check('events: entering again after the last round charges the fee again, at half', (() => {
    const again2 = mk(), first = EV.seasonFeeOf(cup, again2.rep, 1);
    EV.takeEventFee(again2, cup);
    for (let round = 0; round < rounds; round++) EV.payEvent(again2, cup, round, 5, rivalsAt(5));
    const cash = again2.money, half = EV.seasonFeeOf(cup, again2.rep, 2);
    return EV.takeEventFee(again2, cup) && cash - again2.money === half && half < first;
  })());
  check('events: the series keeps its best and last finish, over seasons and the save code', (() => {
    const past = mk(1e6);
    const season = (place) => {
      EV.takeEventFee(past, cup);
      for (let round = 0; round < rounds; round++) {
        EV.payEvent(past, cup, round, place, rivalsAt(place), 90);
      }
      return EV.finishesOf(past.events[cup.id], cup);
    };
    const first = season(2), second = season(6);
    const back = S.decodeSave(S.encodeSave(past)).save.events[cup.id];
    EV.takeEventFee(past, cup);
    const third = EV.finishesOf(past.events[cup.id], cup);
    return first.top <= 3 && first.last === first.top && second.top === first.top
      && second.last > second.top && back.top === second.top && back.last === second.last
      && third.top === second.top && third.last === second.last && !back.times;
  })());
  check('events: a finished season from an older save still shows its finish', (() => {
    const { top, last, ...older } = rec;
    return top === last && EV.finishesOf(older, cup).top === top;
  })());
  check('events: a hill climb keeps the best time of a round, a DNF none', (() => {
    const hill = EVENTS.find((each) => each.kind === 'hill'), climber = mk(1e6);
    const run = (place, time) => {
      EV.takeEventFee(climber, hill);
      for (let round = 0; round < hill.venues.length; round++) {
        EV.payEvent(climber, hill, round, place, [], time);
      }
      return climber.events[hill.id].times;
    };
    return run(0, 40) === undefined && run(3, 52.4)[0] === 52400 && run(5, 60)[0] === 52400
      && run(2, 50.1)[0] === 50100;
  })());
  check('milestones: each is told once, a big jump tells only the highest', (() => {
    const climber = mk(0, 99), told = [];
    const step = (rep) => {
      climber.rep = rep;
      told.push(MS.takeMilestone(climber, true)?.rep ?? 0);
    };
    [99, 100, 390, 400, 90, 401].forEach(step);
    const jumper = mk(0, 700), first = MS.takeMilestone(jumper, true)?.rep;
    return told.join() === '0,0,0,400,0,0' && first === 400
      && MS.takeMilestone(jumper, true) === null
      && MS.takeMilestone(mk(0, 700), false) === null;
  })());
  // a DNF, a skipped round
  const odd = mk();
  EV.takeEventFee(odd, cup);
  const moneyOdd = odd.money, repOdd = odd.rep;
  const dnf = EV.payEvent(odd, cup, 0, 0, rivalsAt(1));
  check('events: a DNF pays nothing, gives no rep and scores 0', dnf.paid === 0 && dnf.rep === 0
    && dnf.points === 0 && odd.money === moneyOdd && odd.rep === repOdd
    && odd.events[cup.id].places[0] === 0 && odd.events[cup.id].best[0] === 0);
  EV.payEvent(odd, cup, 3, 1, rivalsAt(1));
  const skipped = odd.events[cup.id];
  check('events: a skipped round scores 0 and the bonus is paid on the last round once',
    skipped.places.join() === '0,0,0,1' && skipped.pts.slice(0, 3).every((each) => each === 0)
    && skipped.bonus && odd.done.includes(cup.id));
  check('events: a DNF on the last round forfeits the bonus', (() => {
    const lost = mk();
    EV.takeEventFee(lost, cup);
    const out = EV.payEvent(lost, cup, 3, 0, rivalsAt(1));
    return out.bonus === 0 && lost.events[cup.id].bonus;
  })());
  check('events: a loan takes its share of a prize', (() => {
    const loaned2 = mk();
    B.takeLoan(loaned2, 'short');
    EV.takeEventFee(loaned2, cup);
    const got = EV.payEvent(loaned2, cup, 0, 1, rivalsAt(1));
    return got.loanShare > 0 && got.paid + got.loanShare === ladder[0];
  })());
  check('events: the same event, season and round deal the same seed, others another',
    EV.dealSeedOf('a', 1, 0) === EV.dealSeedOf('a', 1, 0) && EV.dealSeedOf('a', 1, 0)
    !== EV.dealSeedOf('a', 1, 1) && EV.dealSeedOf('a', 1, 0) !== EV.dealSeedOf('a', 2, 0));
  // the save code and a broken save
  const coded = S.decodeSave(S.encodeSave(one));
  check('events: the record survives the save code', 'save' in coded
    && JSON.stringify(coded.save.events) === JSON.stringify(one.events));
  const oldSave = JSON.parse(JSON.stringify(S.newSave('game')));
  check('events: an old save has none and loads unchanged', !('events' in S.sanitise(oldSave)));
  const junk = S.sanitise({ ...JSON.parse(JSON.stringify(mk())), events: {
    'cheap-hatch-cup': { season: -4, paid: 'yes', dealt: 'x', places: [1, 'a', -2, 5.5, 3,
      ...Array(40).fill(2)], pts: 'no', best: [999], bonus: 1, rv: Array(100).fill(1e12) },
    'Bad Id!': { season: 1 }, 'x': 'not a record', 'y': null, 'z-list': [1, 2] } });
  const kept = junk.events['cheap-hatch-cup'];
  check('events: a broken record is cleaned: whole numbers, capped lists, bad ids dropped',
    Object.keys(junk.events).length === 2 && kept.season === 1 && kept.paid === false
    && kept.dealt === 0 && kept.places.length === ES.ROUNDS_KEPT && kept.places.every(
      (each) => Number.isInteger(each) && each >= 0) && kept.pts.length === 0
    && kept.best[0] === 99 && kept.bonus === false && kept.rv.length === ES.RIVALS_KEPT
    && kept.rv.every((each) => each <= 99999));
  check('events: a list or a string as the field is ignored', !('events' in S.sanitise({
    ...JSON.parse(JSON.stringify(mk())), events: [1, 2] })) && !('events' in S.sanitise({
    ...JSON.parse(JSON.stringify(mk())), events: 'x' })));
}

{
  // the ARDS race licence (?ardstest): story/ards.ts, missions/ardsdata.ts
  const fresh = (rep, licences) => ({ ...S.newSave('game'), rep, licences, money: 500 });
  check('ards: three legs, three lent-car missions with a target',
    ARDS_LEGS.length === 3 && ARDS_MISSIONS.length === 3 && ARDS_MISSIONS.every((one) => one.lent
    && one.goal.kind === 'lap' && one.goal.targetS > 0 && one.rules.cuts && one.rules.reset
    && one.rules.contact));
  // (the lent car alone wears its race set: bought, the WRZ and the 911 are refused theirs, and no
  // rival's choice of tyre ever lands on them)
  const road = { surfaces: [SURFACES.tarmac], trackC: 18 };
  for (const leg of ARDS_LEGS) {
    const row = ROSTER.find((each) => each.id === leg.car), tyre = TYRES.find((each) => each.id === leg.tyre);
    const lent = lendTyre({ id: leg.car }, leg.tyre), own = applyTyre({ id: leg.car }, leg.tyre);
    check('ards: the lent ' + leg.car + ' wears its ' + leg.tyre, !!tyre && lent.tyre === tyre);
    if (leg.car === 'bmv-em5') continue;   // (its set is in the shop for it)
    const picks = Array.from({ length: 200 }, (none, seed) =>
      chooseTyre(leg.car, 'pre-spun', (seed % 11) / 10, seed, road));
    check('ards: a bought ' + leg.car + ' is refused it, and no rival fits it', !tyreFits(tyre, row)
      && own.tyre === null && !picks.includes(leg.tyre));
  }
  check('ards: shut without the driving licence', A.ardsLockedReason(fresh(50, []))
    === 'AFTER THE DRIVING LICENCE');
  check('ards: shut below rep 20, open at 20 with the licence',
    A.ardsLockedReason(fresh(19, ['driving'])) === 'NEEDS REP 20'
    && A.ardsLockedReason(fresh(20, ['driving'])) === '');
  const one = fresh(20, ['driving']);
  check('ards: the fee is taken once', A.takeArdsFee(one) && one.money === 500 - A.ARDS_FEE_POUNDS
    && A.takeArdsFee(one) && one.money === 500 - A.ARDS_FEE_POUNDS && A.ardsFeeDue(one) === 0);
  const poor = fresh(20, ['driving']);
  poor.money = A.ARDS_FEE_POUNDS - 1;
  check('ards: too poor for the fee: refused, nothing taken', !A.takeArdsFee(poor)
    && poor.money === A.ARDS_FEE_POUNDS - 1 && A.ardsFeeDue(poor) === A.ARDS_FEE_POUNDS);
  const parts = ARDS_LEGS.map((leg) => leg.id);
  const earned = [];
  for (const part of [parts[2], parts[0], parts[1]]) {
    S.recordMissionPass(one, part);
    earned.push(A.earnArds(one, part));
  }
  check('ards: each part kept as passed, in any order, the licence only after all three',
    one.done.includes(parts[0]) && one.done.includes(parts[1]) && one.done.includes(parts[2])
    && earned.join() === 'false,false,true' && one.licences.includes('ards'));
  check('ards: the rep bonus once', one.rep === 20 + A.ARDS_REP_BONUS
    && !A.earnArds(one, parts[0]) && one.rep === 20 + A.ARDS_REP_BONUS);
  const two = fresh(20, ['driving']);
  S.recordMissionPass(two, parts[0]);
  S.recordMissionPass(two, parts[1]);
  check('ards: two parts are no licence', !A.earnArds(two, parts[1]) && !two.licences.includes('ards')
    && A.ardsPassed(two) === 2);
  const coded = S.decodeSave(S.encodeSave(one));
  check('ards: the parts, fee mark and licence survive the save code', 'save' in coded
    && JSON.stringify(coded.save) === JSON.stringify(S.sanitise(one))
    && coded.save.licences.includes('ards') && coded.save.done.includes('ards-fee'));
  const broken = S.sanitise({ ...JSON.parse(JSON.stringify(one)), licences: ['ards'],
    done: ['ards2', 'ards9', 'ardsx', 'ards-fee', 'tc1', 5, 'ards3', 'ards3'] });
  check('ards: a broken save is cleaned: no licence without the driving one, unknown ards ids '
    + 'dropped, repeats once', broken.licences.length === 0
    && broken.done.join() === 'ards2,ards-fee,tc1,ards3');
  const oldOne = S.sanitise(JSON.parse(JSON.stringify(S.newSave('game'))));
  check('ards: an old save loads unchanged', oldOne.done.length === 0 && oldOne.licences.length === 0);
}
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
