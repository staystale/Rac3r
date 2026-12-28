// _n36run.mjs: highway runs offered at fixed reps: rep by length, how often each length, mean rep an offer, minutes
// (the run's target time) and rep per minute, beside a street win's.  node tools/scratch/_n36run.mjs LIST
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
process.env.HWBONUS = '1';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const H = await im('src/story/highwayrun.ts'), S = await im('src/story/streetrace.ts'), V = await im('src/story/save.ts');
const band = (km) => km <= 2 ? '1-2' : km <= 6 ? '3-6' : km <= 10 ? '7-10' : km <= 12 ? '11-12' : '13+';
const BANDS = ['1-2', '3-6', '7-10', '11-12', '13+'];
for (const rep of [5, 250, 534, 900, 1350]) {
  const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  const hw = [], st = [];
  for (let d = 0; d < 300; d++) { const t = 1.7e12 + d * 4.1 * 36e5; hw.push(...H.offersNow(t, save)); st.push(...S.streetOffers(t, save, { hour: 14, isNight: false })); }
  const share = Object.fromEntries(BANDS.map((b) => [b, 0])), repBy = {}, minBy = {};
  for (const v of hw) { share[band(v.km)]++; (repBy[band(v.km)] ??= []).push(v.rep); }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const minutes = (v) => (v.target ?? (H.targetOf ? H.targetOf({ km: v.km, traffic: v.traffic, road: v.road, isNight: v.isNight }) : 0)) / 60;
  const hwMin = mean(hw.map(minutes)), stMin = mean(st.map((v) => v.km * 19.5 / 0.7 / 60 + 14 / 60));
  console.log(`rep ${rep}: lengths ` + BANDS.map((b) => b + ' ' + Math.round(share[b] / hw.length * 100) + '%').join(' ') + ' | rep by length ' + BANDS.map((b) => b + ' ' + (repBy[b] ? mean(repBy[b]).toFixed(1) : '-')).join(' ')
    + ` | mean rep an offer ${mean(hw.map((v) => v.rep)).toFixed(2)} | run ${hwMin.toFixed(1)} min, rep/min ${(mean(hw.map((v) => v.rep)) / hwMin).toFixed(2)} | street win rep 8 in ${stMin.toFixed(1)} min = ${(8 / stMin).toFixed(2)}/min | run pay ${Math.round(mean(hw.map((v) => v.pay)))}`);
}
