// _n32pacers.mjs - frame pacers replayed offline against the owner's real frame times (the phone
// report log) and against exact clocks. Today's pacer is src/game/pacing.ts itself. Measure only.
//   node _n32pacers.mjs <report.jsonl> <path to pacing.ts>
import fs from 'node:fs';

const [, , logPath, pacingPath] = process.argv;
const { createFramePacer } = await import(pacingPath);

const RESYNC_MS = 250, LEARN_RATE = 0.02, EXACT_MS = 0.05;

/** Today's rules with a settable resync distance (share of a refresh): P3. */
function sooner(share) {
  let interval = 1000 / 60, shown = null;
  return { step(now, last) {
    const raw = now - last;
    if (shown === null || raw <= 0 || raw > RESYNC_MS) { shown = now; return Math.max(0, raw); }
    if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
    const before = shown, refreshes = Math.max(1, Math.round((now - shown) / interval));
    shown += refreshes * interval;
    const offBy = Math.abs(now - shown);
    if (offBy < EXACT_MS || offBy > interval * share) shown = now;
    return Math.max(0, shown - before);
  }, get interval() { return interval; } };
}

/**
 * P2: today's rules while the last frames sum to whole refreshes (a screen holding its rate);
 * real time while they do not (a screen showing at a rate of its own).
 */
function regime(count, offAt, onAt) {
  let interval = 1000 / 60, shown = null, isOff = false;
  const recent = [];
  return { step(now, last) {
    const raw = now - last;
    if (shown === null || raw <= 0 || raw > RESYNC_MS) {
      shown = now; recent.length = 0; return Math.max(0, raw);
    }
    if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
    recent.push(raw);
    if (recent.length > count) recent.shift();
    if (recent.length === count) {
      const sum = recent.reduce((total, one) => total + one, 0) / interval;
      const away = Math.abs(sum - Math.round(sum));
      if (!isOff && away > offAt) isOff = true; else if (isOff && away < onAt) isOff = false;
    }
    if (isOff) { const before = shown; shown = now; return Math.max(0, now - before); }
    const before = shown, refreshes = Math.max(1, Math.round((now - shown) / interval));
    shown += refreshes * interval;
    const offBy = Math.abs(now - shown);
    if (offBy < EXACT_MS || offBy > interval) shown = now;
    return Math.max(0, shown - before);
  }, get interval() { return interval; } };
}

/** P1: the real time, eased: the step follows the frames' mean of the last few (no refresh grid). */
function smoothed(count) {
  let shown = null, interval = 1000 / 60;
  const recent = [];
  return { step(now, last) {
    const raw = now - last;
    if (shown === null || raw <= 0 || raw > RESYNC_MS) { shown = now; recent.length = 0; return Math.max(0, raw); }
    recent.push(raw);
    if (recent.length > count) recent.shift();
    const mean = recent.reduce((total, one) => total + one, 0) / recent.length;
    // the game clock follows the real one: the step is the mean, pulled by what it lags
    const lag = now - shown, step = Math.max(0, Math.min(2 * mean, mean + 0.25 * (lag - mean)));
    shown += step;
    return step;
  }, get interval() { return interval; } };
}

/**
 * P4: today's rules while the last frames sum to whole refreshes (a screen holding its rate); when
 * they stop doing so (a screen showing at a rate of its own) the game's step is the mean of the
 * last few frames, pulled to the real clock. Back on the grid it is anchored at the real time.
 */
function hybrid(count, offAt, onAt, mean, hold = 1) {
  let interval = 1000 / 60, shown = null, isOff = false, beyond = 0;
  const recent = [], few = [];
  return { step(now, last) {
    const raw = now - last;
    if (shown === null || raw <= 0 || raw > RESYNC_MS) {
      shown = now; recent.length = 0; few.length = 0; isOff = false; return Math.max(0, raw);
    }
    if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
    const before = shown;
    recent.push(raw); few.push(raw);
    if (recent.length > count) recent.shift();
    if (few.length > mean) few.shift();
    if (recent.length === count) {
      const sum = recent.reduce((total, one) => total + one, 0) / interval;
      const away = Math.abs(sum - Math.round(sum));
      beyond = away > offAt ? beyond + 1 : 0;
      if (!isOff && beyond >= hold) isOff = true; else if (isOff && away < onAt) { isOff = false; shown = now; return Math.max(0, now - before); }
    }
    if (isOff) {
      const average = few.reduce((total, one) => total + one, 0) / few.length;
      const lag = now - shown;
      const step = Math.max(0, Math.min(2 * average, average + 0.25 * (lag - average)));
      shown += step;
      return step;
    }
    const refreshes = Math.max(1, Math.round((now - shown) / interval));
    shown += refreshes * interval;
    const offBy = Math.abs(now - shown);
    if (offBy < EXACT_MS || offBy > interval) shown = now;
    return Math.max(0, shown - before);
  }, get interval() { return interval; } };
}

const PACERS = {
  'today (pacing.ts)': () => createFramePacer(),
  'P1 smoothed real time (mean of 6)': () => smoothed(6),
  'P2 regime switch, raw in the off state (10)': () => regime(10, 0.22, 0.12),
  'P4a hybrid (16 frames, off .20 on .10, mean 4)': () => hybrid(16, 0.20, 0.10, 4),
  'P4b hybrid (24 frames, off .15 on .08, mean 6)': () => hybrid(24, 0.15, 0.08, 6),
  'P4c hybrid (12 frames, off .25 on .12, mean 4)': () => hybrid(12, 0.25, 0.12, 4),
  'P4d hybrid (16 frames, off .20 on .10, mean 8)': () => hybrid(16, 0.20, 0.10, 8),
  'P5a hybrid (16 fr, off .25 on .10, 8 in a row, mean 4)': () => hybrid(16, 0.25, 0.10, 4, 8),
  'P5b hybrid (30 fr, off .20 on .10, 8 in a row, mean 4)': () => hybrid(30, 0.20, 0.10, 4, 8),
  'P5c hybrid (30 fr, off .15 on .08, 15 in a row, mean 4)': () => hybrid(30, 0.15, 0.08, 4, 15),
};

// ---- the owner's frames
const size = fs.statSync(logPath).size, take = Math.min(size, 260e6);
const fd = fs.openSync(logPath, 'r'), buf = Buffer.alloc(take);
fs.readSync(fd, buf, 0, take, size - take);
const posts = [];
for (const line of buf.toString('utf8').split('\n').slice(1)) {
  if (!line) continue;
  try {
    const one = JSON.parse(line);
    if (/iPhone/.test(one.userAgent || '') && Array.isArray(one.frames) && one.frames.length >= 200
      && one.level !== 'storyhub') posts.push(one);
  } catch { /* a torn line */ }
}
const group = (post) => post.level === 'highway' ? ((post.weather.dark > 0.3 ? 'night' : 'day') + '/'
  + (post.weather.kind === 'heavy' ? 'HEAVY' : post.weather.rain > 0.05 ? 'rain' : 'dry')) : 'other';
const quant = (list, share) => { const sorted = [...list].sort((one, two) => one - two);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]; };

function replay(make, wanted) {
  const out = { frames: 0, doubled: 0, jump: 0, jerk: [], biggest: 0, driftWorst: 0, driftSum: 0, real: 0,
    game: 0, evenSum: 0 };
  for (const post of posts) {
    if (group(post) !== wanted) continue;
    const pacer = make();
    let now = 1000, last = 1000, previous = null, drift = 0;
    for (const row of post.frames) {
      if (row[9] === 1 || row[0] <= 0 || (row.length > 51 && row[51] > 0)) { previous = null; continue; }
      now += row[0];
      const step = pacer.step(now, last);
      last = now;
      out.frames++; out.real += row[0]; out.game += step;
      drift += step - row[0];
      if (Math.abs(row[0]) > RESYNC_MS) drift = 0;
      out.driftWorst = Math.max(out.driftWorst, Math.abs(drift)); out.driftSum += Math.abs(drift);
      if (step >= 30) out.doubled++;
      if (row[0] <= RESYNC_MS) out.biggest = Math.max(out.biggest, step);
      if (previous !== null) { const jerk = Math.abs(step - previous); out.jerk.push(jerk); if (jerk > 8) out.jump++; }
      previous = step;
    }
  }
  return out;
}

const WANTED = ['night/HEAVY', 'night/rain', 'day/HEAVY', 'day/dry', 'other'];
console.log('replay of the phone log: per group and pacer. step>=30 = frames whose game step is 30 ms or '
  + 'more; jump = frames whose step differs >8 ms from the last; jerk = |step - last step|; biggest = '
  + 'largest single step; drift = game time minus real time (ms; mean and worst over frames); '
  + 'clock = total game time / total real time');
for (const wanted of WANTED) {
  console.log('--- ' + wanted);
  for (const [name, make] of Object.entries(PACERS)) {
    const r = replay(make, wanted);
    console.log(name.padEnd(50), 'frames', String(r.frames).padStart(8), '| step>=30', (100 * r.doubled / r.frames).toFixed(2).padStart(6) + '%',
      '| jump>8', (100 * r.jump / r.frames).toFixed(2).padStart(6) + '%', '| jerk p95/p99', quant(r.jerk, .95).toFixed(1) + '/' + quant(r.jerk, .99).toFixed(1),
      '| biggest', r.biggest.toFixed(1).padStart(6), '| drift mean/worst', (r.driftSum / r.frames).toFixed(1) + '/' + r.driftWorst.toFixed(0),
      '| clock', (100 * r.game / r.real).toFixed(2) + '%');
  }
}

// ---- an exact clock: every pacer must give the raw times (exact multiples of a refresh)
console.log('--- exact clock: stamps on whole refreshes (16.6667 ms x 1, 2, 3 at random) and the deterministic tools');
for (const [name, make] of Object.entries(PACERS)) {
  const pacer = make();
  let now = 5000, last = 5000, worst = 0, count = 0;
  let seed = 7;
  for (let index = 0; index < 20000; index++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const refreshes = 1 + (seed % 3 === 0 ? 1 : 0) + (seed % 17 === 0 ? 1 : 0);
    now += refreshes * 1000 / 60;
    const step = pacer.step(now, last), raw = now - last;
    last = now;
    if (index > 100) { worst = Math.max(worst, Math.abs(step - raw)); count++; }
  }
  // (a first frame, a backwards stamp and a gap over 250 ms)
  const edge = make(); edge.step(100, 50);
  const back = edge.step(90, 100), gap = edge.step(500, 90);
  console.log(name.padEnd(50), 'exact stamps: worst |step - raw|', worst.toFixed(6), 'ms over', count, 'frames | stamp before the last:', back, '| gap 410 ms ->', gap.toFixed(2));
}
