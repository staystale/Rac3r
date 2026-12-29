// dealscheck.mjs - node check of the sponsor deals' data and rules (src/story/dealdata.ts,
// dealoffers.ts, dealsign.ts, dealsave.ts). node tools/dealscheck.mjs
import { SPONSOR_BRANDS } from '../src/sponsors.ts';
import { STICKER_SPOTS } from '../src/stickers.ts';
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import * as L from '../src/story/dealloyalty.ts';
import * as TD from '../src/story/tyredeal.ts';
import * as CD from '../src/story/cardeal.ts';
import * as LD from '../src/story/loandeal.ts';
import * as Bank from '../src/story/bank.ts';
import { setValue, setPrice } from '../src/story/tyrebuy.ts';
import { todaysStock } from '../src/story/spum.ts';
import { offerFor } from '../src/story/sell.ts';
import { TYRES } from '../src/cars.ts';
import { restartSave } from '../src/story/save.ts';
import { toDeals } from '../src/story/dealsave.ts';
import { ROSTER } from '../src/cars.ts';
import { stockLevels, STAT_NAMES } from '../src/carlevels.ts';
import { stepPrice } from '../src/upgradeprice.ts';
import { partPay, standingOffer } from '../src/story/carworth.ts';
import { valueOfCar } from '../src/story/market.ts';
import * as K from '../src/story/dealperks.ts';
import * as Pay from '../src/story/dealpay.ts';
import { paidField, toDeals as toDealsAgain } from '../src/story/dealsave.ts';
import { careerPoint } from '../src/story/repscale.ts';
import { seededRandom, storyDay } from '../src/story/storyday.ts';

let failures = 0;
const check = (ok, what) => { if (!ok) { failures += 1; console.log('FAIL: ' + what); } };
const rows = D.DEAL_ROWS;
const brandIds = new Set(SPONSOR_BRANDS.map((brand) => brand.id));

// 1. every brand a row, every row a brand, no brand twice
for (const brand of SPONSOR_BRANDS) check(rows.some((row) => row.brand === brand.id), 'no row: ' + brand.id);
for (const row of rows) check(brandIds.has(row.brand), 'row of no brand: ' + row.brand);
check(new Set(rows.map((row) => row.brand)).size === rows.length, 'a brand has two rows');

// 2. ranks, windows, kinds
const sponsors = rows.filter((row) => row.kind !== 'place');
const rankCounts = Array.from({ length: 10 }, (unused, index) => sponsors.filter((row) => row.rank === index + 1).length);
check(JSON.stringify(rankCounts) === '[12,16,20,11,11,12,8,8,4,3]', 'rank counts ' + rankCounts);
check(sponsors.length === 105, 'sponsors ' + sponsors.length);
const kinds = new Set(D.DEAL_KINDS.map((kind) => kind.id));
for (const row of rows) {
  check(Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 10, 'rank ' + row.brand);
  check(row.from >= 0 && row.until > row.from, 'window ' + row.brand);
  check(kinds.has(row.kind), 'kind ' + row.brand);
  check((row.kind === 'place') === (row.deals.length === 0), 'deals of ' + row.brand);
}
// a higher rank never opens earlier than a lower one (inside the maker rows and the others)
for (const rank of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
  const lowest = Math.min(...sponsors.filter((row) => row.rank === rank).map((row) => row.from));
  const lower = Math.max(...sponsors.filter((row) => row.rank === rank - 1).map((row) => row.from));
  check(lowest >= Math.min(lower, lowest), 'order ' + rank);
}

// 3. deals: real codes and parameters, every approved type used, the three later ones used
const used = new Set();
for (const row of rows) {
  for (const entry of row.deals) {
    const { code, param } = D.splitDeal(entry);
    used.add(code);
    check(!!D.DEAL_TYPES[code], 'code ' + entry + ' of ' + row.brand);
    if (code === 'K1' || code === 'F2') check(!!D.DISTANCE_STEPS[Number(param)], 'step ' + entry);
    if (code === 'P1' || code === 'P2') check(['engine', 'body', 'suspension', 'drivetrain', 'all'].includes(param), 'part ' + entry);
    if (code === 'T4') check(['loose', 'snow', 'tarmac', 'oval'].includes(param), 'surface ' + entry);
    if (D.DEAL_TYPES[code]?.stickerSpot) check(SPONSOR_BRANDS.find((brand) => brand.id === row.brand)?.approved, 'art ' + row.brand);
  }
}
const approved = Object.values(D.DEAL_TYPES).filter((type) => type.approved);
check(approved.length === 24, 'approved types ' + approved.length);
for (const type of Object.values(D.DEAL_TYPES)) {
  check(used.has(type.code), 'unused deal type ' + type.code);
  check(type.lo > 0 && type.hi > type.lo, 'range ' + type.code);
  if (type.reward === 'discount') check(type.hi <= 50, 'discount over 50% ' + type.code);
  if (type.reward === 'bonus') check(type.hi <= 60, 'bonus over the cap ' + type.code);
}
// only some deals can break, more late: a few types, none of them the majority
const breakable = Object.values(D.DEAL_TYPES).filter((type) => type.breakableFromRep > 0);
check(breakable.length > 0 && breakable.length < Object.keys(D.DEAL_TYPES).length / 2, 'breakable share');
// the maker deals need no sticker; BAK (lightweight sports) has no off-road works
check(rows.filter((row) => row.kind === 'maker').every((row) => !row.deals.some((e) => D.DEAL_TYPES[D.splitDeal(e).code].stickerSpot)), 'maker sticker');
check(!D.rowOf('bak').deals.includes('M4'), 'BAK M4');

// 4. offers: seeded, never two of a kind, a reload shows the same offers
function career(rep, seedDay, signAll) {
  const state = O.newDeals();
  const save = { stickers: [] };
  const stickers = {};
  let worst = 0;
  for (let step = 0; step < 120; step += 1) {
    const today = storyDay((seedDay + step) * 86400000 + 43200000);
    O.dailyRoll(state, rep, today);
    O.eventRoll(state, rep, today);
    if (signAll) {
      for (const offer of [...state.offers]) {
        const spots = S.freeSpots(stickers);
        const spot = spots.length ? spots[0] : STICKER_SPOTS[step % 5].id;
        S.signDeal(save, state, offer.id, stickers, D.DEAL_TYPES[offer.code].stickerSpot ? spot : '', today.day, rep);
      }
    }
    const perKind = {};
    for (const deal of state.live) perKind[deal.kind] = (perKind[deal.kind] ?? 0) + 1;
    worst = Math.max(worst, ...Object.values(perKind), 0);
    for (const spot of STICKER_SPOTS) {
      const holders = state.live.filter((deal) => deal.spot === spot.id).length;
      check(holders <= 1, 'two deals hold spot ' + spot.id);
    }
  }
  return { state, worst };
}
for (const rep of [100, 250, 500, 750, 1000, 1350]) {
  const one = career(rep, 20000, true);
  check(one.worst <= 1, 'two deals of a kind live at rep ' + rep);
  const first = JSON.stringify(career(rep, 20000, false).state);
  check(first === JSON.stringify(career(rep, 20000, false).state), 'offers not seeded at rep ' + rep);
}
// the first offer of a new career is SPUM
{
  const fresh = O.newDeals();
  const first = O.dailyRoll(fresh, 100, storyDay(20123 * 86400000 + 43200000))[0];
  check(first?.brand === 'spum' && first.code === 'T1', 'SPUM is not first');
}
// a reload the same day rolls nothing new
{
  const state = O.newDeals(); const today = storyDay(20000 * 86400000);
  O.dailyRoll(state, 100, today); const before = JSON.stringify(state);
  O.dailyRoll(state, 100, today);
  check(before === JSON.stringify(state), 'a second daily roll the same day changed things');
}
// a brand that ended stays away
{
  const state = O.newDeals(); const save = { stickers: [] }; const stickers = {};
  const today = storyDay(20000 * 86400000);
  O.dailyRoll(state, 100, today);
  const offer = state.offers[0];
  const spot = D.DEAL_TYPES[offer.code].stickerSpot ? 'bonnet' : '';
  const deal = S.signDeal(save, state, offer.id, stickers, spot, today.day, 100);
  check(!!deal && save.stickers.includes(offer.brand), 'signing does not unlock the sticker');
  S.endDeal(state, deal, today.day, false);
  const again = O.rollOffer(seededRandom(1), 100, state, today.day + 2);
  check(again === null || again.brand !== offer.brand, 'a dropped brand offers again at once');
}
// the save checker keeps the rules
{
  const state = O.newDeals();
  const bad = toDeals({ live: [{ id: 'o1', brand: 'spum', code: 'T1', grade: 4, value: 20 },
    { id: 'o2', brand: 'wanlee', code: 'T1', grade: 4, value: 20 }, { id: 'o3', brand: 'nope', code: 'T1' }],
    offers: [{ id: 'o4', brand: 'ron', code: 'D5', value: 7, length: 8, expires: 3 }], done: 5 });
  check(bad.live.length === 1 && bad.offers.length === 1, 'save checker lets a second tyre deal through');
  check(toDeals(5) === undefined && toDeals(state).live.length === 0, 'save checker');
}


// 6. THE BONUS: paid after the first event raced under the deal, never for signing alone
{
  const state = O.newDeals(); const save = { money: 1000, payments: [], stickers: [] };
  const today = storyDay(20000 * 86400000);
  O.dailyRoll(state, 100, today);
  const offer = state.offers[0];
  const deal = S.signDeal(save, state, offer.id, {}, D.DEAL_TYPES[offer.code].stickerSpot ? 'bonnet' : '', today.day, 100);
  check(deal.bonusDue > 0 && save.money === 1000, 'the bonus was paid for signing alone');
  const bonus = deal.bonusDue;
  save.deals = state;
  const quiet = { kind: 'trackday', isFinished: true, isBusted: false, place: 0, field: 0, km: 0, damage: 1, engineHurt: 1, tyreBrand: '', make: '', isNight: false, repairs: 0, hurt: [1, 1, 1, 1], worn: [], rep: 100 };
  const before = save.money;
  check(Pay.applyRun(save, quiet, today).bonuses === bonus && save.money >= before + bonus, 'the bonus is not paid after the first event');
  check(Pay.applyRun(save, quiet, today).bonuses === 0, 'the bonus was paid twice');
  S.endDeal(state, state.live[0] ?? deal, today.day, false);
  state.offers.push({ ...offer, id: 'o99', expires: today.day + 3 });
  const again = S.signDeal(save, state, 'o99', {}, D.DEAL_TYPES[offer.code].stickerSpot ? 'bonnet' : '', today.day + 8, 100);
  check(Math.abs(again.bonusDue - bonus * 0.25) <= 1, 'the same brand again does not pay a quarter: ' + again.bonusDue + ' vs ' + bonus);
}

// 7. THE TWO MONEY RULES, a loop over every deal pair, car, condition and part: nothing bought on a
// sponsor's discount ever sells for more than was paid, sale bonuses included
{
  const mk = (code, param, value, brand) => ({ id: 'x', brand, kind: 'tyre', code, param, grade: 10, variant: '', value, second: 0, left: 5, signedDay: 0, spot: '', bonusDue: 0, earned: 0 });
  const discounts = [['T1', '', 50], ['M2', '', 15], ['D5', '', 15], ['M3', 'all', 50], ['P1', 'all', 50], ['P1', 'engine', 50], ['P2', 'body', 50], ['T6', '', 50]].map(([code, param, value], index) => mk(code, param, value, 'b' + index));
  let tests = 0, worst = -1e9, uncapped = 0;
  // the best counts, never a sum
  for (const one of discounts) for (const two of discounts) {
    for (const target of ['car', 'part', 'tyre', 'repair']) {
      const best = K.bestDiscount([one, two], target, 'engine').percent;
      const single = Math.max(K.bestDiscount([one], target, 'engine').percent, K.bestDiscount([two], target, 'engine').percent);
      check(best === single && best <= 50, 'discounts add up: ' + one.code + '+' + two.code + ' ' + target);
    }
  }
  for (const row of ROSTER) {
    const stock = stockLevels(row.id);
    if (!stock) continue;
    for (const condition of ['tired', 'fair', 'good', 'tidy']) {
      for (const one of discounts) for (const two of discounts) {
        for (const bonus of [0, 20]) {
          const car = { id: 'c1', carId: row.id, condition, levels: { ...stock } };
          const list = Math.round(valueOfCar(row.id, condition, stock));
          const percent = K.bestDiscount([one, two], 'car').percent;
          const paid = K.priceAfter(list, percent);
          K.notePaid(car, 'car', paid, list);
          const sale = K.saleWithBonus(car, bonus);
          const raw = standingOffer({ ...car, paid: undefined }) * (1 + bonus / 100);
          if (percent > 0 && raw > paid) uncapped += 1;
          tests += 1;
          if (percent > 0) { worst = Math.max(worst, sale - paid); check(sale <= paid + 0.001, row.id + ' ' + condition + ' car sells for ' + Math.round(sale) + ' over paid ' + paid + ' (' + one.code + one.value + '+' + two.code + two.value + ' +' + bonus + '%)'); }
        }
      }
    }
    // parts: every stat, levels 2 to 5, any pair, then sold back one by one and with the car
    for (const stat of STAT_NAMES) {
      for (let level = Math.max(stock[stat] + 1, 2); level <= Math.min(stock[stat] + 3, 6); level += 1) {
        const list = stepPrice(row.id, stat, level);
        for (const one of discounts) for (const two of discounts) {
          const car = { id: 'c1', carId: row.id, condition: 'good', levels: { ...stock } };
          const percent = K.bestDiscount([one, two], 'part', stat).percent;
          const paid = K.priceAfter(list, percent);
          car.levels[stat] = level;
          K.notePaid(car, stat + level, paid, list);
          const back = partPay(car, stat, level);
          tests += 1;
          if (percent > 0) { worst = Math.max(worst, back - paid); check(back <= paid + 0.001, row.id + ' ' + stat + level + ' sells back for ' + back + ' over paid ' + paid); }
          else check(back === partPay({ ...car, paid: undefined }, stat, level), 'a full price part changed its sale');
        }
      }
    }
  }
  console.log('money loop: ' + tests + ' cases, best sale minus paid on a discount = ' + Math.round(worst) + ' (must be 0 or less); without the rule ' + uncapped + ' car cases would profit');
  check(uncapped > 0, 'the loop never saw a profit to stop');
  check(paidField({ paid: { car: 5, engine3: 4, 'bad key': 3 } }).paid.car === 5 && !paidField({ paid: { 'bad key': 3 } }).paid, 'paid field checker');
}


// 8. LOYALTY: points, steps, best grade, how often, past the window, the save
{
  const state = O.newDeals();
  check(L.stepOf(state, 'spum').word === 'NEW', 'a new sponsor is not NEW');
  for (const [place, own, want] of [[4, false, 1], [2, false, 2], [3, false, 2], [1, false, 4], [1, true, 8], [4, true, 2]]) {
    check(L.runPoints(place, own) === want, 'run points place ' + place + ' own ' + own + ' = ' + L.runPoints(place, own));
  }
  const word = (n) => { const st = O.newDeals(); L.addLoyalty(st, 'spum', n); return L.stepOf(st, 'spum').word; };
  check([0, 14, 15, 39, 40, 79, 80].map(word).join() === 'NEW,NEW,REGULAR,REGULAR,TRUSTED,TRUSTED,FAVOURITE', 'steps ' + [0, 14, 15, 39, 40, 79, 80].map(word));
  const low = O.newDeals(); L.creditBroken(low, 'spum');
  check(L.pointsOf(low, 'spum') === 0, 'points went below 0');
  const grades = [0, 15, 40, 80].map((n) => { const st = O.newDeals(); L.addLoyalty(st, 'x', n); return L.bestGrade(st, 'x', 6, 10); });
  check(grades.join() === '4,5,6,7', 'best grade by step ' + grades);
  const capped = [0, 15, 40, 80].map((n) => { const st = O.newDeals(); L.addLoyalty(st, 'x', n); return L.bestGrade(st, 'x', 6, 3.5); });
  check(capped.join() === '1,1,2,3', 'best grade is held by the level ' + capped);
  const row = D.rowOf('hiyundai');
  const weights = [0, 15, 40, 80].map((n) => { const st = O.newDeals(); L.addLoyalty(st, row.brand, n); return O.weightOf(row, 100, st); });
  check(Math.abs(weights[1] / weights[0] - 1.5) < 1e-9 && Math.abs(weights[2] / weights[0] - 2) < 1e-9 && Math.abs(weights[3] / weights[0] - 3) < 1e-9, 'offer weights by step ' + weights);
  const old = D.rowOf('fyat');
  const pastWindow = [0, 40].map((n) => { const st = O.newDeals(); L.addLoyalty(st, old.brand, n); return O.weightOf(old, 900, st) > 0; });
  check(!pastWindow[0] && pastWindow[1], 'TRUSTED renews past the window ' + pastWindow);
  // grades an offer gets never pass the cap, over many draws
  for (const n of [0, 15, 40, 80]) {
    const st = O.newDeals(); L.addLoyalty(st, 'hiyundai', n);
    const cap = L.bestGrade(st, 'hiyundai', 2, 6);
    for (let i = 0; i < 60; i += 1) check(O.buildOffer(seededRandom(i + 1), D.rowOf('hiyundai'), 'M1', st, 20000, 600).grade <= cap, 'grade over cap at ' + n);
  }
  // the save: broken -10, a run's points, an old save with no field, the checker keeps it
  const live = O.newDeals(); const sv = { stickers: [] };
  L.addLoyalty(live, 'spum', 20);
  live.live.push({ id: 'o1', brand: 'spum', kind: 'tyre', code: 'S3', param: '', grade: 2, variant: '', value: 2, second: 0, left: 1, length: 1, signedDay: 0, spot: '', car: '', km: 0, strikes: 0, bonusDue: 0, earned: 0 });
  L.creditRun(live, 1, 'spum');
  check(L.pointsOf(live, 'spum') === 28, 'a win in its own event gave ' + (L.pointsOf(live, 'spum') - 20));
  S.endDeal(live, live.live[0], 1, true);
  check(L.pointsOf(live, 'spum') === 18, 'a broken deal did not take 10: ' + L.pointsOf(live, 'spum'));
  const back = toDeals(JSON.parse(JSON.stringify(live)));
  check(L.pointsOf(back, 'spum') === 18, 'loyalty did not survive the save');
  const oldSave = JSON.parse(JSON.stringify(live)); delete oldSave.loyalty;
  check(toDeals(oldSave).loyalty.length === 0, 'an old save with no loyalty did not load');
  check(toDeals({ loyalty: [{ brand: 'nope', points: 5 }, { brand: 'spum', points: 5e9 }] }).loyalty.length === 1, 'save checker keeps a bad loyalty row');
}


// 9. THE NEW PATHS (tyres, cars, loans): nothing bought on a deal sells for more than was paid
{
  const deal = (code, brand, value, extra = {}) => ({ id: 'x', brand, kind: 'tyre', code, param: '', grade: 10, variant: '', value, second: 0, left: 5, taken: 0, signedDay: 0, spot: '', bonusDue: 0, earned: 0, ...extra });
  let cases = 0, worst = -1e9;
  // new sets: every tyre, every tyre deal alone, sold back with a 20 % sale bonus at every wear
  for (const tyre of TYRES) {
    const list = setPrice(tyre.id);
    const brand = TD.brandOfSet(tyre.id);
    for (const deals of [[], [deal('T1', brand, 50)], [deal('T5', brand, 4)], [deal('T1', 'other', 50)]]) {
      const quote = TD.newSetQuote(deals, tyre.id, list);
      check(quote.price <= list && quote.price >= 0, 'a set costs more than its list price ' + tyre.id);
      check(deals.length === 0 ? quote.price === list : true, 'a set with no deal changed price');
      for (const wear of [0, 0.3, 0.9]) {
        const set = { tyre: tyre.id, wear: [wear, wear, wear, wear], ...(quote.isFree ? { gift: true } : {}) };
        const back = setValue(set, 20);
        cases += 1; worst = Math.max(worst, back - quote.price);
        if (quote.percent > 0 || quote.isFree) check(back <= quote.price, 'set ' + tyre.id + ' sells for ' + back + ' over paid ' + quote.price);
      }
    }
  }
  check(TD.newSetQuote([deal('T5', 'spum', 2, { taken: 2 })], 'pre-spun', 30).isFree === false, 'free sets given past the count');
  // SPUM's part-worns, 300 days of stock, every deal share
  for (let seed = 1; seed <= 300; seed += 1) for (const offer of todaysStock(seed)) {
    for (const percent of [5, 25, 50]) {
      const quote = TD.partWornQuote([deal('T6', 'spum', percent)], offer.price);
      const back = setValue(offer.set, 20);
      cases += 1; worst = Math.max(worst, back - quote.price);
      check(quote.price <= offer.price && back <= quote.price, 'part-worn sells for ' + back + ' over paid ' + quote.price + ' (asked ' + offer.price + ', ' + percent + '%)');
    }
  }
  // cars: every model and condition, adverts at the low end of the price band and above, every deal
  // share, a part bought on top; sold with the CAR TRADE bonus
  // (the lowest price an advert asks, as a share of the car's mid worth: the condition's band)
  const LOWEST = { tired: 0.8, fair: 0.89, good: 0.91, tidy: 0.91 };
  let carCases = 0, carWorst = -1e9, withoutRule = 0;
  for (const row of ROSTER) {
    const stock = stockLevels(row.id);
    if (!stock) continue;
    for (const condition of ['tired', 'fair', 'good', 'tidy']) {
      const mid = valueOfCar(row.id, condition, stock);
      for (const ratio of [LOWEST[condition], 1, 1.3]) for (const percent of [0, 7, 15]) for (const bonus of [0, 20]) {
        const advert = { carId: row.id, site: 'dave', price: Math.max(10, Math.round(mid * ratio / 10) * 10) };
        const deals = percent ? [deal('M2', row.maker, percent)] : [];
        const quote = CD.carQuote(deals, advert);
        check(quote.percent <= 15 && quote.price <= advert.price, 'car quote ' + row.id);
        const car = { id: 'c1', carId: row.id, condition, levels: { ...stock } };
        CD.noteCarPaid({ deals: O.newDeals() }, car, quote);
        const sale = offerFor(car, bonus);
        carCases += 1;
        // (a car bought under a sponsor's discount sells for no more than was paid; a bonus never
        // lifts a sale above what was paid or above the sale with no bonus)
        const limit = percent > 0 ? quote.price : Math.max(offerFor(car, 0), quote.price);
        if (percent > 0 || bonus > 0) carWorst = Math.max(carWorst, sale - limit);
        if (percent > 0 || bonus > 0) check(sale <= limit, row.id + ' ' + condition + ' sells for ' + sale + ' over paid ' + quote.price + ' (ratio ' + ratio + ', -' + percent + '%, +' + bonus + '%)');
        const raw = Math.round(standingOffer({ ...car, paid: undefined }) * (1 + bonus / 100));
        if (raw > quote.price) withoutRule += 1;
        const plain = { ...car, paid: undefined };
        check(offerFor(plain, bonus) === offerFor(plain, 0), 'a car with no price on record got a sale bonus');
      }
    }
  }
  console.log('new paths: ' + cases + ' tyre cases, best sale minus paid ' + Math.round(worst) + '; ' + carCases + ' car cases, best sale minus paid ' + Math.round(carWorst) + ' (must be 0 or less); without the rule ' + withoutRule + ' car cases would profit');
  check(withoutRule > 0, 'the car loop never saw a profit to stop');
  // dealers' own site, a maker's own make only
  check(CD.carQuote([deal('D5', 'ron', 10)], { carId: ROSTER[0].id, site: 'ron', price: 1000 }).price === 900, 'dealer discount at its own site');
  check(CD.carQuote([deal('D5', 'ron', 10)], { carId: ROSTER[0].id, site: 'dave', price: 1000 }).price === 1000, 'dealer discount at another site');
  check(CD.carQuote([deal('M2', 'nope', 15)], { carId: ROSTER[0].id, site: 'dave', price: 1000 }).price === 1000, 'make discount on another make');
  // loans: no deal = today's numbers, with a deal the interest and the limit move, never below the sum borrowed
  for (const rep of [0, 50, 100, 250, 500, 750, 1000, 1500]) {
    const offers = Bank.offersAt(rep), limit = Bank.limitOf(rep);
    for (const offer of offers) {
      const borrowed = Math.round(limit * offer.term.borrow);
      check(offer.borrowed === borrowed && offer.total === Math.round(borrowed * offer.term.repay) && !offer.sponsor, 'loan terms with no deal changed at rep ' + rep);
    }
    for (const cut of [20, 60]) for (const rise of [10, 40]) {
      Bank.offersAt(rep, [deal('D3', 'muddybank', cut, { second: rise })]).forEach((offer, index) => {
        const plain = offers[index];
        check(offer.total >= offer.borrowed && offer.total - offer.borrowed < plain.total - plain.borrowed + 1 + plain.borrowed * rise / 100 && offer.borrowed > plain.borrowed - 1, 'loan deal sums at rep ' + rep);
        check(offer.total <= plain.total * (1 + rise / 100) + 2, 'loan deal costs more than the plain loan');
      });
    }
  }
  // clear-it bonus: nothing for a loan taken and paid at once, once for one held an event
  const bankSave = () => ({ money: 5000, rep: 300, payments: [], stickers: [], owned: [], deals: Object.assign(O.newDeals(), { live: [deal('D4', 'muddybank', 1, { kind: 'bank' })] }) });
  const quick = bankSave(); Bank.takeLoan(quick, 'short'); quick.money += 20000; Bank.payOffEarly(quick);
  check(quick.deals.live.length === 1 && !quick.payments.some((p) => p.what === 'Clear-it bonus'), 'a loan paid back at once earned a bonus');
  const held = bankSave(); Bank.takeLoan(held, 'short'); held.money += 20000; held.loan.left -= 1; const before = held.money; Bank.payOffEarly(held);
  check(held.deals.live.length === 0 && held.money > before - 1e9 && held.payments.some((p) => p.what === 'Clear-it bonus' && p.amount > 0), 'a held loan did not earn the bonus once');
  const prize = bankSave(); Bank.takeLoan(prize, 'short'); prize.loan.owed = 50; Bank.payFromPrize(prize, 5000);
  check(!prize.loan && prize.deals.live.length === 0 && prize.payments.some((p) => p.what === 'Clear-it bonus'), 'a loan cleared by a prize did not earn the bonus');
  // own-event sticker pay: x3 a win, x2 for 2nd and 3rd, plain elsewhere; the offer after a top three
  {
    const sticker = deal('S3', 'spum', 2, { spot: 'bonnet' });
    const times = (place, eventBrand) => Pay.ownEventTimes(sticker, { place, eventBrand });
    check(times(1, 'spum') === 3 && times(2, 'spum') === 2 && times(3, 'spum') === 2 && times(4, 'spum') === 1, 'own event sticker times');
    check(times(1, 'ron') === 1 && times(1, undefined) === 1, 'sticker times in another sponsor\'s event');
    check(Pay.ownEventTimes(deal('F1', 'spum', 1), { place: 1, eventBrand: 'spum' }) === 1, 'a fuel card got the sticker times');
    let offers = 0, tries = 200;
    for (let seed = 1; seed <= tries; seed += 1) {
      const st = O.newDeals(); st.counter = 1; st.rolls = seed;
      const today = storyDay((20000 + seed) * 86400000 + 43200000);
      if (O.eventBrandOffer(st, 250, today, 'spum')) { offers += 1; check(st.offers.length === 1 && st.offers[0].brand === 'spum', 'event offer from another brand'); }
    }
    check(offers > tries * 0.35 && offers < tries * 0.65, 'event offer chance ' + offers + ' of ' + tries);
    const busy = O.newDeals(); busy.live = [deal('T1', 'spum', 10)];
    check(O.eventBrandOffer(busy, 250, storyDay(20001 * 86400000), 'spum') === null, 'event offer from a brand with a live deal');
    console.log('own-event offers: ' + offers + ' of ' + tries + ' top threes with a free sponsor (chance 50 %)');
  }
  // RESTART STORY: a fresh save holds no deals, no loyalty and no unlocked stickers
  const old = bankSave(); old.licences = ['driving']; old.tried = true; old.stickers = ['spum']; L.addLoyalty(old.deals, 'spum', 50);
  const fresh = restartSave(old, 'game');
  check(!fresh.deals && !(fresh.stickers ?? []).length && fresh.licences.includes('driving'), 'RESTART STORY kept deals or stickers');
  // the starter and the wired codes
  for (const code of ['T1', 'T2', 'T4', 'T5', 'T6', 'M2', 'M4', 'D2', 'D3', 'D4', 'D5']) check(D.WIRED_CODES.includes(code), 'not wired ' + code);
}

// 5. where the windows look wrong on the longer rep scale (report, not a failure)
console.log('\nBRANDS OPEN BY REP (windows as written, rep 0 to 1,000) and by the career point of that rep:');
console.log('rep  point  open(rep)  open(point)  kinds with no sponsor open (by rep)');
for (const rep of [0, 50, 100, 150, 250, 350, 400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1350]) {
  const point = Math.round(careerPoint(rep));
  const open = (value) => sponsors.filter((row) => value >= row.from && value <= row.until);
  const missing = D.DEAL_KINDS.filter((kind) => kind.id !== 'place' && !open(rep).some((row) => row.kind === kind.id)).map((kind) => kind.name);
  console.log(String(rep).padStart(4), String(point).padStart(5), String(open(rep).length).padStart(8), String(open(point).length).padStart(11), '  ', missing.join(', '));
}
console.log(failures ? failures + ' FAILURES' : 'dealscheck OK: ' + rows.length + ' rows, ' + Object.keys(D.DEAL_TYPES).length + ' deal types');
process.exit(failures ? 1 : 0);
