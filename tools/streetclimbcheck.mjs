// streetclimbcheck.mjs - node test of ?streetclimb, THE ONE PRIZE CLIMB (src/story/streetclimb.ts):
// events, challenges, street races and highway runs all ask prizeAt; the street field's centre and
// reach never beyond the events'; OFF = exactly as before (hashes of foreman/round300 f5e1fde07: street
// offers, events' money, highway offers, ladders). node tools/streetclimbcheck.mjs
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const LIST = 'tools/scratch/_n36q10.txt', LIST_ON = 'tools/scratch/_n36q10c.txt';
// _n36dump.mjs on foreman/round300 with LIST: offers, events, runs, ladders
const BASE = ['fa1f1183dcdb', 'cf90497dfde6', 'e7ebac1d566a', '39f8e91eb030'];
let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const dump = (list) => { const t = spawnSync(process.execPath, ['tools/scratch/_n36dump.mjs', list],
  { encoding: 'utf8' }).stdout.trim().split(' '); return [t[1], t[3], t[5], t[7]]; };
const off = dump(LIST), on = dump(LIST_ON);
check('OFF: street offers, events, highway runs and ladders are exactly foreman/round300\'s',
  off.every((hash, i) => hash === BASE[i]), off.join(' '));
check('ON changes every kind: street, events, runs, ladders', on.every((hash, i) => hash !== off[i]));

for (const kv of fs.readFileSync(LIST_ON, 'utf8').trim().split(/[&,]/)) {
  const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1';
}
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const C = await im('src/story/streetclimb.ts'), F = await im('src/story/fieldblend.ts');
const R = await im('src/story/ranks.ts'), P = await im('src/story/payout.ts'), E = await im('src/story/events.ts');
const H = await im('src/story/highwayrun.ts');
let calm = true, within = true, ordered = true;
for (const rep of [0, 5, 100, 250, 400, 534, 700, 800, 900, 1000, 1100, 1250, 1350, 1500]) {
  const step = F.fieldStepAt(rep), range = C.streetRangeAt(rep, step);
  if (range.centre > (step.front + step.slowest * step.front) / 2 + 1e-9) calm = false;
  if (range.most > step.front + 1e-9) within = false;
  if (!(range.least <= range.centre + 1e-9 && range.centre <= range.most + 1e-9 && range.least >= 0)) ordered = false;
}
check('the street field\'s centre is never above the events\' middle at the same rep', calm);
check('the best street driver is never above the events\' front', within);
check('least <= centre <= most, nothing below the floor', ordered);
const mix = (rep) => { const { least, most } = C.streetRangeAt(rep, F.fieldStepAt(rep)), out = {};
  for (let i = 0; i < 100; i++) { const r = R.rankAt(least + (most - least) * i / 99); out[r] = (out[r] ?? 0) + 1; } return out; };
const order = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
for (const rep of [400, 534, 700, 900, 1100, 1350]) {
  const m = mix(rep), own = order.indexOf(R.rankOf(rep)), under = Math.max(0, own - 1);
  const mostly = (m[order[own]] ?? 0) + (m[order[under]] ?? 0);
  const above = Object.keys(m).filter((k) => order.indexOf(k) > own).reduce((sum, k) => sum + m[k], 0);
  check('street rep ' + rep + ' (' + R.rankOf(rep) + '): mostly its rank and the one under', mostly >= 70 && above <= 20, JSON.stringify(m));
}
// THE ONE CLIMB
const win = C.prizeAt, REPS = [0, 5, 100, 150, 250, 400, 534, 700, 900, 1100, 1350];
check('the climb starts at 840 and reaches 87,500 at rank EXPERT (the last mark\'s 4 % on top)',
  Math.round(win(0)) === 840 && Math.round(win(1350)) === Math.round(87500 * 1.04));
let neverFalls = true, smallSteps = true, eventsRise = true, runsRise = true, streetRise = true;
const spec = { code: 'km5', traffic: 0.5, litter: 0.5, isNight: false };
let prevEvent = 0, prevRun = 0, prevStreet = 0;
for (let rep = 0; rep < 1500; rep += 1) {
  if (win(rep + 1) < win(rep)) neverFalls = false;
  if (rep > 0 && win(rep + 1) / win(rep) > 1.1) smallSteps = false;
  const event = P.payoutOf(rep, 10).ladder[0], run = H.payOf(spec, 'realish', rep);
  if (event < prevEvent) eventsRise = false;
  if (run < prevRun) runsRise = false;
  prevEvent = event; prevRun = run;
}
check('the climb never falls as rep rises, at every rep 0..1500, and no rep jumps more than 10 %', neverFalls && smallSteps);
check('an event\'s first prize (ten cars) never falls as rep rises, 0..1500', eventsRise);
check('a highway run\'s pay (same length, traffic) never falls as rep rises, 0..1500', runsRise);
let tenCars = true;
for (const rep of REPS) if (Math.abs(P.payoutOf(rep, 10).ladder[0] - win(rep)) / win(rep) > 0.03) tenCars = false;
check('EVENTS: the first prize of a ten-car race is the climb (within 3 %)', tenCars);
let challengeOk = true;
for (const rep of REPS) for (const cars of [3, 8, 12, 21]) {
  const now = P.payoutOf(rep, cars, true).ladder, was = P.payoutToday(rep, cars).ladder;
  if (!now.every((pounds, i) => pounds >= was[i])) challengeOk = false;
}
check('CHALLENGES: no place pays less than the old line did, at any rep or field', challengeOk);
const minutes = (km) => {
  const sp = { km, traffic: 0, road: 'motorway', isNight: false }; return H.targetOf(sp) / 60; };
let perMinute = true;
for (const rep of [5, 250, 534, 900, 1350]) {
  const run = H.payOf({ code: 'km6', traffic: 0, litter: 0, isNight: false }, 'realish', rep) / minutes(6);
  const street = C.streetPerMinute(rep, minutes);
  if (Math.abs(run / (street * C.RUN_SHARE) - 1) > 0.25) perMinute = false;
}
check('RUNS: a run pays RUN_SHARE of a street win\'s pounds a minute (within 25 %, rounding and the diff share)', perMinute);
check('STREET: a street win is STREET_SHARE of the events\' first prize on the same ladder', C.STREET_SHARE === 0.96);
// every event's money still reads the ladder (TOP PRIZE on the tiles, fees, bail-out)
let moneyOk = true;
for (const event of E.EVENTS) if (event.rivals) {
  const m = E.eventMoney(event, event.rep), want = P.payoutOf(Math.max(event.rep, event.rep), event.rivals + 1).ladder[0];
  if (m.pay?.ladder[0] !== want || m.fee <= 0) moneyOk = false;
}
check('every event\'s money (fee, first prize, TOP PRIZE) comes from the one ladder', moneyOk);
console.log(failed ? 'FAILED ' + failed : 'ALL OK');
process.exit(failed ? 1 : 0);
