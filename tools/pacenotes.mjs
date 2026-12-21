// pacenotes.mjs - the CO-DRIVER's PACE NOTES of a stage, made by ONE rule from the level's own data
// (owner 12-21: a co-driver voice reads realistic pace notes before each corner; nothing is written
// by hand per stage). node tools/pacenotes.mjs [levelId=sweaty-lamb] [--car=rally-4x4]
//   [--txt=docs/specs/pacenotes-<id>.txt] [--json=<file>]  (the json feeds tools/pacemap.ps1, the map)
//
// WHAT IT READS (all of it the game's own, nothing re-measured):
//   the road          subtrack centre line (heading, width, surface sectors)
//   the speed         ai/line.ts racingLine + profileOf: the speed plan the AI drives (corner speeds,
//                     braking), for one rally car: a corner's GRADE is its real apex speed
//   the ground        crestsigns.ts roadHeights + severeSpots: the crests, jumps and dips of the boards
//                     rule; terrain heightAt beside the road: a drop
//   the sides         level.solids (trees, sheds) and the loose rocks (cones kind stone*), by how far
//                     from the road edge they stand; water covers; tyre stacks on the road
//
// THE LANGUAGE (UK / WRC): "RIGHT 4", "HAIRPIN LEFT", "SQUARE LEFT", "FLAT RIGHT"; links "INTO" (no
// straight), "AND" (a short one), else the distance in real call values ("50", "100", "150"...);
// modifiers TIGHTENS, OPENS, LONG, VERY LONG, DON'T CUT, KEEP IN, CAUTION, OVER CREST, JUMP, DIP,
// WATER. Grade 1 = slowest, 6 = nearly flat.
import fs from 'node:fs';
import * as L from '../src/lab.ts';
import { racingLine, profileOf } from '../src/ai/line.ts';
import { makeCar } from '../src/vehicle.ts';
import { addStageLevels } from '../src/stagegen.ts';
import { courseEndOf, roadHeights, severeSpots, SIGN_SPEED_MPS } from '../src/world/crestsigns.ts';

const args = process.argv.slice(2);
const opt = (name, dflt) => (args.find((arg) => arg.startsWith(`--${name}=`)) || '').slice(name.length + 3) || dflt;
const levelId = args.find((arg) => !arg.startsWith('--')) || 'sweaty-lamb';
const carId = opt('car', 'rally-4x4');

// ---------------------------------------------------------------- THE RULE: every number in one place
// GRADE from the corner's apex speed, km/h (lowest speed that still earns the grade). Counts per grade
// are printed on every run.
export const GRADE_BANDS = [[115, 6], [95, 5], [75, 4], [58, 3], [44, 2], [0, 1]];
// a HAIRPIN: turns this much (deg) and is slower than this (km/h)
const HAIRPIN_DEG = 125, HAIRPIN_KMH = 45, HAIRPIN_LEN_M = 80;   // a longer U at that speed is LONG LEFT/RIGHT <grade>
// a SQUARE: 75-115 deg that is over inside this many metres of road, and not faster than grade 3
const SQUARE_MIN_DEG = 70, SQUARE_MAX_DEG = 115, SQUARE_LEN_M = 36, SQUARE_MAX_KMH = 75;
// corners: the road is a bend where its radius is below this (m); a run under MIN_DEG is not called,
// unless it is slow enough to need a grade of 4 or less
const VALLEY_K = 0.55, PEAK_M = 20, EDGE_K = 0.3;
const BEND_R = 130, MIN_DEG = 14, MERGE_GAP_M = 14;
// LONG / VERY LONG: the corner's length (m) over its bend
const LONG_M = 55, VERY_LONG_M = 100;
// TIGHTENS / OPENS: the far third's radius against the near third's, and the grades it must cost
const TIGHT_RATIO = 0.65;
// LINKS (m of straight between the end of one call and the start of the next)
const INTO_M = 15, AND_M = 40;
// a call holds at most this many corners or obstacles (a crest, jump or dip warning rides free with
// the corner after it): a third starts a new call, read as the car reaches the second
const CHAIN_MAX = 2;
// real distance calls
const CALLS = [30, 40, 50, 60, 70, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
// DON'T CUT: a solid this near the INSIDE edge (m of clear ground, by kind), or a drop of DROP_M
// (only what a car cutting the corner would really hit)
const CLEAR_M = { tree: 2, block: 2, truck: 2, stonebig: 1, stonemid: 1 };
const ROCK_R = { stonebig: 1.2, stonemid: 0.6 };
const DROP_M = 2, DROP_OFF_M = 3;
// KEEP IN: the same on the OUTSIDE edge, tighter (the car is not cutting there)
const KEEP_IN_M = 1;
// CAUTION: the plan falls by more than this share of its speed within this many metres before a grade 3+ corner
const CAUTION_DROP = 0.4, CAUTION_M = 60;
// a crest that keeps the car up this long (s at the boards' speed) is a JUMP, shorter an OVER CREST
const JUMP_AIR_S = 0.4;
// a surface sector starting this near the start line is the stage's own surface, not a change; a
// generated stage's tyre walls across the road at its start, run-up and finish are not a chicane
const SURFACE_MIN_M = 10;
// the FINISH is called this far (m) before the line
const FINISH_M = 20;
// the road sampled this often (m); a point item lying this far inside a corner is part of it
const STEP = 2;

// ---------------------------------------------------------------- read the level
addStageLevels();   // the set stages and the generator's stage are built on first use
L.setLevel(levelId);
const lv = L.LEVEL, sub = lv.subtrack;
if (!sub || lv._hw) throw new Error(`${levelId}: no authored road to read`);
const end = courseEndOf(lv, sub);
const cars = makeCar(carId);
const line = racingLine(lv);
const plan = profileOf(line, cars.spec);

/** Linear interpolation of the centre line at road distance s. */
const pts = sub.pts;
const spacing = pts[1].dist - pts[0].dist;
function centre(s) {
  const f = Math.min(pts.length - 1.001, Math.max(0, s / spacing)), i = Math.floor(f), t = f - i;
  const a = pts[i], b = pts[i + 1];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nx: a.nx + (b.nx - a.nx) * t, ny: a.ny + (b.ny - a.ny) * t,
    hw: (a.width ?? sub.width) / 2, dx: a.dirX, dy: a.dirY };
}
const N = Math.floor(end / STEP) + 1;
const S = Array.from({ length: N }, (_, i) => i * STEP);
const C = S.map(centre);
// heading, unwrapped; +ve = turning right on the screen (y down)
const theta = [Math.atan2(C[0].dy, C[0].dx)];
for (let i = 1; i < N; i++) {
  let h = Math.atan2(C[i].dy, C[i].dx), d = h - theta[i - 1];
  d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
  theta.push(theta[i - 1] + d);
}
const at = (arr, i) => arr[Math.min(N - 1, Math.max(0, i))];
const WIN = Math.round(8 / STEP);
const kappa = S.map((_, i) => (at(theta, i + WIN) - at(theta, i - WIN)) / (STEP * 2 * WIN));
// the speed plan (km/h) at a road distance: the line point beside it
const lineS = line.pts.map((p) => p.dist);
function planAt(s) {
  let lo = 0, hi = lineS.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (lineS[mid] < s) lo = mid + 1; else hi = mid; }
  return plan[lo] * 3.6;
}
const planMin = (s0, s1) => { let m = 1e9; for (let s = s0; s <= s1; s += 1.5) m = Math.min(m, planAt(Math.max(0, s))); return m; };
const planMax = (s0, s1) => { let m = 0; for (let s = Math.max(0, s0); s <= s1; s += 1.5) m = Math.max(m, planAt(s)); return m; };
const gradeOf = (kmh) => GRADE_BANDS.find(([low]) => kmh >= low)[1];

// ---------------------------------------------------------------- sides: every solid, rock, drop by (s, lateral)
function locate(x, y) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < N; i++) { const d = (C[i].x - x) ** 2 + (C[i].y - y) ** 2; if (d < bd) { bd = d; best = i; } }
  const c = C[best];
  return { s: S[best], lat: (x - c.x) * c.nx + (y - c.y) * c.ny, d: Math.sqrt(bd), hw: c.hw };
}
const objects = [];
for (const solid of lv.solids || []) {
  if (!(solid.kind in CLEAR_M)) continue;
  const at2 = locate(solid.x, solid.y);
  if (at2.d < 40) objects.push({ kind: solid.kind, r: solid.r ?? 1, ...at2 });
}
for (const cone of lv.cones || []) {
  if (!(cone.kind in ROCK_R)) continue;
  const at2 = locate(cone.x, cone.y);
  if (at2.d < 40) objects.push({ kind: cone.kind, r: ROCK_R[cone.kind], ...at2 });
}
/** The nearest hazard to a road side over [s0, s1]: side +1 = the +normal side. */
function hazardOn(side, s0, s1, maxGap) {
  let found = null;
  for (const o of objects) {
    if (o.s < s0 || o.s > s1 || Math.sign(o.lat) !== side) continue;
    const gap = Math.abs(o.lat) - o.hw - o.r, lim = Math.min(maxGap ?? 99, CLEAR_M[o.kind]);
    if (gap < lim && (!found || gap < found.gap)) found = { gap, kind: o.kind };
  }
  for (let s = Math.max(0, s0); s <= s1; s += 6) {
    const c = centre(s), x = c.x + side * c.nx * (c.hw + DROP_OFF_M), y = c.y + side * c.ny * (c.hw + DROP_OFF_M);
    if (L.heightAt(c.x, c.y) - L.heightAt(x, y) >= DROP_M) return { gap: 0, kind: 'drop' };
  }
  return found;
}

// ---------------------------------------------------------------- CORNERS from the road's curve
// each bend is found round its own PEAK of curvature: a peak is the tightest point within PEAK_M either
// side; two peaks of the same way are one corner unless the road eases between them to under VALLEY_K of
// the lower peak; the corner reaches out from its peak until the curve falls under EDGE_K of the peak
// (or the bend radius), so a long easy lead-in is not part of a hairpin
const corners = [];
{
  const mag = kappa.map(Math.abs), reach = Math.round(PEAK_M / STEP);
  const peaks = [];
  for (let i = 0; i < N; i++) {
    if (mag[i] < 1 / BEND_R) continue;
    let top = true;
    for (let j = Math.max(0, i - reach); j <= Math.min(N - 1, i + reach); j++) if (mag[j] > mag[i] || (mag[j] === mag[i] && j < i)) { top = false; break; }
    if (top) peaks.push(i);
  }
  const groups = [];
  for (const p of peaks) {
    const last = groups[groups.length - 1];
    if (last) {
      const q = last[last.length - 1];
      let valley = Infinity;
      for (let j = q; j <= p; j++) valley = Math.min(valley, kappa[j] * Math.sign(kappa[p]));
      if (Math.sign(kappa[q]) === Math.sign(kappa[p]) && valley > VALLEY_K * Math.min(mag[q], mag[p])) { last.push(p); continue; }
    }
    groups.push([p]);
  }
  groups.forEach((grp, g) => {
    const top = grp.reduce((a, b) => (mag[b] > mag[a] ? b : a)), dir = Math.sign(kappa[top]);
    const edge = Math.max(EDGE_K * mag[top], 1 / BEND_R);
    let i0 = grp[0], i1 = grp[grp.length - 1];
    while (i0 > 0 && Math.sign(kappa[i0 - 1]) === dir && mag[i0 - 1] >= edge) i0--;
    while (i1 < N - 1 && Math.sign(kappa[i1 + 1]) === dir && mag[i1 + 1] >= edge) i1++;
    const prev = corners[corners.length - 1];
    if (prev && i0 <= prev.i1) i0 = prev.i1 + 1;
    corners.push({ dir, i0, i1, top });
  });
}
const notes = [];
for (const run of corners) {
  const s0 = S[run.i0], s1 = S[run.i1];
  const angle = Math.abs(theta[run.i1] - theta[run.i0]) * 180 / Math.PI;
  let apex = run.i0, kMax = 0;
  for (let i = run.i0; i <= run.i1; i++) if (Math.abs(kappa[i]) > kMax) { kMax = Math.abs(kappa[i]); apex = i; }
  const minR = 1 / kMax, vApex = planMin(s0 - 4, s1 + 4), lenM = s1 - s0;
  const grade = gradeOf(vApex);
  if (angle < MIN_DEG && grade > 2) continue;
  const third = Math.max(1, Math.floor((run.i1 - run.i0) / 3));
  const rIn = 1 / Math.max(...Array.from({ length: third + 1 }, (_, j) => Math.abs(kappa[run.i0 + j]))),
    rOut = 1 / Math.max(...Array.from({ length: third + 1 }, (_, j) => Math.abs(kappa[run.i1 - j])));
  notes.push({ kind: 'corner', dir: run.dir, s0, s1, sApex: S[apex], angle, minR, vApex, lenM, grade, rIn, rOut });
}

// ---------------------------------------------------------------- name each corner
for (const n of notes) {
  const side = n.dir > 0 ? 'RIGHT' : 'LEFT';
  const mods = [];
  let head;
  const bigU = n.angle >= HAIRPIN_DEG && n.vApex < HAIRPIN_KMH, hair = bigU && n.lenM < HAIRPIN_LEN_M, longU = bigU && !hair;
  const square = !hair && n.angle >= SQUARE_MIN_DEG && n.angle <= SQUARE_MAX_DEG && n.lenM <= SQUARE_LEN_M && n.vApex < SQUARE_MAX_KMH;
  n.type = hair ? 'hairpin' : square ? 'square' : 'grade';
  // TIGHTENS / OPENS: the speed the near and far third allow (v goes as the root of the radius)
  let shown = n.grade;
  if (!hair && !square) {
    const vIn = n.vApex * Math.sqrt(n.rIn / n.minR), vOut = n.vApex * Math.sqrt(n.rOut / n.minR);
    if (n.rOut < TIGHT_RATIO * n.rIn && gradeOf(vIn) > n.grade) { mods.push('TIGHTENS'); shown = gradeOf(vIn); n.tight = n.grade; }
    else if (n.rIn < TIGHT_RATIO * n.rOut && gradeOf(vOut) > n.grade) mods.push('OPENS');
  }
  n.shown = shown;
  head = longU ? `${n.lenM >= VERY_LONG_M ? 'VERY LONG' : 'LONG'} ${side} ${shown}` : hair ? `HAIRPIN ${side}` : square ? `SQUARE ${side}` : shown >= 6 ? `FLAT ${side}` : `${side} ${shown}`;
  if (n.tight && n.tight !== shown && shown - n.tight >= 2 && !hair) mods[mods.indexOf('TIGHTENS')] = `TIGHTENS TO ${n.tight}`;
  if (!longU && !hair) { if (n.lenM >= VERY_LONG_M) mods.unshift('VERY LONG'); else if (n.lenM >= LONG_M) mods.unshift('LONG'); }
  // DON'T CUT: the inside; KEEP IN: the outside
  const inside = hazardOn(n.dir, n.s0, n.s1), outside = hazardOn(-n.dir, n.s0, n.s1, KEEP_IN_M);
  if (inside) { mods.push("DON'T CUT"); n.why = `inside ${inside.kind} ${inside.gap.toFixed(1)} m`; }
  else if (outside && outside.kind !== 'tree') { mods.push('KEEP IN'); n.why = `outside ${outside.kind} ${outside.gap.toFixed(1)} m`; }
  // CAUTION: a corner graded 3 or faster that the plan brakes hard for (a drop of CAUTION_DROP of the speed within CAUTION_M)
  const before = planMax(n.s0 - CAUTION_M, n.s0);
  if (gradeOf(n.vApex) >= 3 && n.vApex < (1 - CAUTION_DROP) * before) { mods.push('CAUTION'); n.why = (n.why ? n.why + '; ' : '') + `plan ${before.toFixed(0)} -> ${n.vApex.toFixed(0)} km/h`; }
  n.head = head; n.mods = mods;
}

// ---------------------------------------------------------------- POINT items: crests, jumps, dips, water, tyres
const points = [];
const heights = roadHeights(sub, end);
for (const spot of severeSpots(heights, SIGN_SPEED_MPS, false)) {
  points.push({ kind: 'point', s0: spot.at, s1: spot.at, text: spot.kind === 'dip' ? 'DIP' : spot.value >= JUMP_AIR_S ? 'JUMP' : 'OVER CREST',
    why: spot.kind === 'dip' ? `load ${spot.value.toFixed(2)}` : `air ${spot.value.toFixed(2)} s, up ${spot.upM.toFixed(2)} m` });
}
{
  // water across the road
  const hits = [];
  for (const cover of lv.covers || []) {
    if (!cover.water) continue;
    const at2 = locate(cover.x, cover.y);
    if (at2.d < at2.hw + 0.5 * Math.min(cover.w, cover.h)) hits.push(at2.s);
  }
  hits.sort((a, b) => a - b);
  for (const s of hits) {
    const last = points.filter((p) => p.text === 'CAUTION WATER').pop();
    if (last && s - last.s1 < 40) last.s1 = s; else points.push({ kind: 'point', s0: s - 4, s1: s + 4, text: 'CAUTION WATER', why: 'water cover on the road' });
  }
  // tyre stacks on the road
  const stacks = (lv.cones || []).filter((cone) => cone.kind === 'tyrestack').map((cone) => locate(cone.x, cone.y)).filter((o) => Math.abs(o.lat) < o.hw && o.s >= SURFACE_MIN_M && o.s <= end - FINISH_M).sort((a, b) => a.s - b.s);
  if (stacks.length) points.push({ kind: 'point', s0: stacks[0].s, s1: stacks[stacks.length - 1].s, text: 'CAUTION CHICANE', why: `${stacks.length} tyre stacks on the road` });
  // a change of surface inside the stage
  const secs = sub.sectors;
  for (let k = 1; k < secs.length; k++) {
    if (secs[k].startDist < SURFACE_MIN_M || secs[k].startDist >= end || secs[k].surface.id === secs[k - 1].surface.id) continue;
    points.push({ kind: 'point', s0: secs[k].startDist, s1: secs[k].startDist, text: `CAUTION ${secs[k].surface.hard ? 'TARMAC' : secs[k].surface.id.toUpperCase()}`, why: 'surface sector change' });
  }
}
// the FINISH: said at the end of the last stretch; FLAT when the plan is fast through it; a point
// item that starts inside that last stretch (tyre stacks at the line) is not called after it
{
  for (let k = points.length - 1; k >= 0; k--) if (points[k].s0 > end - FINISH_M) points.splice(k, 1);
  const fast = planMin(end - 25, end) >= GRADE_BANDS.find(([, g]) => g === 5)[0];
  points.push({ kind: 'point', s0: end - FINISH_M, s1: end - FINISH_M, text: fast ? 'FLAT OVER FINISH' : 'TO FINISH', why: `plan ${planMin(end - 25, end).toFixed(0)} km/h to the line` });
}
// where a point item lies INSIDE a corner it is that corner's modifier
const items = [];
for (const n of notes) items.push(n);
for (const p of points) {
  const host = notes.find((n) => p.s0 >= n.s0 && p.s0 <= n.s1);
  if (host) { host.mods.push(p.text); host.why = (host.why ? host.why + '; ' : '') + p.why; } else items.push(p);
}
items.sort((a, b) => a.s0 - b.s0);

// ---------------------------------------------------------------- CALLS: link, round, order
const callOf = (m) => CALLS.reduce((best, c) => (Math.abs(c - m) < Math.abs(best - m) ? c : best), CALLS[0]);
const wordsOf = (it) => it.kind === 'corner' ? [it.head, ...it.mods] : [it.text];
// a crest, jump or dip is a warning for what follows, not a part of the chain's length
const costOf = (it) => (it.kind === 'point' && /^(JUMP|OVER CREST|DIP)$/.test(it.text) ? 0 : 1);
/**
 * One CAUTION a call at most: the first one said keeps its word; a plain CAUTION is left out where
 * a call names its own (CAUTION WATER, CAUTION CHICANE), and a second named one loses its CAUTION.
 * @param lists the words of each part of a call (changed)
 */
function oneCaution(lists) {
  const named = lists.flat().some((word) => word.startsWith('CAUTION '));
  let said = false;
  for (const list of lists) {
    for (let k = list.length - 1; k >= 0; k--) {
      const word = list[k];
      if (word === 'CAUTION' && (said || named)) list.splice(k, 1);
    }
  }
  for (const list of lists) {
    for (let k = 0; k < list.length; k++) {
      if (!list[k].startsWith('CAUTION')) continue;
      if (said) {
        const rest = list[k].replace(/^CAUTION ?/, '');
        if (rest) list[k] = rest; else list.splice(k--, 1);
      }
      said = true;
    }
  }
}
const calls = [];
let cur = null;
for (let k = 0; k < items.length; k++) {
  const it = items[k], prev = items[k - 1];
  const gap = prev ? it.s0 - (prev.kind === 'corner' ? prev.s1 : prev.s1) : Infinity;
  if (cur && gap <= AND_M && cur.cost + costOf(it) <= CHAIN_MAX) {
    cur.parts.push({ link: gap <= INTO_M ? 'INTO' : 'AND', it });
    cur.cost += costOf(it);
  } else {
    if (cur) { cur.next = it.s0 - cur.endS; calls.push(cur); }
    cur = { s: it.s0, parts: [{ link: null, it }], cost: costOf(it) };
  }
  cur.endS = it.s1;
}
if (cur) calls.push(cur);
for (const call of calls) {
  const lists = call.parts.map((p) => wordsOf(p.it).slice());
  oneCaution(lists);
  const last = call.parts.length - 1;
  call.partTexts = call.parts.map((p, k) => (p.link && !/FINISH$/.test(p.it.text ?? '') ? p.link + ' ' : '') + lists[k].join(' ')
    + (k === last && call.next != null && call.next >= 30 ? ' ' + callOf(call.next) : ''));
  call.text = call.partTexts.join(' ');
  const first = call.parts[0].it, c = centre(first.kind === 'corner' ? first.sApex : first.s0);
  call.x = c.x; call.y = c.y;
}

// ---------------------------------------------------------------- the numbers
const gradeCounts = {};
for (const n of notes) { const g = n.type === 'grade' ? n.shown : n.type; gradeCounts[g] = (gradeCounts[g] || 0) + 1; }
const bandCounts = [1, 2, 3, 4, 5, 6].map((g) => `${g}:${notes.filter((n) => n.grade === g).length}`).join(' ');
const pad = (v, n) => String(v).padStart(n, '0');
const lines = calls.map((call) => `${pad(Math.round(call.s), 4)} m  ${call.text}`);
const header = [
  `# PACE NOTES - ${lv.name} (${levelId}), made by tools/pacenotes.mjs, one rule for every stage.`,
  `# Speed plan: ${carId} (ai/line.ts profileOf). Distance = metres from the start line to where the call's first corner begins.`,
  `# A number at the end of a call is the distance to the next call. ${calls.length} calls, ${notes.length} corners, ${points.length} point notes over ${end.toFixed(0)} m.`,
  `# Corner grades by apex speed (shown grade after TIGHTENS): ${JSON.stringify(gradeCounts)}; apex-speed bands ${bandCounts}`,
  `# Bands (km/h): ${GRADE_BANDS.map(([low, g]) => `${g}>=${low}`).join(' ')}; hairpin >=${HAIRPIN_DEG} deg and <${HAIRPIN_KMH} km/h.`, '',
];
const txt = opt('txt', `docs/specs/pacenotes-${levelId}.txt`);
fs.mkdirSync(txt.replace(/[\\/][^\\/]*$/, ''), { recursive: true });
fs.writeFileSync(txt, header.concat(lines).join('\n') + '\n');
if (args.includes('--detail')) {
  for (const n of notes) console.log(`${n.s0.toFixed(0).padStart(5)}-${n.s1.toFixed(0).padStart(5)} ${n.dir > 0 ? 'R' : 'L'} ang ${n.angle.toFixed(0).padStart(3)} minR ${n.minR.toFixed(0).padStart(3)} len ${n.lenM.toFixed(0).padStart(3)} v ${n.vApex.toFixed(0).padStart(3)} g${n.grade} rIn ${n.rIn.toFixed(0)} rOut ${n.rOut.toFixed(0)} => ${n.head} ${n.mods.join(' ')} ${n.why ? '[' + n.why + ']' : ''}`);
  for (const p of points) console.log(`${p.s0.toFixed(0).padStart(5)} point ${p.text} [${p.why}]`);
}
const json = opt('json', '');
if (json) {
  const poly = S.map((s, i) => [C[i].x, C[i].y]);
  fs.writeFileSync(json, JSON.stringify({ id: levelId, name: lv.name, hw: C[0].hw, poly, end,
    calls: calls.map((c) => ({ s: c.s, x: c.x, y: c.y, text: c.text, parts: c.parts.map((p, k) => { const at3 = centre(p.it.kind === 'corner' ? p.it.sApex : p.it.s0); return { s: p.it.s0, x: at3.x, y: at3.y, text: c.partTexts[k] }; }) })),
    corners: notes.map((n) => ({ s0: n.s0, s1: n.s1, x: centre(n.sApex).x, y: centre(n.sApex).y, grade: n.shown, type: n.type, dir: n.dir })),
    solids: objects.map((o) => ({ kind: o.kind })), }));
}
console.log(`${calls.length} calls, ${notes.length} corners (${lines.length} lines), ${points.length} point notes; apex bands ${bandCounts}; ${JSON.stringify(gradeCounts)}`);
