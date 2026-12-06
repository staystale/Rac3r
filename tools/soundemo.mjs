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
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1' + (process.env.NOLAYERS ? '' : '&crashlayers=1'), 'window.__soundDemo');
  // ROUND 9: the crash sounds as the game plays them (audiocrash.ts): a light tap, a medium and a
  // heavy hit, a tyre wall, a car crashing near and far, a slide along a wall, a rub against
  // another car, a lamppost tap; one scale (peak 0.9), so the levels inside compare as they are
  // (SOUNDEMO=tyre: the tyre thuds instead, into tools/scratch/out/tyre-ingame.wav)
  const which = process.env.SOUNDEMO || 'crash';
  if (which === 'rim') {
    // the rim and axle candidate demos: three sets, and the list of what plays when
    for (const set of [1, 2, 3]) {
      const samples = await page.evaluate((num) => window.__rimDemo(num), set);
      let peak = 0;
      for (const val of samples) peak = Math.max(peak, Math.abs(val));
      for (const dir of dirs) {
        writeFileSync(`${dir}/rimdrag-${set}.wav`, wavBytes(Float64Array.from(samples,
          (val) => val * 0.9 / peak)));
      }
      console.log(`rimdrag-${set}.wav`, (samples.length / 22050).toFixed(1) + ' s', 'peak',
        (20 * Math.log10(peak)).toFixed(1), 'dBFS');
    }
    console.log((await page.evaluate(() => window.__rimList())).join('\n'));
    await browser.close();
    srv.stop();
    process.exit(0);
  }
  const DEMOS = { crash: ['__crashDemo', 'crash-r6-ingame.wav'], tyre: ['__tyreDemo',
    'tyre-ingame.wav'], parts: ['__partsDemo', 'parts-ingame.wav'], bits: ['__bitsDemo', 'crash-bits.wav'],
    // (SOUNDEMO=layers: the crash layers by material, needs ?crashlayers=1 - added below)
    layers: ['__layersDemo', 'crashlayers-ingame.wav'] };
  const jobs = [[DEMOS[which][0], 'demo', 'demo', DEMOS[which][1]]];
  for (const [, , , name] of jobs) {
    const samples = await page.evaluate((fn) => window[fn](), DEMOS[which][0]);
    let peak = 0;
    for (const val of samples) peak = Math.max(peak, Math.abs(val));
    const norm = 0.9 / peak;
    for (const dir of dirs) {
      writeFileSync(dir + '/' + name, wavBytes(Float64Array.from(samples, (val) => val * norm)));
    }
    console.log(name.padEnd(28), (statSync(dirs[0] + '/' + name).size / 1024).toFixed(0).padStart(5), 'KB',
      (samples.length / 22050).toFixed(1) + ' s', 'peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
