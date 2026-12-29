// homesoundstems.mjs - builds every bed pool (2 to 4 seamless clips of different lengths cut from
// one or more recordings of a place) and every one-shot take of the home sounds. How they are
// used (gains, gaps, randomness) is homesoundhomes.mjs and homesoundmix.mjs.
import { RATE, fade } from './homesoundlib.mjs';
import { src, gameSound, clipOf, takeOf, withEcho, smallRoom, grains, dopplerPass, pitched,
  chained, level, filt } from './homesoundrecipes.mjs';
import { resample } from './homesoundlib.mjs';
import { readWav } from './dsp.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LOW = [['hp', 45]];
const ENGINES = fileURLToPath(new URL('../../assets/sound/engine/', import.meta.url));
const SIREN = fileURLToPath(new URL('../../assets/sound/rec-siren.wav', import.meta.url));

/**
 * The clips of one pool: [recording key, start s, length s, filters] each.
 * @param {Array} rows the clip rows
 * @returns {Promise<Float64Array[]>} the clips
 */
async function pool(rows) {
  const clips = [];
  for (const [key, from, len, chain] of rows) clips.push(clipOf(await src(key), from, len, chain ?? LOW));
  return clips;
}

/**
 * The bed pools: one place each, day and night, never one loop.
 * @returns {Promise<Record<string, Float64Array[]>>} pools by name
 */
export async function buildPools() {
  const wind = gameSound('crowdwind/wind.wav');
  return {
    // a windy open field and campsite
    'field-day': await pool([['mixkit-1221', 0, 26], ['mixkit-1221', 40, 33], ['mixkit-1221', 72, 38]]),
    'camp-night': await pool([['mixkit-1736', 0, 29, [['hp', 50], ['lp', 3500]]],
      ['mixkit-2658', 2, 31, [['hp', 50], ['lp', 1800]]], ['mixkit-2658', 30, 27, [['hp', 50], ['lp', 1800]]]]),
    // a city estate courtyard
    'estate-day': await pool([['mixkit-2505', 0, 24], ['mixkit-2505', 22, 23], ['mixkit-2932', 5, 37],
      ['mixkit-2932', 60, 41]]),
    'estate-night': await pool([['mixkit-2678', 0, 31], ['mixkit-2678', 45, 37], ['mixkit-2678', 90, 41]]),
    // a quiet street (terraced) and a suburban garden (semi)
    'street-day': await pool([['mixkit-2465', 0, 31], ['mixkit-2465', 34, 29], ['mixkit-371', 0, 37]]),
    'street-night': await pool([['mixkit-2465', 0, 31, [['hp', 60], ['lp', 5000]]],
      ['mixkit-2465', 33, 29, [['hp', 60], ['lp', 5000]]]]),
    'suburb-day': await pool([['mixkit-371', 0, 26], ['mixkit-371', 30, 32], ['mixkit-2464', 0, 34]]),
    'suburb-night': await pool([['mixkit-1220', 0, 38, [['hp', 60], ['lp', 4500]]],
      ['mixkit-1220', 50, 44, [['hp', 60], ['lp', 4500]]], ['mixkit-1220', 100, 41, [['hp', 60], ['lp', 4500]]]]),
    // a country garden with trees (detached) and a formal garden (mansion)
    'garden-day': await pool([['mixkit-2464', 0, 35], ['mixkit-2464', 38, 37], ['mixkit-2464', 72, 33]]),
    'garden-night': await pool([['mixkit-1213', 0, 41, [['hp', 60], ['lp', 3200]]],
      ['mixkit-1213', 55, 45, [['hp', 60], ['lp', 3200]]], ['mixkit-1213', 110, 38, [['hp', 60], ['lp', 3200]]]]),
    'formal-day': await pool([['mixkit-1234', 0, 28], ['mixkit-1234', 28, 27], ['mixkit-1234', 54, 26]]),
    'formal-night': await pool([['mixkit-1220', 20, 36, [['hp', 60], ['lp', 3200]]],
      ['mixkit-1220', 70, 40, [['hp', 60], ['lp', 3200]]], ['mixkit-1220', 118, 31, [['hp', 60], ['lp', 3200]]]]),
    // a windswept hilltop and ruin
    'hill-day': await pool([['mixkit-2658', 0, 24, [['hp', 40], ['lp', 1800]]],
      ['mixkit-2658', 18, 27, [['hp', 40], ['lp', 1800]]], ['mixkit-2658', 34, 26, [['hp', 40], ['lp', 1800]]]]),
    'hill-night': await pool([['mixkit-2483', 0, 46, [['hp', 50], ['lp', 3500]]],
      ['mixkit-2658', 8, 30, [['hp', 40], ['lp', 1400]]], ['mixkit-2658', 28, 29, [['hp', 40], ['lp', 1400]]]]),
    // the game's own wind, three pitches so the three loops never line up
    'game-wind': [level(filt(wind, [['lp', 2500]])), level(filt(pitched(wind, 0.9), [['lp', 2000]])),
      level(filt(pitched(wind, 1.08), [['lp', 2800]]))],
    // water, crickets, fountain, wind
    moat: await pool([['mixkit-3126', 0, 25, [['hp', 90], ['lp', 3500]]], ['mixkit-3126', 25, 26, [['hp', 90], ['lp', 3500]]],
      ['mixkit-2454', 20, 31, [['hp', 90], ['lp', 3000]]], ['mixkit-2452', 30, 37, [['hp', 90], ['lp', 3000]]]]),
    fountain: await pool([['mixkit-2518', 0, 24, [['hp', 400], ['lp', 8000]]],
      ['mixkit-2517', 0, 30, [['hp', 400], ['lp', 8000]]], ['mixkit-2518', 30, 33, [['hp', 400], ['lp', 8000]]]]),
    crickets: await pool([['mixkit-1789', 0, 23, [['hp', 1000]]], ['mixkit-2475', 5, 37, [['hp', 1000]]],
      ['mixkit-2475', 48, 41, [['hp', 1000]]], ['mixkit-1788', 0, 17.5, [['hp', 1000]]]]),
    wind: await pool([['mixkit-2658', 0, 26, [['hp', 50], ['lp', 3000]]], ['mixkit-2658', 30, 31, [['hp', 50], ['lp', 3000]]],
      ['mixkit-2427', 0, 12.5, [['hp', 100], ['lp', 6000]]]]),
  };
}

/**
 * Bird takes: the busiest stretches of the bird recordings.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function birdTakes() {
  const takes = {}, chain = [['hp', 700], ['hp', 700]];
  const spots = [['mixkit-17', 0.2, 6.5], ['mixkit-2472', 14, 5], ['mixkit-2472', 70, 5.5],
    ['mixkit-2472', 130, 5], ['mixkit-2467', 20, 5.5], ['mixkit-2467', 75, 5]];
  for (const [idx, [key, from, len]] of spots.entries()) {
    takes[`birds-${idx + 1}`] = takeOf(await src(key), from, len, chain, [0.3, 0.8]);
  }
  return takes;
}

/**
 * Dog takes: a small yappy puppy and a bigger dog, single barks, pairs and runs.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function dogTakes() {
  const chain = [['hp', 180]], takes = {}, puppy = await src('mixkit-741'), big = await src('mixkit-51');
  const one = await src('mixkit-1'), med = await src('mixkit-54');
  const rows = { 'dogS-1': [puppy, 0, 1.05], 'dogS-2': [puppy, 1.65, 1.0], 'dogS-3': [puppy, 1.65, 2.0],
    'dogS-4': [puppy, 4.2, 2.0], 'dogB-1': [one, 0, 0.5], 'dogB-2': [one, 0, 1.3],
    'dogB-3': [big, 0, 2.6], 'dogB-4': [med, 0.05, 0.45], 'dogB-5': [med, 0, 1.7] };
  for (const [name, [sig, from, len]] of Object.entries(rows)) {
    takes[name] = level(fade(withEcho(takeOf(sig, from, len, chain, [0.01, 0.12]), 0.2, 0.25, 1.2), 0.01, 0.3));
  }
  return takes;
}

/**
 * Muffled talk through a wall: grains of crowd and room talk, half reversed, so no word is left;
 * kept between 300 and 1500 Hz (a phone's speaker has nothing under 450), in a small room.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function voiceTakes() {
  const takes = {}, room = await src('mixkit-444'), indoors = await src('mixkit-2981');
  const band = [['hp', 300], ['hp', 300], ['lp', 1500], ['lp', 1500]];
  const rows = [[indoors, 2, 40, 'v1'], [room, 5, 100, 'v2'], [indoors, 8, 40, 'v3'], [room, 20, 100, 'v4']];
  for (const [idx, [sig, from, spread, seed]] of rows.entries()) {
    const shuffled = grains(sig, { seconds: 10, grain: 0.09, seed, from: from * RATE, spread });
    takes[`voice-${idx + 1}`] = level(fade(smallRoom(filt(shuffled, band), 0.7), 1.2, 1.8));
  }
  return takes;
}

/**
 * Doors, mowers, gravel steps.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function houseTakes() {
  const takes = {}, doorChain = [['hp', 80], ['lp', 2600]];
  for (const [idx, [id, len]] of [[196, 0.5], [189, 2.4], [192, 0.6], [2842, 2.5]].entries()) {
    takes[`door-${idx + 1}`] = takeOf(await src(`mixkit-${id}`), 0, len, doorChain, [0.005, 0.15]);
  }
  const mower = await src('mixkit-1919');
  [2, 18, 34].forEach((from, idx) => {
    takes[`mower-${idx + 1}`] = takeOf(mower, from, 10, [['hp', 90], ['lp', 3000]], [3, 3]);
  });
  return takes;
}

/**
 * Gravel steps, crows, owls.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function creatureTakes() {
  const takes = {}, steps = await src('mixkit-1270');
  [[1.3, 2.8], [3.1, 2.4], [5.7, 2.6], [9.4, 2.4]].forEach(([from, len], idx) => {
    takes[`gravel-${idx + 1}`] = takeOf(steps, from, len, [['hp', 150], ['lp', 7000]], [0.05, 0.3]);
  });
  const raven = await src('mixkit-62'), crow = await src('mixkit-316'), chain = [['hp', 250], ['lp', 5500]];
  const rav = takeOf(raven, 0, 1.6, chain, [0.01, 0.2]), cro = takeOf(crow, 0, 0.8, chain, [0.01, 0.15]);
  const far = (sig) => level(fade(withEcho(sig, 0.3, 0.25, 1.5), 0.01, 0.5));
  takes['crow-1'] = far(rav);
  takes['crow-2'] = far(cro);
  takes['crow-3'] = far(chained([cro, 0.4, pitched(rav, 0.94)]));
  takes['crow-4'] = far(chained([cro, 0.35, pitched(cro, 0.93), 0.4, pitched(cro, 0.86)]));
  takes['crow-5'] = far(chained([rav, 0.5, pitched(rav, 0.9), 0.45, pitched(cro, 0.95)]));
  const own = await src('freesound-655380'), hoots = await src('freesound-745208');
  takes['owlA-1'] = takeOf(own, 0, 7.2, [['hp', 300], ['lp', 3500]], [0.15, 0.6]);
  takes['owlA-2'] = takeOf(own, 4.4, 2.8, [['hp', 300], ['lp', 3500]], [0.15, 0.6]);
  const band = [['hp', 600], ['hp', 600], ['lp', 1400], ['lp', 1400]];
  [[5.0, 2.8], [16.4, 2.6], [26.4, 2.6]].forEach(([from, len], idx) => {
    takes[`owlB-${idx + 1}`] = takeOf(hoots, from, len, band, [0.3, 0.7]);
  });
  return takes;
}

/**
 * Ghost sounds, three kinds, two takes each (all from recordings, made soft, kept above 400 Hz).
 * A: the graveyard wind as a slow moan. B: grains of the creepy tomb ambience, stretched.
 * C: grains of the haunted orchestra, low and slow. Each in a small room, with a long swell.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function ghostTakes() {
  const takes = {}, grave = await src('mixkit-1157'), tomb = await src('mixkit-2500');
  const haunted = await src('mixkit-634');
  const swell = (sig) => level(withEcho(fade(sig, 2.4, 2.8), 0.45, 0.3, 1.6));
  [0, 5.5].forEach((from, idx) => {
    takes[`ghostA-${idx + 1}`] = swell(smallRoom(takeOf(grave, from, 6.5, [['hp', 420], ['lp', 1800], ['lp', 1800]], [0.01, 0.01]), 0.5));
  });
  ['g1', 'g2'].forEach((seed, idx) => {
    const raw = grains(tomb, { seconds: 7, grain: 0.5, seed, from: 0, spread: 38 * RATE, rate: 0.85 });
    takes[`ghostB-${idx + 1}`] = swell(smallRoom(filt(raw, [['hp', 420], ['lp', 2800]]), 0.6));
  });
  ['h1', 'h2'].forEach((seed, idx) => {
    const raw = grains(haunted, { seconds: 7, grain: 0.45, seed, from: 0, spread: 28 * RATE, rate: 0.75 });
    takes[`ghostC-${idx + 1}`] = swell(smallRoom(filt(raw, [['hp', 420], ['lp', 3000]]), 0.6));
  });
  return takes;
}

/**
 * Water takes (a lap, a trickle) and the cars: the game's own engines and siren passing.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function waterAndCarTakes() {
  const takes = {}, sea = await src('mixkit-1189'), pour = await src('mixkit-1318');
  [20, 55, 100].forEach((from, idx) => {
    takes[`lap-${idx + 1}`] = takeOf(sea, from, 4.5, [['hp', 150], ['lp', 1500]], [1.2, 1.5]);
  });
  [6, 15, 25].forEach((from, idx) => {
    takes[`trickle-${idx + 1}`] = takeOf(pour, from, 3, [['hp', 500], ['lp', 7000]], [0.4, 0.8]);
  });
  const engines = [['i4-M-on-2', 12, 6], ['diesel-M-on-2', 15, 7], ['v8-M-on-2', 13.5, 6.5]];
  engines.forEach(([file, speed, near], idx) => {
    const loop = resample(readWav(readFileSync(`${ENGINES}${file}.wav`)), 22050, RATE);
    takes[`car-${idx + 1}`] = dopplerPass(loop, { speed, closest: near, half: 48, tyre: true, seed: file });
  });
  const siren = resample(readWav(readFileSync(SIREN)), 22050, RATE);
  takes['police-1'] = dopplerPass(siren, { speed: 17, closest: 7, half: 70, tyre: false, seed: 'siren' });
  return takes;
}

/**
 * Every one-shot take.
 * @returns {Promise<Record<string, Float64Array>>} takes by name
 */
export async function buildTakes() {
  return { ...(await birdTakes()), ...(await dogTakes()), ...(await voiceTakes()),
    ...(await houseTakes()), ...(await creatureTakes()), ...(await ghostTakes()),
    ...(await waterAndCarTakes()) };
}
