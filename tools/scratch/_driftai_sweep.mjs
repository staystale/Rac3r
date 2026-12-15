// random search of the slide controller's gains on the drift track (processes of _driftai.mjs)
import { spawn } from 'node:child_process';
const base = { initLead: 0.25, initLock: 0.691, initMax: 1.2, kb: 1.339, kbd: 0.28, kv: 0.784, thrFloor: 0.89, kr: 0.156, pathMax: 0.565, kd: 0.085 };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const N = Number(process.env.N ?? 60), PAR = 2; let best = -1, started = 0, running = 0;
function run(i) {
  const g = { ...base }; if (i > 0) for (const k of Object.keys(base)) g[k] = base[k] * Math.exp((rnd() - 0.5) * 1.0);
  const env = { ...process.env, G: JSON.stringify(g), KFULL: '120', HFALL: '0.9', ANGLE: process.env.ANGLE ?? '0.3', DIFF: '4', LAPS: '2' };
  let out = ''; const ch = spawn('node', ['tools/scratch/_driftai.mjs'], { env });
  ch.stdout.on('data', (d) => { out += d; });
  ch.on('close', () => {
    running--; let r = null; try { r = JSON.parse(out.trim().split('\n').pop()); } catch { /* none */ }
    const sc = r && r.laps >= 2 ? r.driftPct - 15 * r.spins - 5 * r.offs : -1;
    if (sc > best) { best = sc; console.log(i, sc, JSON.stringify(g), r && JSON.stringify({ lt: r.lapTimes, ang: r.meanAngDeg, pct: r.driftPct, sp: r.spins, sc: r.scorePerLap })); }
    next();
  });
}
function next() { while (running < PAR && started < N) { running++; run(started++); } if (!running && started >= N) console.log('END'); }
next();
