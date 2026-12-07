// soundsfx.mjs - THE DEMOS OF THE MORE SOUNDS (?moresounds=1), one WAV per group, rendered through the
// game's own player (src/audiosfx.ts playSfxOn) at the table's levels: controls (handbrake of a plain
// and two sporty cars, lights, ABS, TCS, low range, speedo tap, indicator ticks, checkpoint, the
// start lights, the flag), pit (jack, wheel guns, fuel, repair), garage (buy, accolade, paint,
// upgrade, money) and world (thunder, the animals near and hit, the poof, a bale, a train, the
// finish cheers). Controls, pit and world sit over the i4 engine at cruise; one scale (peak 0.9).
//   node tools/soundsfx.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/moresounds/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/moresounds'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1&moresounds=1', 'window.__sfxDemo');
  for (const which of ['controls', 'pit', 'garage', 'world']) {
    const samples = await page.evaluate((name) => window.__sfxDemo(name), which);
    let peak = 0;
    for (const val of samples) peak = Math.max(peak, Math.abs(val));
    const scale = peak > 0.9 ? 0.9 / peak : 1;
    for (const dir of dirs) {
      writeFileSync(`${dir}/${which}-demo.wav`, wavBytes(Float64Array.from(samples, (val) => val * scale)));
    }
    console.log(which.padEnd(10), (samples.length / 22050).toFixed(1) + ' s', 'peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
  }
} finally { await browser.close(); srv.stop(); }
