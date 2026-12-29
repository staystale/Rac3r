// _n36chal.mjs: per type, each challenge's new open rep (?chaltalk), its prize now (paid at the rank's own rep, as today),
// its prize if paid by the new open rep (payoutOf with the floor), and the best event first prize open at that rep.
// node tools/scratch/_n36chal.mjs LIST
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const E = await im('src/story/events.ts'), C = await im('src/story/challenge.ts'), P = await im('src/story/payout.ts');
const { addStageLevels } = await im('src/stagegen.ts'); addStageLevels();
const f = (n) => Math.round(n).toLocaleString('en-GB');
const TYPES = [['STREET RACES', 'street', null], ['GRASS TRACK', 'grass', 'grass'], ['STOCK CARS', 'stock', 'stock'], ['HILL CLIMBS', 'hill', 'hill'],
  ['RALLIES', 'rally', 'rally'], ['RALLYCROSS', 'rx', 'rx'], ['FOLK RACE', 'folk', 'folk'], ['CIRCUIT RACING', 'circuit', 'circuit']];
for (const [name, slug, kind] of TYPES) {
  const events = kind ? E.EVENTS.filter((e) => e.kind === kind) : [], first = events.length ? Math.min(...events.map((e) => e.rep)) : 5;
  console.log(name, 'first event opens', first, '| events', events.map((e) => e.rep).sort((a, b) => a - b).join(' '));
  for (const def of C.challengesOf(slug, name, first)) {
    const times = C.CHALLENGE_TABLE.payTimes[def.rank], round = (x) => Math.round(x * times / 5) * 5;
    const now = round(P.payoutOf(def.openRep, def.rivals + 1, true).ladder[0]), later = round(P.payoutOf(def.unlockRep, def.rivals + 1, true).ladder[0]);
    const best = Math.max(0, ...events.filter((e) => e.rivals && e.rep <= def.unlockRep).map((e) => E.eventMoney(e, def.unlockRep).pay?.ladder[0] ?? 0));
    console.log('  ' + def.rank.padEnd(8), 'opens', String(def.unlockRep).padStart(5), '(today ' + def.openRep + ')', 'prize now', f(now).padStart(7), 'if paid at the new rep', f(later).padStart(7), 'best event open then', f(best).padStart(7));
  }
}
