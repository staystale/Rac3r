// soundclicks.mjs - THE CLICK DETECTOR for the baked sounds (assets/sound/): for every WAV, the
// first and last ~5 ms and, for a loop, the seam. A hard cut shows as a sample at the file's edge
// that is far above the quiet it should fade to; a loop's seam as a jump from its last sample to its
// first that is far above the file's usual step. Exit 1 on a problem (verify runs it).
//   LOOPS fade with the game's own start/stop fades (a runtime path), so only their seam is
//   checked; ONE-SHOTS must end quiet (a fade in the file or one the voice adds); IMPACTS may start
//   hard (owner 12-06: no fade-in on impacts), so their start is not a fault.
//   node tools/soundclicks.mjs        a table of the flagged files and the totals
//   node tools/soundclicks.mjs --all  every file
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readWav, SAMPLE_RATE } from './lib/dsp.mjs';

// SOUNDCLICKS_ROOT: another folder of WAVs (the home sounds cut folder, before they are added)
const DEFAULT_ROOT = fileURLToPath(new URL('../assets/sound/', import.meta.url));
const ROOT = (process.env.SOUNDCLICKS_ROOT ?? DEFAULT_ROOT).replace(/[/\\]?$/, '/');
// ms at each end that is read
const EDGE_MS = 5;
// a loop's seam jump may be this many times the file's 95th-percentile step
const SEAM_RATIO = 6;
// a one-shot's last EDGE_MS must be under this level, dBFS (a faded tail: -50 or quieter)
const END_QUIET_DB = -45;
// a one-shot that starts with a fade-in (not an impact) must begin under this, dBFS
const START_QUIET_DB = -45;

// the files that are loops (a name, or a directory's file ending); every other file is a one-shot
// (?soundvariants' extra road beds: roadfx/ice-h1-B, mud-B, roll-B... are loops too)
const LOOP = /(-loop\.wav|^engine\/|^roadfx[/][a-z]+-var-|^roadfx[/](ice-h\d|mud|roll)-[A-Z]\.wav|^rec-(siren|turbo|rim-|crash-scrape)|^crowdwind\/|^tyreliquid\/(slowleak|trickle|steam|spillglug))/;
// one-shots that are not impacts: they fade in (a start that is hard is a click)
const SOFT_START = /^(tyreliquid\/(slowstart|splash)|shots\/)/;

/**
 * Every WAV under a folder.
 * @param {string} dir the folder
 * @param {string} rel the path so far
 * @returns {string[]} paths relative to ROOT
 */
function wavs(dir, rel = '') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = dir + name;
    if (statSync(full).isDirectory()) out.push(...wavs(full + '/', rel + name + '/'));
    else if (name.endsWith('.wav')) out.push(rel + name);
  }
  return out;
}

const db = (value) => 20 * Math.log10(Math.max(1e-6, value));
const peakOf = (sig, from, to) => {
  let top = 0;
  for (let i = from; i < to; i++) top = Math.max(top, Math.abs(sig[i]));
  return top;
};

const all = process.argv.includes('--all');
const rows = [];
let bad = 0;
for (const rel of wavs(ROOT).sort()) {
  const sig = readWav(readFileSync(ROOT + rel)), edge = Math.round(EDGE_MS * SAMPLE_RATE / 1000);
  const isLoop = LOOP.test(rel);
  const startDb = db(peakOf(sig, 0, edge)), endDb = db(peakOf(sig, sig.length - edge, sig.length));
  const steps = new Float64Array(sig.length - 1);
  for (let i = 1; i < sig.length; i++) steps[i - 1] = Math.abs(sig[i] - sig[i - 1]);
  const sorted = Float64Array.from(steps).sort();
  const median = sorted[Math.floor(sorted.length * 0.95)] || 1e-9;
  const seam = Math.abs(sig[0] - sig[sig.length - 1]) / median;
  const faults = [];
  if (isLoop && seam > SEAM_RATIO) faults.push(`seam jump ${seam.toFixed(1)}x the 95th-percentile step`);
  if (!isLoop && endDb > END_QUIET_DB) faults.push(`ends at ${endDb.toFixed(0)} dB (a cut tail)`);
  if (!isLoop && SOFT_START.test(rel) && startDb > START_QUIET_DB) {
    faults.push(`starts at ${startDb.toFixed(0)} dB (a click in)`);
  }
  if (faults.length) bad++;
  if (all || faults.length) {
    rows.push(`${isLoop ? 'loop    ' : 'one-shot'} ${rel.padEnd(34)} start ${startDb.toFixed(0).padStart(4)} dB `
      + `end ${endDb.toFixed(0).padStart(4)} dB seam ${seam.toFixed(1).padStart(5)}x  ${faults.join('; ')}`);
  }
}
console.log(rows.join('\n'));
console.log(`soundclicks: ${wavs(ROOT).length} files, ${bad} with a fault`);
process.exitCode = bad ? 1 : 0;
