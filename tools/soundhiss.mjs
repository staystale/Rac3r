// soundhiss.mjs - THE QUIETER HISSES, now and proposed, one WAV each (the listening-page rule: one
// button per sound): a blow-out, a puncture and a slow leak over the i4 engine at cruise. Mixes
// the raw renders tools/soundlevels.mjs keeps (DUMP=1 node tools/soundlevels.mjs "liquid|engine i4
// cruise"): the "before" ones from tools/scratch/out/polish/before/, the new ones from polish/.
//   node tools/soundhiss.mjs [outdir ...]
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 22050, RAW = fileURLToPath(new URL('./scratch/out/polish/', import.meta.url));
const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/hiss/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/final2'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const load = (path) => Float64Array.from(JSON.parse(readFileSync(path, 'utf8')));
const bed = load(RAW + 'raw-engine-i4-cruise.json');
const SECONDS = 6;
/** The engine bed (its steady 1 s looped), the sound mixed in at a time. */
function scene(raw, startS) {
  const out = new Float64Array(RATE * SECONDS);
  const from = Math.round(RATE * 0.5), loop = bed.slice(from, from + RATE);
  for (let i = 0; i < out.length; i++) out[i] = loop[i % loop.length] * 0.9;
  const shift = Math.round(startS * RATE);
  for (let i = 0; i < raw.length && i + shift < out.length; i++) out[i + shift] += raw[i];
  return out;
}
const CASES = [
  { id: 'hiss-puncture', raw: 'raw-liquid-puncture.json', startS: 1.0 },
  { id: 'hiss-blowout', raw: 'raw-liquid-blowout.json', startS: 1.0 },
  { id: 'hiss-slowleak', raw: 'raw-liquid-tyre-leak-loop.json', startS: 0, leak: true },
];
for (const entry of CASES) {
  const now = load(RAW + 'before/' + entry.raw), proposed = load(RAW + entry.raw);
  // (the leak loop's case renders it at level 1: the table's own gain goes on top, 0.6 now, x0.447 proposed)
  const gains = entry.leak ? [0.6, 0.6 * 10 ** (-7 / 20)] : [1, 1];
  const scenes = [scene(now.map((val) => val * gains[0]), entry.startS),
    scene(proposed.map((val) => val * gains[1]), entry.startS)];
  let peak = 0;
  for (const sig of scenes) for (const val of sig) peak = Math.max(peak, Math.abs(val));
  const norm = peak > 0.9 ? 0.9 / peak : 1;
  ['1-now', '2-proposed'].forEach((tag, i) => {
    for (const dir of dirs) writeFileSync(`${dir}/${entry.id}-${tag}.wav`, wavBytes(scenes[i].map((val) => val * norm)));
  });
  console.log(entry.id, 'ok');
}
