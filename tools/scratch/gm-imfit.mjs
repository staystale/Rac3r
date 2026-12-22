// gm-imfit.mjs - greedy fit of humps / dips to the lap's heights (fw-apelev.mjs output):
// node tools/scratch/gm-imfit.mjs <lap.json> <count>
import fs from 'node:fs';
const samples = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const count = +process.argv[3] || 6;
const low = Math.min(...samples.map((s) => s.h));
const resid = samples.map((s) => s.h - low);
const shape = (s, b) => { const d = Math.hypot(s.x - b.x, s.y - b.y) / b.r; return d >= 1 ? 0 : Math.cos(Math.PI / 2 * d) ** 2; };
const bumps = [];
for (let k = 0; k < count; k++) {
  let best = null;
  for (let x = -1000; x <= 900; x += 50) for (let y = -150; y <= 850; y += 50)
    for (const r of [100, 150, 200, 300, 450, 700, 1000, 1500]) {
      const b = { x, y, r };
      const basis = samples.map((s) => shape(s, b));
      const num = basis.reduce((a, v, i) => a + v * resid[i], 0), den = basis.reduce((a, v) => a + v * v, 0);
      if (den < 1e-6) continue;
      const h = Math.max(-40, Math.min(40, num / den)), err = resid.reduce((a, v, i) => a + (v - h * basis[i]) ** 2, 0);
      if (!best || err < best.err) best = { ...b, h, err };
    }
  for (let i = 0; i < samples.length; i++) resid[i] -= best.h * shape(samples[i], best);
  bumps.push(best);
  console.log(k, best.x, best.y, best.r, best.h.toFixed(1), 'rms', Math.sqrt(best.err / samples.length).toFixed(2));
}
console.log(JSON.stringify(bumps.map((b) => b.h >= 0 ? { kind: 'hump', x: b.x, y: b.y, r: b.r, h: +b.h.toFixed(1) } : { kind: 'dip', x: b.x, y: b.y, r: b.r, d: +(-b.h).toFixed(1) })));
