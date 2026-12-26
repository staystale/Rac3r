// buycarscheck.mjs - node test of the places to buy a car (?buycars; src/story/sitedata.ts,
// src/story/market.ts): same seed same adverts, a place with stock never empty, prices inside the
// place's own range, a bought car owned once, nobody sells a car they should not, every roster car
// sold somewhere (buses and lorries apart), a fib only where the place fibs, and old keys still
// load. Prints the table of places: cars sold, adverts up, price spread.
// node tools/buycarscheck.mjs [base]   ("base" also compares FLOGGER with the build before it)
import { execSync } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import * as M from '../src/story/market.ts';
import * as S from '../src/story/save.ts';
import { SITES, SITE_LIST, NEW_PRICES } from '../src/story/sitedata.ts';
import { CAR_VALUES } from '../src/carvalues.ts';
import { CAR_CLASSES } from '../src/carclass.ts';
import { ROSTER } from '../src/cars.ts';
import { stockLevels } from '../src/carlevels.ts';

let failed = 0;
const check = (name, ok) => {
  if (!ok) failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name);
};

const NOW = 1790000000;
// a handful of times (hours apart, one past a year) and seeds, not a simulated year
const TIMES = [0, 3, 11, 30, 100, 400, 3000, 9000].map((hours) => NOW + hours * 3600);
const SEEDS = [1, 4242, 99991];
const MARKETS = SEEDS.map((seed) => ({ seed, bought: [], saved: [] }));
const ORDER = ['tired', 'fair', 'good', 'tidy'];
const typeOf = (carId) => CAR_CLASSES.find((each) => each.cars.includes(carId));
const makerOf = (carId) => ROSTER.find((row) => row.id === carId).maker;

// SAME SEED, SAME ADVERTS
let same = true;
for (const site of SITE_LIST) {
  for (const market of MARKETS) {
    const one = JSON.stringify(M.listingsAt(site.id, market, NOW));
    const two = JSON.stringify(M.listingsAt(site.id, { ...market, bought: [] }, NOW));
    if (one !== two) same = false;
  }
}
check('same seed and time: same adverts at every place', same);
check('another seed: other adverts at Scar Giant', JSON.stringify(M.listingsAt('scar',
  MARKETS[0], NOW)) !== JSON.stringify(M.listingsAt('scar', MARKETS[1], NOW)));

// NEVER EMPTY (a place with stock: its slots, each advert live now, keys unique)
let full = true, live = true, keys = true;
for (const site of SITE_LIST) {
  const slots = M.slotsOf(site), stock = M.poolOfSite(site.id).length;
  for (const market of MARKETS) {
    for (const time of TIMES) {
      const list = M.listingsAt(site.id, market, time);
      if (list.length !== slots || (stock > 0 && slots === 0)) full = false;
      if (!list.every((each) => each.startS <= time && time < each.endS)) live = false;
      if (new Set(list.map((each) => each.key)).size !== list.length) keys = false;
    }
  }
}
check('every place with stock has its adverts up at every time and seed', full);
check('every advert is live, keys unique', live && keys);
check('places with no stock: only a main dealer, and it says so (slots 0)', SITE_LIST.filter(
  (site) => M.slotsOf(site) === 0).every((site) => site.group === 'main'));

// WHO SELLS WHAT
let honest = true, priced = true, makes = true, tidy = true;
const spread = {};
for (const site of SITE_LIST) {
  const sold = new Set(M.poolOfSite(site.id));
  for (const market of MARKETS) for (const time of TIMES) {
    for (const each of M.listingsAt(site.id, market, time)) {
      const used = CAR_VALUES[each.carId].used, type = typeOf(each.carId).type;
      if (!sold.has(each.carId) || type === 'Bus' || type === 'Truck') tidy = false;
      const shown = M.shownOf(each);
      const [low, high] = [M.CONDITION_SPEC[shown.condition].price[0],
        M.CONDITION_SPEC[shown.condition].price[1]];
      const stock = stockLevels(each.carId);
      const fitted = Object.keys(stock).reduce((sum, stat) => sum + Math.max(0,
        shown.levels[stat] - stock[stat]), 0);
      const markup = site.markup ?? 1, step = 1000;
      const floor = used * low * markup - step, ceil = used * (high + site.upgradeShare * fitted)
        * markup + step;
      if (site.isNew) {
        if (each.price !== NEW_PRICES[each.carId] || makerOf(each.carId) !== site.makerId
          || typeOf(each.carId).family !== 'road' || !each.isNew) makes = false;
      } else if (each.price < floor || each.price > ceil) priced = false;
      if (!site.fibChance && each.claim) honest = false;
      if (each.claim && ORDER.indexOf(each.claim.condition) <= ORDER.indexOf(each.condition)) {
        honest = false;
      }
      (spread[site.id] ??= []).push(each.price);
    }
  }
}
check('nobody sells a car they should not (pool, no buses or lorries)', tidy);
check('main dealers: own make, only cars still made, at exactly the new price', makes);
check('prices inside the place\'s own range (condition, markup, parts fitted)', priced);
check('only a fibbing place fibs, and every fib claims a better condition', honest);
let fibs = 0, total = 0;
for (const market of MARKETS) for (const time of TIMES) {
  for (const each of M.listingsAt('dave', market, time)) {
    total++;
    if (each.claim) fibs++;
  }
}
check('Dodgy Dave fibs sometimes (' + fibs + ' of ' + total + ')', fibs > 0 && fibs < total);
const claimed = M.listingsAt('dave', MARKETS[1], NOW).find((each) => each.claim);
if (claimed) {
  check('a fib: the car is worse than the advert, and the car\'s own levels are what you get',
    ORDER.indexOf(claimed.claim.condition) > ORDER.indexOf(claimed.condition)
    && claimed.claim.levels.quality >= claimed.levels.quality);
}

// EVERY ROSTER CAR SOLD SOMEWHERE
const where = new Map();
for (const site of SITE_LIST) for (const id of M.poolOfSite(site.id)) {
  where.set(id, (where.get(id) ?? 0) + 1);
}
const nowhere = ROSTER.filter((row) => !where.has(row.id)).map((row) => row.id);
const allowed = nowhere.every((id) => ['Bus', 'Truck'].includes(typeOf(id).type));
check('every roster car is sold somewhere, buses and lorries apart (nowhere: '
  + nowhere.join(' ') + ')', allowed);
const hasStock = (carId) => stockLevels(carId) && CAR_VALUES[carId];
check('every car has stock levels and a value', ROSTER.every((row) => hasStock(row.id)));

// BUYING: owned once, the advert gone, a new one in its slot, the line, the key in the save
const buyer = S.newSave('real');
const market = M.marketOf(buyer, 4242);
const stack = M.listingsAt('scar', market, NOW);
const pick = stack[2];
buyer.money = pick.price + 10;
check('buy: bought at Scar Giant', M.buyListing(buyer, pick, NOW, 'Vaxhaul Coarsa') === null
  && buyer.owned.length === 1 && buyer.owned[0].carId === pick.carId);
check('buy: the payment line carries the short name', buyer.payments[0].what
  === 'Scar Giant - Vaxhaul Coarsa');
buyer.money = 1e9;
check('buy: the advert as bought cannot be bought twice', M.buyListing(buyer, M.listingByKey(
  'scar', market, pick.key), NOW + 1, 'x') === 'gone' && buyer.owned.length === 1);
const later = M.listingsAt('scar', market, NOW + 1);
check('buy: its slot has a new advert, the others stand', !later.some((each) => each.key
  === pick.key) && later.filter((each, slot) => each.key === stack[slot].key).length
  === stack.length - 1);
check('buy: the key keeps its place name', pick.key.startsWith('scar:')
  && market.bought[0].startsWith('scar:'));
const flog = M.listingsAt('flogger', market, NOW)[0];
check('flogger keys stay plain, a place\'s cannot clash with them', /^\d+\.\d+$/.test(flog.key)
  && M.listingByKey('scar', market, flog.key) === null
  && M.listingByKey('flogger', market, pick.key) === null);
const another = M.listingsAt('dave', market, NOW)[1];
check('buying at one place leaves the others\' adverts alone', JSON.stringify(
  M.listingsAt('dave', market, NOW + 1)) === JSON.stringify(M.listingsAt('dave', {
  seed: market.seed, bought: [], saved: [] }, NOW + 1)) && !!another);
const dealer = M.listingsAt('fjord', market, NOW)[0];
buyer.money = dealer.price + 10;
check('buy: a new car from a main dealer; its slot stocks it again', M.buyListing(buyer, dealer,
  NOW, 'Fjord Transfit') === null && M.listingsAt('fjord', market, NOW + 1)[0].carId
  === dealer.carId && M.listingsAt('fjord', market, NOW + 1)[0].key !== dealer.key);
buyer.money = 5;
const dear = M.listingsAt('pistons', market, NOW).reduce((one, two) => (one.price > two.price
  ? one : two));
check('buy: one too dear is refused, nothing moves', M.buyListing(buyer, dear, NOW, 'x')
  === 'money' && buyer.money === 5);

// THE SAVE: keys of the places load, old keys too, junk does not
const code = S.encodeSave(buyer);
const back = S.decodeSave(code);
check('save code round trip keeps the places\' bought keys', 'save' in back
  && back.save.market.bought.join() === buyer.market.bought.join());
buyer.market.saved = ['pistons:3.4', '2.7', 'x y:1.1', 'toolongplacenamehere:1.1'];
const back2 = S.decodeSave(S.encodeSave(buyer));
check('saved keys: a place\'s and a plain one load, junk is dropped', 'save'
  in back2 && back2.save.market.saved.join() === 'pistons:3.4,2.7');
check('listingByKey finds a place\'s advert by its key', JSON.stringify(M.listingByKey('pistons',
  market, M.listingsAt('pistons', market, NOW)[4].key)) === JSON.stringify(M.listingsAt(
  'pistons', market, NOW)[4]));
check('time left counts days for a dealer\'s long adverts', /^\dD \d+H LEFT$/.test(
  M.timeLeftText({ endS: NOW + 80 * 3600, fate: 'SOLD' }, NOW)));

// THE TABLE
console.log('\nplace                         cars  adverts  price spread (the adverts met)');
for (const site of SITE_LIST) {
  const prices = spread[site.id] ?? [];
  const range = prices.length ? '£' + Math.min(...prices).toLocaleString('en-GB') + ' - £'
    + Math.max(...prices).toLocaleString('en-GB') : 'nothing in stock';
  console.log(site.name.padEnd(30) + String(M.poolOfSite(site.id).length).padStart(4)
    + String(M.slotsOf(site)).padStart(9) + '  ' + range);
}

// FLOGGER IS WHAT IT WAS (arg "base": against the build before ?buycars)
if (process.argv[2] === 'base') {
  const old = execSync('git show a330eaed8:src/story/market.ts', { encoding: 'utf8' });
  const path = new URL('../src/story/marketbase.ts', import.meta.url);
  writeFileSync(path, old);
  try {
    const base = await import('../src/story/marketbase.ts');
    let match = true;
    for (const mk of MARKETS) for (const time of TIMES) {
      if (JSON.stringify(base.listingsAt('flogger', mk, time))
        !== JSON.stringify(M.listingsAt('flogger', mk, time))) match = false;
    }
    check('FLOGGER adverts are the same as before the places (3 seeds, 8 times)', match);
  } finally {
    unlinkSync(path);
  }
}
console.log(failed ? 'buycarscheck: ' + failed + ' FAILED' : 'buycarscheck: ALL OK');
process.exit(failed ? 1 : 0);
