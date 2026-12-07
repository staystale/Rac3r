// roadfx.mjs - THE ROAD SOUNDS' BAKE : the owner's picked real recordings (tools/sounds/
// rec/road-*.wav, sources in ROAD-SOURCES.txt) into assets/sound/roadfx/, listed in the manifest's
// "roadfx" key for src/audioroad.ts. The tyre squeals are scaled to one RMS so they crossfade
// evenly; skid-5 (spin) and skid-6 (lost control) have an engine under them, so they are high-passed
// at HIGHPASS_HZ (the bands before / after are printed). The surface loops and the bump one-shots
// are copied as they are, as are the tarmac's roll (roll-1) and the two rain loops.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { SAMPLE_RATE, biquad, biquadCoefs, circular, readWav, rms, wavBytes } from './dsp.mjs';
import { bandShares } from './spectro.mjs';

// Hz: the engine under skid-5 / skid-6 sits below this (their <0.5 kHz shares were 51 % / 34 %)
export const HIGHPASS_HZ = 500;
// dBFS: the squeals' common RMS (skid-1 was -14.7, skid-3 -20.2, skid-5 -19.2, skid-6 -18.9)
const SQUEAL_RMS_DB = -18;

// dBFS: the snow loops' common RMS (slow -32.6, medium -27.8, fast -29.1: they crossfade evenly)
const SNOW_RMS_DB = -29;

const SQUEALS = { lateral: 'skid-1', brake: 'skid-3', spin: 'skid-5', slide: 'skid-6' };
const HIGHPASSED = new Set(['skid-5', 'skid-6']);
// s: the fade at the end of a one-shot (a bump)
const FADE_END_S = 0.015;

/**
 * Bakes every road sound.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .roadfx)
 * @returns {object[]} a row per file: name, before / after band shares
 */
export function bakeRoadfx(root, manifest) {
  const outDir = root + 'assets/sound/roadfx/';
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  const bake = (name, edit) => {
    const sig = readWav(readFileSync(`${root}tools/sounds/rec/road-${name}.wav`));
    const made = edit ? edit(sig) : sig;
    writeFileSync(`${outDir}${name}.wav`, wavBytes(made));
    rows.push({ name, rms: 20 * Math.log10(rms(made)), before: bandShares(sig),
      after: bandShares(made) });
    return `roadfx/${name}.wav`;
  };
  const levelled = (rmsDb) => (sig) => {
    const gain = 10 ** (rmsDb / 20) / rms(sig);
    return sig.map((val) => val * gain);
  };
  // a one-shot's last FADE_END_S fades to nothing, so a cut tail never clicks (a bump keeps its hard
  // start: it is an impact)
  const fadedEnd = (sig) => {
    const out = Float64Array.from(sig), count = Math.round(FADE_END_S * SAMPLE_RATE);
    for (let i = 0; i < count && i < out.length; i++) out[out.length - 1 - i] *= i / count;
    return out;
  };
  const squeal = (id) => bake(id + '-loop', (sig) => {
    let out = sig;
    if (HIGHPASSED.has(id)) {
      const chain = (long) => biquad(biquad(long, biquadCoefs('hp', HIGHPASS_HZ, 0.707)),
        biquadCoefs('hp', HIGHPASS_HZ, 0.707));
      out = circular(sig, chain);
    }
    const gain = 10 ** (SQUEAL_RMS_DB / 20) / rms(out);
    return out.map((val) => val * gain);
  });
  // THE SURFACE VARIATIONS (owner picks 12-07 from worker I's recordings, src/audiosurfacevar.ts):
  // more sources for the varied loops - gravel (and grass-2 as a gravel source), dirt, grass, snow
  // (with the originals) - and the two stone one-shots (rock-heavy-1 pinged up, -4 the thud)
  const grassVar = bake('grass-var-2');
  const variants = {
    gravel: [bake('gravel-var-1'), bake('gravel-var-3'), grassVar],
    dirt: [bake('dirt-var-2')], grass: [grassVar],
    snow: ['snow-var-2', 'snow-var-3'].map((id) => bake(id, levelled(SNOW_RMS_DB))),
    // sand-2 (small stones and sand on a window): a source on gravel and sand, quiet in dirt and
    // grass; five squelch / squish foley events (the owner's picks), played one at a time over
    // the mud bed
    sand: [bake('sand-var-2')],
    mud: Array.from({ length: 5 }, (_, i) => bake(`mud-foley-${i + 1}`, fadedEnd)),
    stone: { ping: bake('stone-ping', fadedEnd), thud: bake('stone-thud', fadedEnd) },
  };
  manifest.roadfx = {
    variants,
    squeal: Object.fromEntries(Object.entries(SQUEALS).map(([kind, id]) => [kind, squeal(id)])),
    gravel: bake('gravel-1-loop'), grass: bake('grass-1-loop'), roll: bake('roll-1-loop'),
    rain: { light: bake('rain-1-loop'), heavy: bake('rain-2-loop') },
    snow: ['snow-r1-loop', 'snow-r2-loop', 'snow-r3-loop'].map((id) => bake(id, levelled(SNOW_RMS_DB))),
    ice: ['ice-h1-loop', 'ice-h2-loop'].map((id) => bake(id)),
    bump: { front: bake('bump-1', fadedEnd), rear: bake('bump-2', fadedEnd) },
  };
  return rows;
}
