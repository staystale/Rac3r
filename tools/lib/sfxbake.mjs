// sfxbake.mjs - THE "MORE SOUNDS" BAKE (?moresounds=1): the owner's picked one-shots (controls, pit
// stop, garage, animals, thunder), cut from free recordings and synthesised beeps (credits in
// src/creditsdata.ts). Sources are tools/sounds/rec/sfx/<id>.wav (22050 Hz mono, peak -6 dBFS, the
// cuts already faded); this copies each to assets/sound/sfx/<id>.wav with a short end fade where a
// file does not end quiet (no cut tail), and builds two files from parts: INDICATOR (one tick, the
// first 0.3 s of the recorded run of ticks) and UPGRADE (a wheel gun, then a rising saw "success"
// in the checkpoint beep's family). Starts stay hard (impacts and clicks never fade in).
// Levels are NOT baked: src/audiosfx.ts holds each sound's gain (measured by tools/soundlevels.mjs).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { SAMPLE_RATE, readWav, wavBytes } from './dsp.mjs';

// s of the fade put on a file that ends above END_QUIET_DB (the soundclicks check's limit)
const END_FADE_S = 0.04, END_QUIET_DB = -50;
// the indicator's tick: s taken from the start of the recorded run
const TICK_S = 0.3;
// the countdown file is three beeps one second apart and then the GO: the first beep (its first
// BEEP_S) and the GO (from GO_AT_S) are baked apart, each played on its own light
const BEEP_S = 0.3, GO_AT_S = 3.0;

/** A saw note (low-passed as the checkpoint's family is), with a 2 ms attack and an exponential
 * decay. */
function sawNote(freq, lengthS) {
  const count = Math.round(lengthS * SAMPLE_RATE), out = new Float64Array(count);
  let phase = 0;
  for (let i = 0; i < count; i++) {
    const time = i / SAMPLE_RATE;
    phase += freq / SAMPLE_RATE;
    out[i] = (2 * (phase % 1) - 1) * Math.min(1, time / 0.002) * Math.exp(-time / lengthS * 3.5)
      * Math.min(1, (lengthS - time) / 0.004);
  }
  let level = 0;
  for (let i = 0; i < count; i++) { level += 0.45 * (out[i] - level); out[i] = level; }
  return out;
}

/** Adds a sound into another at an offset, s. */
function mixAt(into, part, atS) {
  const start = Math.round(atS * SAMPLE_RATE);
  for (let i = 0; i < part.length && start + i < into.length; i++) into[start + i] += part[i];
}

/** Scales a signal so its peak is at a dBFS. */
function setPeak(sig, db) {
  let top = 1e-9;
  for (const val of sig) top = Math.max(top, Math.abs(val));
  return sig.map((val) => val * 10 ** (db / 20) / top);
}

/** The upgrade: the wheel gun (its first 0.9 s, faded), then C6 E6 G6 C7 rising, the last held. */
function upgradeSound(gun) {
  const out = new Float64Array(Math.round(1.9 * SAMPLE_RATE));
  const cut = Float64Array.from(gun.subarray(0, Math.round(0.9 * SAMPLE_RATE)));
  const fade = Math.round(0.08 * SAMPLE_RATE);
  for (let i = 0; i < fade; i++) cut[cut.length - 1 - i] *= i / fade;
  mixAt(out, cut, 0);
  const beeps = [[1046.5, 0.06], [1318.5, 0.06], [1568, 0.06], [2093, 0.5]];
  let at = 0.85;
  for (const [freq, len] of beeps) { mixAt(out, sawNote(freq, len), at); at += len; }
  return setPeak(out, -6);
}

/** The last EDGE ms of a signal faded out when it does not end quiet. */
function endFaded(sig) {
  const edge = Math.round(0.005 * SAMPLE_RATE);
  let top = 0;
  for (let i = sig.length - edge; i < sig.length; i++) top = Math.max(top, Math.abs(sig[i]));
  if (20 * Math.log10(Math.max(1e-6, top)) <= END_QUIET_DB) return sig;
  const out = Float64Array.from(sig), count = Math.round(END_FADE_S * SAMPLE_RATE);
  for (let i = 0; i < count && i < out.length; i++) out[out.length - 1 - i] *= (i / count) ** 2;
  return out;
}

/**
 * Bakes the sfx files.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .sfx)
 * @returns {string[]} one line per file for the bake's table
 */
export function bakeSfx(root, manifest) {
  const inDir = root + 'tools/sounds/rec/sfx/', outDir = root + 'assets/sound/sfx/';
  mkdirSync(outDir, { recursive: true });
  const sources = {};
  for (const name of readdirSync(inDir).filter((file) => file.endsWith('.wav')).sort()) {
    sources[name.replace(/\.wav$/, '')] = readWav(readFileSync(inDir + name));
  }
  const run = sources['indicator-run'];
  delete sources['indicator-run'];
  sources.indicator = run.subarray(0, Math.round(TICK_S * SAMPLE_RATE));
  sources.upgrade = upgradeSound(sources['wheelgun-1']);
  const countdown = sources.countdown;
  delete sources.countdown;
  sources['countdown-beep'] = countdown.subarray(0, Math.round(BEEP_S * SAMPLE_RATE));
  sources['countdown-go'] = countdown.subarray(Math.round(GO_AT_S * SAMPLE_RATE));
  manifest.sfx = {};
  const lines = [];
  for (const [id, sig] of Object.entries(sources)) {
    const done = endFaded(Float64Array.from(sig));
    writeFileSync(`${outDir}${id}.wav`, wavBytes(done));
    manifest.sfx[id] = `sfx/${id}.wav`;
    lines.push(`  ${id.padEnd(14)} ${(done.length / SAMPLE_RATE).toFixed(2)} s`);
  }
  return lines;
}
