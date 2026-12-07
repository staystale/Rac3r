// soundmaster.mjs - THE CLIPPING CHECK (final sound pass): renders the worst moments (a heavy own
// crash with the glass, parts and bits at full throttle in heavy rain with thunder; a 20-car grid
// start with the countdown; the finish; a police chase; a pit stop) through the game's own mix path
// (src/audioworst.ts) at the default master volume (0.5) and the loudest (1.0), without and with the
// master limiter (?limiter=1), and prints each one's peak, TRUE peak (4 x oversampled) and how
// often it goes over 0 dBFS. With the limiter, also the A/B WAVs of every moment (without, one beep;
// with, two beeps) and the limiter's effect on an everyday moment's loudness (RMS, dB).
//   node tools/soundmaster.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 44100;
const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/master/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/master'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const rmsDb = (sig) => {
  let sum = 0;
  for (const val of sig) sum += val * val;
  return 10 * Math.log10(sum / sig.length + 1e-12);
};
const beeps = (count) => {
  const out = new Float64Array(Math.round(RATE * (0.5 + 0.25 * count)));
  for (let beep = 0; beep < count; beep++) {
    for (let i = 0; i < RATE * 0.1; i++) {
      out[Math.round(RATE * (0.2 + 0.25 * beep)) + i] = 0.15 * Math.sin(2 * Math.PI * 880 * i / RATE)
        * Math.min(1, i / 400, (RATE * 0.1 - i) / 400);
    }
  }
  return out;
};
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const lines = ['scene       master limiter  peak dBFS  TRUE peak  samples over 0 dBFS (stretches, share of time)'];
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1&crashlayers=1&moresounds=1', 'window.__worstRun');
  const scenes = await page.evaluate(() => window.__worstList());
  const demo = {};
  for (const scene of scenes) {
    for (const master of [0.5, 1]) {
      for (const limited of [false, true]) {
        const wantSamples = master === 1 || scene === 'everyday';
        const out = await page.evaluate(([name, level, lim, want]) => window.__worstRun(name, level, lim, want),
          [scene, master, limited, wantSamples]);
        const st = out.stats;
        lines.push(`${scene.padEnd(11)} ${String(master).padEnd(6)} ${(limited ? 'on' : 'off').padEnd(7)} ${st.peakDb.toFixed(1).padStart(9)}  ${st.truePeakDb.toFixed(1).padStart(9)}  ${String(st.over).padStart(7)} (${st.runs} stretches, ${(st.overShare * 100).toFixed(2)} %)`);
        if (wantSamples) (demo[scene] ??= {})[`${master}-${limited}`] = out.samples;
      }
    }
  }
  const ever = demo.everyday;
  for (const master of [0.5, 1]) {
    const diff = rmsDb(ever[`${master}-true`]) - rmsDb(ever[`${master}-false`]);
    lines.push(`everyday loudness with the limiter, master ${master}: ${diff >= 0 ? '+' : ''}${diff.toFixed(2)} dB (RMS)`);
  }
  for (const scene of scenes.filter((name) => name !== 'everyday')) {
    const off = demo[scene]['1-false'], on = demo[scene]['1-true'];
    let peak = 0;
    for (const val of [...off, ...on]) peak = Math.max(peak, Math.abs(val));
    const scale = 0.9 / Math.max(peak, 0.9);
    const parts = [beeps(1), off, new Float64Array(RATE / 2), beeps(2), on];
    const all = new Float64Array(parts.reduce((sum, part) => sum + part.length, 0));
    let at = 0;
    for (const part of parts) { all.set(part.map((val) => val * (part === parts[0] || part === parts[3] ? 1 : scale)), at); at += part.length; }
    for (const dir of dirs) writeFileSync(`${dir}/worst-${scene}-ab.wav`, wavBytes(all));
  }
  if (errs.length) lines.push('PAGE ERRORS ' + errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
console.log(lines.join('\n'));
