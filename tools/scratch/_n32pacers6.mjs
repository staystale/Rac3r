// _n32pacers6.mjs - P6, the grid / free pacer, replayed offline against the owner's phone log,
// tuned on half the sessions and shown on the other half. Measure only.
//   node _n32pacers6.mjs <report.jsonl> <pacing.ts url> [round 1|2|3|final]
import fs from 'node:fs';

const [, , logPath, pacingPath, round = 'final'] = process.argv;
const { createFramePacer } = await import(pacingPath);
const RESYNC_MS = 250, LEARN_RATE = 0.02, EXACT_MS = 0.05;

/**
 * P6: today's grid pacer while the frames sit on whole refreshes; a free mode, the mean of the
 * recent frames paid back to the real clock a little each frame, while they do not.
 */
export function p6(opt) {
  const { count, offAway, onAway, overMs, enter, leave, mean, pay, stall } = opt;
  let interval = 1000 / 60, shown = null, mode = 'grid', away = 0, inside = 0, outside = 0;
  const recent = [], few = [];
  let clock = 0;
  const api = {
    step(now, last) {
      const raw = now - last;
      if (shown === null || raw <= 0 || raw > RESYNC_MS) {
        shown = now; recent.length = 0; few.length = 0; mode = 'grid'; inside = outside = 0;
        return Math.max(0, raw);
      }
      if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
      recent.push(raw);
      if (recent.length > count) recent.shift();
      const isStall = raw >= stall;
      if (!isStall) { few.push(raw); if (few.length > mean) few.shift(); }
      if (recent.length === count) {
        const sum = recent.reduce((total, one) => total + one, 0);
        const units = sum / interval;
        away = Math.abs(units - Math.round(units));
        const isOver = sum / count >= overMs;
        if (away > offAway && isOver) { inside++; outside = 0; } else if (away < onAway) { outside++; inside = 0; }
        else { inside = 0; outside = 0; }
      }
      const before = shown;
      if (mode === 'grid' && inside >= enter) { mode = 'free'; clock = shown; inside = 0; }
      else if (mode === 'free' && outside >= leave) { mode = 'grid'; shown = clock; outside = 0; }
      if (mode === 'free') {
        if (isStall) { clock += raw; shown = clock; return raw; }
        const average = few.reduce((total, one) => total + one, 0) / few.length;
        const owed = now - clock - average;
        const step = Math.max(0.6 * average, Math.min(1.4 * average, average + pay * owed));
        clock += step; shown = clock;
        // a long way behind the real clock: take it up (a pause, a long stall)
        if (Math.abs(now - clock) > interval * 2) { const jump = now - clock; clock = now; shown = clock; return step + jump; }
        return step;
      }
      const refreshes = Math.max(1, Math.round((now - shown) / interval));
      shown += refreshes * interval;
      const offBy = Math.abs(now - shown);
      if (offBy < EXACT_MS || offBy > interval) shown = now;
      return Math.max(0, shown - before);
    },
    get interval() { return interval; },
    get mode() { return mode; },
  };
  return api;
}

/** P4b of the first table, for the reference. */
function hybrid(count, offAt, onAt, mean) {
  let interval = 1000 / 60, shown = null, isOff = false;
  const recent = [], few = [];
  return { step(now, last) {
    const raw = now - last;
    if (shown === null || raw <= 0 || raw > RESYNC_MS) { shown = now; recent.length = 0; few.length = 0; isOff = false; return Math.max(0, raw); }
    if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
    const before = shown;
    recent.push(raw); few.push(raw);
    if (recent.length > count) recent.shift();
    if (few.length > mean) few.shift();
    if (recent.length === count) {
      const sum = recent.reduce((total, one) => total + one, 0) / interval;
      const away = Math.abs(sum - Math.round(sum));
      if (!isOff && away > offAt) isOff = true; else if (isOff && away < onAt) { isOff = false; shown = now; return Math.max(0, now - before); }
    }
    if (isOff) { const average = few.reduce((a, b) => a + b, 0) / few.length; const lag = now - shown; const step = Math.max(0, Math.min(2 * average, average + 0.25 * (lag - average))); shown += step; return step; }
    const refreshes = Math.max(1, Math.round((now - shown) / interval));
    shown += refreshes * interval;
    const offBy = Math.abs(now - shown);
    if (offBy < EXACT_MS || offBy > interval) shown = now;
    return Math.max(0, shown - before);
  }, get interval() { return interval; } };
}

const BASE = { count: 16, offAway: 0.2, onAway: 0.1, overMs: 18, enter: 3, leave: 24, mean: 4, pay: 0.1, stall: 35 };
const ROUNDS = {
  '1': { ...BASE },
  '2': { ...BASE, count: 12, offAway: 0.18, enter: 2, leave: 30, mean: 5, pay: 0.15 },
  '3': { ...BASE, count: 16, offAway: 0.2, onAway: 0.07, overMs: 18.5, enter: 3, leave: 40, mean: 6, pay: 0.1 },
  final: null,
};
const chosen = ROUNDS[round] || ROUNDS['3'];

const PACERS = {
  'today (pacing.ts)': () => createFramePacer(),
  'P4b hybrid (reference)': () => hybrid(24, 0.15, 0.08, 6),
  'SRC createFramePacer(true)': () => createFramePacer(true),
  ['P6 ' + JSON.stringify(chosen).replace(/"/g, '')]: () => p6(chosen),
};

// ---- the owner's frames, split by session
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
// (the bad minutes sit in two sessions only, so the halves are alternate blocks of 20 posts, about
// 100 s, inside every session: neither half is a drive the other has not seen the like of)
const half = new Map();
const bySession = new Map();
for (const one of posts) { if (!bySession.has(one.session)) bySession.set(one.session, []); bySession.get(one.session).push(one); }
for (const list of bySession.values()) {
  list.sort((one, two) => (one.at < two.at ? -1 : 1));
  list.forEach((one, index) => half.set(one, Math.floor(index / 20) % 2));
}
const group = (post) => post.level === 'highway' ? ((post.weather.dark > 0.3 ? 'night' : 'day') + '/'
  + (post.weather.kind === 'heavy' ? 'HEAVY' : post.weather.rain > 0.05 ? 'rain' : 'dry')) : 'other';
const quant = (list, share) => { const sorted = [...list].sort((one, two) => one - two);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] : 0; };

function replay(make, wanted, which) {
  const out = { frames: 0, doubled: 0, jump: 0, jerk: [], biggest: 0, driftWorst: 0, driftSum: 0,
    real: 0, game: 0, freeMs: 0, changes: 0, around: [] };
  for (const post of posts) {
    if (group(post) !== wanted || (which !== 'all' && half.get(post) !== which)) continue;
    const pacer = make();
    let now = 1000, last = 1000, previous = null, drift = 0, mode = 'grid', sinceChange = 99;
    const steps = [];
    for (const row of post.frames) {
      if (row[9] === 1 || row[0] <= 0 || (row.length > 51 && row[51] > 0)) { previous = null; continue; }
      now += row[0];
      const step = pacer.step(now, last);
      last = now;
      out.frames++; out.real += row[0]; out.game += step;
      drift += step - row[0];
      if (row[0] > RESYNC_MS) drift = 0;
      out.driftWorst = Math.max(out.driftWorst, Math.abs(drift)); out.driftSum += Math.abs(drift);
      if (step >= 30) out.doubled++;
      if (row[0] <= RESYNC_MS) out.biggest = Math.max(out.biggest, step);
      let jerk = null;
      if (previous !== null) { jerk = Math.abs(step - previous); out.jerk.push(jerk); if (jerk > 8) out.jump++; }
      previous = step;
      if (pacer.mode) {
        if (pacer.mode === 'free') out.freeMs += row[0];
        if (pacer.mode !== mode) { out.changes++; mode = pacer.mode; sinceChange = 0; }
      }
      if (sinceChange < 5 && jerk !== null) out.around.push(jerk);
      sinceChange++;
      steps.push(jerk);
    }
    // (the five frames before each change too)
  }
  return out;
}

const WANTED = ['night/HEAVY', 'night/rain', 'day/HEAVY', 'day/dry', 'other'];
for (const which of [0, 1]) {
  console.log(`=== sessions half ${which} (${which === 0 ? 'the half it is tuned on' : 'the OTHER half'}), round ${round}`);
  for (const wanted of WANTED) {
    console.log('--- ' + wanted);
    for (const [name, make] of Object.entries(PACERS)) {
      const r = replay(make, wanted, which);
      if (!r.frames) { console.log(name.slice(0, 44).padEnd(44), 'no frames'); continue; }
      const minutes = r.real / 60000;
      console.log(name.slice(0, 44).padEnd(44), 'n', String(r.frames).padStart(7), '| step30', (100 * r.doubled / r.frames).toFixed(2).padStart(5) + '%',
        '| jump8', (100 * r.jump / r.frames).toFixed(2).padStart(5) + '%', '| jerk p95/p99', quant(r.jerk, .95).toFixed(1) + '/' + quant(r.jerk, .99).toFixed(1),
        '| big', r.biggest.toFixed(0), '| drift', (r.driftSum / r.frames).toFixed(1) + '/' + r.driftWorst.toFixed(0), '| clock', (100 * r.game / r.real).toFixed(2) + '%',
        name.startsWith('P6') ? `| free ${(100 * r.freeMs / r.real).toFixed(0)}% of time, ${(r.changes / minutes).toFixed(1)} changes/min, jerk round a change p95/p99 ${quant(r.around, .95).toFixed(1)}/${quant(r.around, .99).toFixed(1)}` : '');
    }
  }
}
console.log('--- exact clock');
for (const [name, make] of Object.entries(PACERS)) {
  const pacer = make();
  let now = 5000, last = 5000, worst = 0, seed = 7;
  for (let index = 0; index < 20000; index++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    now += (1 + (seed % 3 === 0 ? 1 : 0) + (seed % 17 === 0 ? 1 : 0)) * 1000 / 60;
    const step = pacer.step(now, last), raw = now - last;
    last = now;
    if (index > 100) worst = Math.max(worst, Math.abs(step - raw));
  }
  const edge = make(); edge.step(100, 50);
  console.log(name.slice(0, 44).padEnd(44), 'worst |step - raw|', worst.toFixed(6), '| stamp before the last', edge.step(90, 100), '| gap 410 ms ->', edge.step(500, 90).toFixed(2));
}
