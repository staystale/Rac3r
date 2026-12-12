// _stepframes.mjs - per-frame numbers of a _stepdrive.mjs pass: the frames around each step change.
//   node tools/scratch/_stepframes.mjs <json>
import { readFileSync } from 'node:fs';
const frames = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const dts = frames.map((f) => f.dt).slice(1), mads = frames.map((f) => f.mad).filter((v) => v != null);
console.log('frames', frames.length, 'dt median', med(dts).toFixed(1), 'ms, max', Math.max(...dts).toFixed(1),
  mads.length ? `mad median ${med(mads).toFixed(3)} max ${Math.max(...mads).toFixed(3)}` : '');
frames.forEach((f, i) => {
  if (i === 0 || f.step === frames[i - 1].step) return;
  console.log(`swap at frame ${i}: step ${frames[i - 1].step} -> ${f.step}, zoom ${f.zoom?.toFixed(3)}`);
  for (let k = Math.max(1, i - 2); k <= Math.min(frames.length - 1, i + 10); k++) {
    const g = frames[k];
    console.log(`  ${k - i >= 0 ? '+' : ''}${k - i} dt ${g.dt.toFixed(1)} ms mad ${g.mad?.toFixed(3)} frac>24 ${g.frac != null ? (100 * g.frac).toFixed(3) + '%' : ''}`);
  }
});
