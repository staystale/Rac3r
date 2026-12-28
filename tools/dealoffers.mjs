// dealoffers.mjs - prints the sponsors' offers for a career at rep 5 / 100 / 250 / 500 / 750 /
// 1,000 / 1,350: how many wait, from whom, what each is worth in an event (pounds and share of that
// rep's win), what every kind of deal at once would earn and the cap, and the money exploits.
// node tools/dealoffers.mjs [--point]   (REPLADDER=1 for the longer rep scale; --point reads the
// windows and ranks off the career point of the rep instead of the rep)
import { STICKER_SPOTS } from '../src/stickers.ts';
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import * as V from '../src/story/dealvalue.ts';
import { careerPoint } from '../src/story/repscale.ts';
import { seededRandom, storyDay } from '../src/story/storyday.ts';
import { brandOf } from '../src/stickers.ts';

const usePoint = process.argv.includes('--point');
const REPS = [5, 100, 250, 500, 750, 1000, 1350];
const scaleOf = (rep) => (usePoint ? careerPoint(rep) : rep);
const pound = (value) => '£' + Math.round(value).toLocaleString('en-GB');
const percent = (value) => (value * 100).toFixed(1) + '%';
const named = (offer) => (brandOf(offer.brand)?.name ?? offer.brand);
const settled = () => { const state = O.newDeals(); state.done = [{ brand: 'x', count: 1 }]; return state; };

/** the words of an offer (plain, the one phrase set of the review doc's wording key) */
function words(offer) {
  const type = D.DEAL_TYPES[offer.code];
  const unit = { discount: offer.value + '% off', sellup: '+' + offer.value + '% on sales',
    bonus: '+' + offer.value + '% of the win', flat: offer.value + '% of a win each event',
    perkm: offer.value.toFixed(2) + '% of a win a km', once: offer.value + 'x a win once',
    sets: Math.round(offer.value) + ' free sets', show: offer.value + '% a 100 points',
    loan: offer.value + '% less interest' }[type.reward];
  return `${offer.code}${offer.param ? ':' + offer.param : ''}${offer.variant ? ' ' + offer.variant : ''} g${offer.grade} ${unit}, ${offer.length} ${type.reward === 'perkm' ? 'payments' : 'events'}`;
}

console.log(`SPONSOR OFFERS (${usePoint ? 'windows read off the career point' : 'windows read off the rep'}; ladder ${process.env.REPLADDER === '1' ? 'on' : 'OFF (rep = point)'})`);
console.log('Pounds are per event where the deal\'s condition is met. Discounts are valued at ASSUMED spend of '
  + V.SPEND_SHARE * 100 + '% of a win base per event, mileage at ASSUMED ' + V.KM_PER_EVENT + ' km an event.');
for (const rep of REPS) {
  const win = V.winBaseAt(rep);
  const scale = scaleOf(rep);
  console.log(`\n=== REP ${rep} (career point ${Math.round(careerPoint(rep))}, win base ${pound(win)}, ${D.DEAL_ROWS.filter((r) => O.isInWindow(r, scale)).length} sponsors open) ===`);
  // A. a career's first days: the offers waiting after 3 days, nothing signed
  const state = O.newDeals();
  for (let day = 0; day < 3; day += 1) { O.dailyRoll(state, scale, storyDay((20000 + day) * 86400000 + 43200000)); O.eventRoll(state, scale, storyDay((20000 + day) * 86400000 + 43200000)); }
  console.log(`waiting after 3 days, nothing signed: ${state.offers.length}`);
  for (const offer of state.offers) {
    const value = V.eventValue(offer, rep);
    console.log(`  ${named(offer).padEnd(26)} ${words(offer).padEnd(52)} ${value.how === 'once' || value.how === 'sets' || value.how === 'terms' ? 'once/terms ' + (value.once ? pound(value.once) : '') : pound(value.pounds) + ' = ' + percent(value.pounds / win) + ' of a win'}  fee ${pound(V.signingFee(rep, offer.grade, offer.brand))}`);
  }
  // B. 600 rolls (the starter off): the spread of what is offered
  const random = seededRandom(rep * 7 + 1);
  const pool = settled();
  const byRank = Array(10).fill(0), byKind = {}, shares = [];
  for (let each = 0; each < 600; each += 1) {
    const offer = O.rollOffer(random, scale, pool, 20000);
    if (!offer) break;
    byRank[D.rowOf(offer.brand).rank - 1] += 1;
    const kind = D.rowOf(offer.brand).kind; byKind[kind] = (byKind[kind] ?? 0) + 1;
    const value = V.eventValue(offer, rep);
    if (value.pounds > 0) shares.push(value.pounds / win);
  }
  shares.sort((left, right) => left - right);
  const at = (part) => shares[Math.min(shares.length - 1, Math.floor(shares.length * part))] ?? 0;
  console.log(`600 rolls: by sponsor rank 1-10 ${byRank.join('/')}; per-event worth, share of a win: median ${percent(at(0.5))}, 90th ${percent(at(0.9))}, best ${percent(at(1))}`);
  console.log('  by kind: ' + Object.entries(byKind).sort((left, right) => right[1] - left[1]).map(([kind, many]) => kind + ' ' + many).join(', '));
  // C. every kind at once: the best pay deal of each kind at its grade = rank, bonus lines under the cap
  const lines = [], savings = [];
  for (const kind of D.DEAL_KINDS.filter((entry) => entry.id !== 'place')) {
    let bestPay = 0, bestSave = 0;
    for (const row of D.DEAL_ROWS.filter((r) => r.kind === kind.id && O.isInWindow(r, scale))) {
      for (const entry of row.deals) {
        const { code, param } = D.splitDeal(entry);
        const type = D.DEAL_TYPES[code];
        const figure = D.numberAtGrade(type, Math.min(10, row.rank + 1), row.scale ?? 1) * (code === 'K1' || code === 'F2' ? D.HIGHER_PAY_FACTOR : 1);
        const value = V.eventValue({ code, value: figure, variant: code === 'K1' || code === 'F2' ? 'high' : '', second: 0 }, rep);
        if (value.how === 'saving') bestSave = Math.max(bestSave, value.pounds); else bestPay = Math.max(bestPay, value.pounds);
      }
    }
    if (bestPay) lines.push(bestPay);
    if (bestSave) savings.push(bestSave);
  }
  const capped = V.capBonus(lines, rep);
  console.log(`ALL KINDS AT ONCE, best deal of each kind (grade rank+1), every condition met in one win:\n  ${lines.length} pay lines = ${pound(capped.sum)} (${percent(capped.sum / win)} of a win); cap ${percent(V.BONUS_CAP)} = ${pound(V.BONUS_CAP * win)}; kept ${pound(capped.kept)}, cut by the cap ${pound(capped.cut)}; plus discounts worth about ${pound(savings.reduce((a, b) => a + b, 0))} an event`);
  // D. the faucet: sign everything offered, never race: fees a day and live deals
  const save = { stickers: [] }, stickers = {};
  const career = O.newDeals();
  let fees = 0, signed = 0;
  for (let day = 0; day < 120; day += 1) {
    const today = storyDay((20000 + day) * 86400000 + 43200000);
    O.dailyRoll(career, scale, today); O.eventRoll(career, scale, today);
    for (const offer of [...career.offers]) {
      const spot = D.DEAL_TYPES[offer.code].stickerSpot ? (S.freeSpots(stickers)[0] ?? STICKER_SPOTS[day % 5].id) : '';
      if (S.signDeal(save, career, offer.id, stickers, spot, today.day)) { fees += V.signingFee(rep, offer.grade, offer.brand); signed += 1; }
    }
  }
  console.log(`SIGN-EVERYTHING, no racing, 120 days: ${signed} signed, signing fees ${pound(fees)} = ${pound(fees / 120)} a day = ${percent(fees / 120 / win)} of a win a day`);
}
console.log('\nMONEY LOOPS (arithmetic on the game\'s own shares):');
console.log(' tyres: bought at up to -50%, a used set sells for 3% of its new price (tyrebuy TYRE_SELL_SHARE): no gain.');
console.log(' parts: sell-back is 50% of the price (carworth SELL_BACK_SHARE). One parts discount up to -50% breaks even; a parts');
console.log('   brand (P1, kind PARTS) AND a maker (M3, kind MAKER) are different kinds, so both can be live: -50% and -50% pay 25%,');
console.log('   sell back 50%: +25% of the list price for free. PROPOSED fix: all discounts on one purchase together never over 45%.');
console.log(' cars: sells for 60-80% of worth (carworth SELL_SHARE). CASH 4 CLUNKERS/D2 up to +20% on a sale: 0.8 x 1.2 = 96% of worth.');
console.log('   Buy under 96% of worth (a dealer D5 or maker M2 discount of 4% or more) and the round trip makes money. PROPOSED fix: a car bought');
console.log('   with a discount sells without the sale bonus, or the sale bonus is capped so the sale never beats the price paid.');
console.log(' signing fee: see SIGN-EVERYTHING above; PROPOSED: the fee is paid after the first event raced under the deal, and a brand that');
console.log('   you ended stays away ' + O.COOLDOWN_DAYS + ' days (built: ended list); signing the same brand again pays a quarter of the fee.');
