// driftprofile.mjs - builds THE OWNER'S DRIFT PROFILE of a level from his recorded runs (?driftrec
// traces: tools/drifttrace.mjs --get N --out F), as LEVEL DATA for the AI that learns from him
// (drift round 6, docs/specs/drift.md section 14). Driving numbers only: no session, no user agent.
//   node tools/driftprofile.mjs --level ebisoo --out src/world/levels/driftprofile.ts F1.json F2.json ...
//   (add --plot DIR to write the profile and the mistakes as JSON for a plotting tool)
// Finished runs make the profile (weighted by their points: the 49 counts more than the 24): per
// 2 m of the lap the owner's mean and spread of the line (lat, + left), the body slip (beta, signed),
// the speed and the throttle, the share of runs on the handbrake and his handbrake pulls. The runs
// that ended in a mistake (spin / off / reset) give the MISTAKE PATTERNS: where and how each error
// began (the state at its onset, and its growth over the next 2 s).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (name) => { const at = args.indexOf(name); return at < 0 ? null : args[at + 1]; };
const files = args.filter((arg, at) => arg.endsWith('.json') && args[at - 1] !== '--plot' && args[at - 1] !== '--out');
const LEVEL = flag('--level') || 'ebisoo', OUT = flag('--out'), PLOT = flag('--plot');
const STEP = 2;          // m between the profile's samples
const SMOOTH = 3;        // samples either side the mean and spread are smoothed over
const PULL_JOIN_M = 14;  // handbrake pulls of different runs this close are one place
const GROW_S = 2, GROW_DT = 0.25;

const runs = files.map((file) => {
  const trace = JSON.parse(readFileSync(file, 'utf8')).trace, C = Object.fromEntries(trace.cols.map((c, k) => [c, k]));
  return { trace, C, rows: trace.rows, lap: trace.lapM, start: trace.rows[0][C.s] };
});
if (!runs.length) { console.error('no trace files'); process.exit(1); }
const LAP = runs[0].lap, COUNT = Math.round(LAP / STEP);

/** @returns the run's samples resampled per run metre d (the lap's distance unwrapped from the start) */
function perMetre(run) {
  const { C, rows, lap, start } = run, dist = [];
  let off = 0, prev = rows[0][C.s];
  for (const row of rows) {
    const s = row[C.s];
    if (s - prev < -lap / 2) off += lap;
    if (s - prev > lap / 2) off -= lap;
    prev = s;
    dist.push(s + off - start);
  }
  const out = [];
  let k = 0;
  for (let d = 0; d <= Math.floor(dist[dist.length - 1]); d++) {
    while (k < dist.length - 2 && dist[k + 1] < d) k++;
    const a = rows[k], b = rows[k + 1];
    const f = dist[k + 1] === dist[k] ? 0 : Math.max(0, Math.min(1, (d - dist[k]) / (dist[k + 1] - dist[k])));
    const g = (name) => a[C[name]] + (b[C[name]] - a[C[name]]) * f;
    out.push({ d, s: (d + start) % lap, lat: g('lat'), beta: g('beta'), angle: g('angle'), speed: g('speed'),
      thr: g('throttle'), hand: Math.max(a[C.hand], b[C.hand]), steer: g('steer'), t: g('t') });
  }
  return out;
}

const done = runs.filter((run) => run.trace.end === 'finished');
const bad = runs.filter((run) => run.trace.end !== 'finished');
const weight = (run) => run.trace.points;

// ---- the profile: per 2 m of the lap, the weighted mean and spread over the finished runs ----
const chans = ['lat', 'beta', 'speed', 'thr'];
const acc = chans.map(() => Array.from({ length: COUNT }, () => ({ w: 0, m: 0, q: 0 })));
const hbW = new Float64Array(COUNT), allW = new Float64Array(COUNT);
const pulls = [];
for (const run of done) {
  const rows = perMetre(run), w = weight(run);
  // the lap's metres 0..LAP only count once: the run's last lap metres (d from 10 m on) are the flying ones
  const seen = new Set();
  for (let at = rows.length - 1; at >= 0; at--) {
    const row = rows[at], cell = Math.min(COUNT - 1, Math.floor(row.s / STEP));
    if (row.d < 12 && row.s > LAP - 14) continue;
    const key = Math.round(row.s);
    if (seen.has(key)) continue;
    seen.add(key);
    chans.forEach((name, ci) => {
      const slot = acc[ci][cell], x = row[name];
      slot.w += w; const delta = x - slot.m; slot.m += delta * w / slot.w; slot.q += w * delta * (x - slot.m);
    });
    allW[cell] += w;
    if (row.hand > 0.5) hbW[cell] += w;
  }
  // handbrake pulls: a start s (lap) and its length (s of run time)
  let on = null;
  for (const row of rows) {
    if (row.hand > 0.5 && !on) on = { s: row.s, t: row.t, w };
    if (row.hand <= 0.5 && on) { pulls.push({ s: on.s, len: row.t - on.t, w }); on = null; }
  }
}
function smoothed(ci, what) {
  const out = [];
  for (let cell = 0; cell < COUNT; cell++) {
    let sw = 0, sm = 0, sq = 0;
    for (let k = -SMOOTH; k <= SMOOTH; k++) {
      const slot = acc[ci][(cell + k + COUNT) % COUNT];
      if (!slot.w) continue;
      sw += slot.w; sm += slot.w * slot.m; sq += slot.q + slot.w * slot.m * slot.m;
    }
    const mean = sw ? sm / sw : 0, variance = sw ? Math.max(0, sq / sw - mean * mean) : 0;
    out.push(what === 'm' ? mean : Math.sqrt(variance));
  }
  return out;
}
const rnd = (arr, places) => arr.map((x) => Math.round(x * 10 ** places) / 10 ** places);
const hb = [];
for (let cell = 0; cell < COUNT; cell++) {
  let sw = 0, sh = 0;
  for (let k = -2; k <= 2; k++) { const at = (cell + k + COUNT) % COUNT; sw += allW[at]; sh += hbW[at]; }
  hb.push(sw ? sh / sw : 0);
}
// cluster the pulls into places
pulls.sort((a, b) => a.s - b.s);
const places = [];
for (const pull of pulls) {
  const last = places[places.length - 1];
  if (last && pull.s - last.sMax <= PULL_JOIN_M) { last.sMax = pull.s; last.list.push(pull); } else places.push({ sMin: pull.s, sMax: pull.s, list: [pull] });
}
const totalW = done.reduce((sum, run) => sum + weight(run), 0);
const pullPlaces = places.map((place) => {
  const w = place.list.reduce((sum, p) => sum + p.w, 0), len = place.list.reduce((sum, p) => sum + p.len * p.w, 0) / w;
  const s = place.list.reduce((sum, p) => sum + p.s * p.w, 0) / w;
  return { s: Math.round(s), len: Math.round(len * 100) / 100, share: Math.round((w / totalW) * 100) / 100 };
}).filter((place) => place.share >= 0.1);

const profile = { lapM: LAP, step: STEP, runs: done.length, points: done.map((run) => run.trace.points),
  lat: rnd(smoothed(0, 'm'), 2), latSd: rnd(smoothed(0, 's'), 2),
  beta: rnd(smoothed(1, 'm'), 3), betaSd: rnd(smoothed(1, 's'), 3),
  speed: rnd(smoothed(2, 'm'), 1), speedSd: rnd(smoothed(2, 's'), 1),
  thr: rnd(smoothed(3, 'm'), 2), hb: rnd(hb, 2), pulls: pullPlaces };

// ---- the mistakes: where and how each error began ----
const at = (arr, s) => arr[Math.max(0, Math.min(COUNT - 1, Math.round(s / STEP)))];
function mistakeOf(run) {
  const rows = perMetre(run), N = rows.length;
  // time-resampled rows (the end of the run is not at a whole metre)
  const t = run.rows.map((row) => ({ t: row[run.C.t], s: row[run.C.s], lat: row[run.C.lat], speed: row[run.C.speed],
    beta: row[run.C.beta], angle: row[run.C.angle], steer: row[run.C.steer], thr: row[run.C.throttle], hand: row[run.C.hand], yaw: row[run.C.yaw] }));
  const dev = (row) => {
    const s = row.s % LAP;
    const latZ = (row.lat - at(profile.lat, s)) / Math.max(1, at(profile.latSd, s));
    // the angle's excess over the owner's mean angle there (both as the size of the slip)
    const angX = Math.abs(row.beta) - Math.abs(at(profile.beta, s));
    const spdZ = (row.speed - at(profile.speed, s)) / Math.max(1, at(profile.speedSd, s));
    return { latZ, angX, spdZ };
  };
  // the last moment the run was inside the owner's own spread (lat 2 sd, angle 0.3 rad over) before its end
  let onset = 0;
  for (let k = t.length - 1; k >= 0; k--) {
    const d = dev(t[k]), moving = t[k].speed > 5;
    if (moving && Math.abs(d.latZ) < 1.6 && d.angX < 0.3) { onset = k; break; }
  }
  const o = t[onset], d0 = dev(o);
  const grow = [];
  for (let u = 0; u <= GROW_S + 1e-6; u += GROW_DT) {
    const k = t.findIndex((row) => row.t >= o.t + u);
    const row = t[k < 0 ? t.length - 1 : k], d = dev(row);
    grow.push({ u, dLat: +(row.lat - o.lat).toFixed(1), angle: +Math.abs(row.beta).toFixed(2), speed: +row.speed.toFixed(1), dAngX: +d.angX.toFixed(2), handbrake: row.hand > 0.5 ? 1 : 0 });
  }
  const win = t.filter((row) => row.t >= o.t && row.t <= o.t + GROW_S);
  const peakAngle = Math.max(...win.map((row) => Math.abs(row.beta)));
  const outLat = Math.max(...win.map((row) => Math.abs(row.lat - o.lat)));
  const handS = win.filter((row) => row.hand > 0.5).length * 0.1;
  const climb = (Math.abs((win[win.length - 1] ?? o).lat) - Math.abs(o.lat));
  // the kind: a handbrake held long (hand); a car that ran 3 m off its line while its slip was still
  // small (wide: no angle, the line lost); else a slide that grew past the owner's angle (angle)
  const wideAt = win.find((row) => Math.abs(row.lat - o.lat) > 3);
  let kind = 'angle';
  if (handS >= 0.8) kind = 'hand';
  else if (wideAt && Math.abs(wideAt.beta) < 0.6) kind = 'wide';
  return { end: run.trace.end, car: run.trace.car, kind, s: Math.round(o.s), speed: +o.speed.toFixed(1), speedZ: +d0.spdZ.toFixed(1),
    beta: +o.beta.toFixed(2), latZ: +d0.latZ.toFixed(1), peakAngle: +peakAngle.toFixed(2), outLat: +outLat.toFixed(1),
    handS: +handS.toFixed(1), onsetT: o.t, endT: t[t.length - 1].t, grow };
}
const mistakes = bad.map(mistakeOf);

// ---- write ----
if (PLOT) {
  mkdirSync(PLOT, { recursive: true });
  writeFileSync(`${PLOT}/profile.json`, JSON.stringify({ profile, mistakes }));
}
for (const m of mistakes) console.log(`mistake ${m.end} ${m.car} kind ${m.kind} s ${m.s} v ${m.speed} (z ${m.speedZ}) beta ${m.beta} latZ ${m.latZ} peak ${m.peakAngle} out ${m.outLat} hand ${m.handS}s onset ${m.onsetT}s end ${m.endT}s`);
console.log(`profile: ${done.length} finished runs (${profile.points.join(',')}), ${COUNT} samples of ${STEP} m, ${pullPlaces.length} handbrake places`, JSON.stringify(pullPlaces));
if (OUT) {
  const wrap = (items, indent) => {
    const lines = [];
    let line = indent;
    for (const item of items) {
      if (line.length + String(item).length > 90) { lines.push(line.trimEnd()); line = indent; }
      line += item + ', ';
    }
    lines.push(line.trimEnd());
    return lines.join('\n');
  };
  const arr = (name) => `  ${name}: [\n${wrap(profile[name], '    ')}\n  ],`;
  const mistakeData = mistakes.map((m) => ({ kind: m.kind, s: m.s, speedZ: m.speedZ, beta: m.beta, peakAngle: m.peakAngle,
    outLat: m.outLat, handS: m.handS, growS: GROW_DT, grow: m.grow.map((g) => [g.dLat, g.angle, g.speed, g.dAngX]) }));
  const text = `// world/levels/driftprofile.ts - THE OWNER'S DRIFT PROFILE of ${LEVEL} (?drift, docs/specs/drift.md
// section 14): GENERATED by tools/driftprofile.mjs from his recorded runs (driving numbers
// only). The AI tracks it with its own physics (ai/driftLearn.ts); the mistake
// patterns are how his errors began. Do not edit by hand: rebuild with the tool.
import type { DriftMistake, DriftProfile } from "../driftevent.ts";

// ${done.length} finished runs (points ${profile.points.join(', ')}), weighted by their points
export const ${LEVEL.toUpperCase()}_PROFILE: DriftProfile = {
  lapM: ${LAP}, step: ${STEP}, runs: ${done.length},
${['lat', 'latSd', 'beta', 'betaSd', 'speed', 'speedSd', 'thr', 'hb'].map(arr).join('\n')}
  pulls: [${pullPlaces.map((p) => `\n    { s: ${p.s}, len: ${p.len}, share: ${p.share} },`).join('')}\n  ],
};

// ${bad.length} mistake runs (${bad.map((run) => run.trace.end).join(", ")}): the onset and 2 s after it
export const ${LEVEL.toUpperCase()}_MISTAKES: DriftMistake[] = [\n${mistakeData.map((m) => '  {\n' + Object.entries(m).filter(([key]) => key !== 'grow').map(([key, val]) => `    ${key}: ${JSON.stringify(val)},`).join('\n') + '\n    grow: [\n' + wrap(m.grow.flat(), '      ') + '\n    ],\n  },').join('\n')}\n];
`;
  writeFileSync(OUT, text);
  console.log('wrote', OUT, (text.length / 1024).toFixed(1), 'KB');
}
