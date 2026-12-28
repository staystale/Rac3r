// runrepcheck.mjs - node test of ?runrep (story/highwayrun.ts RUN_REP_BY_KM): off the highway offers are exactly
// as before; on, no run gives less rep than now, 7 km or more gives 3 and 11 km or more 4, the pay and the first
// run are unchanged. node tools/runrepcheck.mjs
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
let failed = 0;
const check = (what, ok, detail = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : '')); if (!ok) failed++; };
const LIST = (on) => fs.readFileSync(on ? 'tools/scratch/_n36q10r.txt' : 'tools/scratch/_n36q10c.txt', 'utf8').trim();
const offersOf = (on) => {
  const code = `import { pathToFileURL as u } from 'node:url'; globalThis.localStorage = { getItem: () => null, setItem() {} };
for (const kv of ${JSON.stringify(LIST(on))}.split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
const H = await import(u(process.cwd() + '/src/story/highwayrun.ts').href), V = await import(u(process.cwd() + '/src/story/save.ts').href);
const out = []; for (const rep of [5, 250, 534, 900, 1350]) { const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  for (let d = 0; d < 120; d++) out.push(...H.offersNow(1.7e12 + d * 4.1 * 36e5, save).map((v) => ({ key: v.key, km: v.km, rep: v.rep, pay: v.pay, first: v.isFirst }))); }
console.log(JSON.stringify(out));`;
  return JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', maxBuffer: 1 << 26 }).stdout);
};
const off = offersOf(false), on = offersOf(true);
check('there are offers', off.length > 1000 && off.length === on.length, off.length);
check('no run gives less rep than now', on.every((v, i) => v.rep >= off[i].rep));
check('a run under 7 km gives what it gave', on.every((v, i) => v.km >= 7 || v.rep === off[i].rep));
check('7 km or more gives at least 3, 11 km or more at least 4', on.every((v) => (v.km < 7 || v.rep >= 3) && (v.km < 11 || v.rep >= 4)));
check('the pay and the lengths are exactly as before', on.every((v, i) => v.pay === off[i].pay && v.km === off[i].km));
check('some long runs gave 2 before and give more now', on.some((v, i) => v.km >= 7 && off[i].rep < v.rep));
console.log(failed ? 'FAILED ' + failed : 'ALL OK'); process.exit(failed ? 1 : 0);
