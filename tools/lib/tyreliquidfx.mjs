// tyreliquidfx.mjs - THE TYRE AND LIQUID BAKE (?tyreliquid): the owner's picked recordings
// (tools/sounds/rec/tl-*.wav, cut and levelled for the listening folder; sources in
// TYRELIQUID-SOURCES.txt) into assets/sound/tyreliquid/, listed in the manifest's "tyreliquid" key
// for src/audioliquid.ts. Levels are the picked clips' own (bursts peak 0.6-0.7, loops 0.35), so
// the game's gains (audioliquid.ts LIQUID_GAIN) are fractions of what the owner heard.
//  - blowout: tl-puncture-1's start and tl-slowleak-2 as the quick deflation under its end, one file
//    0.6 s long (the tyre is flat in about 0.5 s)
//  - puncture: tl-blowout-1 whole (the bead-seater air blast and its short hiss, 1.6 s)
//  - slowstart: tl-blowout-1's blast alone, 0.5 s, for a slow puncture's first moment
//  - slowleak, trickle: the loops as they are; splash, steam: the clips as they are
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, rms, wavBytes, SAMPLE_RATE } from './dsp.mjs';

// s: the blow-out's puncture start kept, its crossfade into the deflation, and its whole length
const BLOWOUT_HEAD_S = 0.4, BLOWOUT_FADE_S = 0.15, BLOWOUT_LEN_S = 0.6;
// s: the slow puncture's blast kept, and its fade out
const SLOWSTART_LEN_S = 0.5, SLOWSTART_FADE_S = 0.15;

// s: the seam of the glug loop, a crossfade of its end into its start (equal power)
const SPILLGLUG_SEAM_S = 0.4;

/**
 * A loop from a clip: the last seamS fade into the first seamS (equal power), the clip shortened by it.
 * @param {Float64Array} sig the clip
 * @param {number} seamS the seam, s
 * @returns {Float64Array} the loop
 */
function crossLoop(sig, seamS) {
  const seam = Math.round(seamS * SAMPLE_RATE), len = sig.length - seam;
  const out = new Float64Array(len);
  for (let i = 0; i < len; i++) out[i] = sig[i];
  for (let i = 0; i < seam; i++) {
    const unit = i / seam;
    out[i] = sig[i] * Math.sin(unit * Math.PI / 2) + sig[len + i] * Math.cos(unit * Math.PI / 2);
  }
  return out;
}

/**
 * Bakes every tyre and liquid sound.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .tyreliquid)
 * @returns {object[]} a row per file: name, length s, rms dBFS
 */
export function bakeTyreliquid(root, manifest) {
  const outDir = root + 'assets/sound/tyreliquid/';
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  const load = (name) => readWav(readFileSync(`${root}tools/sounds/rec/tl-${name}.wav`));
  const save = (name, sig) => {
    writeFileSync(`${outDir}${name}.wav`, wavBytes(sig));
    rows.push({ name, seconds: sig.length / SAMPLE_RATE, rmsDb: 20 * Math.log10(rms(sig)) });
    return `tyreliquid/${name}.wav`;
  };
  // gain ramps over a span of samples: fade(sig, from, to) is 0 -> 1 across [from, to) (negative:
  // 1 -> 0)
  const shape = (sig, lenS, fadeInS, fadeOutS) => {
    const out = new Float64Array(Math.round(lenS * SAMPLE_RATE));
    for (let i = 0; i < out.length && i < sig.length; i++) {
      const t = i / SAMPLE_RATE;
      const up = fadeInS > 0 ? Math.min(1, t / fadeInS) : 1;
      const down = fadeOutS > 0 ? Math.min(1, (lenS - t) / fadeOutS) : 1;
      out[i] = sig[i] * up * down;
    }
    return out;
  };
  const head = shape(load('puncture-1'), BLOWOUT_HEAD_S + BLOWOUT_FADE_S, 0, BLOWOUT_FADE_S);
  const tail = shape(load('slowleak-2'), BLOWOUT_LEN_S - BLOWOUT_HEAD_S + BLOWOUT_FADE_S,
    BLOWOUT_FADE_S, 0.2);
  const blowout = new Float64Array(Math.round(BLOWOUT_LEN_S * SAMPLE_RATE));
  head.forEach((val, i) => { if (i < blowout.length) blowout[i] += val; });
  const tailAt = Math.round((BLOWOUT_HEAD_S - BLOWOUT_FADE_S) * SAMPLE_RATE);
  tail.forEach((val, i) => { if (tailAt + i < blowout.length) blowout[tailAt + i] += val; });
  const bead = load('blowout-1');
  manifest.tyreliquid = {
    blowout: save('blowout', blowout),
    puncture: save('puncture', bead),
    slowstart: save('slowstart', shape(bead, SLOWSTART_LEN_S, 0, SLOWSTART_FADE_S)),
    slowleak: save('slowleak', load('slowleak-1-loop')),
    splash: save('splash', load('splash-2')),
    steam: save('steam', load('steam-2')),
    trickle: save('trickle', load('trickle-3-loop')),
    // a tanker's spill (?cargospill, owner picks 12-08): the gush when the tank splits (played with a
    // fade in the game) and the glug loop (the bottle emptying, its seam crossfaded)
    spillgush: save('spillgush', load('spillgush')),
    spillglug: save('spillglug', crossLoop(load('spillglug'), SPILLGLUG_SEAM_S)),
  };
  return rows;
}
