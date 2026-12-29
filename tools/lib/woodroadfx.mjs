// woodroadfx.mjs - THE WOODEN DECK'S ROAD SOUND (?carstle, the Carstle's bridges): planks passing
// under the wheels as a soft low knock, a loop of knocks at 20 a second (a plank every 0.69 m at
// 50 km/h) that the game plays faster or slower with the car's speed. Built from the game's own
// wood recordings (assets/sound/crashlayers/wood-4.wav: CC0; wood-2.wav: "hit_on_wood2", Anton,
// CC BY 4.0, credited in CREDITS.md): each is cut to its first hit, low-passed to a soft
// knock, then laid down 20 times a second with a little jitter in time and level, 2 s, the end
// wrapping into the start so the loop is seamless. Two variants, one a recording each; the game picks
// one at random each time a car comes onto wood. Baked into assets/sound/woodroad/, listed in the
// manifest's "woodroad". node tools/woodroadbake.mjs (soundbake.mjs calls it too).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { biquad, biquadCoefs, readWav, rms, seededRandom, wavBytes, SAMPLE_RATE } from './dsp.mjs';

// the knocks' source recordings, one per variant
export const WOOD_SOURCES = ['crashlayers/wood-4.wav', 'crashlayers/wood-2.wav'];
// each variant's level against the first's, dB (the owner's pick: the second a touch louder)
const WOOD_TRIM_DB = [0, 2];
// the loop: its length (s), the knocks a second at the speed it stands for (50 km/h) and that speed
export const WOOD_LOOP_S = 2, WOOD_KNOCKS_PER_S = 20, WOOD_REF_MPS = 13.9;
// a knock: how much of the recording is kept (s), its fade-out (s), the low-pass corner (Hz)
const KNOCK_S = 0.09, KNOCK_FADE_S = 0.05, KNOCK_LOWPASS_HZ = 520;
// the loop's level: its RMS against the tarmac roll loop's; the game plays it at the roll's level
// ramp, capped (src/audiowood.ts), so it is heard over the roll and stays under the engine
const AGAINST_ROLL = 2.7;

/**
 * One soft knock from a recording: its hit, low-passed, faded, peak 1.
 * @param {Float64Array} source the recording
 * @returns {Float64Array} the knock
 */
function knockOf(source) {
  const keep = Math.round(KNOCK_S * SAMPLE_RATE);
  let start = 0;
  while (start < source.length - keep && Math.abs(source[start]) < 0.1) start++;
  const hit = Float64Array.from(source.subarray(start, start + keep));
  const low = biquad(biquad(hit, biquadCoefs('lp', KNOCK_LOWPASS_HZ, 0.7)),
    biquadCoefs('lp', KNOCK_LOWPASS_HZ, 0.7));
  const fade = Math.round(KNOCK_FADE_S * SAMPLE_RATE);
  let peak = 0;
  for (let i = 0; i < low.length; i++) {
    if (i >= low.length - fade) low[i] *= (low.length - i) / fade;
    peak = Math.max(peak, Math.abs(low[i]));
  }
  return low.map((value) => value / (peak || 1));
}

/**
 * The loop of one variant.
 * @param {Float64Array} knock the knock
 * @param {string} seed the jitter's seed
 * @param {number} target the RMS to reach
 * @returns {Float64Array} the loop
 */
function loopOf(knock, seed, target) {
  const rand = seededRandom(seed), length = Math.round(WOOD_LOOP_S * SAMPLE_RATE);
  const out = new Float64Array(length), count = Math.round(WOOD_LOOP_S * WOOD_KNOCKS_PER_S);
  for (let n = 0; n < count; n++) {
    const at = Math.round((n + (rand() - 0.5) * 0.3) * length / count);
    const level = 0.75 + rand() * 0.5;
    for (let i = 0; i < knock.length; i++) out[(at + i + length) % length] += knock[i] * level;
  }
  const gain = target / (rms(out) || 1);
  return out.map((value) => value * gain);
}

/**
 * Bakes the three wood loops.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .woodroad)
 * @returns {object[]} a row per file: name, seconds, rms
 */
export function bakeWoodroad(root, manifest) {
  const outDir = root + 'assets/sound/woodroad/';
  mkdirSync(outDir, { recursive: true });
  const roll = readWav(readFileSync(root + 'assets/sound/roadfx/roll-1-loop.wav'));
  const target = rms(roll) * AGAINST_ROLL, rows = [];
  manifest.woodroad = { refMps: WOOD_REF_MPS, loops: [] };
  WOOD_SOURCES.forEach((rel, index) => {
    const knock = knockOf(readWav(readFileSync(root + 'assets/sound/' + rel)));
    const gain = target * 10 ** (WOOD_TRIM_DB[index] / 20);
    const loop = loopOf(knock, 'wood-' + index, gain), name = `wood-${index + 1}-loop.wav`;
    writeFileSync(outDir + name, wavBytes(loop));
    manifest.woodroad.loops.push('woodroad/' + name);
    rows.push({ name, seconds: loop.length / SAMPLE_RATE, rms: rms(loop) });
  });
  return rows;
}
