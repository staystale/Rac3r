// _stepseq.mjs - mad per frame of the _stepdrive.mjs hold sequences, off vs on, side by side.
//   node tools/scratch/_stepseq.mjs <dir> <tag>
import { readFileSync } from 'node:fs';
const [dir, tag] = process.argv.slice(2);
for (const seq of ['s47down', 's47up', 's33down', 's33up', 'base', 'rev47']) {
  for (const pass of ['off', 'on']) {
    const frames = JSON.parse(readFileSync(`${dir}/${tag}-${seq}-hold-${pass}.json`, 'utf8'));
    const steps = frames.map((f, i) => (i && f.step !== frames[i - 1].step ? i : -1)).filter((i) => i >= 0);
    const mads = frames.map((f) => (f.mad ?? 0));
    const first = steps[0] ?? 1;
    const tail = mads.slice(first + 12).filter((v) => v > 0);
    const noise = tail.length ? tail.reduce((a, b) => a + b, 0) / tail.length : 0;
    // excess = mad over the later still frames (noise), summed over frames 1..first+12, and the largest frame
    const window_ = mads.slice(1, first + 12).map((v) => v - noise);
    console.log(`${seq} ${pass}: swaps at frames [${steps}] noise ${noise.toFixed(2)} | max excess ${Math.max(...window_).toFixed(2)} | mad ${mads.slice(Math.max(1, first - 1), first + 10).map((v) => v.toFixed(1)).join(' ')} | dt ${frames.slice(Math.max(1, first - 1), first + 10).map((f) => f.dt.toFixed(0)).join(' ')}`);
  }
}
