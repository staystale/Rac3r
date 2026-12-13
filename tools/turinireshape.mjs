// turinireshape.mjs - COL DE TURNIP'S REWORKED ROAD (?turinirework): re-lays the two snarls of
// Col de Turini's road (the corkscrew at 985-1445 m and the curls at 2990-3480 m) as chains of
// arcs and straights, pushes the legs apart ONLY round the close-leg sections (the road between
// them stays where it is), resamples every 2 m, finds the cut between stage 1 and stage 2, and
// writes src/world/levels/venues/turini-rework.ts. The old venues/turini.ts is the input and is
// never changed. The chain parameters below were found by annealing (arc radii 12-29 m, no
// crossing, legs 23+ m apart) and are kept here so the file is regenerated, not edited by hand.
// node tools/turinireshape.mjs [--dry]     (--dry: print the numbers, write nothing)
// Test overrides: RESHAPE_NEAR, RESHAPE_FADE, RESHAPE_SIGMA, RESHAPE_GAP (see CHAINS/PUSH).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TURINI_ROAD, TURINI_RISE } from '../src/world/levels/venues/turini.ts';
import { fitClimbRoad } from '../src/world/levels/climbcurves.ts';
import {
  dists, spliceChain, closeRuns, windowWeight, relax, resample, crossings, minRadius, nearLeg,
  moved,
} from './lib/reshape.mjs';

const OUT = fileURLToPath(new URL('../src/world/levels/venues/turini-rework.ts', import.meta.url));
const isDry = process.argv.includes('--dry');
const env = (name, fallback) => Number(process.env['RESHAPE_' + name] ?? fallback);

// the two re-laid snarls (road m on the old fitted road): S3 first so S1's metres stay true
const CHAINS = [
  { a: 2990, b: 3480, bends: [{ dir: -1 }, { dir: 1 }], p: {
    s: [72.24965042763128, 190.23872021791553, 102.51347534968394],
    r: [21.985073258407986, 29.045359914087033], a: [197.26841270505403, 199.98760379549915] } },
  { a: 985, b: 1445, bends: [{ dir: 1 }, { dir: -1 }, { dir: 1 }, { dir: -1 }], p: {
    s: [79.46255395222674, 62.29169062008981, 58.70496498805963, 38.727483928713326,
      3.56853009405577],
    r: [11.913255411898406, 22.245683265757442, 18.1153125924625, 15.3814604088501],
    a: [125.77734479963966, 175.57427661888818, 174.3150394212212, 105.46238155070144] } },
];
// the push: legs closer than GAP_M (centre to centre) are pushed apart; only within NEAR_M of a
// close run (the section and its approach), easing out over FADE_M; smoothed along the road with
// a Gaussian of SIGMA_M; outside that the road is not moved at all
const PUSH = { gap: env('GAP', 24), near: env('NEAR', 10), fade: env('FADE', 30),
  sigmaM: env('SIGMA', 30), step: 0.35, iters: env('ITERS', 600), along: 60 };
// the cut between the two stages: near CUT_WANT_M, on a straight, no other leg within CLEAR_M,
// the 60 m stop zone straight ahead clear of the road too
const CUT_WANT_M = 2997, CUT_SEARCH_M = 200, CLEAR_M = 24, STRAIGHT_DEG = 4, STOP_M = 60;

// the close-leg sections of the OLD road (S1-S7, road m) and the approach counted with each, m:
// 'moved outside the sections' is measured against these
const SECTIONS = [[1023, 1409], [1864, 2336], [2880, 3477], [3689, 3948], [4206, 4441],
  [4717, 5117], [5190, 5572]];
const APPROACH_M = 60;

/** The road with both snarls re-laid (1 m points and rises). */
function laidRoad() {
  const fit = fitClimbRoad(TURINI_ROAD, TURINI_RISE);
  let road = fit.road.map((p) => [...p]), rises = fit.rises.slice();
  const notes = [];
  for (const lay of CHAINS) {
    const out = spliceChain(road, rises, lay);
    road = out.road; rises = out.rises; notes.push(out.note);
  }
  return { fit, road, rises, notes };
}

/** The bend over 60 m of road at distance m, degrees. */
function bendAt(road, d, m) {
  const at = (dist) => { let i = 0; while (d[i] < dist) i++; return i; };
  const pa = road[at(m - 30)], pb = road[at(m)], pc = road[at(m + 30)];
  const h1 = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), h2 = Math.atan2(pc[1] - pb[1], pc[0] - pb[0]);
  return Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1))) * 180 / Math.PI;
}

/** The cut nearest CUT_WANT_M that meets the rule (null when none). */
function findCut(road) {
  const d = dists(road), { gap } = nearLeg(road, 60);
  let best = null;
  for (let m = CUT_WANT_M - CUT_SEARCH_M; m <= CUT_WANT_M + CUT_SEARCH_M; m++) {
    const i = d.findIndex((v) => v >= m);
    if (gap[i] < CLEAR_M || bendAt(road, d, m) > STRAIGHT_DEG) continue;
    const dirX = road[i + 3][0] - road[i - 3][0], dirY = road[i + 3][1] - road[i - 3][1];
    const len = Math.hypot(dirX, dirY);
    let free = true;
    for (let t = 0; t <= STOP_M && free; t += 3) {
      const x = road[i][0] + dirX / len * t, y = road[i][1] + dirY / len * t;
      free = !road.some((p, k) => Math.abs(d[k] - m) > 80 && Math.hypot(p[0] - x, p[1] - y) < 8);
    }
    if (free && (!best || Math.abs(m - CUT_WANT_M) < Math.abs(best - CUT_WANT_M))) best = m;
  }
  return best;
}

/** Items wrapped to lines under 100 characters, two spaces in. */
function wrapItems(items) {
  const lines = [];
  let line = ' ';
  for (const item of items) {
    const next = line + ' ' + item + ',';
    if (next.length > 98) { lines.push(line); line = '  ' + item + ','; } else line = next;
  }
  lines.push(line);
  return lines.join('\n');
}

/** The numbers of a road: gap, crossings, length, radius. */
function report(label, road) {
  const d = dists(road), near = nearLeg(road, 60);
  const gapMin = Math.min(...near.gap), at = near.d[near.gap.indexOf(gapMin)];
  console.log(label, 'length', d[d.length - 1].toFixed(0), 'crossings', crossings(road),
    'closest leg gap', gapMin.toFixed(1), 'at', at.toFixed(0), 'min radius',
    JSON.stringify(minRadius(road, d)));
}

const laid = laidRoad();
console.log('laid', JSON.stringify(laid.notes));
const runs = closeRuns(laid.road, PUSH.gap, 60, 40);
const spliceD = dists(laid.road);
const weight = windowWeight(spliceD, runs, PUSH.near, PUSH.fade);
console.log('close runs', runs.map((r) => `${r.from.toFixed(0)}-${r.to.toFixed(0)}`).join(' '));
const pushed = relax(laid.road, weight, PUSH);
const two = resample(pushed, laid.rises, 2);
const fit = fitClimbRoad(two.pts, two.vals), cut = findCut(fit.road);
report('old', laid.fit.road); report('new', fit.road);
const dNew = dists(fit.road), total = dNew[dNew.length - 1];
console.log('cut', cut, 'stage 1', cut, 'stage 2', (total - cut).toFixed(0), 'total', total.toFixed(0));
// moved road: old road points more than 2 m / 10 m from the new road, inside and outside the runs
const dOld = dists(laid.fit.road);
const span = SECTIONS.map(([from, to]) => [from - APPROACH_M, to + APPROACH_M]);
const sectionOf = (m) => span.some(([from, to]) => m >= from && m <= to);
const table = { in2: 0, in10: 0, out2: 0, out10: 0, inLen: 0, outLen: 0 };
for (const hit of moved(laid.fit.road, fit.road, 2)) {
  const inside = sectionOf(dOld[hit.i]), key = inside ? 'in' : 'out';
  table[key + 'Len'] += 2;
  if (hit.m > 2) table[key + '2'] += 2;
  if (hit.m > 10) table[key + '10'] += 2;
}
console.log('moved (m of old road; by the windows round the close runs)', JSON.stringify(table));
if (!isDry) {
  const riseM = fit.rises[fit.rises.length - 1].toFixed(0);
  const head = [
    "// world/levels/venues/turini-rework.ts - COL DE TURNIP'S REWORKED ROAD (GENERATED by",
    '// tools/turinireshape.mjs: do not edit by hand). The Col de Turini road of venues/turini.ts',
    '// with the corkscrew and the curls re-laid and the close legs pushed apart, game m, x east,',
    `// y south, every 2 m; ${(total / 1000).toFixed(2)} km, rise ${riseM} m. The two stages are cut`,
    '// at TURINI_REWORK_CUT_M.',
  ].join('\n');
  writeFileSync(OUT, [head, "import type { Point } from '../../types.ts';", '',
    "/** The road's centre line, start -> summit (game m). */",
    'export const TURINI_REWORK_ROAD: Point[] = [',
    wrapItems(two.pts.map(([x, y]) => `[${+x.toFixed(2)}, ${+y.toFixed(2)}]`)), '];', '',
    "/** The road's rise above the start at each point of TURINI_REWORK_ROAD (m). */",
    'export const TURINI_REWORK_RISE: number[] = [',
    wrapItems(two.vals.map((v) => +v.toFixed(2))), '];', '',
    '/** Where stage 1 ends and stage 2 starts, m along the fitted road (fitClimbRoad). */',
    `export const TURINI_REWORK_CUT_M = ${cut};`,
    '/** The whole road\'s length, m along the fitted road. */',
    `export const TURINI_REWORK_LENGTH_M = ${Math.round(total)};`, ''].join('\n'));
  console.log('wrote', OUT);
}
