// homesoundstems.mjs - builds every bed pool (2 to 4 seamless clips of different lengths cut from
// recordings of one kind of place) and every one-shot take of the home sounds. The recordings are
// left nearly alone: trimmed, faded, levelled, at most one gentle filter named where it is used.
// How they are used (gains, gaps, randomness) is homesoundhomes.mjs and homesoundmix.mjs.
import { RATE, fade, lufs, resample } from './homesoundlib.mjs';
import { src, gameSound, clipOf, takeOf, withEcho, dopplerPass, pitched, chained, level, filt,
  phoneOf } from './homesoundrecipes.mjs';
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
  for (const [key, from, len, chain] of rows) {
    clips.push(clipOf(await src(key), from, len, chain ?? LOW));
  }
  return clips;
}

/**
 * The bed pools: one place each, day and night. Every recording was checked for birdsong and
 * footsteps (tools/scratch notes in the report): the caravan, flat and terraced have none.
 * @returns {Promise<Record<string, Float64Array[]>>} pools by name
 */
export async function buildPools() {
  const wind = gameSound('crowdwind/wind.wav'), air = [['hp', 45], ['lp', 2600]];
  return {
    'field-day': await pool([['mixkit-2658', 0, 26, [['hp', 45], ['lp', 4500]]],
      ['mixkit-2658', 30, 31, [['hp', 45], ['lp', 4500]]], ['mixkit-1267', 0, 30, [['hp', 45], ['lp', 4500]]],
      ['mixkit-1237', 0, 23, [['hp', 45], ['lp', 4500]]]]),
    'field-night': await pool([['mixkit-2658', 2, 27, [['hp', 45], ['lp', 2000]]],
      ['mixkit-2658', 31, 29, [['hp', 45], ['lp', 2000]]], ['mixkit-1267', 1, 29, [['hp', 45], ['lp', 2000]]],
      ['mixkit-1237', 1, 22, [['hp', 45], ['lp', 2000]]]]),
    'estate-day': await pool([['mixkit-2505', 0, 24], ['mixkit-2505', 22, 23], ['mixkit-2930', 2, 31],
      ['mixkit-2930', 34, 33]]),
    'estate-night': await pool([['mixkit-2678', 0, 31], ['mixkit-2678', 45, 37], ['mixkit-2678', 90, 41]]),
    'street-day': await pool([['mixkit-2465', 0, 31], ['mixkit-2465', 34, 29], ['mixkit-2929', 3, 37]]),
    'street-night': await pool([['mixkit-2465', 0, 31, air], ['mixkit-2465', 33, 29, air]]),
    'suburb-day': await pool([['mixkit-371', 0, 26], ['mixkit-371', 30, 32], ['mixkit-2465', 5, 34]]),
    'suburb-night': await pool([['mixkit-2929', 3, 38, air], ['mixkit-2465', 10, 44, air]]),
    'garden-day': await pool([['mixkit-2464', 0, 35], ['mixkit-2464', 38, 37], ['mixkit-2464', 72, 33]]),
    'garden-night': await pool([['mixkit-2929', 6, 41, air], ['mixkit-2465', 20, 38, air]]),
    'formal-day': await pool([['mixkit-1234', 0, 28], ['mixkit-1234', 28, 27], ['mixkit-1234', 54, 26]]),
    'formal-night': await pool([['mixkit-2465', 2, 36, air], ['mixkit-2929', 8, 40, air]]),
    'hill-day': await pool([['mixkit-2658', 0, 24, [['hp', 40], ['lp', 1800]]],
      ['mixkit-2658', 34, 26, [['hp', 40], ['lp', 1800]]], ['mixkit-1267', 0, 30, [['hp', 40], ['lp', 1800]]]]),
    'hill-night': await pool([['mixkit-2658', 8, 30, [['hp', 40], ['lp', 1400]]],
      ['mixkit-1267', 1, 29, [['hp', 40], ['lp', 1400]]], ['mixkit-1237', 0, 24, [['hp', 40], ['lp', 1400]]]]),
    'game-wind': [level(filt(wind, [['lp', 2500]])), level(filt(pitched(wind, 0.98), [['lp', 2000]])),
      level(filt(pitched(wind, 1.02), [['lp', 2800]]))],
    moat: await pool([['mixkit-3126', 0, 25, [['hp', 90], ['lp', 3500]]], ['mixkit-3126', 25, 26, [['hp', 90], ['lp', 3500]]],
      ['mixkit-2454', 20, 31, [['hp', 90], ['lp', 3000]]], ['mixkit-2454', 100, 34, [['hp', 90], ['lp', 3000]]]]),
    fountain: await pool([['mixkit-2518', 0, 24, [['hp', 400], ['lp', 8000]]],
      ['mixkit-2517', 0, 30, [['hp', 400], ['lp', 8000]]], ['mixkit-2518', 30, 33, [['hp', 400], ['lp', 8000]]]]),
    crickets: await pool([['mixkit-1789', 0, 22, [['hp', 1000]]], ['mixkit-1787', 0, 31, [['hp', 1000]]],
      ['mixkit-1788', 0, 17.5, [['hp', 1000]]], ['mixkit-1789', 20, 22, [['hp', 1000]]]]),
  };
}

/**
 * The calmest 12 s of a long recording of people talking (the least swing in loudness).
 * @param {Float64Array} sig the recording
 * @param {number} from start of the stretch searched, s
 * @param {number} span length of the stretch searched, s
 * @returns {number} the start, seconds
 */
function steadiest(sig, from, span) {
  const win = 12 * RATE, hop = RATE, a = Math.round(from * RATE);
  let best = a, bestScore = Infinity;
  for (let at = a; at + win <= Math.min(sig.length, a + span * RATE); at += hop) {
    const levels = [];
    for (let k = 0; k < 24; k++) {
      let sum = 0;
      for (let i = at + k * win / 24; i < at + (k + 1) * win / 24; i++) sum += sig[i] * sig[i];
      levels.push(Math.sqrt(sum / (win / 24)));
    }
    const mean = levels.reduce((x, y) => x + y, 0) / 24;
    const score = Math.max(...levels) / Math.max(mean, 1e-6);
    if (score < bestScore) { bestScore = score; best = at; }
  }
  return best / RATE;
}

/**
 * Muffled talk: real recordings of people (neighbours through a wall, a crowd, a busy room), a
 * plain low-pass (12 dB/oct) and nothing else. Three cuts of every take.
 * @returns {Promise<Record<string, Float64Array>>} takes, voice-<n> at 1000 Hz and voice<hz>-<n>
 */
async function voiceTakes() {
  const takes = {}, wall = await src('freesound-453481'), crowd = await src('freesound-245973');
  const room = await src('freesound-457043');
  const spots = [[wall, steadiest(wall, 5, 85)], [wall, steadiest(wall, 95, 85)],
    [wall, steadiest(wall, 185, 80)], [crowd, steadiest(crowd, 0, 36)], [room, 0]];
  for (const cut of [700, 1000, 1400]) {
    spots.forEach(([sig, from], idx) => {
      const name = cut === 1000 ? `voice-${idx + 1}` : `voice${cut}-${idx + 1}`;
      const cutTake = takeOf(sig, from, 12, [['lp', cut]], [1.5, 2.0]);
      // (every take at one level as a phone's speaker plays it: -30 LUFS)
      const gain = Math.pow(10, (-30 - lufs(phoneOf(cutTake))) / 20);
      takes[name] = cutTake.map((val) => val * gain);
    });
  }
  return takes;
}

/**
 * Dogs as recorded: single barks (and a natural pair), two dogs, no treatment.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function dogTakes() {
  const takes = {}, puppy = await src('mixkit-741'), pair = await src('mixkit-1');
  const medium = await src('mixkit-54'), tight = [0.01, 0.12];
  const rows = { 'dogA-1': [puppy, 0, 1.05], 'dogA-2': [puppy, 1.65, 1.0], 'dogA-3': [puppy, 2.75, 0.9],
    'dogA-4': [puppy, 3.85, 0.4], 'dogB-1': [medium, 0.05, 0.45], 'dogB-2': [medium, 0.55, 0.45],
    'dogB-3': [medium, 1.25, 0.45], 'dogB-4': [pair, 0, 1.3] };
  for (const [name, [sig, from, len]] of Object.entries(rows)) {
    takes[name] = takeOf(sig, from, len, [], tight);
  }
  return takes;
}

/**
 * Birds: the odd single chirp (far off, for the early homes) and a soft song (the mansion).
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function birdTakes() {
  const takes = {}, garden = await src('mixkit-2464');
  const bright = filt(garden, [['hp', 1500]]);
  const marks = [];
  let at = 3;
  while (marks.length < 5 && at < garden.length / RATE - 5) {
    let loud = 0;
    for (let i = Math.round(at * RATE); i < Math.round((at + 1) * RATE); i++) {
      loud = Math.max(loud, Math.abs(bright[i]));
    }
    if (loud > 0.02) { marks.push(at); at += 6; } else at += 0.5;
  }
  marks.forEach((from, idx) => { takes[`chirp-${idx + 1}`] = takeOf(garden, from - 0.2, 2.2, [], [0.1, 0.6]); });
  const song = await src('mixkit-17'), soft = await src('mixkit-2467');
  takes['song-1'] = takeOf(song, 0.2, 7, [], [0.3, 0.8]);
  takes['song-2'] = takeOf(soft, 20, 6, [], [0.5, 1]);
  takes['song-3'] = takeOf(soft, 75, 6, [], [0.5, 1]);
  return takes;
}

/**
 * Doors, mowers, crows, owls (low end kept: a low cut under 150 Hz, soft above 3 kHz).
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
  const raven = await src('mixkit-62'), crow = await src('mixkit-316'), chain = [['hp', 250], ['lp', 5500]];
  const rav = takeOf(raven, 0, 1.6, chain, [0.01, 0.2]), cro = takeOf(crow, 0, 0.8, chain, [0.01, 0.15]);
  const far = (sig) => level(fade(withEcho(sig, 0.3, 0.2, 1.5), 0.01, 0.5));
  takes['crow-1'] = far(rav);
  takes['crow-2'] = far(cro);
  takes['crow-3'] = far(chained([cro, 0.4, rav]));
  takes['crow-4'] = far(chained([cro, 0.35, cro, 0.4, cro]));
  takes['crow-5'] = far(chained([rav, 0.5, rav, 0.45, cro]));
  const own = await src('freesound-655380'), hoots = await src('freesound-745208');
  const mild = [['hp', 150], ['lp', 3000]];
  takes['owlA-1'] = takeOf(own, 0, 7.2, mild, [0.15, 0.6]);
  takes['owlA-2'] = takeOf(own, 4.4, 2.8, mild, [0.15, 0.6]);
  [[5.0, 2.8], [16.4, 2.6], [26.4, 2.6]].forEach(([from, len], idx) => {
    takes[`owlB-${idx + 1}`] = takeOf(hoots, from, len, mild, [0.3, 0.7]);
  });
  return takes;
}

/**
 * Ghosts: wind only, from real recordings of wind moaning through a door and round a door frame.
 * @returns {Promise<Record<string, Float64Array>>} takes
 */
async function ghostTakes() {
  const takes = {}, door = await src('freesound-234000'), frame = await src('freesound-331892');
  const grave = await src('mixkit-1157'), gentle = [['hp', 120]];
  const rows = [[door, 20], [door, 75], [door, 130], [frame, 4], [frame, 26], [grave, 0]];
  rows.forEach(([sig, from], idx) => {
    takes[`ghost-${idx + 1}`] = takeOf(sig, from, 7, gentle, [2.2, 2.8]);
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
    ...(await houseTakes()), ...(await ghostTakes()), ...(await waterAndCarTakes()) };
}
