// soundwhine.mjs - WHERE THE WHINE IS (round 2 diagnosis): for each family's variant it lists
//  (1) the turbo whistle: its pitch range, harmonic, and its level against the engine alone
//      (a drive demo minus the engine-only demo = whistle + blow-off + pops; windows of the drive),
//  (2) the narrow tonal peaks of the engine itself that sit at a FIXED frequency whatever the rpm
//      (formant and comb resonances): the baked ON loops' spectra averaged over the rpm points,
//  (3) the blow-off's spectral peakiness.
//   node tools/soundwhine.mjs [variants, default A,B,C]
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { readWav, fft, SAMPLE_RATE } from './lib/dsp.mjs';

const root = new URL('../assets/sound/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const manifest = JSON.parse(readFileSync(root + 'manifest.json', 'utf8'));
const variants = (process.argv[2] || 'A,B,C').split(',');
const rmsOf = (sig, from, to) => {
  let sum = 0;
  for (let i = Math.floor(from * SAMPLE_RATE); i < Math.floor(to * SAMPLE_RATE); i++) sum += sig[i] * sig[i];
  return Math.sqrt(sum / ((to - from) * SAMPLE_RATE));
};
const db = (val) => 20 * Math.log10(Math.max(val, 1e-9));

/** Average power spectrum of a signal (4096 Hann windows, hop 1024). */
function meanSpectrum(sig, size = 4096) {
  const mean = new Float64Array(size / 2);
  let count = 0;
  for (let start = 0; start + size <= sig.length * 8; start += 1024) {
    const real = new Float64Array(size), imag = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      real[i] = sig[(start + i) % sig.length] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
    }
    fft(real, imag);
    for (let i = 0; i < size / 2; i++) mean[i] += real[i] * real[i] + imag[i] * imag[i];
    count++;
    if (count > 60) break;
  }
  return mean.map((val) => val / count);
}

/** The peaks of a spectrum that stand >= minDb over the median of their +-250 Hz surroundings. */
function tonalPeaks(spec, minDb, size = 4096) {
  const binHz = SAMPLE_RATE / size, list = [];
  const span = Math.round(250 / binHz);
  for (let bin = span; bin < Math.round(6000 / binHz); bin++) {
    if (!(spec[bin] > spec[bin - 1] && spec[bin] >= spec[bin + 1])) continue;
    const around = [];
    for (let k = bin - span; k <= bin + span; k++) if (Math.abs(k - bin) > 3) around.push(spec[k]);
    around.sort((one, two) => one - two);
    const over = 10 * Math.log10(spec[bin] / Math.max(1e-18, around[around.length >> 1]));
    if (over >= minDb) list.push({ hz: Math.round(bin * binHz), over });
  }
  return list;
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext()).newPage();
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__soundDemo');
  for (const fam of Object.keys(manifest.families)) {
    for (const variant of variants) {
      if (!manifest.families[fam].variants[variant]) continue;
      const drive = Float64Array.from(await page.evaluate(([f, v]) => window.__soundDemo(f, v, 'drive'), [fam, variant]));
      const engine = Float64Array.from(await page.evaluate(([f, v]) => window.__soundDemo(f, v, 'engine'), [fam, variant]));
      const extra = drive.map((val, idx) => val - engine[idx]);
      const whistle = [[3.5, 4.5], [5.8, 6.8], [7.0, 7.55]].map(([from, to]) => `${from}-${to}s ${db(rmsOf(extra, from, to) / rmsOf(engine, from, to)).toFixed(1)} dB`);
      const blow = db(rmsOf(extra, 7.6, 8.1) / rmsOf(engine, 7.6, 8.1));
      const peaks = tonalPeaks(meanSpectrum(extra.slice(Math.floor(5.8 * SAMPLE_RATE), Math.floor(7.5 * SAMPLE_RATE))), 12);
      const blowSpec = tonalPeaks(meanSpectrum(extra.slice(Math.floor(7.62 * SAMPLE_RATE), Math.floor(8.1 * SAMPLE_RATE)), 2048), 12, 2048);
      console.log(`\n${fam} ${variant}: whistle+extras vs engine (RMS): ${whistle.join(', ')}; the lift (blow-off + pops) ${blow.toFixed(1)} dB`);
      console.log('  turbo whistle lines (5.8-7.5 s, full boost):', peaks.map((pk) => `${pk.hz} Hz +${pk.over.toFixed(0)} dB`).join(', ') || 'none');
      console.log('  blow-off tonal lines:', blowSpec.map((pk) => `${pk.hz} Hz +${pk.over.toFixed(0)} dB`).join(', ') || 'none');
      // fixed-frequency resonances of the engine: the ON loops' spectra, averaged over the rpm points
      const files = manifest.families[fam].variants[variant].files.on;
      let sum = null;
      for (const rel of files) {
        const spec = meanSpectrum(readWav(readFileSync(root + rel)));
        const norm = spec.reduce((acc, val) => acc + val, 0);
        sum ??= new Float64Array(spec.length);
        spec.forEach((val, idx) => { sum[idx] += val / norm; });
      }
      const res = tonalPeaks(sum, 6);
      console.log('  engine resonances at fixed Hz (ON loops, all rpm points averaged; >=6 dB over the surroundings):',
        res.map((pk) => `${pk.hz} Hz +${pk.over.toFixed(0)} dB`).join(', ') || 'none');
    }
  }
} finally { await browser.close(); srv.stop(); }
