// soundlevels.mjs - THE LEVEL TABLE and the RUNTIME CLICK CHECK (sound polish pass): opens the
// sound test page, renders every case of src/audiolevels.ts offline through the game's own
// playback, and prints each sound's K-weighted loudness over its active part and its peak, in dB
// against the i4 engine at cruise (0 dB). A loop case is on from 0.5 s to 2.5 s, so the same
// render checks its start and stop: the biggest sample step in the first 80 ms / last 120 ms against the
// biggest step while it plays (a ratio over 1.3 is a click). Writes the table to
// tools/scratch/out/polish/levels.txt and the raw numbers to levels.json. Not in verify (slow).
//   node tools/soundlevels.mjs [regex of case names]   (DUMP=1 also keeps the raw renders)
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { biquad } from './lib/dsp.mjs';

const RATE = 22050, OUT = fileURLToPath(new URL('./scratch/out/polish/', import.meta.url));
const REFERENCE = 'engine i4 cruise';
const filter = process.argv[2] || '';
/** A file-name form of a case name (DUMP=1 writes each rendered case as raw-<slug>.json). */
const slug = (name) => name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

/** RBJ biquad coefficients [b0 b1 b2 a1 a2] normalised: kind 'hp' or 'highshelf'. */
function coefs(kind, freq, qual, gainDb = 0) {
  const omega = 2 * Math.PI * freq / RATE, cosw = Math.cos(omega), alpha = Math.sin(omega) / (2 * qual);
  if (kind === 'hp') {
    const a0 = 1 + alpha;
    return [(1 + cosw) / 2 / a0, -(1 + cosw) / a0, (1 + cosw) / 2 / a0, -2 * cosw / a0, (1 - alpha) / a0];
  }
  const amp = 10 ** (gainDb / 40), root = 2 * Math.sqrt(amp) * alpha;
  const a0 = (amp + 1) - (amp - 1) * cosw + root;
  return [amp * ((amp + 1) + (amp - 1) * cosw + root) / a0, -2 * amp * ((amp - 1) + (amp + 1) * cosw) / a0,
    amp * ((amp + 1) + (amp - 1) * cosw - root) / a0, 2 * ((amp - 1) - (amp + 1) * cosw) / a0,
    ((amp + 1) - (amp - 1) * cosw - root) / a0];
}
/** The BS.1770 K-weighting (a 38 Hz high-pass and a +4 dB shelf above 1.5 kHz), approximated. */
const kWeigh = (sig) => biquad(biquad(sig, coefs('hp', 38, 0.5)), coefs('highshelf', 1500, 0.707, 4));
const toDb = (power) => 10 * Math.log10(Math.max(1e-12, power));

/** Power per 100 ms window of a signal. */
function windows(sig) {
  const size = RATE / 10, out = [];
  for (let at = 0; at + size <= sig.length; at += size) {
    let sum = 0;
    for (let i = at; i < at + size; i++) sum += sig[i] * sig[i];
    out.push(sum / size);
  }
  return out;
}

/** The biggest step between neighbouring samples in a time range, s. */
function maxStep(sig, from, to) {
  let top = 0;
  for (let i = Math.max(1, Math.round(from * RATE)); i < Math.min(sig.length, Math.round(to * RATE)); i++) {
    top = Math.max(top, Math.abs(sig[i] - sig[i - 1]));
  }
  return top;
}

/** One case's numbers. */
function analyse(samples, isLoop, times) {
  const sig = Float64Array.from(samples), weighted = kWeigh(sig), wins = windows(weighted);
  let peak = 0;
  for (const val of sig) peak = Math.max(peak, Math.abs(val));
  let active;
  if (isLoop) {
    const from = Math.round((times.on + 0.7) * 10), to = Math.round((times.off - 0.1) * 10);
    active = wins.slice(from, to);
  } else {
    const top = Math.max(...wins);
    active = wins.filter((power) => power >= top / 100);
  }
  const mean = active.reduce((sum, val) => sum + val, 0) / Math.max(1, active.length);
  // the momentary (400 ms) maximum
  let moment = 0;
  for (let i = 0; i + 4 <= wins.length; i++) moment = Math.max(moment, (wins[i] + wins[i + 1] + wins[i + 2] + wins[i + 3]) / 4);
  const row = { loudDb: toDb(mean), momentDb: toDb(moment), peakDb: 20 * Math.log10(Math.max(1e-6, peak)) };
  if (isLoop) {
    const steady = maxStep(sig, times.on + 0.7, times.off - 0.1);
    row.onClick = maxStep(sig, times.on - 0.02, times.on + 0.08) / Math.max(1e-9, steady);
    row.offClick = maxStep(sig, times.off - 0.02, times.off + 0.12) / Math.max(1e-9, steady);
  }
  return row;
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const results = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1&crashlayers=1&moresounds=1', 'window.__levelRun');
  const list = await page.evaluate(() => window.__levelList());
  const times = await page.evaluate(() => window.__levelTimes);
  for (let index = 0; index < list.length; index++) {
    const one = list[index];
    if (filter && !new RegExp(filter).test(one.name) && one.name !== REFERENCE) continue;
    try {
      const samples = await page.evaluate((idx) => window.__levelRun(idx), index);
      if (process.env.DUMP) writeFileSync(OUT + 'raw-' + slug(one.name) + '.json', JSON.stringify(samples));
      results.push({ ...one, ...analyse(samples, one.isLoop, times) });
    } catch (err) { results.push({ ...one, error: String(err).slice(0, 120) }); }
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }

const ref = results.find((row) => row.name === REFERENCE);
const base = ref ? ref.loudDb : 0;
const lines = [`level table: K-weighted loudness over the active part, dB against ${REFERENCE} (0 dB = ${base.toFixed(1)} dB)`,
  'name'.padEnd(40) + 'rel dB'.padStart(8) + 'moment'.padStart(8) + 'peak dBFS'.padStart(10) + '  start/stop click ratio'];
for (const row of results) {
  if (row.error) { lines.push(row.name.padEnd(40) + '  ERROR ' + row.error); continue; }
  const click = row.onClick === undefined ? '' : `  ${row.onClick.toFixed(2)} / ${row.offClick.toFixed(2)}${Math.max(row.onClick, row.offClick) > 1.3 ? '  CLICK?' : ''}`;
  lines.push(row.name.padEnd(40) + (row.loudDb - base).toFixed(1).padStart(8) + (row.momentDb - base).toFixed(1).padStart(8)
    + row.peakDb.toFixed(1).padStart(10) + click);
}
mkdirSync(OUT, { recursive: true });
writeFileSync(OUT + 'levels.txt', lines.join('\n'));
writeFileSync(OUT + 'levels.json', JSON.stringify(results, null, 1));
console.log(lines.join('\n'));
