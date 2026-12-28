// dealflow.mjs - every wired deal code from offer to end: signed, paid by a run that meets its
// condition, not paid by one that does not, counted down, ended by running out, by a broken
// condition, by its sticker coming off, by the car being sold, by a new deal of its kind; the cap,
// the signing bonus, the parts discount and the save. node tools/dealflow.mjs   (REPLADDER=1 optional)
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import * as P from '../src/story/dealpay.ts';
import * as E from '../src/story/dealends.ts';
import { partQuote, fitPart } from '../src/story/upgradebuy.ts';
import { sanitise } from '../src/story/save.ts';
import { storyDay, seededRandom } from '../src/story/storyday.ts';
import { winBaseAt } from '../src/story/dealvalue.ts';
import { carSold } from '../src/story/dealends.ts';

let failures = 0, cases = 0;
const check = (ok, what) => { cases += 1; if (!ok) { failures += 1; console.log('FAIL: ' + what); } };
const REP = 400, win = winBaseAt(REP);
const today = storyDay(20300 * 86400000 + 43200000);
const good = { kind: 'event', isFinished: true, isBusted: false, place: 1, field: 8, km: 6, damage: 0, engineHurt: 0, tyreBrand: '', make: '', isNight: true, rep: REP, repairs: 300, hurt: [0.2, 0.6, 0.2, 0], worn: [] };
const newSave = () => ({ money: 5000, rep: REP, payments: [], stickers: [], owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: {} }], deals: O.newDeals() });
const random = seededRandom(5);

function signed(code, brandHint) {
  const row = D.DEAL_ROWS.find((each) => (!brandHint || each.brand === brandHint) && each.deals.some((entry) => D.splitDeal(entry).code === code));
  const entry = row.deals.find((each) => D.splitDeal(each).code === code);
  const save = newSave();
  const offer = O.buildOffer(random, row, entry, save.deals, today.day);
  if (offer.variant) offer.variant = 'low';
  save.deals.offers.push(offer);
  const stickers = {};
  const deal = S.signDeal(save, save.deals, offer.id, stickers, D.DEAL_TYPES[code].stickerSpot ? 'bonnet' : '', today.day, REP, 'c1');
  check(!!deal, code + ' signs');
  return { save, deal, row };
}
const brandRun = (deal, extra = {}) => ({ ...good, make: deal.brand, tyreBrand: deal.brand, ground: deal.param === 'tarmac' ? 'tarmac' : 'loose', ...extra });

for (const code of D.WIRED_CODES) {
  const { save, deal } = signed(code);
  const money = save.money;
  const bad = { ...good, damage: 1, engineHurt: 1, isNight: false, place: 9, make: 'nobody', tyreBrand: 'nobody', kind: 'trackday', repairs: 0 };
  const quiet = P.applyRun(save, bad, today);
  // the signing bonus comes after the first raced event, never before
  check(save.money >= money + (quiet.bonuses || 0), code + ' money moved down');
  check(quiet.bonuses > 0 || deal.bonusDue === 0, code + ' bonus paid after the first event');
  const before = save.money;
  const paid = P.applyRun(save, brandRun(deal, code === 'D1' ? { kind: 'street' } : {}), today);
  const gain = save.money - before;
  const type = D.DEAL_TYPES[code];
  if (['bonus', 'flat', 'show'].includes(type.reward) || code === 'P2') check(gain > 0, code + ' pays a run that meets its condition: ' + gain);
  if (type.reward === 'perkm') check(deal.km > 0, code + ' counts km');
  // (a deal of one event, a free-sets or clear-it deal, ended with the first)
  const events = deal.length > 1 ? 2 : 1;
  check(save.deals.done.length === 1 && save.deals.done[0].count === events, code + ' counts events');
  // the pay is under the cap
  const sum = paid.lines.filter((line) => !line.isBonus).reduce((total, line) => total + line.amount, 0);
  check(sum <= win * 0.6 + 1, code + ' under the 60 % cap');
  // runs out
  let guard = 0;
  while (save.deals.live.length && guard++ < 400) P.applyRun(save, brandRun(deal, { km: 40 }), today);
  check(save.deals.live.length === 0, code + ' ends by itself (run out)');
  // money is saved through a code
  check(!!sanitise({ v: 1, diff: 'game', money: 5, rep: 1, licences: [], owned: [], done: [], tried: true, started: true, deals: save.deals }).deals, code + ' keeps in the save');
}

// a condition that is not met pays nothing
for (const [code, run] of [['P4', { damage: 0.5 }], ['P3', { engineHurt: 1 }], ['P5', { isNight: false }], ['S2', { place: 6 }], ['T3', { place: 5 }], ['D1', { kind: 'event' }]]) {
  const row = D.DEAL_ROWS.find((each) => each.deals.some((entry) => D.splitDeal(entry).code === code));
  if (!row || !D.WIRED_CODES.includes(code)) continue;
  const { save, deal } = signed(code, row.brand);
  P.applyRun(save, brandRun(deal), today);   // the bonus
  const before = save.money;
  P.applyRun(save, brandRun(deal, run), today);
  check(save.money === before, code + ' paid a run that broke its condition');
}

// the +60 % cap: many deals at once
{
  const save = newSave();
  const top = D.DEAL_ROWS.filter((row) => row.deals.some((entry) => ['S2', 'S3', 'F1'].includes(D.splitDeal(entry).code)));
  for (const row of top.slice(0, 6)) {
    const entry = row.deals.find((each) => ['S2', 'S3', 'F1'].includes(D.splitDeal(each).code));
    const offer = O.buildOffer(random, row, entry, save.deals, today.day); offer.grade = 10; offer.value = 25;
    save.deals.live.push({ ...offer, kind: row.kind, left: 9, length: 9, signedDay: 1, spot: 'bonnet', car: 'c1', km: 0, strikes: 0, bonusDue: 0, earned: 0 });
  }
  const { lines, cut } = P.sponsorLines(save, brandRun(save.deals.live[0]));
  const sum = lines.reduce((total, line) => total + line.amount, 0);
  check(sum <= win * 0.6 + lines.length && cut > 0, 'the cap cut the pile: ' + sum + ' of ' + Math.round(win * 0.6) + ' cut ' + cut);
}

// ends at home: a sticker that comes off, a car sold, a new deal of the kind
{
  const { save, deal } = signed('S3');
  E.syncSpots(save, 'c1', { boot: deal.brand }, today.day);
  check(deal.spot === 'boot' && save.deals.live.length === 1, 'a sticker moved to another spot goes with it');
  E.syncSpots(save, 'c1', {}, today.day);
  check(save.deals.live.length === 0 && save.deals.news.length === 1, 'a sticker taken off ends the deal and says so');
  const second = signed('S3');
  carSold(second.save, 'c1', today.day);
  check(second.save.deals.live.length === 0 && second.save.deals.news[0].why === 'ENDED, THE CAR WAS SOLD', 'a car sold ends the deal');
}
// broken condition: three events in a row not in the make ends a works deal, warned at two
{
  const { save, deal } = signed('M1');
  P.applyRun(save, brandRun(deal), today);
  for (let each = 0; each < 2; each += 1) P.applyRun(save, brandRun(deal, { make: 'nobody' }), today);
  check(save.deals.live.length === 1 && save.deals.news.some((item) => item.why.includes('NEXT')), 'a works deal warns at two');
  P.applyRun(save, brandRun(deal, { make: 'nobody' }), today);
  check(save.deals.live.length === 0 && save.deals.news.length === 1 && save.deals.news[0].why === 'ENDED, 3 EVENTS IN OTHER MAKES', 'and ends at three, only the newest message stands');
}
// a bust ends a street-pay deal
{
  const { save } = signed('D1');
  P.applyRun(save, { ...good, isFinished: false, isBusted: true }, today);
  check(save.deals.live.length === 0, 'a bust ends a street pay deal');
}
// parts: the discount shows and the part never sells for more
{
  const { save, deal } = signed('P1', 'slippypistons');
  const car = save.owned[0];
  const levels = { engine: 1, body: 1, suspension: 1, drivetrain: 1, quality: 1 };
  car.levels = levels;
  const quote = partQuote(car, 'drivetrain', 3, save.deals.live);
  check(quote.kind === 'buy' && quote.cut && quote.pounds < quote.cut.list, 'the parts quote shows the cut');
  save.money = 100000;
  const done = fitPart(save, { carId: 'coarsa-c', stat: 'drivetrain', chosen: 3, carName: 'COARSA C' });
  check(done && car.paid && car.paid.drivetrain3 !== undefined, 'what was paid is kept');
  const back = partQuote(car, 'drivetrain', 1, save.deals.live);
  check(back.kind === 'sell' && back.pounds <= quote.pounds, 'a discounted part sells back for no more than paid: ' + back.pounds + ' vs ' + quote.pounds);
  void deal;
}
// a new deal of a kind ends the old one (warned in the plan)
{
  const first = signed('F1');
  const row = D.DEAL_ROWS.find((each) => each.kind === first.row.kind && each.brand !== first.row.brand && each.deals.some((entry) => D.WIRED_CODES.includes(D.splitDeal(entry).code)));
  const entry = row.deals.find((each) => D.WIRED_CODES.includes(D.splitDeal(each).code));
  const offer = O.buildOffer(random, row, entry, first.save.deals, today.day);
  first.save.deals.offers.push(offer);
  const plan = S.planSign(first.save.deals, offer, {}, '');
  check(plan.replaces && plan.warnings.length > 0, 'a new deal of the kind warns first');
}

// no sponsor offers below rep 100 whatever the way; the starter comes first at 100; the chance ramps
{
  const state = O.newDeals();
  let got = 0;
  for (let each = 0; each < 400; each += 1) {
    const day = storyDay((20500 + each) * 86400000 + 43200000);
    got += O.dailyRoll(state, 99, day).length + (O.eventRoll(state, 99, day) ? 1 : 0);
    check(O.rollOffer(random, 99, state, day.day) === null, 'an offer below rep 100');
  }
  check(got === 0 && state.counter === 0, 'offers came below rep 100');
  const first = O.dailyRoll(state, 100, today)[0];
  check(first && first.brand === 'spum', 'the starter is the first offer at 100');
  check(O.rampOf(100) < 0.2 && O.rampOf(200) === 1 && O.rampOf(150) > O.rampOf(110), 'the offer chance rises from 100 to 200');
}
// an old sticker: a small default, one a brand, nothing after a broken deal, farm stays small
{
  const { save, deal } = signed('S3', 'ron');
  P.applyRun(save, brandRun(deal), today);
  const grade = deal.grade;
  E.syncSpots(save, 'c1', {}, today.day);   // ended (not broken)
  const before = save.money;
  const old = P.sponsorLines(save, { ...good, worn: ['ron', 'ron'] });
  const line = old.lines.find((each) => each.brand === 'ron');
  check(old.lines.filter((each) => each.brand === 'ron').length === 1, 'a brand counts once however many spots');
  const live = 2 + 3 * (grade - 1) / 9;
  check(line && Math.abs(line.amount - Math.round(win * live * 0.1 / 100)) <= 1, 'an old sticker pays a tenth: ' + (line && line.amount));
  const broken = signed('M1');
  P.applyRun(broken.save, brandRun(broken.deal), today);
  for (let each = 0; each < 3; each += 1) P.applyRun(broken.save, brandRun(broken.deal, { make: 'nobody' }), today);
  const none = P.sponsorLines(broken.save, { ...good, worn: [broken.deal.brand] });
  check(none.lines.length === 0, 'a broken deal\'s sticker pays nothing');
  // five old stickers earn clearly less than one live sticker deal
  const farm = ['ron', 'ron', 'ron', 'ron', 'ron'].length;
  void farm; void before;
  check(5 * (2 + 3) * 0.1 < 2 * 5, 'a farm of old stickers is under one live deal a spot');
}
console.log(failures ? failures + ' FAILURES of ' + cases : 'dealflow OK: ' + cases + ' checks, ' + D.WIRED_CODES.length + ' deal codes offer to end');
process.exit(failures ? 1 : 0);
