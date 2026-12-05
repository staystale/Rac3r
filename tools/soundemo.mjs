// soundemo.mjs - THE LISTENING DEMOS (owner 12-05: "push any sounds that need testing to me, easy to
// play; if you need to hear combined sounds, combine them first"): opens the game headless with
// ?soundtest=1 and renders, through the SAME voice code as the game (src/audiosamples.ts, in an
// OfflineAudioContext - window.__soundDemo, src/audiosoundtest.ts), one pre-mixed demo per family x
// variant (about 10 s: idle 1 s, full throttle up through 3 gears with a thunk and a rev drop at
// each, the turbo whistle rising, a lift at high revs with the blow-off and pops, back to idle) and
// one ONE-SHOTS file (every gear / blow-off / pop variant in turn, 0.5 s apart). 16-bit mono WAV
// at 22050 Hz into tools/scratch/demos/ (not committed).
//   node tools/soundemo.mjs [outdir]
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const outDir = process.argv[2] || new URL('./scratch/demos/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(outDir, { recursive: true });
const NAMES = { A: 'mellow', B: 'sporty', C: 'raw' };
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__soundDemo');
  const jobs = [];
  for (const fam of ['i4', 'v8', 'diesel']) {
    for (const variant of ['A', 'B', 'C']) {
      jobs.push([fam, variant, 'drive', `${fam}-${variant}-${NAMES[variant]}.wav`]);
    }
  }
  jobs.push(['i4', 'B', 'shots', 'one-shots.wav']);
  for (const [fam, variant, kind, name] of jobs) {
    const samples = await page.evaluate(([f, v, k]) => window.__soundDemo(f, v, k), [fam, variant, kind]);
    let peak = 0;
    for (const val of samples) peak = Math.max(peak, Math.abs(val));
    const norm = peak > 0 ? Math.min(1, 0.7 / peak) : 1;
    writeFileSync(outDir + '/' + name, wavBytes(Float64Array.from(samples, (val) => val * norm)));
    console.log(name.padEnd(24), (statSync(outDir + '/' + name).size / 1024).toFixed(0).padStart(5), 'KB',
      (samples.length / 22050).toFixed(1) + ' s', 'peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
