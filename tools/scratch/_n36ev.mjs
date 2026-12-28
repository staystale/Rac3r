// _n36ev.mjs: MEASURE ONLY - the events' payoutOf today beside the same ramp as the street win (story/streetclimb.ts
// streetWinAt scaled onto payoutOf's ladder). node tools/scratch/_n36ev.mjs LIST
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const P = await im('src/story/payout.ts'), B = await im('src/story/bank.ts'), C = await im('src/story/streetclimb.ts'), H = await im('src/story/highwayrun.ts');
const U = await im('src/upgradeprice.ts'), M = await im('src/story/market.ts'), L = await im('src/story/careerlean.ts'), V = await im('src/story/save.ts');
const f = (n) => Math.round(n).toLocaleString('en-GB');
const ramp = (rep) => C.streetWinAt(rep) / 0.96;   // the ramp as a 10-car event's first prize (street win = 0.96 of it)
const today = (rep) => P.payoutOf(rep, 10).ladder[0], k = (rep) => ramp(rep) / today(rep);
const REPS = [5, 100, 250, 400, 534, 700, 900, 1100, 1350];
console.log('rep | first prize today/ramp | 4th place today/ramp | winBase(8) today/ramp | 10% sponsor bonus today/ramp | loan limit | loan in first prizes today/ramp | engine L8 in wins today/ramp | run pay today/ramp');
for (const rep of REPS) {
  const l = P.payoutOf(rep, 10).ladder, wb = P.payoutOf(rep, 8).winBase, save = V.newSave('game', ['driving']); save.rep = rep;
  const ad = []; const seen = new Map();
  const run = H.payOf({ code: H.codeOf(5), traffic: 0.5, litter: 0.5, isNight: false }, 'realish', rep);
  console.log([rep, f(l[0]) + ' / ' + f(ramp(rep)), f(l[3]) + ' / ' + f(l[3] * k(rep)), f(wb) + ' / ' + f(wb * k(rep)), f(wb / 10) + ' / ' + f(wb * k(rep) / 10), f(B.limitOf(rep)),
    (B.limitOf(rep) / l[0]).toFixed(1) + ' / ' + (B.limitOf(rep) / ramp(rep)).toFixed(1), (U.stepPrice('hatch-rwd', 'engine', 8) / l[0]).toFixed(2) + ' / ' + (U.stepPrice('hatch-rwd', 'engine', 8) / ramp(rep)).toFixed(2), f(run) + ' / ' + f(run * k(rep))].join(' | '));
}
console.log('HOMES (price in 4th places) rep opens: today / ramp');
for (const [name, rep, price] of [['flat', 500, 9500], ['terrace', 700, 18000], ['semi', 800, 45000], ['detached', 900, 65000], ['mansion', 1000, 165000]]) {
  const l = P.payoutOf(rep, 10).ladder[3]; console.log(name, rep, f(price), (price / l).toFixed(1), '/', (price / (l * k(rep))).toFixed(1));
}
console.log('CHALLENGES (link, pay today / on the ramp, rank at its opening rep)');
for (const [name, rep, pay] of [['ROOKIE', 20, 1370], ['AMATEUR', 150, 2500], ['SEMI-PRO', 400, 7900], ['PRO', 700, 31400], ['VETERAN', 900, 39400], ['EXPERT', 1100, 62500]]) console.log(name, rep, f(pay) + ' / ' + f(pay * k(rep)));
let t0 = 0, t1 = 0; const marks = [];
for (let rep = 0; rep <= 1350; rep += 8) { t0 += today(rep); t1 += ramp(rep); if ([150, 400, 700, 900, 1100, 1350].some((m) => rep >= m && rep < m + 8)) marks.push(rep + ': ' + f(t0) + ' / ' + f(t1)); }
console.log('CAREER, one win per 8 rep, summed to the rep (today / ramp):', marks.join('  '));
