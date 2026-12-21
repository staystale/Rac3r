// _fysignal.mjs - ORIENTATION CHECK of THE TEST's signal spots (missions/testcentre.ts SIGNAL_SPOTS) on the
// ?tclayout4 layout: for each spot, the heading change of the examiner's route through the manoeuvre (screen
// degrees, + = clockwise = a right turn) against the authored side (1 right, -1 left), the distance from the
// judging place to the route's real corner / roundabout exit, and how far the route strays from the level's roads.
//   TCMAP=1 TCMISSIONS2=1 TCEXAMINER=1 TCLAYOUT4=1 node tools/scratch/_fysignal.mjs
process.env.TCMAP ??= '1'; process.env.TCMISSIONS2 ??= '1'; process.env.TCEXAMINER ??= '1'; process.env.TCLAYOUT4 ??= '1';
const T = await import('../../src/missions/testcentre.ts');
const R = await import('../../src/world/levels/tcroads.ts');
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const level = buildTestCentre();
const mission = T.TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc5');
const watch = mission.watch, legs = watch.legs;
// the route as one polyline, dense (1 m), with the step each point is in
const path = [];
legs.forEach((leg, step) => {
  for (let i = 0; i + 1 < leg.length; i++) {
    const [a, b] = [leg[i], leg[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let k = 0; k < n; k++) path.push({ x: a[0] + (b[0] - a[0]) * k / n, y: a[1] + (b[1] - a[1]) * k / n, step });
  }
});
const heading = (i, j) => Math.atan2(path[j].y - path[i].y, path[j].x - path[i].x) * 180 / Math.PI;
const wrap = (d) => ((d + 540) % 360) - 180;
const hdg = (i) => heading(Math.max(0, i - 3), Math.min(path.length - 1, i + 3));
// the road tarmac: every lane's points and the ring's
const ring = R.ringPoints();
const roadPts = [];
for (const pts of [...level.lanes.map((lane) => lane.pts), ring]) {
  for (let i = 0; i + 1 < pts.length; i++) {   // (dense: a long straight has few points)
    const n = Math.max(1, Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / 2));
    for (let k = 0; k < n; k++) roadPts.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / n, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / n]);
  }
}
let strayMax = 0, strayAt = null;
for (const p of path) {
  let best = Infinity;
  for (const q of roadPts) { const d = Math.hypot(p.x - q[0], p.y - q[1]); if (d < best) best = d; }
  if (best > strayMax) { strayMax = best; strayAt = [p.x.toFixed(0), p.y.toFixed(0)]; }
}
console.log(`route ${path.length} m; furthest from any lane/ring point: ${strayMax.toFixed(1)} m at ${strayAt} (lane centre lines, sampled every 2 m)`);
const rounds = R.BIG_ROUNDABOUTS;
const WIN = 25;
console.log('id        side  heading change   place->exit/corner   notes');
for (const spot of mission.watch.spots) {
  // the route point nearest the place within the spot's step (or the next, for a moving-off)
  let at = -1, best = Infinity;
  path.forEach((p, i) => { if (p.step < spot.step - 1 || p.step > spot.step + 1) return;
    const d = Math.hypot(p.x - spot.at[0], p.y - spot.at[1]); if (d < best) { best = d; at = i; } });
  const isRound = /ROUNDABOUT/.test(spot.what), win = isRound ? 8 : WIN;
  const a = Math.max(0, at - win), b = Math.min(path.length - 1, at + win);
  const change = wrap(hdg(b) - hdg(a));
  // the real corner: where half the turn over +-40 m is done; a roundabout exit: where the route leaves the circle
  const round = /ROUNDABOUT/.test(spot.what) ? rounds.find((r) => Math.hypot(spot.at[0] - r.at[0], spot.at[1] - r.at[1]) < r.radiusM + 8) : null;
  let real = null, note = '';
  if (round) {
    let last = -1;
    for (let i = Math.max(0, at - 80); i <= Math.min(path.length - 1, at + 80); i++) {
      if (Math.abs(Math.hypot(path[i].x - round.at[0], path[i].y - round.at[1]) - round.radiusM) <= 1.5) last = i; }
    real = last >= 0 ? path[last] : null; note = round.name;
    // the ring's own road leaves the circle where its points do: the nearest such point to the place
    let ringBest = Infinity;
    for (let i = 0; i + 1 < ring.length; i++) {
      const d0 = Math.hypot(ring[i][0] - round.at[0], ring[i][1] - round.at[1]), d1 = Math.hypot(ring[i + 1][0] - round.at[0], ring[i + 1][1] - round.at[1]);
      if (d0 <= round.radiusM + 1.5 && d1 > round.radiusM + 1.5) ringBest = Math.min(ringBest, Math.hypot(spot.at[0] - ring[i][0], spot.at[1] - ring[i][1]));
    }
    if (ringBest < 30) note += `; ring road leaves the circle ${ringBest.toFixed(1)} m from the place`;
  } else if (spot.how === 'hill' || /PULLING UP/.test(spot.what)) { real = spot.at; note = 'a stop / moving off (no turn)'; }
  else {
    const lo = Math.max(0, at - 40), hi = Math.min(path.length - 1, at + 40), total = wrap(hdg(hi) - hdg(lo));
    if (Math.abs(total) < 20) note = 'no turn: a stop';
    else for (let i = lo; i <= hi; i++) if (Math.abs(wrap(hdg(i) - hdg(lo))) >= Math.abs(total) / 2) { real = path[i]; break; }
  }
  const dist = real ? Math.hypot(spot.at[0] - real.x, spot.at[1] - real.y) : NaN;
  const turn = Math.abs(change) < 20 ? 'straight' : change > 0 ? 'right' : 'left';
  const match = Math.abs(change) < 20 ? '-' : Math.sign(change) === spot.side ? 'MATCH' : 'MISMATCH';
  console.log(`${spot.id.padEnd(9)} ${String(spot.side).padStart(3)}   ${change.toFixed(0).padStart(5)} deg ${turn.padEnd(8)} ${match.padEnd(8)} ${Number.isNaN(dist) ? '   -  ' : dist.toFixed(1).padStart(5) + ' m'}  ${note} (route ${best.toFixed(1)} m from place) ${spot.at}`);
}
