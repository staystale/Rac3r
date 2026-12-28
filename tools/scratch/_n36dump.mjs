// _n36dump.mjs: a hash of 3,000 street offers (all reps) and of every event's money, for the switches
// of the list file given: the SAME file runs in the base tree and here, the hashes must match with
// ?streetclimb off. node tools/scratch/_n36dump.mjs LISTFILE
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { createHash } from 'node:crypto';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const H = await im('src/story/highwayrun.ts'), P = await im('src/story/payout.ts'), S = await im('src/story/streetrace.ts'), V = await im('src/story/save.ts'), E = await im('src/story/events.ts');
const hash = (x) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const offers = [], money = [], runs = [], ladders = [];
for (const rep of [0, 5, 100, 250, 400, 534, 700, 900, 1100, 1350]) {
  const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  save.owned.push({ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: { engine: 4, body: 4, suspension: 4, drivetrain: 4, quality: 5 } });
  for (let d = 0; d < 60; d++) offers.push(S.streetOffers(1.7e12 + d * 4.1 * 36e5, save, { hour: 14, isNight: false }));
  money.push(E.EVENTS.map((e) => E.eventMoney(e, rep)));
  for (let d = 0; d < 60; d++) runs.push(H.offersNow(1.7e12 + d * 4.1 * 36e5, save));
  for (let cars = 4; cars <= 21; cars++) ladders.push(P.payoutOf(rep, cars));
}
console.log('offers', hash(offers), 'events', hash(money), 'runs', hash(runs), 'ladders', hash(ladders), 'n', offers.flat().length);
