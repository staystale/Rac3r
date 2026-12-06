// soundemo.mjs - THE LISTENING DEMOS (owner 12-05: "push any sounds that need testing to me, easy to
// play; if you need to hear combined sounds, combine them first"): opens the game headless with
// ?soundtest=1 and renders, through the SAME voice code as the game (src/audiosamples.ts, in an
// OfflineAudioContext - window.__soundDemo, src/audiosoundtest.ts), one pre-mixed demo per family x
// variant (about 10 s: idle 1 s, full throttle up through 3 gears with a thunk and a rev drop at
// each, the turbo whistle rising, a lift at high revs with the blow-off and pops, back to idle) and
// one ONE-SHOTS file (every gear / blow-off / pop variant in turn, 0.5 s apart). 16-bit mono WAV
// at 22050 Hz into tools/scratch/demos/ (not committed).
// ROUND 2: per family r2-meaty (M), r2-meatier (X) and r1-B (round 1, for comparison), plus an
// ENGINE-ONLY demo at r2-meaty (no turbo, no blow-off, no pops), and one-shots-r2.wav.
//   node tools/soundemo.mjs [outdir ...]   (default tools/scratch/demos/ and the owner's listening folder)
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, statSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes, readWav } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
/**
 * The siren demos: 'loop' is the baked loop on its own for 12 s; 'rec' the game's siren voice
 * for a police car passing (rendered in the page through audiosiren.ts).
 * @param {import('playwright').Page} page the sound test page
 * @param {string} which loop or rec
 * @returns {Promise<ArrayLike<number>>} the samples
 */
async function sirenSamples(page, which) {
  if (which === 'rec') return await page.evaluate(() => window.__sirenDemo(true));
  const loop = readWav(readFileSync(fileURLToPath(new URL('../assets/sound/rec-siren.wav', import.meta.url))));
  return Float64Array.from({ length: 12 * 22050 }, (_, i) => loop[i % loop.length]);
}
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__soundDemo');
  const jobs = [];
  // ROUND 5: the real turbo / dump valve / siren recordings - a turbo car pulling through the
  // gears with lifts (the whistle and the dump valve; a diesel: the whistle only), the siren loop
  // alone (12 s) and the game's siren voice for a police car approaching, passing and leaving
  for (const fam of ['i4', 'diesel']) jobs.push([fam, 'M', 'turbo', `${fam}-r5-turbo.wav`]);
  jobs.push(['siren', 'loop', 'siren', 'siren-r5-loop.wav'], ['siren', 'rec', 'siren', 'siren-r5-pass.wav']);
  for (const [fam, variant, kind, name] of jobs) {
    const samples = fam === 'siren' ? await sirenSamples(page, variant)
      : await page.evaluate(([f, v, k]) => window.__soundDemo(f, v, k), [fam, variant, kind]);
    let peak = 0;
    for (const val of samples) peak = Math.max(peak, Math.abs(val));
    const norm = peak > 0 ? Math.min(1, 0.7 / peak) : 1;
    for (const dir of dirs) {
      writeFileSync(dir + '/' + name, wavBytes(Float64Array.from(samples, (val) => val * norm)));
    }
    console.log(name.padEnd(28), (statSync(dirs[0] + '/' + name).size / 1024).toFixed(0).padStart(5), 'KB',
      (samples.length / 22050).toFixed(1) + ' s', 'peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
