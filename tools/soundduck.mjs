// soundduck.mjs - THE DUCKING DEMOS (sound polish pass, owner 12-06): the same 14 s - a car at full
// throttle on gravel in heavy rain, then your light, medium and heavy crash, another car's at
// 15 m, and a heavy one again - rendered through the game's own duck (src/audiogroups.ts duckBeds)
// four ways: WITHOUT, and with the deepest duck at 4, 6 (the proposal) and 9 dB. One scale for all
// four (peak 0.9 of the loudest), so the levels compare as they are. The duck is behind ?duck=1.
//   node tools/soundduck.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/polish/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/polish'];
const VARIANTS = [['duck-0-off', null], ['duck-1-mild-4db', 4], ['duck-2-proposed-6db', 6],
  ['duck-3-strong-9db', 9]];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__duckRun');
  const renders = [];
  for (const [name, depth] of VARIANTS) {
    renders.push([name, await page.evaluate((max) => window.__duckRun(max), depth)]);
  }
  let peak = 0;
  for (const [, samples] of renders) for (const val of samples) peak = Math.max(peak, Math.abs(val));
  for (const [name, samples] of renders) {
    for (const dir of dirs) {
      writeFileSync(`${dir}/${name}.wav`, wavBytes(Float64Array.from(samples, (val) => val * 0.9 / peak)));
    }
    console.log(name.padEnd(22), 'written, peak scale', (0.9 / peak).toFixed(2));
  }
  // the duck itself: the beds alone with the crashes ducking but silent, the bed level in 50 ms
  // windows around the heavy crash at 8.0 s, dB against the same beds with no duck
  const flat = await page.evaluate(() => window.__duckRun(null, true));
  const level = (sig, sec) => {
    let sum = 0;
    for (let i = Math.round(sec * 22050); i < Math.round((sec + 0.05) * 22050); i++) sum += sig[i] ** 2;
    return 10 * Math.log10(sum / (0.05 * 22050) + 1e-12);
  };
  const marks = [7.9, 8.0, 8.03, 8.06, 8.15, 8.3, 8.5, 8.8, 9.2];
  console.log('bed level change at the heavy crash (8.0 s), dB:', marks.join(' | '));
  for (const [name, depth] of VARIANTS.slice(1)) {
    const ducked = await page.evaluate((max) => window.__duckRun(max, true), depth);
    console.log(name.padEnd(22), marks.map((sec) => (level(ducked, sec) - level(flat, sec)).toFixed(1)).join(' | '));
  }
} finally { await browser.close(); srv.stop(); }
