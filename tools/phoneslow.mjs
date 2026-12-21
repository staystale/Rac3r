// phoneslow.mjs - what is in the owner's phone's DROPPED frames (TODO: frame drops, 12-20).
// Reads the phone report (?report=1, src/ui/report.ts) as a STREAM, line by line, so a 300 MB log
// never sits in memory, and prints aggregated tables only: no raw rows, no queries, no URLs.
//   node tools/phoneslow.mjs <report.jsonl> [--json out.json] [--start-s N] [--since ISO] [--until ISO]
// A frame is SLOW above 25 ms (a missed 60 Hz refresh). Each race frame (menu flag 0) gets ONE
// class, the first that fits in this order (a frame's gap is paid for by the work BEFORE it, so
// the class looks at this frame and the one before):
//   stall    the gap was 250 ms or more (the app was left, the phone locked: nothing in the race)
//   fence    the report's own fence (ui/gpustat.ts) was in this frame or the one before
//   start    the first START_S seconds after the race frame run began (the load / fly-in)
//   post     the first frame after a report post (ui/report.ts posts every 300 frames)
//   warm     the frame before had texture warm-up (main.ts) of 5 ms or more
//   upload   the frame before had GPU texture uploads or mipmap builds
//   js       the frame before had our JS (sim + draw) over 12 ms: split by tiles, sim or draw
//   chain    the frame before was slow too (the second frame of a streak)
//   late     our callback began over 5 ms after its frame time (the page's main thread was busy)
//   low      none of those: the browser / GPU / frame pacing, nothing of ours explains it
// Only the frame BEFORE counts for warm, upload and js: a gap is paid for by the work ahead of it.
// This frame's own work is a result of the gap (the sim runs catch-up steps for a long gap).
// Rows are the ReportFrame fields (13), then the GPU stats' 22 (35 in all, since 11-28); older
// rows are shorter (6, 9, 12, 13): the missing flags are left off, never guessed.
// Rows since the sim clock (ui/simclock.ts, 12-21) carry SIM_PARTS more numbers on the END: the
// sim's ms by section; printSimClock tabulates them. Shorter rows have none.
// Times in the log are UTC. Runs whose median frame is 30 ms or more (iOS Low Power Mode, a hot
// phone) are left out of every table and counted on their own line.
import { createReadStream } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const SLOW_MS = 25;         // first frame this long missed first 60 Hz refresh
// a gap this long is the phone leaving the game, not a race frame
const STALL_MS = 250;
const JS_HEAVY_MS = 12;     // sim + draw over this: our JS is the frame
const WARM_MS = 5;          // texture warm-up in first frame, millis
const LATE_MS = 5;          // our callback began this late after its frame's own time
const CAPPED_MS = 30;       // first run with this median frame was capped index 30 fps all through
const MIN_LEVEL_FRAMES = 1500;   // levels with fewer race frames are not listed on their own
const FULL_ROW = 35;        // first row with the GPU stats
const LAYERS = ['ground', 'shade', 'deck', 'still', 'props', 'overhead', 'fx', 'rain', 'night',
  'blit', 'cars', 'hud'];
const SIM_AT = 35;          // the first sim-clock field in a row with it (the end of a full row)
const SIM_PARTS = ['physics', 'ai', 'aiPhysics', 'aiThink', 'aiRest', 'clamp', 'ground', 'traffic', 'contacts', 'cones', 'marks',
  'lamps', 'world', 'flow', 'stepsTotal', 'slowestStep'];
const SIM_HEAVY_MS = 6;     // a sim over this is a heavy one (the report's "sim over 6 ms")
const LAYER_AT = 20;        // the first layer's index in a full row
const CLASSES = ['stall', 'fence', 'start', 'post', 'warm', 'upload', 'js', 'chain', 'late', 'low'];
// what the frame BEFORE did, each tested for the slow rate it brings (printFactors)
const FACTORS = [
  ['tiles uploaded, none painted that frame', (prev) => prev.mipmaps > 0 && prev.tiles === 0],
  ['tiles uploaded, 1 painted', (prev) => prev.mipmaps > 0 && prev.tiles === 1],
  ['tiles uploaded, 2 or more painted', (prev) => prev.mipmaps > 0 && prev.tiles >= 2],
  ['tiles painted, none uploaded', (prev) => prev.mipmaps === 0 && prev.tiles > 0],
  ['1 tile uploaded', (prev) => prev.mipmaps === 1],
  ['2 tiles uploaded', (prev) => prev.mipmaps === 2],
  ['3 or more tiles uploaded', (prev) => prev.mipmaps >= 3],
  ['3 or more uploaded, zoom moving', (prev) => prev.mipmaps >= 3 && prev.zoomed],
  ['3 or more uploaded, zoom steady', (prev) => prev.mipmaps >= 3 && !prev.zoomed],
  ['1 ground tile painted', (prev) => prev.tiles === 1],
  ['2 ground tiles painted', (prev) => prev.tiles === 2],
  ['3 or more ground tiles painted', (prev) => prev.tiles >= 3],
  ['zoom changed (px per metre moved over 0.2 %)', (prev) => prev.zoomed],
  ['highway slide', (prev) => prev.slide > 0],
  ['sim over 6 ms', (prev) => prev.sim > 6],
  ['draw over 6 ms', (prev) => prev.draw > 6],
  ['nothing of these', (prev) => !prev.uploads && !prev.mipmaps && !prev.tiles && !prev.zoomed
    && !prev.slide && prev.sim <= 6 && prev.draw <= 6]];
const POST_FRAMES = 300;    // frames per report post (src/ui/report.ts REPORT_FRAMES)
// the time-in-race buckets, seconds: [from, to)
const TIME_BUCKETS = [[0, 3], [3, 6], [6, 10], [10, 20], [20, 40], [40, 90], [90, 1e9]];
// the previous frame's JS, ms: [from, to)
const JS_BUCKETS = [[0, 4], [4, 6], [6, 8], [8, 10], [10, 12], [12, 16], [16, 25], [25, 1e9]];
// the cohorts by the post's day (UTC): the rows before 11-28 have no GPU stats
const COHORTS = [['old', '0000', '2026-11-28'], ['11-28..12-04', '2026-11-28', '2026-12-05'],
  ['12-05..12-11', '2026-12-05', '2026-12-12'], ['12-12..12-16 (newest)', '2026-12-12', '9999']];

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : '');
const FILE = args[0];
const START_S = Number(option('--start-s') || 6);
const SINCE = option('--since');
const UNTIL = option('--until');
const JSON_OUT = option('--json');

/**
 * A fresh tally: what is counted for a run, and added up for a group of runs.
 * @returns {object} the empty tally
 */
function newTally() {
  const zeros = (count) => new Array(count).fill(0);
  return {
    frames: 0, slow: 0, workSum: 0, workFrames: 0, fences: 0, canvasWait: 0, glWait: 0,
    byClass: zeros(CLASSES.length),
    jsSub: { cascade: 0, tiles: 0, sim: 0, draw: 0, simFewSteps: 0, simManySteps: 0 },
    // frames and slow frames by seconds into the race, and by the frame before's JS
    timeFrames: zeros(TIME_BUCKETS.length), timeSlow: zeros(TIME_BUCKETS.length),
    jsFrames: zeros(JS_BUCKETS.length), jsSlow: zeros(JS_BUCKETS.length),
    // slow-frame streaks: 1, 2, 3, 4-9, 10 or more frames in a row
    streaks: zeros(5),
    // the dominant layer of the frame's JS, for heavy frames (all) and slow heavy frames
    heavyLayer: zeros(LAYERS.length), slowHeavyLayer: zeros(LAYERS.length),
    // the layers' ms summed over the frame before: normal frames, and each slow class
    layerNormal: zeros(LAYERS.length), normalCount: 0,
    layerByClass: CLASSES.map(() => zeros(LAYERS.length)),
    // the sim clock: frames, and the sections' ms summed, for all frames and for sim over 6 ms
    simFrames: zeros(2), simSums: [zeros(SIM_PARTS.length), zeros(SIM_PARTS.length)],
    // the gap of slow frames: 26-40, 41-70, 71-150, 151-249 ms
    gaps: zeros(4),
    // the frame before's flags over all frames (for the lift)
    flagAll: { tiles: 0, upload: 0, late: 0, js: 0 },
    flagSlow: { tiles: 0, upload: 0, late: 0, js: 0 },
    // by position in a full post: frames and slow frames
    posFrames: zeros(POST_FRAMES), posSlow: zeros(POST_FRAMES),
    // after a slow 'low' frame: the next gap (under 10, 10-20, 21-25, over 25 ms), and the
    // frames between one slow 'low' frame and the next (under 10, 10-60, 61-300, 301-1000, more)
    burstFrames: zeros(TIME_BUCKETS.length), burstSlow: zeros(TIME_BUCKETS.length),
    factorFrames: zeros(FACTORS.length), factorSlow: zeros(FACTORS.length), lowNext: zeros(4),
    lowSpacing: zeros(5),
    // frames by the uploads + mipmaps of the frame before (0, 1, 2, 3-5, 6+) and slow ones
    upFrames: zeros(5), upSlow: zeros(5),
  };
}

/**
 * The index of the bucket holding a value.
 * @param {number[][]} buckets the [from, to) pairs
 * @param {number} value the value
 * @returns {number} the index
 */
function bucketOf(buckets, value) {
  const found = buckets.findIndex(([from, until]) => value >= from && value < until);
  return found < 0 ? buckets.length - 1 : found;
}

/**
 * One frame's numbers, named, from a row.
 * @param {number[]} row the report frame
 * @returns {object} the frame
 */
function frameOf(row) {
  const full = row.length >= FULL_ROW;
  return {
    work: full ? row[19] : 0, canvasWait: full && row[16] >= 0 ? row[16] - row[17] : -1,
    glWait: full && row[14] >= 0 ? row[14] - row[15] : -1,
    dt: row[0], sim: row[1], draw: row[2], steps: row[3], tiles: row[4], slide: row[5] || 0,
    ppm: row[6] || 0, zoomed: false, uploads: row[7] || 0,
    mipmaps: row[8] || 0, menu: row[9] === 1, warm: row[12] || 0, full,
    fence: full && (row[14] >= 0 || row[16] >= 0), late: full ? row[18] : 0,
    js: row[1] + row[2], pos: -1,
    layers: full ? row.slice(LAYER_AT, LAYER_AT + LAYERS.length) : null,
    simParts: row.length >= SIM_AT + SIM_PARTS.length
      ? row.slice(SIM_AT, SIM_AT + SIM_PARTS.length) : null,
  };
}

/**
 * The class of a slow frame, the first that fits.
 * @param {object} cur the slow frame
 * @param {object} prev the frame before
 * @param {number} seconds seconds into this stretch of race frames
 * @returns {number} the index into CLASSES
 */
function classOf(cur, prev, seconds) {
  const test = [cur.dt >= STALL_MS, cur.fence || prev.fence, seconds < START_S, cur.pos === 0,
    prev.warm >= WARM_MS, prev.uploads + prev.mipmaps > 0, prev.js > JS_HEAVY_MS,
    prev.dt > SLOW_MS, cur.late > LATE_MS];
  const found = test.indexOf(true);
  return found < 0 ? CLASSES.length - 1 : found;
}

/**
 * The index of the layer that took the most of a frame, or -1 (no layer numbers).
 * @param {object} frame the frame
 * @returns {number} the layer index
 */
function topLayer(frame) {
  if (!frame.layers) return -1;
  let best = 0;
  frame.layers.forEach((millis, index) => { if (millis > frame.layers[best]) best = index; });
  return best;
}

/**
 * Adds a slow frame's details to the tally.
 * @param {object} tally the run's tally
 * @param {object} cur the slow frame
 * @param {object} prev the frame before
 * @param {number} klass the class index
 */
function addSlow(tally, cur, prev, klass) {
  tally.slow++;
  tally.byClass[klass]++;
  tally.gaps[cur.dt <= 40 ? 0 : cur.dt <= 70 ? 1 : cur.dt <= 150 ? 2 : 3]++;
  if (prev.tiles > 0) tally.flagSlow.tiles++;
  if (prev.uploads + prev.mipmaps > 0) tally.flagSlow.upload++;
  if (cur.late > LATE_MS) tally.flagSlow.late++;
  if (prev.js > JS_HEAVY_MS) tally.flagSlow.js++;
  if (CLASSES[klass] === 'js') addHeavy(tally, prev);
  if (prev.layers) {
    prev.layers.forEach((millis, index) => { tally.layerByClass[klass][index] += millis; });
  }
}

/**
 * Splits a JS-heavy frame before a slow one: tiles painted, else sim or draw the bigger part.
 * @param {object} tally the run's tally
 * @param {object} heavy the heavy frame (the one before the slow gap)
 */
function addHeavy(tally, heavy) {
  if (heavy.dt > SLOW_MS) tally.jsSub.cascade++;
  else if (heavy.tiles > 0) tally.jsSub.tiles++;
  else if (heavy.sim > heavy.draw) {
    tally.jsSub.sim++;
    if (heavy.steps <= 2) tally.jsSub.simFewSteps++;
    else tally.jsSub.simManySteps++;
  }
  else tally.jsSub.draw++;
  const layer = topLayer(heavy);
  if (layer >= 0) tally.slowHeavyLayer[layer]++;
}

/**
 * Adds a frame's sim clock (if the row has it) to the tally: all frames, and heavy-sim frames.
 * @param {object} tally the run's tally
 * @param {object} cur the frame
 */
function addSimParts(tally, cur) {
  if (!cur.simParts) return;
  const buckets = cur.simParts[SIM_PARTS.indexOf('stepsTotal')] > SIM_HEAVY_MS ? [0, 1] : [0];
  for (const bucket of buckets) {
    tally.simFrames[bucket]++;
    cur.simParts.forEach((millis, index) => { tally.simSums[bucket][index] += millis; });
  }
}

/**
 * Adds any frame to the tally's base rates.
 * @param {object} tally the run's tally
 * @param {object} cur the frame
 * @param {object} prev the frame before
 * @param {number} seconds seconds into the stretch
 */
function addAny(tally, cur, prev, seconds) {
  tally.frames++;
  addSimParts(tally, cur);
  if (cur.full) {
    tally.workSum += cur.work;
    tally.workFrames++;
  }
  if (cur.canvasWait > -1) {
    tally.fences++;
    tally.canvasWait += cur.canvasWait;
    tally.glWait += Math.max(0, cur.glWait);
  }
  FACTORS.forEach(([, test], index) => {
    if (test(prev)) {
      tally.factorFrames[index]++;
      if (cur.dt > SLOW_MS) tally.factorSlow[index]++;
    }
  });
  tally.timeFrames[bucketOf(TIME_BUCKETS, seconds)]++;
  tally.jsFrames[bucketOf(JS_BUCKETS, prev.js)]++;
  const moved = prev.uploads + prev.mipmaps;
  tally.upFrames[moved < 3 ? moved : moved < 6 ? 3 : 4]++;
  if (prev.mipmaps >= 3) tally.burstFrames[bucketOf(TIME_BUCKETS, seconds)]++;
  if (cur.pos >= 0) tally.posFrames[cur.pos]++;
  if (prev.tiles > 0) tally.flagAll.tiles++;
  if (moved > 0) tally.flagAll.upload++;
  if (cur.late > LATE_MS) tally.flagAll.late++;
  if (prev.js > JS_HEAVY_MS) {
    tally.flagAll.js++;
    const layer = topLayer(prev);
    if (layer >= 0) tally.heavyLayer[layer]++;
  }
  if (cur.dt <= 20 && prev.layers) {
    tally.normalCount++;
    prev.layers.forEach((millis, index) => { tally.layerNormal[index] += millis; });
  }
}

/**
 * Takes one race frame into a run's tally.
 * @param {object} run the run (tally, streak, seconds, previous frame)
 * @param {object} cur the frame
 */
function takeFrame(run, cur) {
  const prev = run.prev;
  run.prev = cur;
  if (!prev) return;
  cur.zoomed = prev.ppm > 0 && Math.abs(cur.ppm / prev.ppm - 1) > 0.002;
  const seconds = run.seconds;
  run.seconds += cur.dt / 1000;
  const tally = run.tally;
  addAny(tally, cur, prev, seconds);
  run.dts.set(cur.dt, (run.dts.get(cur.dt) || 0) + 1);
  noteLowNext(run, cur);
  if (cur.dt <= SLOW_MS) {
    endStreak(run);
    return;
  }
  tally.timeSlow[bucketOf(TIME_BUCKETS, seconds)]++;
  tally.jsSlow[bucketOf(JS_BUCKETS, prev.js)]++;
  const moved = prev.uploads + prev.mipmaps;
  tally.upSlow[moved < 3 ? moved : moved < 6 ? 3 : 4]++;
  if (prev.mipmaps >= 3) tally.burstSlow[bucketOf(TIME_BUCKETS, seconds)]++;
  if (cur.pos >= 0) tally.posSlow[cur.pos]++;
  const klass = classOf(cur, prev, seconds);
  addSlow(tally, cur, prev, klass);
  noteLow(run, klass);
  run.streak++;
}

/**
 * Tallies the gap after a slow 'low' frame, and the frames since the last one.
 * @param {object} run the run
 * @param {object} cur this frame
 */
function noteLowNext(run, cur) {
  run.sinceLow++;
  if (run.lowJustNow) {
    run.tally.lowNext[cur.dt < 10 ? 0 : cur.dt <= 20 ? 1 : cur.dt <= SLOW_MS ? 2 : 3]++;
    run.lowJustNow = false;
  }
}

/**
 * Notes a slow frame of the 'low' class: the spacing from the one before.
 * @param {object} run the run
 * @param {number} klass the class index
 */
function noteLow(run, klass) {
  if (CLASSES[klass] !== 'low') return;
  if (run.sinceLow < Infinity) {
    const gap = run.sinceLow;
    run.tally.lowSpacing[gap < 10 ? 0 : gap <= 60 ? 1 : gap <= 300 ? 2 : gap <= 1000 ? 3 : 4]++;
  }
  run.sinceLow = 0;
  run.lowJustNow = true;
}

/**
 * Closes a streak of slow frames in a row.
 * @param {object} run the run
 */
function endStreak(run) {
  const length = run.streak;
  if (length > 0) run.tally.streaks[length >= 10 ? 4 : length >= 4 ? 3 : length - 1]++;
  run.streak = 0;
}

/**
 * The median of a map of value -> count.
 * @param {Map<number, number>} counts the counts
 * @returns {number} the median
 */
function medianOf(counts) {
  const keys = [...counts.keys()].sort((first, second) => first - second);
  const total = keys.reduce((sum, key) => sum + counts.get(key), 0);
  let seen = 0;
  for (const key of keys) {
    seen += counts.get(key);
    if (seen * 2 >= total) return key;
  }
  return 0;
}

/**
 * Streams the log: one run per session and level.
 * @returns {Promise<Map<string, object>>} the runs by key
 */
async function readRuns() {
  const runs = new Map();
  const reader = createInterface({ input: createReadStream(FILE), crlfDelay: Infinity });
  for await (const line of reader) {
    if (!line) continue;
    let post;
    try { post = JSON.parse(line); } catch { continue; }
    if (!post.frames || !post.frames.length || (SINCE && post.at < SINCE)
      || (UNTIL && post.at >= UNTIL)) continue;
    const key = post.session + '|' + post.level;
    if (!runs.has(key)) runs.set(key, makeRun(post));
    const run = runs.get(key);
    const isFull = post.frames.length === POST_FRAMES;
    post.frames.forEach((row, index) => {
      const frame = frameOf(row);
      if (isFull) frame.pos = index;
      if (frame.menu) {
        endStreak(run);
        run.prev = null;
        run.seconds = 0;
        return;
      }
      takeFrame(run, frame);
    });
  }
  return runs;
}

/**
 * A new run from its first post.
 * @param {object} post the post
 * @returns {object} the run
 */
function makeRun(post) {
  const day = (post.at || '').slice(0, 10);
  const cohort = COHORTS.find(([, from, until]) => day >= from && day < until);
  return { level: post.level, day, cohort: cohort ? cohort[0] : 'old', tally: newTally(),
    prev: null,
    seconds: 0, streak: 0, dts: new Map(), sinceLow: Infinity, lowJustNow: false,
    device: deviceOf(post) };
}

/**
 * The phone as the post tells it: screen, pixel ratio, home-screen app or Safari tab, iOS.
 * @param {object} post the post
 * @returns {string} the device key
 */
function deviceOf(post) {
  const agent = post.userAgent || '';
  const system = /OS (\d+)_/.exec(agent);
  const kind = /iPad/.test(agent) ? 'iPad' : /iPhone/.test(agent) ? 'iPhone' : 'other';
  const big = Math.max(post.width || 0, post.height || 0);
  const small = Math.min(post.width || 0, post.height || 0);
  return `${kind} ${system ? 'iOS' + system[1] : ''} ${big}x${small}@${post.dpr} `
    + (post.homeScreen ? 'app' : 'tab');
}

/**
 * Adds one tally into another.
 * @param {object} into the sum
 * @param {object} from the tally to add
 */
function addTally(into, from) {
  for (const [name, value] of Object.entries(from)) {
    if (typeof value === 'number') into[name] += value;
    else if (Array.isArray(value)) addArray(into[name], value);
    else for (const sub of Object.keys(value)) into[name][sub] += value[sub];
  }
}

/**
 * Adds an array (or an array of arrays) into another.
 * @param {Array} into the sum
 * @param {Array} from the array to add
 */
function addArray(into, from) {
  from.forEach((value, index) => {
    if (Array.isArray(value)) addArray(into[index], value);
    else into[index] += value;
  });
}

/**
 * Sums the runs of a group (a cohort and / or a level) into one tally.
 * @param {object[]} runs the runs
 * @returns {object} the sum
 */
function sumRuns(runs) {
  const sum = newTally();
  for (const run of runs) addTally(sum, run.tally);
  return sum;
}

const pct = (part, whole) => (whole ? (100 * part / whole).toFixed(1) : '-');
const pct2 = (part, whole) => (whole ? (100 * part / whole).toFixed(2) : '-');

/**
 * Prints the classes table: one row per group.
 * @param {string} title the table's title
 * @param {[string, object][]} groups name and tally of each row
 */
function printClasses(title, groups) {
  console.log(`\n${title}`);
  console.log(`| group | race frames | slow | slow % | ${CLASSES.join(' | ')} |`);
  console.log(`|---|---|---|---|${CLASSES.map(() => '---').join('|')}|`);
  for (const [name, tally] of groups) {
    const cells = tally.byClass.map((count) => pct(count, tally.slow));
    console.log(`| ${name} | ${tally.frames} | ${tally.slow} | ${pct2(tally.slow, tally.frames)} | `
      + `${cells.join(' | ')} |`);
  }
  console.log('(class columns: % of that group\'s slow frames)');
}

/**
 * Prints slow share and class split by time in the race.
 * @param {string} title the title
 * @param {object} tally the tally
 */
function printTimes(title, tally) {
  console.log(`\n${title}`);
  console.log('| seconds into race | frames | slow | slow % |');
  console.log('|---|---|---|---|');
  TIME_BUCKETS.forEach(([from, until], index) => {
    const name = until > 1e8 ? `${from}+` : `${from}-${until}`;
    console.log(`| ${name} | ${tally.timeFrames[index]} | ${tally.timeSlow[index]} | `
      + `${pct2(tally.timeSlow[index], tally.timeFrames[index])} |`);
  });
}

/**
 * Prints P(slow) by the previous frame's JS ms.
 * @param {string} title the title
 * @param {object} tally the tally
 */
function printJsBuckets(title, tally) {
  console.log(`\n${title}`);
  console.log('| JS ms of the frame before (sim + draw) | frames | slow next | slow % |');
  console.log('|---|---|---|---|');
  JS_BUCKETS.forEach(([from, until], index) => {
    const name = until > 1e8 ? `${from}+` : `${from}-${until}`;
    console.log(`| ${name} | ${tally.jsFrames[index]} | ${tally.jsSlow[index]} | `
      + `${pct2(tally.jsSlow[index], tally.jsFrames[index])} |`);
  });
}

/**
 * Prints the shapes of the slow frames: gaps, streaks, flags against their base rates, the
 * JS-heavy split.
 * @param {string} title the title
 * @param {object} tally the tally
 */
function printShapes(title, tally) {
  const total = tally.slow;
  console.log(`\n${title} (${total} slow frames)`);
  const gapShares = tally.gaps.map((count) => pct(count, total)).join(' / ');
  console.log(`- gap 26-40 / 41-70 / 71-150 / 151-249 ms: ${gapShares} %`);
  const streaks = tally.streaks;
  const streakCount = streaks.reduce((sum, count) => sum + count, 0);
  console.log(`- slow streaks (${streakCount}): 1 frame / 2 / 3 / 4-9 / 10+ in a row: `
    + `${streaks.map((count) => pct(count, streakCount)).join(' / ')} % of streaks`);
  for (const name of ['tiles', 'upload', 'late', 'js']) {
    console.log(`- flag ${name}: in ${pct(tally.flagSlow[name], total)} % of slow frames, `
      + `${pct(tally.flagAll[name], tally.frames)} % of all frames`);
  }
  const sub = tally.jsSub;
  console.log(`- class js split: the heavy frame itself followed a slow gap (catch-up steps) `
    + `${sub.cascade}, else tiles painted ${sub.tiles}, else sim bigger ${sub.sim}, draw bigger `
    + `${sub.draw}; of the sim-bigger ones ${sub.simFewSteps} ran 2 steps or fewer, `
    + `${sub.simManySteps} ran 3 or more`);
  printExtras(tally);
  printFactors(tally);
}

/**
 * Prints the slow rate after each thing the frame before did.
 * @param {object} tally the tally
 */
function printFactors(tally) {
  const burst = TIME_BUCKETS.map(([from, until], index) =>
    `${from}-${until > 1e8 ? 'end' : until} s: `
    + `${tally.burstFrames[index]} (${tally.burstSlow[index]} slow)`);
  console.log(`- frames after 3+ tiles uploaded, by seconds into the race: ${burst.join(', ')}`);
  console.log('- slow % after a frame that had (frames, slow %):');
  FACTORS.forEach(([name], index) => {
    console.log(`    ${name}: ${tally.factorFrames[index]}, ${pct2(tally.factorSlow[index],
      tally.factorFrames[index])}`);
  });
}

/**
 * Prints the position-in-post, upload-count and 'low' frame numbers.
 * @param {object} tally the tally
 */
function printExtras(tally) {
  const total = (list) => list.reduce((sum, count) => sum + count, 0);
  const slowAt = (from, until) => total(tally.posSlow.slice(from, until));
  const framesAt = (from, until) => total(tally.posFrames.slice(from, until));
  const spots = [[0, 1], [1, 2], [2, 3], [3, 10], [10, 150], [150, 290], [290, 300]];
  console.log('- slow % by frame position in a 300-frame post: ' + spots.map(([from, until]) => {
    return `${from}${until - from > 1 ? '-' + (until - 1) : ''}: ${pct2(slowAt(from, until),
      framesAt(from, until))}`;
  }).join(', '));
  const names = ['0', '1', '2', '3-5', '6+'];
  console.log('- slow % by uploads + mipmaps in the frame before: ' + names.map((name, index) => {
    const slowShare = pct2(tally.upSlow[index], tally.upFrames[index]);
    return `${name}: ${slowShare} (${tally.upFrames[index]})`;
  }).join(', '));
  const next = tally.lowNext, near = next.reduce((sum, count) => sum + count, 0);
  console.log(`- after a slow 'low' frame the next gap is under 10 / 10-20 / 21-25 / over 25 ms: `
    + `${next.map((count) => pct(count, near)).join(' / ')} %`);
  const space = tally.lowSpacing, lows = space.reduce((sum, count) => sum + count, 0);
  console.log(`- frames between slow 'low' frames: under 10 / 10-60 / 61-300 / 301-1000 / more: `
    + `${space.map((count) => pct(count, lows)).join(' / ')} %`);
}

/**
 * Prints the layers' mean ms in the frame before a slow frame, by class, against normal frames.
 * @param {string} title the title
 * @param {object} tally the tally
 */
function printLayers(title, tally) {
  console.log(`\n${title}`);
  console.log(`| frame before | n | ${LAYERS.join(' | ')} |`);
  console.log(`|---|---|${LAYERS.map(() => '---').join('|')}|`);
  const normal = tally.layerNormal.map((sum) => (sum / (tally.normalCount || 1)).toFixed(2));
  console.log(`| normal frames (gap 20 ms or less) | ${tally.normalCount} | `
    + `${normal.join(' | ')} |`);
  CLASSES.forEach((name, klass) => {
    const count = tally.byClass[klass];
    if (!count || name === 'stall' || name === 'fence') return;
    const mean = tally.layerByClass[klass].map((sum) => (sum / count).toFixed(2));
    console.log(`| before a slow '${name}' frame | ${count} | ${mean.join(' | ')} |`);
  });
  const dominant = LAYERS.map((name, index) => `${name} ${tally.slowHeavyLayer[index]}/`
    + `${tally.heavyLayer[index]}`);
  console.log(`- biggest layer of heavy-JS frames (slow / all heavy): ${dominant.join(', ')}`);
}

/**
 * Prints the sim clock: the sections' mean ms over all frames and over frames whose steps took
 * over SIM_HEAVY_MS together (rows with the clock only).
 * @param {string} title the title
 * @param {object} tally the tally
 */
function printSimClock(title, tally) {
  console.log(`\n${title}`);
  if (!tally.simFrames[0]) {
    console.log('(no rows with the sim clock)');
    return;
  }
  console.log(`| frames | n | ${SIM_PARTS.join(' | ')} |`);
  console.log(`|---|---|${SIM_PARTS.map(() => '---').join('|')}|`);
  ['all frames', `sim steps over ${SIM_HEAVY_MS} ms`].forEach((name, bucket) => {
    const mean = tally.simSums[bucket].map((sum) => (sum / (tally.simFrames[bucket] || 1))
      .toFixed(2));
    console.log(`| ${name} | ${tally.simFrames[bucket]} | ${mean.join(' | ')} |`);
  });
  console.log('(ai holds aiPhysics, aiThink, aiRest (injury, joker, stuck); ground = applyGround, in physics and ai; clamp (cars against the fence, barriers, solids) '
    + 'sits in physics and ai; lamps = police, lamps, flashes, roof flaps; what no other '
    + 'section holds is stepsTotal less them; slowestStep is the frame\'s slowest single step)');
}

/**
 * Splits the runs: capped ones are counted and left out.
 * @param {Map<string, object>} runs the runs
 * @returns {{kept: object[], capped: object[]}} the runs kept and the capped ones
 */
function splitCapped(runs) {
  const kept = [], capped = [];
  for (const run of runs.values()) {
    if (run.tally.frames < 60) continue;
    (medianOf(run.dts) >= CAPPED_MS ? capped : kept).push(run);
  }
  return { kept, capped };
}

/** Prints everything for the chosen runs. */
async function main() {
  if (!FILE) {
    console.log('usage: node tools/phoneslow.mjs <report.jsonl> [--json out.json] [--start-s N]');
    process.exit(1);
  }
  const { kept, capped } = splitCapped(await readRuns());
  const frames = kept.reduce((sum, run) => sum + run.tally.frames, 0);
  console.log(`runs kept ${kept.length} (${frames} race frames), capped at 30 fps left out: `
    + `${capped.length} (${sumRuns(capped).frames} frames); thresholds: slow > ${SLOW_MS} ms, `
    + `JS heavy > ${JS_HEAVY_MS} ms, start window ${START_S} s`);
  const groups = COHORTS.map(([name]) => [name,
    sumRuns(kept.filter((run) => run.cohort === name))]);
  const full = kept.filter((run) => run.cohort !== 'old');
  groups.push(['ALL with GPU stats (11-28 on)', sumRuns(full)]);
  printClasses('CLASSES by cohort', groups);
  printLevels(full);
  printGpuByLevel('GPU WAIT AND WORK per level, 11-28 on, by low-class rate', full);
  printOldAndNew(kept);
  printDays(full);
  printDevices(full);
  printWorstRuns(full);
  const newest = sumRuns(kept.filter((run) => run.cohort === COHORTS[3][0]));
  const everything = sumRuns(full);
  for (const [name, tally] of [['ALL 11-28 on', everything], ['NEWEST 12-12 on', newest]]) {
    printTimes(`SLOW by time in the race, ${name}`, tally);
    printJsBuckets(`SLOW by the frame before's JS, ${name}`, tally);
    printShapes(`SHAPES, ${name}`, tally);
    printLayers(`LAYERS, ${name}`, tally);
    printSimClock(`SIM CLOCK, ${name}`, tally);
  }
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ groups }, null, 1));
}

/**
 * The share of a tally's frames in the 'low' class.
 * @param {object} tally the tally
 * @param {number} lowAt the class index
 * @returns {number} the share
 */
function lowRate(tally, lowAt) {
  return tally.byClass[lowAt] / (tally.frames || 1);
}

/**
 * Prints per level what the GPU waits and our work look like next to the 'low' class.
 * @param {string} title the title
 * @param {object[]} full the kept runs
 */
function printGpuByLevel(title, full) {
  const byLevel = new Map();
  for (const run of full) {
    if (!byLevel.has(run.level)) byLevel.set(run.level, []);
    byLevel.get(run.level).push(run);
  }
  const lowAt = CLASSES.indexOf('low');
  const rows = [...byLevel].map(([name, list]) => [name, sumRuns(list)])
    .filter(([, tally]) => tally.frames > MIN_LEVEL_FRAMES)
    .sort((first, second) => lowRate(second[1], lowAt) - lowRate(first[1], lowAt));
  console.log(`\n${title}`);
  console.log('| level | race frames | low % of frames | work ms mean | canvas fence wait ms mean '
    + '| GL fence wait ms mean | fences |');
  console.log('|---|---|---|---|---|---|---|');
  for (const [name, tally] of rows) {
    console.log(`| ${name} | ${tally.frames} | ${pct2(tally.byClass[lowAt], tally.frames)} | `
      + `${(tally.workSum / (tally.workFrames || 1)).toFixed(1)} | `
      + `${(tally.canvasWait / (tally.fences || 1)).toFixed(2)} | `
      + `${(tally.glWait / (tally.fences || 1)).toFixed(2)} | ${tally.fences} |`);
  }
}

/**
 * Prints the slow share of the levels over ALL the data against the 11-28-on data only (the old
 * rows have no GPU stats, but their frame gaps count).
 * @param {object[]} kept the kept runs
 */
function printOldAndNew(kept) {
  const names = [...new Set(kept.map((run) => run.level))];
  console.log('\nSLOW % per level: all data (10-15 on) / 11-28 on only');
  const rows = names.map((name) => {
    const all = sumRuns(kept.filter((run) => run.level === name));
    const late = sumRuns(kept.filter((run) => run.level === name && run.cohort !== 'old'));
    return [name, all, late];
  }).filter(([, all]) => all.frames > MIN_LEVEL_FRAMES)
    .sort((first, second) => second[1].slow / second[1].frames - first[1].slow / first[1].frames);
  for (const [name, all, late] of rows) {
    console.log(`- ${name}: ${pct2(all.slow, all.frames)} (${all.frames} frames) / `
      + `${pct2(late.slow, late.frames)} (${late.frames})`);
  }
}

/**
 * Prints the slow and 'low' share by day, and by session order within a day's long runs.
 * @param {object[]} full the kept runs
 */
function printDays(full) {
  const days = [...new Set(full.map((run) => run.day))].sort();
  const lowAt = CLASSES.indexOf('low');
  console.log('\nDAYS (11-28 on)');
  console.log('| day | runs | race frames | slow % | low % of frames | js class % of frames |');
  console.log('|---|---|---|---|---|---|');
  const jsAt = CLASSES.indexOf('js');
  for (const day of days) {
    const sum = sumRuns(full.filter((run) => run.day === day));
    console.log(`| ${day} | ${full.filter((run) => run.day === day).length} | ${sum.frames} | `
      + `${pct2(sum.slow, sum.frames)} | ${pct2(sum.byClass[lowAt], sum.frames)} | `
      + `${pct2(sum.byClass[jsAt], sum.frames)} |`);
  }
}

/**
 * Prints the phones in the data: runs and race frames of each.
 * @param {object[]} full the kept runs with GPU stats
 */
function printDevices(full) {
  const counts = new Map();
  for (const run of full) {
    const entry = counts.get(run.device) || [0, 0];
    counts.set(run.device, [entry[0] + 1, entry[1] + run.tally.frames]);
  }
  console.log('\nDEVICES (11-28 on): ' + [...counts].filter(([, entry]) => entry[1] > 5000)
    .map(([name, entry]) => `${name}: ${entry[0]} runs, ${entry[1]} frames`).join('; '));
}

/**
 * Prints the spread of slow % over runs, and the worst runs.
 * @param {object[]} full the kept runs with GPU stats
 */
function printWorstRuns(full) {
  const long = full.filter((run) => run.tally.frames >= 3000);
  const rate = (run) => run.tally.slow / run.tally.frames;
  const sorted = [...long].sort((first, second) => rate(first) - rate(second));
  const index = (share) => pct2(sorted[Math.floor(sorted.length * share)].tally.slow,
    sorted[Math.floor(sorted.length * share)].tally.frames);
  console.log(`\nRUNS of 3000+ race frames (${long.length}): slow % at the 10th / 50th / 90th / `
    + `99th percentile: ${index(0.1)} / ${index(0.5)} / ${index(0.9)} / ${index(0.99)}`);
  const total = sumRuns(long).slow;
  const worst = sorted.slice(-5).reduce((sum, run) => sum + run.tally.slow, 0);
  console.log(`the 5 worst runs hold ${pct(worst, total)} % of the slow frames`);
  console.log('| level | day | device | race frames | slow % | classes % (' + CLASSES.join(' ')
    + ') |');
  console.log('|---|---|---|---|---|---|');
  for (const run of sorted.slice(-12).reverse()) {
    const tally = run.tally;
    console.log(`| ${run.level} | ${run.day} | ${run.device} | ${tally.frames} | `
      + `${pct2(tally.slow, tally.frames)} | ${tally.byClass.map((count) => pct(count, tally.slow))
        .join(' ')} |`);
  }
}

/**
 * Prints, for levels with 15 or more slow frames of the 'js' class, what the heavy frame was.
 * @param {[string, object, number][]} rows level, tally, runs
 */
function printJsLevels(rows) {
  const jsAt = CLASSES.indexOf('js');
  console.log('\nJS-CLASS slow frames per level: catch-up after a slow gap / tiles / sim / draw; '
    + 'biggest layer');
  for (const [name, tally] of rows) {
    if (tally.byClass[jsAt] < 15) continue;
    const sub = tally.jsSub;
    const layers = LAYERS.map((layer, index) => [layer, tally.slowHeavyLayer[index]])
      .filter(([, count]) => count > 0).sort((first, second) => second[1] - first[1])
      .slice(0, 3).map(([layer, count]) => `${layer} ${count}`).join(', ');
    console.log(`- ${name}: ${tally.byClass[jsAt]} frames: ${sub.cascade} / ${sub.tiles} / `
      + `${sub.sim} / ${sub.draw}; ${layers}`);
  }
}

/**
 * Prints, per class, on how many of the listed levels it is a tenth or more of the slow frames.
 * @param {[string, object, number][]} rows level, tally, runs
 */
function printRepeats(rows) {
  console.log(`\nREPEATS: levels (of ${rows.length} listed) where a class is 10 % or more of `
    + 'the level\'s slow frames, and where it is 5 % or more');
  CLASSES.forEach((name, index) => {
    const tenth = rows.filter(([, tally]) => tally.byClass[index] * 10 >= tally.slow).length;
    const twentieth = rows.filter(([, tally]) => tally.byClass[index] * 20 >= tally.slow).length;
    console.log(`- ${name}: ${tenth} levels at 10 %, ${twentieth} at 5 %`);
  });
}

/**
 * Prints the per-level classes (levels with enough race frames), all weeks with GPU stats, and
 * the newest weeks.
 * @param {object[]} full the kept runs with GPU stats
 */
function printLevels(full) {
  const byLevel = new Map();
  for (const run of full) {
    if (!byLevel.has(run.level)) byLevel.set(run.level, []);
    byLevel.get(run.level).push(run);
  }
  const rows = [...byLevel].map(([name, list]) => [name, sumRuns(list), list.length])
    .filter(([, tally]) => tally.frames > MIN_LEVEL_FRAMES)
    .sort((first, second) => second[1].slow / second[1].frames - first[1].slow / first[1].frames);
  printRepeats(rows);
  printJsLevels(rows);
  printClasses(`CLASSES per level, 11-28 on (levels over ${MIN_LEVEL_FRAMES} race frames)`,
    rows.map(([name, tally, runs]) => [`${name} (${runs} runs)`, tally]));
  const newest = rows.map(([name, , ]) => [name, sumRuns(byLevel.get(name)
    .filter((run) => run.cohort === COHORTS[3][0]))]).filter(([, tally]) => tally.frames > 600);
  printClasses('CLASSES per level, NEWEST 12-12 on (over 600 race frames)', newest);
}

main().then(() => process.exit(0));
