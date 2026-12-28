// floggerloop.mjs - MEASURE ONLY (owner rule, NOTES CAR AND PART PRICES: a bought and resold car
// must lose money, a tiny gain is fine): how often a car on a selling site can be bought and sold
// straight back at a profit, by site and rep, the game as it is without ?deals.
// node tools/floggerloop.mjs   (REPLADDER=1 BUYCARS=1 for the owner's link; the plain run has none)
import { listingsAt, SITES } from '../src/story/market.ts';
import { offerFor } from '../src/story/sell.ts';
import { partPay } from '../src/story/carworth.ts';
import { addOwnedCar } from '../src/story/save.ts';
import { careerOf } from '../src/story/careerlean.ts';
import { STAT_NAMES, LEVEL_MIN } from '../src/carlevels.ts';
import { winBaseOf as winBaseAt } from '../src/story/payout.ts';

const REPS = [0, 100, 250, 500, 750, 1000];
const DAYS = 30, STEP_H = 3, SEEDS = [4242, 99, 31337];
const EPOCH = 1767225600 + 40 * 86400;
const withCareer = process.env.BUYCARS === '1';
const median = (list) => { const sorted = [...list].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)] ?? 0; };
const pound = (value) => '£' + Math.round(value).toLocaleString('en-GB');

function bestRoute(listing) {
  const save = { owned: [], stickers: [] };
  const car = addOwnedCar(save, listing.carId, listing.condition, listing.levels);
  const whole = offerFor(car);
  // strip route: every part sold, the shell sold bare
  const bare = { ...car, levels: Object.fromEntries(STAT_NAMES.map((stat) => [stat, LEVEL_MIN])) };
  let parts = 0;
  for (const stat of STAT_NAMES) for (let level = LEVEL_MIN + 1; level <= car.levels[stat]; level += 1) parts += partPay(car, stat, level);
  const strip = offerFor(bare) + parts;
  return strip > whole ? { pounds: strip, route: 'STRIP AND SELL PARTS' } : { pounds: whole, route: 'SELL WHOLE (Flogger buyer)' };
}

console.log(`SELL-BACK LOOP, ${withCareer ? 'with ?buycars (adverts follow the career)' : 'plain game: Flogger and the other sites drawn as they always were'}; ${SEEDS.length} market seeds x ${DAYS} days`);
console.log('A car is bought at its asking price and sold at once through the better of two routes (a whole-car sale, or stripping and selling parts and the bare shell). No repairs owed: a bought car owes none.');
for (const rep of REPS) {
  const win = winBaseAt(rep);
  const career = withCareer ? careerOf({ rep, diff: 'game' }) : undefined;
  console.log(`\n=== REP ${rep} (win base ${pound(win)}) ===`);
  for (const siteId of Object.keys(SITES)) {
    const seen = new Map();
    for (const seed of SEEDS) {
      const market = { seed, bought: [], saved: [] };
      for (let hour = 0; hour < DAYS * 24; hour += STEP_H) {
        for (const listing of listingsAt(siteId, market, EPOCH + hour * 3600, career)) seen.set(seed + listing.key, listing);
      }
    }
    if (!seen.size) continue;
    const gains = [], routes = {};
    for (const listing of seen.values()) {
      const sold = bestRoute(listing);
      const gain = sold.pounds - listing.price;
      if (gain > 0) { gains.push(gain); routes[sold.route] = (routes[sold.route] ?? 0) + 1; }
    }
    const perDay = gains.length / (DAYS * SEEDS.length);
    console.log(`${siteId.padEnd(9)} ${String(seen.size).padStart(5)} adverts, ${String(gains.length).padStart(4)} profitable (${(gains.length / seen.size * 100).toFixed(1)}%), ${perDay.toFixed(1)} a day; gain median ${pound(median(gains))} (${(median(gains) / win * 100).toFixed(1)}% of a win), largest ${pound(Math.max(0, ...gains))} (${(Math.max(0, ...gains) / win * 100).toFixed(1)}%); ${Object.entries(routes).map(([name, many]) => name + ' ' + many).join(', ')}`);
  }
}
