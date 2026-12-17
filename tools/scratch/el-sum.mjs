// el-sum.mjs - read el-prof.mjs's .cpuprofile files: self time by function, and by category (inclusive stack rules).
// node tools/scratch/el-sum.mjs DIR file.cpuprofile [top=15] [frames]    (frames = rAF frames in the window, for ms/frame)
import { readFileSync } from 'node:fs';
const [dir, file, topN = '15', framesArg] = process.argv.slice(2);
const p = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'));
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
const self = new Map(); let total = 0;
for (let i = 0; i < p.samples.length; i++) { const dt = p.timeDeltas[i + 1] ?? p.timeDeltas[i]; self.set(p.samples[i], (self.get(p.samples[i]) || 0) + dt); total += dt; }
const short = (u) => u.replace(/^.*\/src\//, '');
const key = (n) => `${n.callFrame.functionName || '(anon)'} ${short(n.callFrame.url)}:${n.callFrame.lineNumber + 1}`;
const frames = +framesArg || 1;
const perFn = new Map();
for (const [id, t] of self) { const k = key(byId.get(id)); perFn.set(k, (perFn.get(k) || 0) + t); }
const ms = (t) => (t / 1000 / frames).toFixed(2);
console.log(`total ${(total / 1000).toFixed(0)} ms, ${frames} frames, ${(total / 1000 / frames).toFixed(2)} ms/frame`);
for (const [k, t] of [...perFn].sort((a, b) => b[1] - a[1]).slice(0, +topN)) console.log(`${ms(t).padStart(7)} ms/f ${(100 * t / total).toFixed(1).padStart(5)}%  ${k}`);
// inclusive time per function (each stack counts a function once)
const inc = new Map();
for (const [id, t] of self) { const seen = new Set(); for (let cur = id; cur != null; cur = parent.get(cur)) { const k = key(byId.get(cur)); if (!seen.has(k)) { seen.add(k); inc.set(k, (inc.get(k) || 0) + t); } } }
if (process.env.EL_INC) for (const [k, t] of [...inc].sort((a, b) => b[1] - a[1]).slice(0, +process.env.EL_INC)) console.log('INC ' + ms(t).padStart(7) + ' ms/f ' + (100 * t / total).toFixed(1).padStart(5) + '%  ' + k);
// categories: the FIRST rule (in order) matching ANY frame of the stack wins
const rules = JSON.parse(process.env.EL_RULES || '[]').map(([n, re]) => [n, new RegExp(re)]);
if (rules.length) {
  const cat = new Map();
  for (const [id, t] of self) {
    const keys = []; for (let cur = id; cur != null; cur = parent.get(cur)) keys.push(key(byId.get(cur)));
    let c = 'other'; for (const [n, re] of rules) if (keys.some((k) => re.test(k))) { c = n; break; }
    cat.set(c, (cat.get(c) || 0) + t);
  }
  for (const [k, t] of [...cat].sort((a, b) => b[1] - a[1])) console.log('CAT ' + k.padEnd(22) + ' ' + ms(t).padStart(7) + ' ms/f ' + (100 * t / total).toFixed(1).padStart(5) + '%');
}
