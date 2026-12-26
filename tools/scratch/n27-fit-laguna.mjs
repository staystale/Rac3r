// n27-fit-laguna.mjs - fits the heights of the Laguna Seca lap (n27-elev-laguna.mjs, USGS NED 10 m)
// as humps and dips (greedy pick, joint least squares refit each round). The Corkscrew's DEM drop
// (smoothed by the 10 m cells) is deepened to the published 18 m (59 ft over 450 ft: Turns 8 to 8A)
// and the extra falls back to the DEM by the lap's end.
// node tools/scratch/n27-fit-laguna.mjs tools/scratch/n27-laguna-elev.json [rounds]
import fs from 'node:fs';
const samples = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ROUNDS = Number(process.argv[3] || 24);
const STEP_M = 12, CORK_FROM_M = 3253, CORK_TO_M = 3385, EXTRA_DROP_M = 8.3;
const base = Math.min(...samples.map((sample) => sample.h));
// the 10 m cells' noise is smoothed (5 samples) away from the Corkscrew, so the fit makes no crest
// where the road has none; the Corkscrew's own samples stay as measured
const SMOOTH = 2, RAW_FROM_M = 3150, RAW_TO_M = 3450;
const smoothed = samples.map((sample, i) => {
  const along = i * 12;
  if (along >= RAW_FROM_M && along <= RAW_TO_M) return sample.h;
  let sum = 0, count = 0;
  for (let k = -SMOOTH; k <= SMOOTH; k++) if (samples[i + k]) { sum += samples[i + k].h; count++; }
  return sum / count;
});
const smooth = (value) => value * value * (3 - 2 * value);
const target = samples.map((sample, i) => {
  const along = i * STEP_M;
  let extra = 0;
  if (along >= CORK_FROM_M && along <= CORK_TO_M) extra = EXTRA_DROP_M * smooth((along - CORK_FROM_M) / (CORK_TO_M - CORK_FROM_M));
  else if (along > CORK_TO_M) extra = EXTRA_DROP_M * (1 - (along - CORK_TO_M) / (samples.length * STEP_M - CORK_TO_M));
  return smoothed[i] - base - extra;
});
const shape = (r, sample, cx, cy) => {
  const dist = Math.hypot(sample.x - cx, sample.y - cy) / r;
  return dist >= 1 ? 0 : Math.cos(Math.PI / 2 * dist) ** 2;
};
const chosen = [];
const columns = [];
const solve = () => {
  const n = chosen.length;
  const a = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) for (let k = 0; k < samples.length; k++) a[i][j] += columns[i][k] * columns[j][k];
    a[i][i] += 1e-6;
    for (let k = 0; k < samples.length; k++) a[i][n] += columns[i][k] * target[k];
  }
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]];
    for (let r = 0; r < n; r++) if (r !== i) {
      const fct = a[r][i] / a[i][i];
      for (let c = i; c <= n; c++) a[r][c] -= fct * a[i][c];
    }
  }
  return a.map((row, i) => row[n] / row[i]);
};
const rms = (list) => Math.sqrt(list.reduce((sum, value) => sum + value * value, 0) / list.length);
let gains = [];
const resid = () => target.map((value, k) => value - gains.reduce((sum, gain, i) => sum + gain * columns[i][k], 0));
console.log('range', Math.max(...target).toFixed(1), 'rms start', rms(target).toFixed(2));
for (let round = 0; round < ROUNDS; round++) {
  const residual = resid();
  let best = null;
  for (const centre of samples) for (const r of [90, 130, 200, 300, 450, 700, 1000]) {
    const column = samples.map((sample) => shape(r, sample, centre.x, centre.y));
    const norm = column.reduce((sum, value) => sum + value * value, 0);
    if (norm < 1e-6) continue;
    const gain = column.reduce((sum, value, k) => sum + value * residual[k], 0) / norm;
    const score = gain * gain * norm;
    if (!best || score > best.score) best = { x: centre.x, y: centre.y, r, column, score };
  }
  chosen.push(best);
  columns.push(best.column);
  gains = solve();
}
const finalResid = resid();
const corkIdx = (a, b) => finalResid.filter((_v, i) => i * STEP_M >= a && i * STEP_M <= b);
console.log('rms', rms(finalResid).toFixed(2), 'corkscrew window rms', rms(corkIdx(3200, 3450)).toFixed(2), 'max abs', Math.max(...finalResid.map(Math.abs)).toFixed(2));
const fitted = target.map((value, k) => value - finalResid[k]);
const at = (m) => fitted[Math.round(m / STEP_M)];
console.log('fitted drop across the Corkscrew piece', (at(CORK_FROM_M) - at(CORK_TO_M)).toFixed(1), 'target', (target[Math.round(CORK_FROM_M / STEP_M)] - target[Math.round(CORK_TO_M / STEP_M)]).toFixed(1));
console.log(JSON.stringify(chosen.map((bump, i) => ({ kind: gains[i] >= 0 ? 'hump' : 'dip', x: Math.round(bump.x), y: Math.round(bump.y), r: bump.r,
  [gains[i] >= 0 ? 'h' : 'd']: +Math.abs(gains[i]).toFixed(1) }))));
console.log('base', base);
