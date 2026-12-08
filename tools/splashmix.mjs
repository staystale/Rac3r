// splashmix.mjs - THE FORD MIX (owner 12-08: "maybe use a mix of a and c for b"): four ford variants
// of 6 s built from the owner's two picks - the crawl-5 bed raised to the ford level (-22 dB RMS, as
// the old B loops) with puddle-1 and puddle-2 splashes laid over it, alternating at random, each
// splash -2 to -8 dB - and one "in game" file: a puddle hit at speed, then a slow crawl, as the
// picked A and C will sound wired. One WAV each (the listening-page rule), seams faded, peak
// -3 dBFS at most; the page (index.html) is the standard template with one card per question.
//   node tools/splashmix.mjs [outdir]   (default C:/Users/Admin/Desktop/G/rac3r/_listen/splash-b/)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, rms, wavBytes } from './lib/dsp.mjs';

const RATE = 22050, SECONDS = 6;
const SRC = 'C:/Users/Admin/Desktop/G/rac3r/_listen/splash-sfx/';
const OUT = process.argv[2] || 'C:/Users/Admin/Desktop/G/rac3r/_listen/splash-b/';
mkdirSync(OUT, { recursive: true });
const FORD_RMS_DB = -22, PEAK_DB = -3, EDGE_FADE_S = 0.03, SEAM_S = 0.5;

const db = (gain) => 10 ** (gain / 20);
const load = (name) => readWav(readFileSync(SRC + name + '.wav'));
const peakOf = (sig) => { let top = 0; for (const v of sig) top = Math.max(top, Math.abs(v)); return top; };
let seed = 12345;
const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

/** A loopable bed: the last SEAM_S crossfaded (equal power) into the first, tiled to SECONDS. */
function bedOf(sig) {
  const seam = Math.round(SEAM_S * RATE), len = sig.length - seam;
  const loop = new Float64Array(len);
  for (let i = 0; i < len; i++) loop[i] = sig[i];
  for (let i = 0; i < seam; i++) {
    const unit = i / seam;
    loop[i] = sig[i] * Math.sin(unit * Math.PI / 2) + sig[len + i] * Math.cos(unit * Math.PI / 2);
  }
  const out = new Float64Array(SECONDS * RATE);
  for (let i = 0; i < out.length; i++) out[i] = loop[i % len];
  return out;
}

/** A signal scaled to an RMS (dBFS). */
function toRms(sig, targetDb) {
  const gain = db(targetDb) / rms(sig);
  return sig.map((v) => v * gain);
}

/** A signal played at another rate (linear interpolation): 0.9 is 10 % lower and longer. */
function atRate(sig, rate) {
  const out = new Float64Array(Math.floor(sig.length / rate));
  for (let i = 0; i < out.length; i++) {
    const at = i * rate, base = Math.floor(at), frac = at - base;
    out[i] = sig[base] * (1 - frac) + (sig[Math.min(sig.length - 1, base + 1)] * frac);
  }
  return out;
}

/** Adds a sound into another at a time, with a gain, its own last 40 ms faded. */
function mixAt(into, part, atS, gain) {
  const start = Math.round(atS * RATE), fade = Math.round(0.04 * RATE);
  for (let i = 0; i < part.length && start + i < into.length; i++) {
    const tail = Math.min(1, (part.length - i) / fade);
    into[start + i] += part[i] * gain * tail;
  }
}

/** The file's ends faded, its peak at most PEAK_DB. */
function finish(sig) {
  const out = Float64Array.from(sig), fade = Math.round(EDGE_FADE_S * RATE);
  for (let i = 0; i < fade; i++) {
    out[i] *= i / fade;
    out[out.length - 1 - i] *= i / fade;
  }
  const top = peakOf(out);
  const scale = top > db(PEAK_DB) ? db(PEAK_DB) / top : 1;
  return out.map((v) => v * scale);
}

const crawl = load('splash-crawl-5');
const puddles = [load('splash-puddle-1'), load('splash-puddle-2')];
const bed = () => toRms(bedOf(crawl), FORD_RMS_DB);

/** Splashes over the bed: every gapS (+-25 %), alternating at random, -2 to -8 dB, at a rate. */
function withSplashes(gapS, rate = 1, from = 0.3, to = SECONDS - 0.6) {
  const out = bed();
  for (let at = from; at < to; at += gapS * (0.75 + 0.5 * random())) {
    const pick = puddles[Math.floor(random() * 2)];
    mixAt(out, rate === 1 ? pick : atRate(pick, rate), at, db(-2 - 6 * random()));
  }
  return out;
}

// B4: a CROSSING - a big entry splash, then a quicker run of lower splashes with the bed swelling in
// the middle (the car's wake), an exit splash at the end
function crossing() {
  const out = bed();
  for (let i = 0; i < out.length; i++) {
    const unit = i / out.length;
    out[i] *= 0.75 + 0.5 * Math.sin(Math.PI * unit);
  }
  mixAt(out, puddles[0], 0.3, db(-2));
  for (let at = 1.0; at < SECONDS - 1.3; at += 0.5 * (0.75 + 0.5 * random())) {
    mixAt(out, atRate(puddles[Math.floor(random() * 2)], 0.92), at, db(-4 - 4 * random()));
  }
  mixAt(out, puddles[1], SECONDS - 1.0, db(-3));
  return out;
}

// IN GAME: a puddle hit at speed (a splash per tyre pair, the front at once, the rear 120 ms later,
// the level scaled by the speed), then the slow crawl fading in as the speed drops
function inGame() {
  const out = new Float64Array(SECONDS * RATE);
  const crawlBed = bedOf(crawl);
  const fadeIn = Math.round(0.6 * RATE), startAt = Math.round(1.6 * RATE);
  for (let i = startAt; i < out.length; i++) out[i] = crawlBed[i] * Math.min(1, (i - startAt) / fadeIn);
  mixAt(out, puddles[0], 0.4, db(-3));
  mixAt(out, puddles[1], 0.52, db(-4.5));
  return out;
}

const files = [['ford-b1', withSplashes(0.8)], ['ford-b2', withSplashes(0.4)],
  ['ford-b3', withSplashes(0.4, 0.9)], ['ford-b4', crossing()], ['ingame', inGame()]];
for (const [name, sig] of files) {
  const done = finish(sig);
  writeFileSync(`${OUT}${name}.wav`, wavBytes(done));
  console.log(name.padEnd(9), 'rms', (20 * Math.log10(rms(done))).toFixed(1), 'dB, peak',
    (20 * Math.log10(peakOf(done))).toFixed(1), 'dBFS,', (done.length / RATE).toFixed(1), 's');
}

// the page: the standard template (splash-sfx/index.html) with this page's cards
const card = (code, title, what, ask, options) => ({ code, title, what, ask, options });
const CARDS = [
  card('B', 'FORD: a mix of A (puddle splashes) over C (the crawl)',
    'About 6 s each: the crawl bed at the ford level (-22 dB RMS) with the two puddle splashes '
    + 'over it at random, each -2 to -8 dB. Peaks -3 dBFS.', 'Which is right for a ford?', [
      ['B1: a splash about every 0.8 s (slow through the ford)', [['ford-b1.wav', 'Play']]],
      ['B2: about every 0.4 s, overlapping (faster)', [['ford-b2.wav', 'Play']]],
      ['B3: as B2, the splashes 10 % lower (a heavier car)', [['ford-b3.wav', 'Play']]],
      ['B4: a crossing: a big entry splash, a run of lower splashes with the bed swelling, an exit '
        + 'splash', [['ford-b4.wav', 'Play']]]]),
  card('G', 'IN GAME: how the picked A and C will sound wired',
    'A puddle hit at speed (two splashes, front tyres then rear), then the slow crawl coming in.',
    'Is the balance right?', [['A then C', [['ingame.wav', 'Play']]]]),
];
let html = readFileSync(SRC + 'index.html', 'utf8');
const from = html.indexOf('const CARDS = ['), to = html.indexOf('];\n', from) + 2;
html = html.slice(0, from) + 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n' + html.slice(to);
html = html.replace('<title>RAC3R sounds to test</title>', '<title>RAC3R ford sound to test</title>')
  .replace('<h1>Sounds to test</h1>', '<h1>Ford: a mix of A and C</h1>');
writeFileSync(OUT + 'index.html', html);
writeFileSync(OUT + 'LIST.txt', `FORD MIX (worker/g2-splashsfx, tools/splashmix.mjs). Mixed from the owner's picks, 22050 Hz mono:
splash-puddle-1.wav <- Water Puddle Splash by cookies+policy, CC0 1.0, https://freesound.org/people/cookies+policy/sounds/563021/
splash-puddle-2.wav <- Splash by swordofkings128, CC0 1.0, https://freesound.org/people/swordofkings128/sounds/398032/
splash-crawl-5.wav <- Wading Through water, Small River (JW_Audio recording WATRMvmt_Outdoor), by JW_Audio, CC0 1.0, https://freesound.org/people/JW_Audio/sounds/803665/
ford-b1..b4.wav = crawl-5 bed at -22 dB RMS + puddle splashes (b1 every 0.8 s, b2 every 0.4 s, b3 as b2 10 % lower, b4 a crossing); ingame.wav = a puddle hit then the slow crawl. All CC0 (no credit needed).
`);
console.log('page written to', OUT + 'index.html');
