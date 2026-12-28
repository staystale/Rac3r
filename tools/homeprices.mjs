// homeprices.mjs - what a career earns at the rep each home opens at (the ?repladder steps), to
// propose a price for each home (nothing is final): the winner's pay and a mid-pack finisher's in a
// field of 12 (payoutOf), the loan limit (bank.ts) and the pay of the events at that step. Prices,
// deposits and mortgages are PROPOSALS written in story/homes.ts. node tools/homeprices.mjs
import { payoutOf } from '../src/story/payout.ts';
import { limitOf, TERMS } from '../src/story/bank.ts';
import { HOMES, CARSTLE } from '../src/story/homes.ts';

const FIELD = 12;
console.log('home | rep | win | 4th | 8th | loan limit | events to earn the price (4th place pay)');
for (const home of [...HOMES.slice(1), CARSTLE]) {
  const pay = payoutOf(home.rep, FIELD), fourth = pay.ladder[3] ?? 0, eighth = pay.ladder[7] ?? 0;
  console.log([home.id, home.rep, pay.ladder[0], fourth, eighth, limitOf(home.rep),
    fourth ? (home.price / fourth).toFixed(1) : '-'].join(' | '), '| price', home.price,
  'deposit', home.deposit);
}
console.log('loan terms', TERMS.map((term) => `${term.name} ${term.events} events ${term.share}%`)
  .join(', '));
