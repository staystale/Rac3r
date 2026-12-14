// missingsounds.mjs - CANDIDATE SOUNDS for the owner's approval (TODO "MISSING SOUNDS"): an engine
// death, a lorry air brake and a reverse beeper, one WAV per sound for the _listen page.
//   node tools/scratch/sounds/missingsounds.mjs [outdir]
// Everything is levelled to what the game plays: the pops at the engine voice's one-shot gain (0.7,
// audiosamples.ts), the hisses at LIQUID gain x HISS trim (audioliquid.ts), the beepers to the
// menu-tap as played (audiosfx.ts gainDb -7.2 + MENU_UI_BOOST_DB). Mono 22050 Hz, no game code.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readWav, wavBytes, rms, seededRandom, noise, biquad, biquadCoefs,
  SAMPLE_RATE as RATE } from '../../lib/dsp.mjs';

const SOUND = fileURLToPath(new URL('../../../assets/sound/', import.meta.url));
const OUT = process.argv[2] ?? 'C:/Users/Admin/Desktop/G/rac3r/_listen/missing-sounds';
const toDb = (lin) => 20 * Math.log10(lin + 1e-9);
const fromDb = (dB) => 10 ** (dB / 20);
const load = (file) => readWav(readFileSync(SOUND + file));
const secs = (count) => Math.round(count * RATE);

// ---- the game's own numbers (copied, with where from)
const POP_GAIN = 0.7;                  // audiosamples.ts oneShot: pops gain
const HISS_LEVEL_DB = -4;              // audioliquid.ts
const HISS_MATCH_DB = { puncture: 0, slowpunct: 3.22, blowout: -10.69 };
const HISS_FROM_S = { puncture: 0.3, slowpunct: 0.28, blowout: 0.38 };   // blast ends, hiss begins
const LIQUID = { puncture: 1.0, slowpunct: 0.5, blowout: 0.56 };         // gain on the files
const TAP_DB = -7.2 + 2;               // menu-tap gainDb + MENU_UI_BOOST_DB
const ENGINE_RMS_DB = -19.5;           // a running engine voice: about -18 to -21 dB RMS (audiosiren.ts)

/** The sound with a linear fade out over its last seconds. */
function fadeOut(sig, fadeS) {
  const out = Float64Array.from(sig), count = secs(fadeS);
  for (let i = 0; i < count && i < out.length; i++) out[out.length - 1 - i] *= (i / count) ** 1.5;
  return out;
}

/** Linear-interpolated resample: rate < 1 plays slower, lower and longer. */
function resample(sig, rate) {
  const out = new Float64Array(Math.floor((sig.length - 1) / rate));
  for (let i = 0; i < out.length; i++) {
    const pos = i * rate, base = Math.floor(pos), frac = pos - base;
    out[i] = sig[base] * (1 - frac) + sig[base + 1] * frac;
  }
  return out;
}

// ---- A. ENGINE DEATH
/** The pop file at the voice's one-shot gain. */
const pop = (file) => load(file).map((val) => val * POP_GAIN);

/** A pop, and the engine winding down under it: pitch droops 1 -> 0.55, gone in 0.4 s. */
function popThenEngineCut() {
  const loop = load('engine/i4-M-on-1.wav'), shot = pop('r2-pops-0.wav');
  const lead = 0.08, fadeS = 0.4, out = new Float64Array(shot.length);
  const loudness = fromDb(ENGINE_RMS_DB) / rms(loop);
  let phase = 0;
  const total = secs(lead + fadeS);
  for (let i = 0; i < total; i++) {
    const age = Math.max(0, i / RATE - lead), share = age / fadeS;
    phase += 1 - 0.45 * share;
    const base = Math.floor(phase), frac = phase - base;
    const val = loop[base % loop.length] * (1 - frac) + loop[(base + 1) % loop.length] * frac;
    out[i] += val * loudness * (1 - share) ** 1.5;
  }
  for (let i = 0; i < shot.length; i++) out[i] += shot[i];
  return out.subarray(0, secs(0.9));
}

// ---- B. AIR BRAKE
/** One hiss file cut from its burst, at the gains the game gives it (blast, then the trimmed hiss). */
function hissCut(file, kind, rate) {
  const src = load(file), from = secs(0.14), fromHiss = secs(HISS_FROM_S[kind]);
  const trim = fromDb(HISS_LEVEL_DB + HISS_MATCH_DB[kind]);
  const cut = new Float64Array(src.length - from);
  for (let i = 0; i < cut.length; i++) {
    const settle = Math.min(1, Math.max(0, (from + i - fromHiss) / secs(0.05)));
    cut[i] = src[from + i] * LIQUID[kind] * (1 + (trim - 1) * settle);
  }
  const part = cut.subarray(0, secs(0.72 * rate));
  return rate === 1 ? part : resample(part, rate);
}

// ---- C. REVERSE BEEPER
/** The sum of odd harmonics to the cut (a square edge) or all (a saw edge). */
function toneWave(freq, harmonics, saw, count) {
  const out = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    for (let k = 1; k <= harmonics; k++) {
      const harm = saw ? k : 2 * k - 1;
      out[i] += Math.sin(2 * Math.PI * freq * harm * i / RATE) / harm;
    }
  }
  return out;
}

/** Two beeps: on onS, off offS, on onS, a 6 ms edge, scaled to rmsDb over the on parts. */
function beeper(wave, onS, offS, rmsDb) {
  const edge = secs(0.006), on = secs(onS), total = on * 2 + secs(offS), out = new Float64Array(total);
  for (const start of [0, on + secs(offS)]) {
    for (let i = 0; i < on; i++) {
      out[start + i] = wave[i % wave.length] * Math.min(1, i / edge, (on - i) / edge);
    }
  }
  const scale = fromDb(rmsDb) / rms(out.subarray(0, on));
  return out.map((val) => val * scale);
}

/** The broadband "shh-shh" beeper: noise band-passed 1.2-5 kHz. */
function broadband(onS, offS, rmsDb) {
  let air = noise(secs(onS), seededRandom('reverse-shh'));
  air = biquad(biquad(air, biquadCoefs('hp', 1200, 0.7)), biquadCoefs('lp', 5000, 0.7));
  return beeper(air, onS, offS, rmsDb);
}

function main() {
  mkdirSync(OUT, { recursive: true });
  const tapPlayed = load('sfx/menu-tap.wav').map((val) => val * fromDb(TAP_DB));
  const beepDb = toDb(rms(tapPlayed));
  const long = secs(1);
  const files = {
    'engine-death-1': pop('r2-pops-0.wav'),
    'engine-death-2': pop('r2-pops-1.wav'),
    'engine-death-3': popThenEngineCut(),
    'airbrake-1': fadeOut(hissCut('tyreliquid/puncture.wav', 'puncture', 1), 0.3),
    'airbrake-2': fadeOut(hissCut('tyreliquid/slowstart.wav', 'slowpunct', 0.7), 0.12),
    'airbrake-3': fadeOut(hissCut('tyreliquid/blowout.wav', 'blowout', 0.8), 0.12),
    'airbrake-4': fadeOut(hissCut('tyreliquid/blowout.wav', 'blowout', 1), 0.12),
    'airbrake-5': fadeOut(broadband(0.5, 0.5, beepDb).subarray(0, secs(0.5)), 0.12),
    'reverse-beep-1': beeper(toneWave(1000, 5, false, long), 0.5, 0.5, beepDb),
    'reverse-beep-2': beeper(toneWave(1250, 8, true, long), 0.5, 0.5, beepDb),
    'reverse-beep-3': beeper(toneWave(800, 5, false, long), 0.5, 0.5, beepDb),
    'reverse-beep-4': broadband(0.5, 0.5, beepDb),
  };
  console.log(`menu-tap as played: peak ${toDb(Math.max(...tapPlayed.map(Math.abs))).toFixed(1)}`
    + ` rms ${beepDb.toFixed(1)} dBFS`);
  for (const [name, sig] of Object.entries(files)) {
    writeFileSync(`${OUT}/${name}.wav`, wavBytes(sig));
    const peak = Math.max(...sig.map(Math.abs));
    console.log(`${name}.wav  ${(sig.length / RATE).toFixed(2)} s  peak ${toDb(peak).toFixed(1)}`
      + `  rms ${toDb(rms(sig)).toFixed(1)} dBFS`);
  }
}
main();
