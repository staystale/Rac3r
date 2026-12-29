// homesoundstems.mjs - builds every stem (loop and one-shot variant) of the home sounds from the
// recordings: see homesoundrecipes.mjs for the helpers and homesoundhomes.mjs for the use.
import { RATE, fade } from './homesoundlib.mjs';
import { src, loopOf, shotOf, busiestWindows, withEcho, carPass, level, ghostWind, ghostTone,
  ghostBreath, owlHoots } from './homesoundrecipes.mjs';

/**
 * Plays a sound at another speed (pitch and length change together).
 * @param {Float64Array} sig the sound
 * @param {number} rate 1 = as is, 0.9 = lower and longer
 * @returns {Float64Array} the new sound
 */
function pitched(sig, rate) {
  const out = new Float64Array(Math.floor(sig.length / rate));
  for (let i = 0; i < out.length; i++) {
    const pos = i * rate, idx = Math.floor(pos), frac = pos - idx;
    out[i] = sig[idx] * (1 - frac) + (sig[idx + 1] ?? sig[idx]) * frac;
  }
  return out;
}

/**
 * Joins sounds with silences between.
 * @param {Array<Float64Array|number>} parts sounds, and numbers (seconds of silence)
 * @returns {Float64Array} the joined sound
 */
function chained(parts) {
  const lens = parts.map((part) => typeof part === 'number' ? Math.round(part * RATE) : part.length);
  const out = new Float64Array(lens.reduce((sum, len) => sum + len, 0));
  let at = 0;
  parts.forEach((part, idx) => {
    if (typeof part !== 'number') out.set(part, at);
    at += lens[idx];
  });
  return out;
}

const LP_WALL = [['hp', 130], ['lp', 430], ['lp', 430]];

/**
 * Every loop.
 * @returns {Promise<object>} loops by name
 */
async function buildLoops() {
  const wind = await src(2658), calm = await src(2427), hum = await src(2931), moat = await src(3126);
  const fall = await src(2518), cricketA = await src(1789), cricketB = await src(2475);
  return {
    'wind-open': loopOf(wind, { sec: 10, xfade: 1.5, chain: [['hp', 50], ['lp', 2400]] }),
    'wind-dark': loopOf(wind, { sec: 10, xfade: 1.5, from: 30 * RATE, chain: [['hp', 40], ['lp', 650],
      ['lp', 650]] }),
    breeze: loopOf(calm, { sec: 10, xfade: 1.5, from: 0, chain: [['hp', 120], ['lp', 5000]] }),
    hum: loopOf(hum, { sec: 9, xfade: 1.2, chain: [['hp', 60], ['lp', 800], ['lp', 800]] }),
    moat: loopOf(moat, { sec: 9, xfade: 1.2, chain: [['hp', 90], ['lp', 1500]] }),
    fountain: loopOf(fall, { sec: 9, xfade: 1.2, chain: [['hp', 450], ['lp', 6500]] }),
    'crickets-a': loopOf(cricketA, { sec: 9, xfade: 1.2, chain: [['hp', 1200], ['lp', 9000]] }),
    'crickets-b': loopOf(cricketB, { sec: 9, xfade: 1.2, chain: [['hp', 1200], ['lp', 9000]] }),
  };
}

/**
 * Birds, dogs, voices, doors, mowers and steps.
 * @returns {Promise<object>} shots by name
 */
async function buildDaily() {
  const shots = {}, dogChain = [['hp', 150], ['lp', 1800]];
  const morning = await src(2472), garden = await src(2464), little = await src(17);
  const birdChain = [['hp', 900], ['hp', 900], ['lp', 8000]];
  const [m1, m2] = busiestWindows(morning, 5.5, 2, 1500);
  const [g1] = busiestWindows(garden, 5.5, 1, 1500);
  shots['birds-1'] = shotOf(little, 0.2, 6.5, birdChain, [0.2, 0.5]);
  shots['birds-2'] = shotOf(morning, m1 / RATE, 5.5, birdChain, [0.2, 0.5]);
  shots['birds-3'] = shotOf(morning, m2 / RATE, 5.5, birdChain, [0.2, 0.5]);
  shots['birds-4'] = shotOf(garden, g1 / RATE, 5.5, birdChain, [0.2, 0.5]);
  for (const [idx, [id, len]] of [[1, 1.6], [54, 2.0], [51, 3.0]].entries()) {
    const raw = shotOf(await src(id), 0, len, dogChain, [0.01, 0.1]);
    shots[`dog-${idx + 1}`] = level(fade(withEcho(raw, 0.23, 0.3, 1.5), 0.01, 0.4));
  }
  const rest = await src(444), crowd = await src(364), indoors = await src(2981);
  const voiceSpec = [[rest, 12], [rest, 70], [crowd, 20], [indoors, 14]];
  voiceSpec.forEach(([sig, from], idx) => {
    shots[`voice-${idx + 1}`] = shotOf(sig, from, 6, LP_WALL, [1.5, 2.0]);
  });
  const doorChain = [['hp', 80], ['lp', 1100]];
  for (const [idx, [id, len]] of [[196, 0.5], [189, 2.4], [192, 0.6], [2842, 2.5]].entries()) {
    shots[`door-${idx + 1}`] = shotOf(await src(id), 0, len, doorChain, [0.005, 0.15]);
  }
  const mower = await src(1919);
  [2, 18, 34].forEach((from, idx) => {
    shots[`mower-${idx + 1}`] = shotOf(mower, from, 10, [['hp', 70], ['lp', 1100], ['lp', 1100]], [3, 3]);
  });
  const steps = await src(1270), stepChain = [['hp', 150], ['lp', 5500]];
  [[1.3, 2.8], [3.1, 2.4], [5.7, 2.6], [9.4, 2.4]].forEach(([from, len], idx) => {
    shots[`gravel-${idx + 1}`] = shotOf(steps, from, len, stepChain, [0.05, 0.3]);
  });
  return shots;
}

/**
 * Cars passing (the game's own engines), crows, owls and ghosts.
 * @returns {Promise<object>} shots by name
 */
async function buildSpecial() {
  const shots = {};
  [['i4-M-on-2', 12, 6], ['diesel-M-on-2', 15, 7], ['v8-M-on-2', 13.5, 6.5]].forEach(([loop, speed, near], idx) => {
    shots[`car-${idx + 1}`] = carPass({ loop, speed, closest: near, seed: loop });
  });
  const raven = await src(62), crow = await src(316), crowChain = [['hp', 250], ['lp', 3800]];
  const rav = shotOf(raven, 0, 1.6, crowChain, [0.01, 0.2]);
  const cro = shotOf(crow, 0, 0.8, crowChain, [0.01, 0.15]);
  shots['crow-1'] = level(fade(withEcho(rav, 0.3, 0.3, 1.5), 0.01, 0.5));
  shots['crow-2'] = level(fade(withEcho(cro, 0.3, 0.3, 1.5), 0.01, 0.5));
  shots['crow-3'] = level(fade(withEcho(pitched(rav, 0.9), 0.3, 0.3, 1.5), 0.01, 0.5));
  shots['crow-4'] = level(fade(withEcho(chained([pitched(cro, 0.93), 0.45, pitched(cro, 0.86), 0.5,
    pitched(cro, 0.95)]), 0.3, 0.3, 1.5), 0.01, 0.5));
  owlHoots(await src(2466)).slice(0, 4).forEach((hoot, idx) => { shots[`owl-${idx + 1}`] = hoot; });
  const grave = await src(1157);
  shots['ghostA-1'] = ghostWind(grave, 0);
  shots['ghostA-2'] = ghostWind(grave, 5.5);
  shots['ghostB-1'] = ghostTone(196, 'b1');
  shots['ghostB-2'] = ghostTone(233, 'b2');
  shots['ghostC-1'] = ghostBreath('c1');
  shots['ghostC-2'] = ghostBreath('c2');
  return shots;
}

/**
 * All stems, and which variants make up each kind of one-shot.
 * @returns {Promise<{loops: object, shots: object, variantsOf: object}>} the stems
 */
export async function buildStems() {
  const loops = await buildLoops();
  const shots = { ...(await buildDaily()), ...(await buildSpecial()) };
  const variantsOf = {};
  for (const name of Object.keys(shots)) {
    const kind = name.replace(/-\d+$/, '').replace(/^ghost[ABC]$/, 'ghost');
    (variantsOf[kind.startsWith('ghost') ? 'ghost' : kind] ??= []).push(name);
  }
  // the candidates in turn: A, B, C, then their second takes
  variantsOf.ghost = ['ghostA-1', 'ghostB-1', 'ghostC-1', 'ghostA-2', 'ghostB-2', 'ghostC-2'];
  return { loops, shots, variantsOf };
}
