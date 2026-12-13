// reshape.mjs - the road geometry behind tools/turinireshape.mjs: arc chains laid between two
// poses, spliced over a snarl of the old road, the close legs pushed apart (only inside the
// windows given), a 2 m resample, and the measures (closest leg gap, crossings, radius, moved
// road). Pure functions on [x, y] point lists.

const RAD = Math.PI / 180;

/** Cumulative distances along a polyline, m. */
export function dists(road) {
  const out = [0];
  for (let i = 1; i < road.length; i++) {
    out.push(out[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
  }
  return out;
}

/** Linear interpolation of values v (at distances d) at distance m. */
export function lerpAt(d, v, m) {
  let lo = 0, hi = d.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (d[mid] <= m) lo = mid; else hi = mid;
  }
  const t = (m - d[lo]) / (d[hi] - d[lo] || 1);
  return v[lo] + (v[hi] - v[lo]) * Math.min(1, Math.max(0, t));
}

/**
 * A chain of straights and arcs from a pose: straights s[0..n], then per bend an arc of radius r
 * and angle a (deg), turning dir (+1 right, -1 left on the screen, y south).
 */
export function chain(pose, bends, par, step = 1) {
  let x = pose.x, y = pose.y, head = pose.h;
  const pts = [[x, y]];
  const advance = (len) => {
    const count = Math.max(1, Math.ceil(len / step)), each = len / count;
    for (let k = 0; k < count; k++) {
      x += Math.cos(head) * each; y += Math.sin(head) * each; pts.push([x, y]);
    }
  };
  for (let i = 0; i < bends.length; i++) {
    advance(par.s[i]);
    const rad = par.r[i], ang = par.a[i] * RAD, count = Math.max(2, Math.ceil(rad * ang / step));
    const dh = bends[i].dir * ang / count, each = 2 * rad * Math.sin(Math.abs(dh) / 2);
    for (let k = 0; k < count; k++) {
      head += dh / 2; x += Math.cos(head) * each; y += Math.sin(head) * each; head += dh / 2;
      pts.push([x, y]);
    }
  }
  advance(par.s[bends.length]);
  return pts;
}

/** The pose (position, heading) of a road at a distance. */
export function poseAt(road, d, m) {
  let i = 0;
  while (d[i] < m) i++;
  const next = road[Math.min(road.length - 1, i + 2)], prev = road[Math.max(0, i - 2)];
  return { x: road[i][0], y: road[i][1], h: Math.atan2(next[1] - prev[1], next[0] - prev[0]) };
}

/**
 * Replaces road[a..b] (metres) by a laid chain, its end closed on the old end point, the rises
 * stretched over the new length. Returns the new road and rises (1 m points).
 */
export function spliceChain(road, rises, lay) {
  const d = dists(road), ia = d.findIndex((m) => m >= lay.a), ib = d.findIndex((m) => m >= lay.b);
  const seg = chain(poseAt(road, d, lay.a), lay.bends, lay.p, 1), cd = dists(seg);
  const end = road[ib], total = cd[cd.length - 1];
  const ex = end[0] - seg[seg.length - 1][0], ey = end[1] - seg[seg.length - 1][1];
  const laid = seg.map((p, i) => [p[0] + ex * cd[i] / total, p[1] + ey * cd[i] / total]);
  const oldD = d.slice(ia, ib + 1).map((m) => m - d[ia]), oldR = rises.slice(ia, ib + 1);
  const newR = laid.map((_, i) => lerpAt(oldD, oldR, cd[i] / total * oldD[oldD.length - 1]));
  return {
    road: [...road.slice(0, ia), ...laid, ...road.slice(ib + 1)],
    rises: [...rises.slice(0, ia), ...newR, ...rises.slice(ib + 1)],
    note: { a: lay.a, b: lay.b, oldLen: d[ib] - d[ia], newLen: total, closure: Math.hypot(ex, ey) },
  };
}

/** For every point the nearest point of another leg (road distance >= along): gap and mate. */
export function nearLeg(road, along = 30) {
  const d = dists(road), n = road.length, gap = new Array(n).fill(Infinity);
  const mate = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (Math.abs(d[i] - d[j]) < along) continue;
      const g = Math.hypot(road[i][0] - road[j][0], road[i][1] - road[j][1]);
      if (g < gap[i]) { gap[i] = g; mate[i] = j; }
    }
  }
  return { d, gap, mate };
}

/** Runs of road where another leg is under `limit` m away (runs closer than `join` m merge). */
export function closeRuns(road, limit, along = 60, join = 40) {
  const { d, gap } = nearLeg(road, along), out = [];
  let cur = null;
  for (let i = 0; i < road.length; i++) {
    if (gap[i] >= limit) continue;
    if (cur && d[i] - cur.to <= join) { cur.to = d[i]; cur.min = Math.min(cur.min, gap[i]); }
    else { cur = { from: d[i], to: d[i], min: gap[i] }; out.push(cur); }
  }
  return out;
}

/** Gaussian kernel of half-width 2*half samples (weights). */
function kernelOf(half) {
  const ker = [];
  for (let k = -half * 2; k <= half * 2; k++) ker.push(Math.exp(-0.5 * (k / half) ** 2));
  return ker;
}

/** One push step: how far each point must move away from the legs closer than gap. */
function pushOf(pos, d, gap, along) {
  const grid = new Map(), push = pos.map(() => [0, 0]);
  let worst = 0;
  pos.forEach((p, i) => {
    const key = Math.floor(p[0] / gap) + ',' + Math.floor(p[1] / gap);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(i);
  });
  for (let i = 0; i < pos.length; i++) {
    const cx = Math.floor(pos[i][0] / gap), cy = Math.floor(pos[i][1] / gap);
    for (let ax = -1; ax <= 1; ax++) {
      for (let ay = -1; ay <= 1; ay++) {
        for (const j of grid.get((cx + ax) + ',' + (cy + ay)) || []) {
          if (Math.abs(d[i] - d[j]) < along) continue;
          let dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1];
          const dd = Math.hypot(dx, dy);
          if (dd >= gap) continue;
          worst = Math.max(worst, gap - dd);
          if (dd < 1e-6) { dx = 1; dy = 0; } else { dx /= dd; dy /= dd; }
          push[i][0] += dx * (gap - dd) * 0.5; push[i][1] += dy * (gap - dd) * 0.5;
        }
      }
    }
  }
  return { push, worst };
}

/**
 * Pushes the legs of a road that are closer than `gap` apart. The push only counts where
 * weight[i] > 0 (0..1, a window around the close sections), smoothed along the road with a
 * Gaussian of sigmaM, the two ends held. Point order and count do not change.
 * @param road 1 m points
 * @param weight per point, 0..1
 * @param opts gap (m), along (m), iters, sigmaM, step
 * @returns the pushed points
 */
export function relax(road, weight, opts) {
  const { gap, along, iters, sigmaM, step } = opts;
  const n = road.length, d = dists(road), base = road.map((p) => [p[0], p[1]]);
  const half = Math.max(1, Math.round(sigmaM / (d[n - 1] / (n - 1)))), ker = kernelOf(half);
  const wt = d.map((s, i) => Math.min(1, Math.min(s, d[n - 1] - s) / 80) * weight[i]);
  let move = base.map(() => [0, 0]);
  for (let it = 0; it < iters; it++) {
    const pos = base.map((p, i) => [p[0] + move[i][0], p[1] + move[i][1]]);
    const { push, worst } = pushOf(pos, d, gap, along);
    if (worst < 0.05) break;
    const next = move.map((v, i) => [v[0] + step * push[i][0] * wt[i],
      v[1] + step * push[i][1] * wt[i]]);
    move = next.map((_, i) => {
      let sx = 0, sy = 0, sum = 0;
      for (let k = -half * 2; k <= half * 2; k++) {
        const j = Math.min(n - 1, Math.max(0, i + k)), w = ker[k + half * 2];
        sx += next[j][0] * w; sy += next[j][1] * w; sum += w;
      }
      return [sx / sum * wt[i], sy / sum * wt[i]];
    });
  }
  return base.map((p, i) => [p[0] + move[i][0], p[1] + move[i][1]]);
}

/** A 0..1 weight per point: 1 inside any [from - near, to + near], easing out over `fade` m. */
export function windowWeight(d, runs, near, fade) {
  return d.map((m) => {
    let best = 0;
    for (const run of runs) {
      const out = Math.max(run.from - near - m, m - run.to - near, 0);
      best = Math.max(best, Math.max(0, 1 - out / fade));
    }
    return best;
  });
}

/** Resamples a polyline (and a value per point) every `step` m. */
export function resample(pts, vals, step) {
  const d = dists(pts), out = [], outV = [], total = d[d.length - 1];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  for (let m = 0; m < total; m += step) {
    out.push([lerpAt(d, xs, m), lerpAt(d, ys, m)]); outV.push(lerpAt(d, vals, m));
  }
  out.push(pts[pts.length - 1]); outV.push(vals[vals.length - 1]);
  return { pts: out, vals: outV };
}

/** Number of places the road crosses itself (segments more than 20 points apart). */
export function crossings(road) {
  let count = 0;
  for (let i = 0; i < road.length - 1; i++) {
    for (let j = i + 20; j < road.length - 1; j++) {
      const [pa, pb, pc, pd] = [road[i], road[i + 1], road[j], road[j + 1]];
      const r0 = pb[0] - pa[0], r1 = pb[1] - pa[1], s0 = pd[0] - pc[0], s1 = pd[1] - pc[1];
      const den = r0 * s1 - r1 * s0;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((pc[0] - pa[0]) * s1 - (pc[1] - pa[1]) * s0) / den;
      const u = ((pc[0] - pa[0]) * r1 - (pc[1] - pa[1]) * r0) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) count++;
    }
  }
  return count;
}

/** Tightest radius of the road on 6 point chords: { r, at } (at: road m). */
export function minRadius(road, d) {
  let best = 1e9, at = 0;
  for (let k = 0; k < road.length; k += 3) {
    const pa = road[Math.max(0, k - 6)], pb = road[k], pc = road[Math.min(road.length - 1, k + 6)];
    const ab = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]), bc = Math.hypot(pb[0] - pc[0], pb[1] - pc[1]);
    const ca = Math.hypot(pc[0] - pa[0], pc[1] - pa[1]);
    const area = Math.abs((pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0])) / 2;
    const rad = area > 1e-6 ? ab * bc * ca / (4 * area) : 1e9;
    if (rad < best) { best = rad; at = d[k]; }
  }
  return { r: best, at };
}

/** Per old point: the distance to the nearest new point (every `skip`-th old point). */
export function moved(oldRoad, newRoad, skip = 2) {
  const out = [];
  for (let i = 0; i < oldRoad.length; i += skip) {
    let best = 1e18;
    for (let j = 0; j < newRoad.length; j++) {
      const dd = (newRoad[j][0] - oldRoad[i][0]) ** 2 + (newRoad[j][1] - oldRoad[i][1]) ** 2;
      if (dd < best) best = dd;
    }
    out.push({ i, m: Math.sqrt(best) });
  }
  return out;
}
