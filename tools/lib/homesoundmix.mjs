// homesoundmix.mjs - THE MIXING PLAN as code, seeded: what the game will do live (stage 2) and what
// the demo files are rendered with, so what the owner hears is what the game does.
//  BEDS: a pool of 2 to 4 seamless clips of different lengths, each looping at its own length; at
//  random moments (every 8 to 25 s) one clip fades in over 4 to 8 s while another fades out
//  (equal power), so the sum never repeats audibly.
//  ONE-SHOTS: each kind has a gap range (and sometimes clusters of quick repeats); every play
//  picks a random take (never the same twice running; a different dog now and then), a random
//  level (about 8 dB range), pitch (3 %), place left or right (a car sweeps across), and how far
//  away it is (duller, quieter, more echo).
import { RATE, fade } from './homesoundlib.mjs';
import { seededRandom } from './dsp.mjs';
import { filt, pitched, withEcho } from './homesoundrecipes.mjs';
import { KINDS, RANDOM, MASTER_DB } from './homesoundhomes.mjs';
import { lufs } from './homesoundlib.mjs';
import { phoneOf } from './homesoundrecipes.mjs';

/** s before the start the schedule is run from (so a demo starts mid-life, not at a first play). */
const WARM_UP_S = 150;

/**
 * One pool for a stretch: its clips looping at their own lengths, crossfading in turn.
 * @param {Float64Array[]} clips the pool
 * @param {number} seconds the length
 * @param {Function} rand seeded random
 * @returns {Float64Array} the bed (mono)
 */
export function renderPool(clips, seconds, rand) {
  const count = Math.round(seconds * RATE), out = new Float64Array(count), total = clips.length;
  // (each clip plays from a random place every time it fades in, so no length repeats)
  const place = clips.map((clip) => Math.floor(rand() * clip.length));
  let active = Math.floor(rand() * total), next = 8 + rand() * 14;
  const ramps = [];
  while (total > 1 && next < seconds) {
    let incoming = Math.floor(rand() * total);
    if (incoming === active) incoming = (incoming + 1) % total;
    const dur = 4 + rand() * 4;
    ramps.push({ from: Math.round(next * RATE), len: Math.round(dur * RATE), incoming, outgoing: active });
    active = incoming;
    next += dur + 8 + rand() * 17;
  }
  const gains = new Float64Array(total);
  const first = ramps.length ? ramps[0].outgoing : active;
  gains[first] = 1;
  let ramp = 0;
  for (let i = 0; i < count; i++) {
    const cur = ramps[ramp];
    if (cur && i >= cur.from) {
      const phase = Math.min(1, (i - cur.from) / cur.len) * Math.PI / 2;
      if (i === cur.from) place[cur.incoming] = Math.floor(rand() * clips[cur.incoming].length);
      gains[cur.incoming] = Math.sin(phase);
      gains[cur.outgoing] = Math.cos(phase);
      if (i - cur.from >= cur.len) ramp++;
    }
    let sum = 0;
    for (let c = 0; c < total; c++) {
      if (gains[c] > 0) {
        sum += clips[c][place[c]] * gains[c];
        place[c] = (place[c] + 1) % clips[c].length;
      }
    }
    out[i] = sum;
  }
  return out;
}

/**
 * The beds of a home at a time, summed (mono).
 * @param {Record<string, Float64Array[]>} pools the pools
 * @param {object[]} beds the home's rows {pool, db}
 * @param {number} seconds the length
 * @param {string} seed the seed text
 * @returns {Float64Array} the bed sum
 */
export function renderBeds(pools, beds, seconds, seed) {
  const rand = seededRandom(seed + '-bed'), out = new Float64Array(Math.round(seconds * RATE));
  for (const row of beds) {
    const part = renderPool(pools[row.pool], seconds, rand), gain = Math.pow(10, (row.db + MASTER_DB) / 20);
    for (let i = 0; i < out.length; i++) out[i] += part[i] * gain;
  }
  return fade(out, 1.5, 1.5);
}

/**
 * When a kind plays in a stretch: the game's gaps (some quick clusters), run from before the start.
 * @param {object} row {db, gap}
 * @param {object} kind the kind's rules
 * @param {number} seconds the stretch
 * @param {Function} rand seeded random
 * @param {boolean} forceOnce make sure it plays once in the stretch (demos only)
 * @returns {{at: number, forced: boolean}[]} play times
 */
export function scheduleKind(row, kind, seconds, rand, forceOnce) {
  const plays = [];
  let at = -WARM_UP_S + rand() * row.gap[1];
  while (at < seconds - 3) {
    if (at >= 0.5) plays.push({ at, forced: false });
    const quick = rand() < kind.cluster;
    const [lo, hi] = quick ? RANDOM.clusterGapS : row.gap;
    at += lo + rand() * (hi - lo);
  }
  if (forceOnce && !plays.length) plays.push({ at: 3 + rand() * (seconds - 14), forced: true });
  return plays;
}

/**
 * One play: a random take, level, pitch, distance and place. Mutates the stereo mix.
 * @param {object} ctx {takes, left, right, rand, last}
 * @param {string} name the kind
 * @param {object} row {db}
 * @param {number} at start, seconds
 * @param {boolean} follows a quick repeat of the one before (the same dog)
 * @returns {object} what was played
 */
export function playOne(ctx, name, row, at, follows) {
  const kind = KINDS[name], rand = ctx.rand, state = ctx.last[name] ??= { group: 0, take: {}, turn: 0 };
  if (kind.inTurn) state.group = state.turn++ % kind.groups.length;
  else if (!follows) state.group = Math.floor(rand() * kind.groups.length);
  const takes = kind.groups[state.group];
  let pick = takes[Math.floor(rand() * takes.length)];
  if (pick === state.take[state.group] && takes.length > 1) pick = takes[(takes.indexOf(pick) + 1) % takes.length];
  state.take[state.group] = pick;
  const far = kind.far[0] + rand() * (kind.far[1] - kind.far[0]);
  const rate = 1 + (rand() * 2 - 1) * RANDOM.pitch;
  const jitter = (rand() - 0.5) * RANDOM.spreadDb;
  let sig = pitched(ctx.takes[pick], rate);
  if (far > 0.02) {
    sig = filt(sig, [['lp', 14000 * (1 - 0.8 * far)], ['lp', 14000 * (1 - 0.8 * far)]]);
    sig = withEcho(sig, 0.15 + rand() * 0.2, far * 0.3, 1.2);
  }
  const gain = Math.pow(10, (row.db + MASTER_DB + jitter - far * 6) / 20);
  const heard = sig.map((val) => val * gain), loud = lufs(heard);
  const pan0 = (rand() * 2 - 1) * kind.pan, start = Math.round(at * RATE);
  const dir = rand() < 0.5 ? 1 : -1;
  for (let i = 0; i < sig.length && start + i < ctx.left.length; i++) {
    const pan = kind.sweep ? Math.max(-1, Math.min(1, dir * (i / sig.length * 2 - 1) * kind.pan)) : pan0;
    const ang = (pan + 1) * Math.PI / 4;
    ctx.left[start + i] += sig[i] * gain * Math.cos(ang);
    ctx.right[start + i] += sig[i] * gain * Math.sin(ang);
  }
  return { kind: name, take: pick, at: +at.toFixed(1), db: +(row.db + MASTER_DB + jitter - far * 6).toFixed(1),
    lufs: +loud.toFixed(1), phone: +lufs(phoneOf(heard)).toFixed(1),
    far: +far.toFixed(2), pitch: +rate.toFixed(3) };
}

/**
 * All the one-shots of a home at a time, into a stereo pair.
 * @param {Record<string, Float64Array>} takes the takes
 * @param {Record<string, object>} shots the home's rows by kind
 * @param {number} seconds the stretch
 * @param {string} seed the seed text
 * @param {boolean} forceOnce each kind heard once (demos)
 * @returns {{left: Float64Array, right: Float64Array, plays: object[]}} the mix
 */
export function renderShots(takes, shots, seconds, seed, forceOnce) {
  const count = Math.round(seconds * RATE), rand = seededRandom(seed + '-shots');
  const ctx = { takes, left: new Float64Array(count), right: new Float64Array(count), rand, last: {} };
  const plays = [];
  for (const [name, row] of Object.entries(shots)) {
    let before = -99;
    for (const play of scheduleKind(row, KINDS[name], seconds, rand, forceOnce)) {
      const follows = play.at - before < RANDOM.clusterGapS[1] + 0.1;
      plays.push({ ...playOne(ctx, name, row, play.at, follows), forced: play.forced });
      before = play.at;
    }
  }
  return { left: ctx.left, right: ctx.right, plays: plays.sort((a, b) => a.at - b.at) };
}
