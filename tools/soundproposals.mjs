// soundproposals.mjs - THE A/B DEMOS of the level proposals (sound polish pass): for each proposed
// change one WAV that plays the sound as it is now (one beep), then with the proposed gain (two
// beeps), each over a bed of the engine so it is heard in context. Mixes the raw renders that
//   DUMP=1 node tools/soundlevels.mjs "<names>"
// keeps (tools/scratch/out/polish/raw-*.json); one scale for both halves, peak 0.9. Levels are
// PROPOSALS: the owner decides by ear.
//   node tools/soundproposals.mjs [polish|final] [outdir ...]   (final: the final sound pass's)
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 22050, RAW = fileURLToPath(new URL('./scratch/out/polish/', import.meta.url));
const SET = ['polish', 'final'].includes(process.argv[2]) ? process.argv[2] : 'polish';
const args = process.argv.slice(['polish', 'final'].includes(process.argv[2]) ? 3 : 2);
const dirs = args.length ? args : [
  fileURLToPath(new URL('./scratch/demos/' + SET + '/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/' + SET];

// the proposals: file, what, the cases changed (raw names) with the gain change each, dB, and the
// engine bed (a raw name; its steady 1 s is looped)
const FINAL_PROPOSALS = [
  { id: 'six-full-minus1.5', title: 'six-cylinder at full revs -1.5 dB', bed: null,
    change: [['engine-six-full', -1.5]] },
  { id: 'abs-brake-squeal-plus4', title: 'brake squeal and the ABS bursts +4 dB', bed: 'engine-i4-cruise',
    change: [['road-squeal-abs-bursts-12-pulses-s', 4]] },
  { id: 'tyre-knock-plus4', title: 'loose tyre knock +4 dB', bed: 'engine-i4-cruise',
    change: [['tyre-knock-loose-tyre', 4]] },
];
const POLISH_PROPOSALS = [
  { id: 'crash-heavy-plus3', title: 'heavy crash +3 dB', bed: 'engine-i4-full',
    change: [['crash-heavy-own-wall-47-km-h', 3]] },
  { id: 'crash-light-minus1.5', title: 'light crash -1.5 dB', bed: 'engine-i4-full',
    change: [['crash-light-own-wall-9-km-h', -1.5]] },
  { id: 'kerb-thumps-minus5', title: 'kerb thumps -5 dB', bed: 'engine-i4-cruise',
    change: [['road-kerb-thumps-90-km-h', -5]] },
  { id: 'blowout-burst-minus5', title: 'tyre blowout and steam burst -5 dB', bed: 'engine-i4-cruise',
    change: [['liquid-blowout', -5], ['liquid-burst', -5, 1.8]] },
  { id: 'gear-shift-plus6', title: 'gear thunk +6 dB', bed: 'engine-i4-full',
    change: [['gear-i4', 6]] },
  { id: 'part-slide-plus6', title: 'bumper pushed along +6 dB', bed: 'engine-i4-cruise',
    change: [['parts-slide-bumper-pushed', 6]] },
  { id: 'rain-minus4', title: 'rain light and heavy -4 dB', bed: 'engine-i4-cruise',
    change: [['rain-light', -4], ['rain-heavy', -4, 0]] },
  { id: 'five-full-plus5', title: 'five-cylinder at full revs +5 dB', bed: null,
    change: [['engine-five-full', 5]] },
];

const load = (slug) => JSON.parse(readFileSync(`${RAW}raw-${slug}.json`, 'utf8'));
const dbToGain = (db) => 10 ** (db / 20);

/** A bed: the steady part of an engine render, looped to a length. */
function bedOf(slug, seconds) {
  if (!slug) return new Float64Array(Math.round(seconds * RATE));
  const raw = load(slug), loop = raw.slice(Math.round(1.0 * RATE), Math.round(2.3 * RATE));
  const out = new Float64Array(Math.round(seconds * RATE));
  for (let i = 0; i < out.length; i++) out[i] = loop[i % loop.length] * 0.9;
  return out;
}

/** One half: the bed with the changed cases mixed in at their gains. */
function half(proposal, isProposed, seconds) {
  const out = bedOf(proposal.bed, seconds);
  for (const [slug, db, delay = 0] of proposal.change) {
    const raw = load(slug), gain = isProposed ? dbToGain(db) : 1, shift = Math.round(delay * RATE);
    for (let i = 0; i < Math.min(raw.length, out.length - shift); i++) out[i + shift] += raw[i] * gain;
  }
  return out;
}

/** n short beeps (880 Hz). */
function beeps(count) {
  const out = new Float64Array(Math.round(RATE * (0.5 + 0.25 * count)));
  for (let beep = 0; beep < count; beep++) {
    for (let i = 0; i < RATE * 0.1; i++) {
      const at = Math.round(RATE * (0.2 + 0.25 * beep)) + i;
      out[at] = 0.15 * Math.sin(2 * Math.PI * 880 * i / RATE) * Math.min(1, i / 200, (RATE * 0.1 - i) / 200);
    }
  }
  return out;
}

const PROPOSALS = SET === 'final' ? FINAL_PROPOSALS : POLISH_PROPOSALS;
for (const dir of dirs) mkdirSync(dir, { recursive: true });
for (const proposal of PROPOSALS) {
  const seconds = 5.4;
  const parts = [beeps(1), half(proposal, false, seconds), new Float64Array(RATE / 2), beeps(2),
    half(proposal, true, seconds)];
  const all = new Float64Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  let peak = 0;
  for (const val of all) peak = Math.max(peak, Math.abs(val));
  const norm = peak > 0.9 ? 0.9 / peak : 1;
  for (const dir of dirs) {
    writeFileSync(`${dir}/${proposal.id}.wav`, wavBytes(all.map((val) => val * norm)));
  }
  console.log(proposal.id.padEnd(24), `${(all.length / RATE).toFixed(1)} s`, proposal.title);
}
