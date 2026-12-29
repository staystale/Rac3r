// homesounds.mjs - cuts the ambient sounds of the seven Story homes and renders the demo files for
// the owner's ear. Nothing here touches the game: it reads recordings from HOMESOUND_SRC, the
// codec packages from HOMESOUND_LIBS, and writes to the folder given as the first argument:
//   <out>/cut/pools/<pool>-<n>.wav, <out>/cut/takes/<take>.wav   game files (mono, 22050 Hz)
//   <out>/cut/homes.json                                          the per-home table
//   <out>/demo3/*.mp3                                             the walk and one file per home
//   <out>/sources.json, <out>/report3.json                        licences, levels, sizes, seams
//   node tools/homesounds.mjs <out>
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { RATE, GAME_RATE, fade, lufs, mp3Bytes, peakDb, resample, wavAt, seamCheck } from './lib/homesoundlib.mjs';
import { phoneOf, gameSound } from './lib/homesoundrecipes.mjs';
import { SOURCES, OWN_SOUNDS } from './lib/homesoundsources.mjs';
import { buildPools, buildTakes } from './lib/homesoundstems.mjs';
import { HOMES, KINDS, MASTER_DB } from './lib/homesoundhomes.mjs';
import { renderBeds, renderShots } from './lib/homesoundmix.mjs';
import { selfSimilarity } from './lib/homesoundsim.mjs';
import { writeGame } from './lib/homesoundgame.mjs';

const OUT = process.argv[2];
// a home's day and night stretches (the game's real gaps, nothing forced in), the walk's excerpts
const STRETCH_S = 60, WALK_S = 12;
const round = (val) => +val.toFixed(1);

/**
 * Both channels' loudness, full range and as a phone's speaker plays it.
 * @param {Float64Array} left left channel
 * @param {Float64Array} right right channel
 * @returns {{full: number, phone: number}} LUFS of the mono sum
 */
function loudness(left, right) {
  const mono = left.map((val, idx) => (val + right[idx]) / 2);
  return { full: round(lufs(mono)), phone: round(lufs(phoneOf(mono))) };
}

/**
 * A home at a time: beds plus one-shots (the game's own gaps), stereo.
 * @param {object} stuff {pools, takes}
 * @param {string} home the home
 * @param {'day'|'night'} when day or night
 * @param {number} seconds the length
 * @returns {object} left, right, plays and the layer loudness
 */
function renderHome(stuff, home, when, seconds) {
  const spec = HOMES[home][when], seed = `${home}-${when}`;
  const bed = renderBeds(stuff.pools, spec.beds, seconds, seed);
  const shots = renderShots(stuff.takes, spec.shots, seconds, seed, false);
  const left = bed.map((val, idx) => val + shots.left[idx]);
  const right = bed.map((val, idx) => val + shots.right[idx]);
  return { left, right, plays: shots.plays, bed: loudness(bed, bed),
    shots: loudness(shots.left, shots.right), all: loudness(left, right),
    peak: round(peakDb(left)) };
}

/**
 * The lead-in: the game's menu click and an idling engine at their in-game level.
 * @returns {Float64Array} three seconds
 */
function leadIn() {
  const out = new Float64Array(3 * RATE), tap = gameSound('sfx/menu-tap.wav');
  const tapGain = Math.pow(10, (-7.2 + 2) / 20);
  for (let i = 0; i < tap.length; i++) out[Math.round(0.2 * RATE) + i] += tap[i] * tapGain;
  const idle = gameSound('engine/i4-M-on-0.wav');
  for (let i = Math.round(1.0 * RATE); i < out.length; i++) {
    out[i] += idle[(i - Math.round(1.0 * RATE)) % idle.length] * 0.8;
  }
  return fade(out, 0.01, 0.2);
}

/**
 * The 10 s of a stretch with the most one-shots.
 * @param {object} part the rendered home stretch
 * @returns {{left: Float64Array, right: Float64Array, from: number}} the excerpt
 */
function busiest(part) {
  let best = 1, bestCount = -1;
  for (let from = 1; from <= STRETCH_S - WALK_S - 0.5; from += 0.5) {
    const hit = part.plays.filter((ev) => ev.at >= from - 3 && ev.at < from + WALK_S - 2).length;
    if (hit > bestCount) { bestCount = hit; best = from; }
  }
  const cut = (arr) => fade(arr.slice(Math.round(best * RATE), Math.round((best + WALK_S) * RATE)), 0.4, 0.5);
  return { left: cut(part.left), right: cut(part.right), from: best };
}

/**
 * Writes the game files and sizes (22.05 kHz WAV against 44.1 kHz).
 * @param {object} stuff {pools, takes}
 * @returns {Promise<object>} per file figures
 */
async function writeCut(stuff) {
  rmSync(`${OUT}/cut/pools`, { recursive: true, force: true });
  rmSync(`${OUT}/cut/takes`, { recursive: true, force: true });
  mkdirSync(`${OUT}/cut/pools`, { recursive: true });
  mkdirSync(`${OUT}/cut/takes`, { recursive: true });
  const files = {};
  const put = (path, sig, isLoop) => {
    const game = resample(sig, RATE, GAME_RATE);
    writeFileSync(`${OUT}/cut/${path}.wav`, wavAt(game, GAME_RATE));
    files[path] = { sec: round(sig.length / RATE), lufs: round(lufs(sig)), peakDb: round(peakDb(sig)),
      wav22: 44 + game.length * 2, wav44: 44 + sig.length * 2,
      // (constant bit rate: 64 kbps at 22.05 kHz, 96 kbps at 44.1 kHz)
      mp3at22: Math.round(sig.length / RATE * 64000 / 8), mp3at44: Math.round(sig.length / RATE * 96000 / 8),
      seam: isLoop ? +seamCheck(sig).ratio.toFixed(2) : undefined };
  };
  for (const [name, clips] of Object.entries(stuff.pools)) {
    for (const [idx, clip] of clips.entries()) put(`pools/${name}-${idx + 1}-loop`, clip, true);
  }
  for (const [name, sig] of Object.entries(stuff.takes)) put(`takes/${name}`, sig, false);
  return files;
}

/**
 * A level for a take: the game row's dB plus the master (what a play at its mid level is).
 * @param {string} home the home
 * @param {'day'|'night'} when day or night
 * @param {string} kind the kind
 * @returns {number} the linear gain
 */
function gainOf(home, when, kind) {
  return Math.pow(10, (HOMES[home][when].shots[kind].db + MASTER_DB) / 20);
}

/**
 * The single sounds one after another, with a list of times: the voices at three cuts over the
 * caravan's bed, the dogs, owls, ghosts, birds home by home, and the police pass, each at its
 * level in the game.
 * @param {object} stuff {pools, takes}
 * @returns {{left: Float64Array, right: Float64Array, log: string[]}} the audio and the list
 */
function singles(stuff) {
  const items = [];
  const bed = (secs) => renderBeds(stuff.pools, HOMES.caravan.day.beds, secs, 'singles');
  for (const cut of ['voice700', 'voice', 'voice1400']) {
    const take = stuff.takes[`${cut}-1`];
    items.push({ name: `${cut === 'voice' ? 'voice1000' : cut} over the caravan day bed`, take,
      gain: gainOf('caravan', 'day', 'voice'), bed: true });
  }
  const level = (home, when, kind) => gainOf(home, when, kind);
  for (const name of Object.keys(stuff.takes).filter((key) => /^dog[AB]-/.test(key))) {
    items.push({ name, take: stuff.takes[name], gain: level('caravan', 'day', 'dog') });
  }
  for (const name of Object.keys(stuff.takes).filter((key) => /^owl[AB]-/.test(key))) {
    items.push({ name, take: stuff.takes[name], gain: level('castle', 'night', 'owlB') });
  }
  for (const name of Object.keys(stuff.takes).filter((key) => /^ghost-/.test(key))) {
    items.push({ name, take: stuff.takes[name], gain: level('castle', 'night', 'ghost') });
  }
  for (const [home, kind, prefix] of [['caravan', 'chirp', 'chirp-1'], ['semi', 'chirp', 'chirp-2'],
    ['mansion', 'song', 'song-1'], ['mansion', 'song', 'song-2']]) {
    items.push({ name: `${prefix} as at the ${home}`, take: stuff.takes[prefix],
      gain: level(home, 'day', kind) });
  }
  items.push({ name: 'police pass at the caravan', take: stuff.takes['police-1'],
    gain: level('caravan', 'day', 'police') });
  let total = 0;
  for (const item of items) total += (item.bed ? 12 : item.take.length / RATE) + 1.5;
  const left = new Float64Array(Math.ceil(total + 1) * RATE), right = new Float64Array(left.length);
  const log = [];
  let at = 0.5;
  for (const item of items) {
    const secs = item.bed ? 12 : item.take.length / RATE;
    log.push(`${at.toFixed(1)}s ${item.name}`);
    const base = item.bed ? bed(secs) : null;
    for (let i = 0; i < secs * RATE && at * RATE + i < left.length; i++) {
      const val = (base ? base[i] : 0) + (item.take[i] ?? 0) * item.gain;
      left[Math.round(at * RATE) + i] += val;
      right[Math.round(at * RATE) + i] += val;
    }
    at += secs + 1.5;
  }
  return { left, right, log };
}

/**
 * The biggest step in loudness between neighbouring 100 ms of a bed (a jump or a click shows here).
 * @param {Float64Array} sig the bed
 * @returns {number} dB
 */
function bedJump(sig) {
  const hop = Math.round(RATE * 0.1), env = [];
  for (let at = RATE; at + hop <= sig.length - RATE; at += hop) {
    let sum = 0;
    for (let i = at; i < at + hop; i++) sum += sig[i] * sig[i];
    env.push(10 * Math.log10(sum / hop + 1e-12));
  }
  let top = 0;
  for (let i = 1; i < env.length; i++) top = Math.max(top, Math.abs(env[i] - env[i - 1]));
  return round(top);
}

/** Renders everything. */
async function main() {
  mkdirSync(`${OUT}/demo3`, { recursive: true });
  const stuff = { pools: await buildPools(), takes: await buildTakes() };
  const gameIdx = process.argv.indexOf('--game');
  if (gameIdx > 0) {
    const sizes = await writeGame(stuff, process.argv[gameIdx + 1]);
    console.log(JSON.stringify(sizes, null, 1));
    if (process.argv.includes('--game-only')) return;
  }
  const files = await writeCut(stuff);
  const report = { homes: {}, selfSimilarity: {}, bedJumpDb: {}, files };
  const parts = {};
  for (const home of Object.keys(HOMES)) {
    for (const when of ['day', 'night']) {
      parts[`${home}-${when}`] = renderHome(stuff, home, when, STRETCH_S);
      const view = parts[`${home}-${when}`];
      report.homes[`${home}-${when}`] = { bed: view.bed, shots: view.shots, all: view.all, peak: view.peak,
        plays: view.plays.map((ev) => `${ev.at}s ${ev.take} ${ev.lufs}/${ev.phone} LUFS${ev.forced ? ' (forced once)' : ''}`) };
      const long = renderBeds(stuff.pools, HOMES[home][when].beds, 60, `${home}-${when}`);
      report.selfSimilarity[`${home}-${when}`] = selfSimilarity(long, RATE);
      report.bedJumpDb[`${home}-${when}`] = bedJump(long);
    }
  }
  const walkParts = [leadIn()], walkLeft = [leadIn()], walkRight = [leadIn()], walkLog = ['0s menu click and idle'];
  walkParts.length = 0;
  let at = 3;
  for (const when of ['day', 'night']) {
    for (const home of Object.keys(HOMES)) {
      const pick = busiest(parts[`${home}-${when}`]);
      walkLeft.push(pick.left); walkRight.push(pick.right);
      walkLog.push(`${at}s ${home} ${when} (from ${pick.from}s of its stretch)`);
      at += WALK_S;
    }
  }
  const cat = (arrs) => Float64Array.from(arrs.flatMap((arr) => Array.from(arr)));
  const walkL = cat(walkLeft), walkR = cat(walkRight);
  const walkSize = (await mp3Bytes(walkL, 128, walkR)).length;
  writeFileSync(`${OUT}/demo3/00-walk-through-the-homes.mp3`, await mp3Bytes(walkL, 128, walkR));
  report.walk = { log: walkLog, bytes: walkSize };
  let order = 1;
  for (const home of Object.keys(HOMES)) {
    const day = parts[`${home}-day`], night = parts[`${home}-night`], gap = new Float64Array(Math.round(0.8 * RATE));
    const left = cat([fade(day.left.slice(), 0.2, 0.8), gap, fade(night.left.slice(), 0.8, 0.5)]);
    const right = cat([fade(day.right.slice(), 0.2, 0.8), gap, fade(night.right.slice(), 0.8, 0.5)]);
    const bytes = await mp3Bytes(left, 128, right);
    writeFileSync(`${OUT}/demo3/${String(order++).padStart(2, '0')}-${home}.mp3`, bytes);
    report.homes[home + '-file-bytes'] = bytes.length;
  }
  const single = singles(stuff);
  writeFileSync(`${OUT}/demo3/08-single-sounds.mp3`, await mp3Bytes(single.left, 128, single.right));
  report.singles = single.log;
  writeFileSync(`${OUT}/cut/homes.json`, JSON.stringify({ HOMES, KINDS }, null, 1));
  writeFileSync(`${OUT}/sources.json`, JSON.stringify({ sources: SOURCES, own: OWN_SOUNDS }, null, 1));
  writeFileSync(`${OUT}/report3.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(report.homes).filter(([key]) => !key.endsWith('bytes'))
    .map(([key, val]) => [key, `bed ${val.bed.full}/${val.bed.phone} shots ${val.shots.full}/${val.shots.phone} all ${val.all.full}/${val.all.phone} pk ${val.peak}`])), null, 1));
  console.log(JSON.stringify(report.selfSimilarity));
}

await main();
