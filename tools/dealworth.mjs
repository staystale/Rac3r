// dealworth.mjs - what every deal is worth in pounds at the rep its sponsor opens (the career point
// the window starts at, as a rep): per event, events, the whole deal, and the share of ONE win; the
// distance deals one by one; and what SPUM's first offer saves on a set of its tyres.
// REPLADDER=1 node tools/dealworth.mjs   (every figure with its assumptions: see dealvalue.ts)
import { TYRES } from '../src/cars.ts';
import * as D from '../src/story/dealdata.ts';
import * as V from '../src/story/dealvalue.ts';
import { numberAtGrade } from '../src/story/dealdata.ts';
import { repAtPoint } from '../src/story/repscale.ts';
import { setPrice } from '../src/story/tyrebuy.ts';

const pound = (value) => '£' + Math.round(value).toLocaleString('en-GB');
const rows = [];
for (const row of D.DEAL_ROWS.filter((each) => each.deals.length)) {
  const rep = D.DEAL_WINDOW_READING === 'point' ? repAtPoint(row.from) : row.from;
  const win = V.winBaseAt(rep);
  for (const entry of row.deals) {
    const { code, param } = D.splitDeal(entry);
    const type = D.DEAL_TYPES[code];
    const isKm = type.reward === 'perkm';
    for (const variant of isKm ? ['low', 'high'] : ['']) {
      const grade = row.rank;
      const raw = numberAtGrade(type, grade, row.scale ?? 1);
      const value = isKm ? raw / row.kmEvent * (variant === 'high' ? D.HIGHER_PAY_FACTOR : 1) : raw;
      const worth = V.eventValue({ brand: row.brand, code, value, variant, second: 0 }, rep);
      let events = (type.events[0] + type.events[1]) / 2, whole;
      if (isKm) {
        const step = Number(param), payments = 2.5;
        const perPayment = win * value / 100 * step;
        events = payments * step / (row.kmEvent * (variant === 'high' ? 0.5 : 1));
        whole = perPayment * payments;
      } else if (worth.how === 'once') whole = worth.once;
      else if (worth.how === 'sets') whole = worth.once * setPrice('all-season') * 0.5;
      else if (worth.how === 'terms') whole = NaN;
      else whole = worth.pounds * events;
      rows.push({ brand: row.brand, deal: code + (param ? ':' + param : '') + (variant ? ' ' + variant : ''), rank: row.rank, rep, win, perEvent: worth.pounds, events, whole, share: whole / win });
    }
  }
}
rows.sort((left, right) => (left.share || 99) - (right.share || 99));
console.log('EVERY DEAL at grade = its sponsor\'s rank, conditions met every event, at the rep its window opens (win base of that rep)');
console.log('brand/deal, rank, opens at rep, win, per event, events, WHOLE DEAL, share of ONE win   (discounts valued at ASSUMED spend ' + V.SPEND_SHARE * 100 + '% of a win an event; sets at half an all-season set)');
for (const row of rows) {
  console.log((row.brand + ' ' + row.deal).padEnd(26), 'r' + row.rank, 'rep ' + String(row.rep).padStart(4), pound(row.win).padStart(8), pound(row.perEvent).padStart(8), row.events.toFixed(1).padStart(5), pound(row.whole).padStart(9), Number.isNaN(row.whole) ? '   terms' : (row.share * 100).toFixed(1).padStart(6) + '%' + (row.share < 0.02 ? '  UNDER 2%' : ''));
}
const under = rows.filter((row) => row.share < 0.02);
console.log('\nUNDER 2 % OF ONE WIN IN TOTAL: ' + under.length + ' of ' + rows.length + ': ' + under.map((row) => row.brand + ' ' + row.deal).join(', '));
console.log('\nDISTANCE DEALS: pounds a payment at the opening rep, events between payments, whole deal (2 to 3 payments)');
for (const row of D.DEAL_ROWS.filter((each) => each.kmEvent)) {
  const rep = repAtPoint(row.from), win = V.winBaseAt(rep);
  for (const entry of row.deals.filter((each) => ['K1', 'F2'].includes(D.splitDeal(each).code))) {
    const { code, param } = D.splitDeal(entry), step = Number(param), type = D.DEAL_TYPES[code];
    for (const variant of ['low', 'high']) {
      const value = numberAtGrade(type, row.rank) / row.kmEvent * (variant === 'high' ? D.HIGHER_PAY_FACTOR : 1);
      const payment = win * value / 100 * step, gap = step / (row.kmEvent * (variant === 'high' ? 0.5 : 1));
      console.log(row.brand.padEnd(10), entry.padEnd(7), variant.padEnd(4), 'rep', String(rep).padStart(4), 'win', pound(win).padStart(7), 'payment', pound(payment).padStart(7), 'every', gap.toFixed(1).padStart(5), 'events, whole', pound(payment * 2) + ' - ' + pound(payment * 3), '(' + (payment * 2.5 / win * 100).toFixed(0) + '% of a win)');
    }
  }
}
console.log('\nSPUM FIRST OFFER (tyre deal, grade 1: ' + numberAtGrade(D.DEAL_TYPES.T1, 1) + '% off) on a set of SPUM tyres, and at the top (' + D.DEAL_TYPES.T1.hi + '%):');
for (const tyre of TYRES.filter((each) => each.brand === 'spum')) {
  console.log(' ', tyre.id.padEnd(12), 'set ' + pound(setPrice(tyre.id)).padStart(6), 'saves', pound(setPrice(tyre.id) * 0.05).padStart(5), '(top grade ' + pound(setPrice(tyre.id) * 0.5) + ')');
}
