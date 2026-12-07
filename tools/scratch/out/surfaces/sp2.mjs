import { readFileSync, readdirSync } from 'node:fs';
const R = 22050, N = 2048;
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k), u = i + k, v = i + k + len / 2; const xr = re[v] * wr - im[v] * wi, xi = re[v] * wi + im[v] * wr; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; } } }
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('../surf').filter((f) => f.endsWith('.wav'));
for (const f of files) { const b = readFileSync(f.includes('/') ? f : '../surf/' + f), n = (b.length - 44) >> 1, ps = new Float64Array(N / 2); let fr = 0;
  for (let o = 0; o + N <= n; o += N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = b.readInt16LE(44 + 2 * (o + i)) / 32768 * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); for (let i = 0; i < N / 2; i++) ps[i] += re[i] ** 2 + im[i] ** 2; fr++; }
  const hz = (i) => i * R / N; let tot = 0, cs = 0; const bd = [0, 0, 0, 0]; for (let i = 1; i < N / 2; i++) { tot += ps[i]; cs += ps[i] * hz(i); bd[hz(i) < 250 ? 0 : hz(i) < 1000 ? 1 : hz(i) < 4000 ? 2 : 3] += ps[i]; }
  // tonal prominence: peak bin power vs median of +-20 bins
  let prom = 0, pk = 0; for (let i = 25; i < N / 2 - 25; i++) { const w = [...ps.subarray(i - 20, i + 21)].sort((x, y) => x - y)[20]; const r = ps[i] / (w || 1e-12); if (r > prom) { prom = r; pk = hz(i); } }
  console.log(f.padEnd(22), 'centroid', (cs / tot).toFixed(0), 'bands%', bd.map((v) => (v / tot * 100).toFixed(0)).join('/'), 'tonal', (10 * Math.log10(prom)).toFixed(0) + 'dB@' + pk.toFixed(0)); }
