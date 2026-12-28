// _n37kerbs.mjs - (A) WHAT IS UNDER HIS WHEELS at a corner: for the owner's best lap, every wheel
// of every sample in the corner's stretch: how far past the road's edge, what ground, how wide the
// kerb is there, how far beyond the kerb. (B) THE KERBS OF THE WHOLE TRACK SET a driver could use:
// each curved kerb, whether it is flat (height), and what lies behind its outer edge: barrier,
// tyre stack, solid prop, loose or wet ground, a drop.
//   node _n37kerbs.mjs under <owner json> <context substring> <corner numbers, comma>
//   node _n37kerbs.mjs inventory
import fs from 'node:fs';
import { makeCar } from '../../src/vehicle.ts';
import { L, prepLevel, cornersOf } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';
import { LAP_METRES } from '../../src/world/levels/laplengths.ts';

const mode = process.argv[2];
const fx = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '-');

if (mode === 'under') {
  const [, , , ownerFile, filter, list] = process.argv;
  const owner = JSON.parse(fs.readFileSync(ownerFile, 'utf8'));
  const dir = '';
  for (const number of list.split(',').map(Number)) {
    const row = owner.filter((r) => `${r.level}_${r.car}`.includes(filter) && r.flying).sort((a, b) => a.time - b.time)[0];
    const lv = prepLevel(row.level), st = lv.st, half = lv.width / 2;
    const corner = cornersOf(lv).find((c) => c.n === number);
    L.setLevel(row.level);
    const spec = makeCar(row.car).spec, hw = (spec.trackWidth || 1.5) / 2;
    // the lap's samples again from its own file
    const file = fs.readdirSync('C:/Users/billj/work/ownerlaps').find((n) => n.includes(row.file.split('_').slice(-1)[0]));
    const lap = JSON.parse(fs.readFileSync('C:/Users/billj/work/ownerlaps/' + file, 'utf8')), tape = lap.samples;
    const kerbAt = (s, side) => {
      let w = 0;
      for (const k of st.curvedKerbs || []) {
        const inside = k.endDist < k.startDist ? s >= k.startDist || s <= k.endDist : s >= k.startDist && s <= k.endDist;
        if (inside && k.side === side) w = Math.max(w, k.width);
      }
      return w;
    };
    const tally = {}; let samples = 0, anyOut = 0, furthest = 0, beyond = 0, kerbWide = 0, t0 = null, t1 = 0;
    const rows = [];
    for (let i = 0; i < tape.t.length; i++) {
      const hit = querySubtrack(st, tape.x[i], tape.y[i]);
      const s = hit.trackDist;
      if (s < corner.from - 8 || s > corner.to + 8) continue;
      if (t0 === null) t0 = tape.t[i];
      t1 = tape.t[i]; samples++;
      const c = Math.cos(tape.heading[i]), sn = Math.sin(tape.heading[i]);
      const wheels = [];
      for (const [name, along, across] of [['FL', spec.lf, hw], ['FR', spec.lf, -hw], ['RL', -spec.lr, hw], ['RR', -spec.lr, -hw]]) {
        const wx = tape.x[i] + c * along - sn * across, wy = tape.y[i] + sn * along + c * across;
        const wh = querySubtrack(st, wx, wy), past = wh.dist - half, surf = L.groundSurfaceAt(wx, wy).id;
        const kw = past > 0 ? kerbAt(wh.trackDist, wh.side) : 0;
        wheels.push({ name, past, surf, kw, beyond: past - kw });
        tally[surf] = (tally[surf] || 0) + 1;
        if (past > 0) { furthest = Math.max(furthest, past); }
        if (past > kw && past > 0) beyond = Math.max(beyond, past - kw);
        kerbWide = Math.max(kerbWide, kw);
      }
      if (wheels.some((w) => w.past > 0)) { anyOut++; if (rows.length < 400) rows.push({ s, v: Math.hypot(tape.vx[i], tape.vy[i]) * 3.6, wheels }); }
    }
    const total = Object.values(tally).reduce((a, b) => a + b, 0);
    console.log(`\n=== ${row.level} ${row.car}, his best flying lap ${row.time}: corner #${number} (R${corner.minR}, ${corner.dir > 0 ? 'left' : 'right'}), road ${corner.from}-${corner.to} m, apex ${corner.apex}`);
    console.log(`  in the stretch: ${samples} samples (${fx(t1 - t0, 2)} s); a wheel past the road's edge in ${anyOut} samples (${fx((anyOut / 60), 2)} s)`);
    console.log(`  ground under the wheels, share of wheel-samples: ${Object.entries(tally).map(([k, v]) => `${k} ${fx(100 * v / total, 0)} %`).join(', ')}`);
    console.log(`  furthest wheel past the road edge ${fx(furthest, 2)} m; kerb width there ${fx(kerbWide, 2)} m; furthest BEYOND the kerb's outer edge ${fx(beyond, 2)} m`);
    const sample = rows.filter((_, index) => index % Math.max(1, Math.floor(rows.length / 8)) === 0).slice(0, 8);
    for (const r of sample) console.log(`    s ${fx(r.s, 0)} m ${fx(r.v, 0)} km/h: ${r.wheels.map((w) => `${w.name} ${fx(w.past, 2)} m ${w.surf}${w.kw ? ' (kerb ' + fx(w.kw, 1) + ' wide, ' + fx(w.beyond, 2) + ' beyond)' : ''}`).join(' | ')}`);
  }
}

if (mode === 'inventory') {
  const SKIP = /highway|dakar|stage|^gen-|crash|bench|lab|sandbox|test|bowling|oval|^rx|rallycross/;
  const seen = new Set();
  console.log('level | corner | kerb (m along, side, width m, height m) | behind the outer edge within 6 m | beyond: ground | verdict');
  for (const id of Object.keys(LAP_METRES)) {
    const level = { id };
    if (seen.has(id) || SKIP.test(id) || LAP_METRES[id] > 4000) continue;
    seen.add(id);
    let lv;
    try { lv = prepLevel(id); } catch { continue; }
    if (L.LEVEL.endless || L.LEVEL.stage) continue;
    const st = lv.st, half = lv.width / 2, corners = cornersOf(lv);
    const kerbs = st.curvedKerbs || [];
    if (!kerbs.length) { console.log(`${level.id}: no curved kerbs`); continue; }
    L.setLevel(level.id);
    const barriers = L.LEVEL.barriers || [], solids = L.LEVEL.solids || [], cones = L.LEVEL.cones || [];
    const ptAt = (s) => { let lo = 0, hi = st.pts.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (st.pts[mid].dist <= s) lo = mid; else hi = mid; } return st.pts[lo]; };
    const sgnOf = (() => { const p = st.pts[Math.floor(st.pts.length / 3)], hit = querySubtrack(st, p.x + p.nx * 2, p.y + p.ny * 2); return hit.side === 'left' ? 1 : -1; })();
    for (const kerb of kerbs) {
      const len = ((kerb.endDist - kerb.startDist) + lv.total) % lv.total, side = kerb.side === 'left' ? 1 : -1;
      const found = new Set(); let worstDrop = 0; const grounds = new Set();
      for (let along = 0; along <= len; along += 3) {
        const s = (kerb.startDist + along) % lv.total, p = ptAt(s);
        for (let out = half + kerb.width; out <= half + kerb.width + 6; out += 1.5) {
          const wx = p.x + p.nx * out * side * sgnOf, wy = p.y + p.ny * out * side * sgnOf;
          if (out - half - kerb.width > 0.1) grounds.add(L.groundSurfaceAt(wx, wy).id);
          const drop = L.groundAt(p.x + p.nx * (half + kerb.width) * side * sgnOf, p.y + p.ny * (half + kerb.width) * side * sgnOf).h - L.groundAt(wx, wy).h;
          worstDrop = Math.max(worstDrop, drop);
          for (const b of barriers) for (const q of b.pts) if (Math.hypot(q[0] - wx, q[1] - wy) < 1.2) found.add('barrier ' + b.kind);
          for (const o of solids) if (Math.hypot(o.x - wx, o.y - wy) < (o.r || 1) + 0.8) found.add('solid');
          for (const o of cones) if (/tyre|bollard|cone|bale/.test(o.kind || '') && Math.hypot(o.x - wx, o.y - wy) < 1.5) found.add(o.kind);
        }
      }
      const corner = corners.find((c) => s_in(c, kerb, lv.total));
      const bad = [...grounds].filter((g) => /gravel|sand|water|mud|deep|wet|marsh/.test(g));
      const verdict = kerb.h > 0.11 ? 'heavy kerb' : found.size ? 'solid behind' : bad.length ? 'loose ground behind' : worstDrop > 0.3 ? 'a drop' : 'USABLE';
      console.log(`${level.id} | ${corner ? '#' + corner.n + ' R' + corner.minR : '-'} | ${fx(kerb.startDist, 0)}-${fx(kerb.endDist, 0)} ${kerb.side} ${fx(kerb.width, 1)} wide ${fx(kerb.h, 2)} high | ${[...found].join(', ') || 'nothing'} | ${[...grounds].join(',')} drop ${fx(worstDrop, 2)} | ${verdict}`);
    }
  }
}
function s_in(c, kerb, total) {
  const mid = (kerb.startDist + (((kerb.endDist - kerb.startDist) + total) % total) / 2) % total;
  return mid >= c.from - 40 && mid <= c.to + 40;
}
