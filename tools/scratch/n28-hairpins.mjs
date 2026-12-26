// n28-hairpins.mjs - the hairpins (turns over 100 deg within 120 m) of the Haruna chain with their
// distance along it, their heights (n28-haruna-elev0.json) and the grade between them.
import fs from 'node:fs';
const path = JSON.parse(fs.readFileSync('tools/scratch/n28-haruna-path.json', 'utf8'));
const elev = JSON.parse(fs.readFileSync('tools/scratch/n28-haruna-elev0.json', 'utf8'));
const RAD = Math.PI / 180, R = 6371008.8;
const xy = ([lat, lon]) => [(lon - 138.9) * RAD * R * Math.cos(36.49 * RAD), (lat - 36.49) * RAD * R];
const pts = path.map(xy);
const fine = [{ s: 0, p: pts[0] }];
let along = 0;
for (let i = 1; i < pts.length; i++) {
  const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.round(len / 2));
  for (let k = 1; k <= n; k++) fine.push({ s: along + len * k / n, p: [ax + (bx - ax) * k / n, ay + (by - ay) * k / n] });
  along += len;
}
const head = (i) => Math.atan2(fine[Math.min(i + 5, fine.length - 1)].p[1] - fine[i].p[1], fine[Math.min(i + 5, fine.length - 1)].p[0] - fine[i].p[0]);
const hAt = (s) => { let k = 0; while (k < elev.length - 2 && elev[k + 1].s < s) k++; const a = elev[k], b = elev[k + 1]; return a.h + (b.h - a.h) * (s - a.s) / (b.s - a.s || 1); };
let turn = 0, start = 0; const out = [];
for (let i = 1; i < fine.length - 6; i++) {
  let d = head(i) - head(i - 1); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  if (Math.abs(d) < 0.004) { if (Math.abs(turn) > 100 * RAD) out.push([start, i, turn]); turn = 0; start = i; continue; }
  if (Math.sign(d) !== Math.sign(turn) && turn !== 0) { if (Math.abs(turn) > 100 * RAD) out.push([start, i, turn]); turn = 0; start = i; }
  turn += d;
}
console.log('total', Math.round(along), 'm');
for (const [a, b, t] of out) console.log(`s ${Math.round(fine[a].s)}-${Math.round(fine[b].s)} m turn ${(t / RAD).toFixed(0)} deg height ${hAt(fine[a].s).toFixed(0)} at ${fine[a].p.map(Math.round)}`);
