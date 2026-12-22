// soundgen2.mjs - BATCH 2 of the generated sounds (tools/lib/gensounds2.mjs): second and third
// variants of the crash layers, the tyre thud and the tarmac, mud and ice loops, each LEVEL-MATCHED
// to the existing file it sits beside (an impact: RMS of its first 300 ms; a loop or a long crunch:
// whole-file RMS; the peak never above the A's own). Writes tools/sounds/listen/batch2/ with a
// listening page (each variant beside its A). Nothing is wired into the game.
// node tools/soundgen2.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { wavBytes, readWav, rms, saturate, SAMPLE_RATE } from './lib/dsp.mjs';
import { makeBatch2 } from './lib/gensounds2.mjs';

// s: the window an impact's level is matched over
const HIT_WINDOW_S = 0.3;
// the saturation drive that brings a generated sound's crest factor near a recording's
const DRIVE = 2.5;
const outDir = new URL('./sounds/listen/batch2/', import.meta.url);
mkdirSync(outDir, { recursive: true });
const dbOf = (value) => 20 * Math.log10(value || 1e-9);
const peakOf = (sig) => sig.reduce((top, value) => Math.max(top, Math.abs(value)), 0);

/** The level a sound is matched on: the first 300 ms for a hit, the whole file otherwise. */
function levelOf(sig, mode) {
  return rms(mode === 'hit' ? sig.subarray(0, Math.round(HIT_WINDOW_S * SAMPLE_RATE)) : sig);
}

/** Scales a sound to its reference's level, never above the reference's peak. */
function matchTo(source, refSig, mode) {
  // (a gentle tanh first: a generated hit is spikier than a recording, and the peak cap would
  // otherwise leave it quieter than its A)
  const sig = Float64Array.from(source);
  if (mode !== 'loop') saturate(sig, DRIVE);
  let scale = levelOf(refSig, mode) / levelOf(sig, mode);
  const capped = peakOf(refSig) / (peakOf(sig) * scale);
  if (capped < 1) scale *= capped;
  return sig.map((value) => value * scale);
}

const rows = [];
const refs = new Map();
for (const [name, row] of Object.entries(makeBatch2())) {
  const refSig = readWav(readFileSync(new URL('../assets/sound/' + row.ref, import.meta.url)));
  const sig = matchTo(row.signal, refSig, row.mode);
  writeFileSync(new URL(name + '.wav', outDir), wavBytes(sig));
  const refName = 'A-' + row.ref.split('/').pop();
  if (!refs.has(refName)) {
    copyFileSync(new URL('../assets/sound/' + row.ref, import.meta.url), new URL(refName, outDir));
    refs.set(refName, row.ref);
  }
  const group = refName;
  rows.push({ name, group, seconds: sig.length / SAMPLE_RATE, peakDb: dbOf(peakOf(sig)),
    rmsDb: dbOf(rms(sig)), refRmsDb: dbOf(rms(refSig)), refPeakDb: dbOf(peakOf(refSig)),
    refSeconds: refSig.length / SAMPLE_RATE, mode: row.mode });
}
let html = '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" '
  + 'content="width=device-width,initial-scale=1"><title>Sounds batch 2</title>'
  + '<style>body{font:18px sans-serif;margin:12px}h2{font-size:16px;margin:18px 0 6px}'
  + 'button{font-size:18px;padding:14px;margin:4px;min-width:46%}'
  + '.a{background:#cde}</style><h1>Batch 2: new variants beside what plays today (blue)</h1>';
for (const refName of refs.keys()) {
  const kinds = rows.filter((row) => row.group === refName);
  html += '<h2>' + refName.slice(2, -4) + '</h2><button class="a" onclick="play(\'' + refName
    + '\')">A (today) ' + refName.slice(2, -4) + '</button>';
  for (const row of kinds) {
    html += '<button onclick="play(\'' + row.name + '.wav\')">' + row.name + ' ('
      + row.seconds.toFixed(1) + ' s)</button>';
  }
}
html += '<script>let now;function play(n){if(now)now.pause();now=new Audio(n);now.play();}'
  + '</script>';
writeFileSync(new URL('index.html', outDir), html);
for (const row of rows) {
  console.log(row.name.padEnd(14), row.mode.padEnd(6), row.seconds.toFixed(2) + 's',
    'peak', row.peakDb.toFixed(1), '(A', row.refPeakDb.toFixed(1) + ')',
    'rms', row.rmsDb.toFixed(1), '(A', row.refRmsDb.toFixed(1) + ', A '
    + row.refSeconds.toFixed(2) + 's)');
}

// ONE file per group for a phone: A, a gap, B, a gap, C (a loop: its first LOOP_PART_S seconds)
const GAP_S = 0.6, LOOP_PART_S = 3;
const abDir = new URL('ab/', outDir);
mkdirSync(abDir, { recursive: true });
const groups = new Map();
for (const row of rows) {
  const key = row.name.slice(0, row.name.lastIndexOf('-'));
  if (!groups.has(key)) groups.set(key, { ref: row.group, loop: row.mode === 'loop', names: [] });
  groups.get(key).names.push(row.name);
}
for (const [key, group] of groups) {
  const refName = group.ref;
  const parts = [readWav(readFileSync(new URL(refName, outDir))),
    ...group.names.map((name) => readWav(readFileSync(new URL(name + '.wav', outDir))))];
  const cut = group.loop ? Math.round(LOOP_PART_S * SAMPLE_RATE) : Infinity;
  const gap = new Float64Array(Math.round(GAP_S * SAMPLE_RATE));
  const pieces = parts.flatMap((part, index) => [...(index ? [gap] : []),
    part.subarray(0, Math.min(part.length, cut))]);
  const out = new Float64Array(pieces.reduce((sum, piece) => sum + piece.length, 0));
  let at = 0;
  for (const piece of pieces) {
    out.set(piece, at);
    at += piece.length;
  }
  const letters = 'A' + group.names.map((name) => name.slice(-1)).join('');
  writeFileSync(new URL(key + '-' + letters + '.wav', abDir), wavBytes(out));
}
console.log(groups.size + ' pre-mixed files in tools/sounds/listen/batch2/ab/');
