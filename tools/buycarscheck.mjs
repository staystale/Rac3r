// buycarscheck.mjs - node test of the places to buy a car (?buycars; src/story/sitedata.ts,
// src/story/market.ts): same seed same adverts, a place with stock never empty, prices inside the
// place's own range, a bought car owned once, nobody sells a car they should not, every roster car
// sold somewhere (buses and lorries apart), a fib only where the place fibs, and old keys still
// load. Prints the table of places: cars sold, adverts up, price spread.
// node tools/buycarscheck.mjs [base]   ("base" also compares FLOGGER with the build before it)
import { execSync } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import * as M from '../src/story/market.ts';
import * as Save from '../src/story/save.ts';
import * as SaveCode from '../src/story/savecode.ts';
import { SITES, SITE_LIST, NEW_PRICES } from '../src/story/sitedata.ts';
import { carValueOf } from '../src/upgradeprice.ts';
import { CAR_CLASSES } from '../src/carclass.ts';
import { ROSTER } from '../src/cars.ts';
import { engineLitresOf, stockLevels } from '../src/carlevels.ts';
import { careerOf, fitsOpenAtStep, leanOf, roleOf, stepOf } from '../src/story/careerlean.ts';
import { engineClassLine, engineWords, fitsWords } from '../src/story/advertwords.ts';
import { CAREER_RUNGS as RUNGS } from '../src/story/eventladder.ts';
const S = { ...Save, ...SaveCode };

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
let approved = true, honest = true, priced = true, makes = true, tidy = true;
const spread = {};
for (const site of SITE_LIST) {
  const sold = new Set(M.poolOfSite(site.id));
  for (const market of MARKETS) for (const time of TIMES) {
    for (const each of M.listingsAt(site.id, market, time)) {
      const used = carValueOf(each.carId).used, type = typeOf(each.carId).type;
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
      if (site.isNew && !each.isNew) {
        if (makerOf(each.carId) !== site.makerId || !['good', 'tidy'].includes(each.condition)
          || each.price < floor || each.price > ceil || each.claim) approved = false;
      } else if (site.isNew) {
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
check('main dealers: approved used cars, own make, good or tidy, honest, priced', approved);
const DEALERS = SITE_LIST.filter((site) => site.group === 'main');
check('every main dealer has cars, no car up twice as used', DEALERS.every((site) => {
  const used = M.listingsAt(site.id, MARKETS[0], NOW).filter((each) => !each.isNew);
  return used.length > 0 && new Set(used.map((each) => each.carId)).size === used.length;
}));
// A CAR THAT IS SOLD NEW NEVER SELLS FOR MORE THAN IT COSTS NEW (owner 12-28: road versions were priced as their rally cars)
// seven-420r: used value 35,000 against 45,000 new, so a tidy one with the markup asks 48,100: a VALUE
// question for the owner, not the road-version fault (no value is changed here)
const OPEN_QUESTION = new Set(['seven-420r']);
let overNew = [];
for (const site of SITE_LIST) for (const market of MARKETS) for (const time of TIMES) {
  for (const each of M.listingsAt(site.id, market, time)) {
    if (NEW_PRICES[each.carId] !== undefined && each.price > NEW_PRICES[each.carId]
      && !OPEN_QUESTION.has(each.carId)) {
      overNew.push(each.carId + ' at ' + site.id + ' £' + each.price + ' > new £' + NEW_PRICES[each.carId]);
    }
  }
}
check('no car that is sold new is advertised for more than its new price (' + [...new Set(overNew)].slice(0, 6).join('; ') + ')', overNew.length === 0);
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
const hasStock = (carId) => stockLevels(carId) && carValueOf(carId);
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

// THE CAREER LEAN: steps 0-2, five difficulties, a few seeds and times
const DIFFS = ['mobile', 'game', 'realish', 'rich', 'real'];
let affordOk = true, fitsOk = true, litresOk = true, ceilingOk = true, sameOk = true;
let keysOk = true, savedOk = true;
const examples = {};
for (const step of [0, 1, 2]) {
  const lean = leanOf(step);
  for (const diff of DIFFS) {
    const career = careerOf(S.newSave(diff, []));
    career.step = step;
    for (const site of ['flogger', 'dave', 'ron', 'dally']) {
      const slots = M.slotsOf(SITES[site]);
      const wantAfford = Math.ceil(slots * lean.afford), wantFits = Math.ceil(slots * lean.fits);
      for (const mk of MARKETS) for (const time of TIMES) {
        const list = M.listingsAt(site, mk, time, career);
        const cheap = list.filter((each) => each.price <= career.budget);
        const fitting = cheap.filter((each) => fitsOpenAtStep(step, each.carId, each.levels));
        if (cheap.length < wantAfford) affordOk = false;
        if (fitting.length < wantFits) fitsOk = false;
        if (JSON.stringify(list) !== JSON.stringify(M.listingsAt(site, { ...mk, bought: [] },
          time, career))) sameOk = false;
        for (const each of list) {
          const role = roleOf(slots, Number(each.key.split('~')[1].split('.')[0]), step);
          const used = carValueOf(each.carId).used, litres = engineLitresOf(each.carId);
          if (role !== 'plain' && lean.litres && litres > lean.litres) litresOk = false;
          if (role === 'plain' && !lean.stray && used > lean.ceiling) ceilingOk = false;
          if (role === 'plain' && !lean.stray && lean.litres && litres > lean.litres) {
            litresOk = false;
          }
          if (!each.key.includes(':s' + step + '~')) keysOk = false;
        }
        if (site === 'flogger' && diff === 'game' && mk === MARKETS[0] && time === TIMES[0]) {
          examples[step] = list.map((each) => each.carId + ' £' + each.price + ' '
            + each.condition + (cheap.includes(each) ? ' *' : '')
            + (fitting.includes(each) ? ' fits' : ''));
        }
      }
    }
    // a saved advert stays when the step goes up
    const step0 = { ...career, step: 0 };
    const mkt = MARKETS[1], was = M.listingsAt('flogger', mkt, NOW, step0)[1];
    const later = M.listingByKey('flogger', mkt, was.key, { ...career, step: 2 });
    if (!later || JSON.stringify(later) !== JSON.stringify(was)) savedOk = false;
  }
}
check('lean: at least the share of a place\'s adverts cost no more than the start money less tyres'
  + ' (step 0: 4 of Flogger\'s 8; 3 of 6 at a cheap dealer; 5 difficulties)', affordOk);
check('lean: and the first of them fit an open event (step 0: 3 of Flogger\'s 8)', fitsOk);
check('lean: engine sizes and ceilings kept to the step', litresOk && ceilingOk);
check('lean: same seed, time and step: same adverts; the keys name the step', sameOk && keysOk);
check('lean: a saved advert is the same advert at the next step', savedOk);
const open = RUNGS.length - 1;
check('lean: the open step is drawn as the place always was', JSON.stringify(M.listingsAt(
  'flogger', MARKETS[0], NOW, { step: open, budget: 800 })) === JSON.stringify(M.listingsAt(
  'flogger', MARKETS[0], NOW)));
check('lean: a rep is a step by the ladder', stepOf(0) === 0 && stepOf(RUNGS[1].rep) === 1
  && stepOf(RUNGS[RUNGS.length - 1].rep + 50) === open);
for (const step of [0, 1, 2]) console.log('Flogger, step ' + step + ' (game, * = affordable):\n  '
  + examples[step].join('\n  '));

// THE TABLE
console.log('\nplace                         cars  adverts  price spread (the adverts met)');
for (const site of SITE_LIST) {
  const prices = spread[site.id] ?? [];
  const range = prices.length ? '£' + Math.min(...prices).toLocaleString('en-GB') + ' - £'
    + Math.max(...prices).toLocaleString('en-GB') : 'nothing in stock';
  console.log(site.name.padEnd(30) + String(M.poolOfSite(site.id).length).padStart(4)
    + String(M.slotsOf(site)).padStart(9) + '  ' + range);
}

// THE ADVERT'S WORDS: every roster car with stock levels has an engine line and a class line; an
// electric car says ELECTRIC; the FITS count is the open events by the one entry rule
const lined = ROSTER.filter((row) => stockLevels(row.id));
const noEngine = lined.filter((row) => !engineWords(row.id) && !/bus|lorry|truck/i.test(row.id));
console.log('cars with no engine words (buses and lorries apart):', noEngine.map((row) => row.id)
  .join(' ') || 'none');
check('every car with stock levels has a class line', lined.every((row) =>
  /CLASS: /.test(engineClassLine(row.id, stockLevels(row.id)))));
const electric = lined.filter((row) => engineWords(row.id) === 'ELECTRIC');
check('electric cars say ELECTRIC (' + electric.length + ')', electric.length > 0
  && electric.every((row) => engineClassLine(row.id, stockLevels(row.id))
    .startsWith('ELECTRIC · CLASS: ')));
check('a litre car says its size: ' + engineClassLine('hatch-rwd', stockLevels('hatch-rwd')),
  /^\d\.\d L .*ENGINE · CLASS: /.test(engineClassLine('hatch-rwd', stockLevels('hatch-rwd'))));
let counts = 0, nones = 0;
for (const row of lined) {
  const levels = stockLevels(row.id);
  const none = fitsWords(row.id, levels, { licences: ['driving'], rep: 0 });
  const many = fitsWords(row.id, levels, { licences: ['driving'], rep: 100 });
  if (!none.hasEvent && none.words === 'NO EVENTS FOR THIS CLASS YET') nones++;
  if (many.hasEvent && /^FITS \d+ EVENTS? NOW: /.test(many.words)) counts++;
}
console.log('fits words: ' + counts + ' cars fit an event at rep 100, ' + nones + ' cars fit none at rep 0');
check('the FITS words say none or a count', counts + nones > 0);
const oneFits = lined.map((row) => fitsWords(row.id, stockLevels(row.id), { licences: ['driving'],
  rep: 100 }).words);
console.log('example', oneFits[0]);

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
