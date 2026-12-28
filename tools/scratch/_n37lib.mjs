// _n37lib.mjs - the owner's recorded laps against our AI: shared pieces. A lap, from the owner's
// tape or from our AI driving, becomes the same per-metre profile along the track: time, speed,
// the line (lateral offset from the centreline, m), steering, throttle, brake, slip, the wheels'
// places and what is under them. Measure only: nothing here changes the game.
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';

addStageLevels();
export { L };

/** The metres between two profile points. */
export const STEP_M = 1;

/**
 * Loads a level and its centreline's curvature.
 * @param {string} id the level id
 * @returns {{st: object, total: number, width: number, kappa: Float32Array, hdg: Float32Array}}
 *   the subtrack, its length, its width and the signed curvature (1/m, left positive) a metre
 */
export function prepLevel(id) {
  L.setLevel(id);
  L.clearWear();
  const st = L.LEVEL.subtrack, total = st.totalDist, count = Math.floor(total / STEP_M);
  const at = (s) => {
    // the centreline point nearest to s m along (pts are ordered by dist)
    let lo = 0, hi = st.pts.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (st.pts[mid].dist <= s) lo = mid; else hi = mid; }
    return st.pts[lo];
  };
  const hdg = new Float32Array(count + 1), unwrapped = [];
  let last = at(0).heading, sum = 0;
  for (let i = 0; i <= count; i++) {
    let h = at(i * STEP_M).heading, d = h - last;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    sum += d; last = h; unwrapped.push(sum); hdg[i] = sum;
  }
  const kappa = new Float32Array(count + 1), WINDOW = 6;
  for (let i = 0; i <= count; i++) {
    const a = Math.max(0, i - WINDOW), b = Math.min(count, i + WINDOW);
    kappa[i] = (unwrapped[b] - unwrapped[a]) / ((b - a) * STEP_M);
  }
  return { st, total, width: st.width, kappa, hdg, count };
}

/**
 * The corners of a level: stretches where the centreline turns tighter than a radius.
 * @param {object} lv prepLevel's result
 * @param {number} radius m: tighter than this is a corner
 * @returns {{from: number, to: number, apex: number, dir: number, minR: number}[]} the corners (m)
 */
export function cornersOf(lv, radius = 260) {
  const out = [];
  let open = null;
  for (let i = 0; i <= lv.count; i++) {
    const tight = Math.abs(lv.kappa[i]) > 1 / radius;
    if (tight && !open) open = { from: i, to: i, dir: Math.sign(lv.kappa[i]), peak: i };
    if (open) {
      if (tight) {
        open.to = i;
        if (Math.abs(lv.kappa[i]) > Math.abs(lv.kappa[open.peak])) open.peak = i;
      } else if (i - open.to > 25) { out.push(open); open = null; }
    }
  }
  if (open) out.push(open);
  // (corners of the same way closer than 40 m are one corner)
  const merged = [];
  for (const one of out) {
    const prev = merged[merged.length - 1];
    if (prev && one.from - prev.to < 40 && prev.dir === one.dir) {
      prev.to = one.to;
      if (Math.abs(lv.kappa[one.peak]) > Math.abs(lv.kappa[prev.peak])) prev.peak = one.peak;
    } else merged.push({ ...one });
  }
  return merged.filter((one) => one.to - one.from >= 12).map((one, index) => ({ n: index + 1,
    from: one.from * STEP_M, to: one.to * STEP_M, apex: one.peak * STEP_M, dir: one.dir,
    minR: Math.round(1 / Math.abs(lv.kappa[one.peak])) }));
}

/**
 * Turns samples (any rate) of a lap into a per-metre profile.
 * @param {object} lv prepLevel's result
 * @param {object} lap channels: t x y heading vx vy steer throttle brake (arrays, one per sample)
 * @param {object} car the car's spec (lf, lr, trackWidth)
 * @returns {object|null} the profile, or null when the lap is not a lap of the level
 */
export function profileOf(lv, lap, car) {
  const n = lap.t.length, st = lv.st, count = lv.count, half = lv.width / 2;
  const sRaw = new Float64Array(n), lat = new Float64Array(n);
  let unwrapped = 0, prev = null;
  for (let i = 0; i < n; i++) {
    const hit = querySubtrack(st, lap.x[i], lap.y[i]);
    if (!isFinite(hit.dist)) return null;
    let s = hit.trackDist;
    if (prev !== null) {
      let d = s - prev;
      if (d < -lv.total / 2) d += lv.total; else if (d > lv.total / 2) d -= lv.total;
      unwrapped += d;
    } else unwrapped = s;
    prev = s; sRaw[i] = unwrapped;
    lat[i] = (hit.side === 'left' ? 1 : -1) * hit.dist;
  }
  // (the lap runs from its first sample: s from 0 at a flying lap's start line)
  const s0 = sRaw[0];
  const prof = { n: count + 1, t: new Float32Array(count + 1), v: new Float32Array(count + 1),
    lat: new Float32Array(count + 1), steer: new Float32Array(count + 1),
    thr: new Float32Array(count + 1), brk: new Float32Array(count + 1),
    slip: new Float32Array(count + 1), off: new Float32Array(count + 1),
    ay: new Float32Array(count + 1), ax: new Float32Array(count + 1),
    edge: new Float32Array(count + 1), surf: new Array(count + 1).fill(''), hb: new Float32Array(count + 1),
    s0, total: lv.total };
  const fill = new Uint8Array(count + 1);
  // the accelerations, from the samples alone (the same way for a tape and a drive): along and across
  // the course, m/s2, over a window of 5 samples
  const hz = 1 / (lap.t[1] - lap.t[0]), W = 2;
  const accel = (i) => {
    const a = Math.max(0, i - W), b = Math.min(n - 1, i + W), dt = (b - a) / hz;
    if (dt <= 0) return [0, 0];
    const v0 = Math.hypot(lap.vx[a], lap.vy[a]), v1 = Math.hypot(lap.vx[b], lap.vy[b]);
    let dc = Math.atan2(lap.vy[b], lap.vx[b]) - Math.atan2(lap.vy[a], lap.vx[a]);
    dc = Math.atan2(Math.sin(dc), Math.cos(dc));
    return [(v1 - v0) / dt, Math.hypot(lap.vx[i], lap.vy[i]) * dc / dt];
  };
  const lf = car.lf, lr = car.lr, hw = (car.trackWidth || 1.5) / 2;
  for (let i = 0; i < n; i++) {
    const m = Math.round((sRaw[i] - s0) / STEP_M);
    if (m < 0 || m > count || fill[m]) continue;
    fill[m] = 1;
    const speed = Math.hypot(lap.vx[i], lap.vy[i]);
    [prof.ax[m], prof.ay[m]] = accel(i);
    prof.t[m] = lap.t[i]; prof.v[m] = speed; prof.lat[m] = lat[i];
    prof.steer[m] = lap.steer[i]; prof.thr[m] = lap.throttle[i]; prof.brk[m] = lap.brake[i];
    prof.hb[m] = lap.handbrake ? lap.handbrake[i] : 0;
    const course = Math.atan2(lap.vy[i], lap.vx[i]);
    let beta = course - lap.heading[i];
    beta = Math.atan2(Math.sin(beta), Math.cos(beta));
    prof.slip[m] = speed > 3 ? Math.abs(beta) : 0;
    // the wheels: furthest past the track's edge of the four, and what is under it
    const c = Math.cos(lap.heading[i]), sn = Math.sin(lap.heading[i]);
    let past = -Infinity, under = '';
    for (const [along, across] of [[lf, hw], [lf, -hw], [-lr, hw], [-lr, -hw]]) {
      const wx = lap.x[i] + c * along - sn * across, wy = lap.y[i] + sn * along + c * across;
      const wh = querySubtrack(st, wx, wy), over = wh.dist - half;
      if (over > past) { past = over; under = L.groundSurfaceAt(wx, wy).id; }
    }
    prof.edge[m] = past; prof.off[m] = past > 0 ? 1 : 0; prof.surf[m] = under;
  }
  // (a gap in the samples - a skipped metre at speed - takes its neighbour's numbers)
  for (let m = 1; m <= count; m++) if (!fill[m]) {
    for (const key of ['t', 'v', 'lat', 'steer', 'thr', 'brk', 'slip', 'off', 'edge', 'hb', 'ax', 'ay']) {
      prof[key][m] = prof[key][m - 1]; }
    prof.surf[m] = prof.surf[m - 1];
    prof.t[m] = prof.t[m - 1] + STEP_M / Math.max(1, prof.v[m]);
  }
  return prof;
}

/**
 * The time a lap takes between two distances.
 * @param {object} prof a profile
 * @param {number} from m
 * @param {number} to m
 * @returns {number} s
 */
export const timeBetween = (prof, from, to) =>
  prof.t[Math.min(prof.n - 1, Math.round(to / STEP_M))] - prof.t[Math.round(from / STEP_M)];
