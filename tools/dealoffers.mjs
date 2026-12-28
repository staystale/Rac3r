// dealoffers.mjs - prints the sponsors' offers for a career at rep 5 / 100 / 250 / 500 / 750 /
// 1,000 / 1,350: how many wait, from whom, what each is worth in an event (pounds and share of that
// rep's win), what every kind of deal at once would earn and the cap, and the money exploits.
// node tools/dealoffers.mjs [--point]   (REPLADDER=1 for the longer rep scale; --point reads the
// windows and ranks off the career point of the rep instead of the rep)
import { STICKER_SPOTS } from '../src/stickers.ts';
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import * as Pay from '../src/story/dealpay.ts';
import * as V from '../src/story/dealvalue.ts';
import { careerPoint, repAtPoint } from '../src/story/repscale.ts';
import { seededRandom, storyDay } from '../src/story/storyday.ts';
import { brandOf } from '../src/stickers.ts';

const REPS = [100, 250, 500, 750, 1000, 1350];
const scaleOf = (rep) => rep;   // (the windows are read by the data's choice: DEAL_WINDOW_READING)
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

console.log(`SPONSOR OFFERS (windows read by ${D.DEAL_WINDOW_READING}, sponsor drawn by ${D.DEAL_DRAW}, bonus ${(V.signingBonus(1000, 1, 'x') / V.winBaseAt(1000) * 100).toFixed(0)}% a grade; ladder ${process.env.REPLADDER === '1' ? 'on' : 'OFF (rep = point)'})`);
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
    console.log(`  ${named(offer).padEnd(26)} ${words(offer).padEnd(52)} ${value.how === 'once' || value.how === 'sets' || value.how === 'terms' ? 'once/terms ' + (value.once ? pound(value.once) : '') : pound(value.pounds) + ' = ' + percent(value.pounds / win) + ' of a win'}  bonus ${pound(V.signingBonus(rep, offer.grade, offer.brand))}`);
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
        const isKm = code === 'K1' || code === 'F2';
        const figure = D.numberAtGrade(type, Math.min(10, row.rank + 1), row.scale ?? 1) / (isKm ? row.kmEvent : 1) * (isKm ? D.HIGHER_PAY_FACTOR : 1);
        const value = V.eventValue({ brand: row.brand, code, value: figure, variant: code === 'K1' || code === 'F2' ? 'high' : '', second: 0 }, rep);
        if (value.how === 'saving') bestSave = Math.max(bestSave, value.pounds); else bestPay = Math.max(bestPay, value.pounds);
      }
    }
    if (bestPay) lines.push(bestPay);
    if (bestSave) savings.push(bestSave);
  }
  const capped = V.capBonus(lines, rep);
  console.log(`ALL KINDS AT ONCE, best deal of each kind (grade rank+1), every condition met in one win:\n  ${lines.length} pay lines = ${pound(capped.sum)} (${percent(capped.sum / win)} of a win); cap ${percent(V.BONUS_CAP)} = ${pound(V.BONUS_CAP * win)}; kept ${pound(capped.kept)}, cut by the cap ${pound(capped.cut)}; plus discounts worth about ${pound(savings.reduce((a, b) => a + b, 0))} an event`);
  // D. the faucet: sign everything offered, (1) never race, (2) race one event a day (a win each day)
  for (const races of [false, true]) {
    const save = { stickers: [], money: 0, payments: [] }, stickers = {};
    const career = O.newDeals();
    save.deals = career;
    let bonuses = 0, signed = 0;
    for (let day = 0; day < 120; day += 1) {
      const today = storyDay((20000 + day) * 86400000 + 43200000);
      O.dailyRoll(career, scale, today);
      for (const offer of [...career.offers]) {
        const spot = D.DEAL_TYPES[offer.code].stickerSpot ? (S.freeSpots(stickers)[0] ?? STICKER_SPOTS[day % 5].id) : '';
        if (S.signDeal(save, career, offer.id, stickers, spot, today.day, rep)) signed += 1;
      }
      if (races) bonuses += Pay.applyRun(save, { kind: 'trackday', isFinished: true, isBusted: false, place: 0, field: 0, km: 0, damage: 1, engineHurt: 1, tyreBrand: '', make: '', isNight: false, repairs: 0, hurt: [1, 1, 1, 1], worn: [], rep: rep }, today).bonuses;
      O.eventRoll(career, scale, today);
    }
    console.log(`SIGN EVERYTHING, ${races ? 'RACE ONE EVENT A DAY' : 'NEVER RACE'}, 120 days: ${signed} signed, bonuses paid ${pound(bonuses)} = ${pound(bonuses / 120)} a day = ${percent(bonuses / 120 / win)} of the day's win base`);
  }
}

// THE DRAW: brand by weight (makers are 67 of 105 brands) against kind first, 600 rolls a rep
console.log('\nTHE DRAW: share of offers by kind, brand-first (now) | kind-first');
for (const rep of REPS) {
  const share = {};
  for (const draw of ['brand', 'kind']) {
    const random = seededRandom(rep * 13 + 5), pool = settled(), counts = {};
    for (let each = 0; each < 600; each += 1) {
      const offer = O.rollOffer(random, scaleOf(rep), pool, 20000, draw);
      if (!offer) break;
      const kind = D.rowOf(offer.brand).kind; counts[kind] = (counts[kind] ?? 0) + 1;
    }
    share[draw] = counts;
  }
  const kinds = [...new Set([...Object.keys(share.brand), ...Object.keys(share.kind)])];
  console.log('rep ' + String(rep).padEnd(5) + kinds.map((kind) => kind + ' ' + Math.round((share.brand[kind] ?? 0) / 6) + '|' + Math.round((share.kind[kind] ?? 0) / 6)).join('  '));
}

// THE WINDOWS READ AS PLACES IN THE CAREER (career points): when each kind opens and closes in rep
console.log('\nWINDOWS AS CAREER POINTS, by kind: first open - last close, in points, and the rep that point comes at (repAtPoint)');
for (const kind of D.DEAL_KINDS.filter((entry) => entry.id !== 'place')) {
  const rows = D.DEAL_ROWS.filter((row) => row.kind === kind.id);
  const from = Math.min(...rows.map((row) => row.from)), to = Math.max(...rows.map((row) => row.until));
  const gaps = [];
  const sorted = [...rows].sort((left, right) => left.from - right.from);
  let reach = sorted[0].until;
  for (const row of sorted) { if (row.from > reach) gaps.push(reach + '-' + row.from); reach = Math.max(reach, row.until); }
  console.log(kind.name.padEnd(13) + ' point ' + from + ' - ' + (to === Infinity ? 'open' : to) + '  = rep ' + repAtPoint(from) + ' - ' + (to === Infinity ? 'open' : repAtPoint(to)) + (gaps.length ? '  GAP in points ' + gaps.join(',') : ''));
}
console.log('\nMONEY LOOPS: see tools/dealscheck.mjs (a loop over every deal pair, car and part; the best discount counts and a discounted buy never sells for more than paid).');
