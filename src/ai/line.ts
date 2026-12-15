// ai/line.js — the racing line, branch paths and speed profiles.
//
// 1. RACING LINE, once per level (cached): lateral offsets from the centreline by MINIMUM-CURVATURE
//    descent inside the road (half width - LINE_MARGIN; the inside of a hairpin limited to 0.6 of
//    its radius so the line cannot fold), biased off any cross-section offset whose grip is well
//    below the best there (SURFACE AWARENESS). Corners found on it (runs with R < CORNER_R).
// 2. BRANCH PATHS: the JOKER lane (main line -> joker -> merge back onto the line) and the START
//    lane (an RX start straight off the lap), resampled and rounded, each with its
//    own speed profile.
// 3. SPEED PROFILE per car model (cached per path): sqrt(K_CORNER x mu x gripG x g x R) from the
//    car's MEASURED grip (carstats.ts), then a backward braking pass, so the target at any point
//    already brakes for everything ahead.
import { distToLine } from "../world/venuegeo.ts";
import { FAST_SHARE, fastLane } from "../world/pitlane.ts";
import type { PitLevel } from "../world/pitlane.ts";
import { debugValue } from "../core/debug.ts";
import { centreStep } from "./centreStep.ts";
import { groundAt } from "../world/wear.ts";
import { dampSurface, surfaceById } from "../world/wet.ts";
import { WEATHER } from "../world/weather.ts";
import { coverEpoch } from "../world/coverfield.ts";
import { planPatches } from "./patchPlan.ts";
import { querySubtrack } from "../world/tyrewall.ts";
import { BARRIER_HALF } from "../world/barriers.ts";
import { GRAVITY } from "../cars.ts";
import { CAR_STATS } from "../carstats.ts";
import { brakeReach } from "./planBrake.ts";
import { airFlags } from "./airSpan.ts";
import { LEVEL } from "../world/state.ts";
import { flowBranch } from "./branchline.ts";
import type { Level, Lane } from "../world/types.ts";
import type {
  AiCar, PlanFactors, Branches, CarStat, Corner, LinePoint, Path, PathPoint, RacingLine,
  SpeedProfile,
} from "./types.ts";
const LINE_MARGIN = 1.6;     // m kept from the road edge (car half width ~0.9 + room)
// fraction of the measured cornering grip a PRO uses
// (calibrated: tools/aidrivecheck.mjs, clean at 0.88)
const K_CORNER = 0.88;
// fraction of grip planned for braking (0.80 arrived 4 m/s hot into Sweaty Lamb's S on gravel,
// MEASURED; the AI tune's 0.85 and 0.78, 11-21/22, raised the big crashes in packs on the tight and
// loose tracks - tools/scratch/_aibase.mjs, 4 seeds: Moanaco, Croughed RX)
export const K_BRAKE = 0.70;
// (TODO 3a2 bug 9) COMMIT OFF TARMAC - a 2WD car's corner grip planned on loose
// ground (mu COMMIT_LOW..COMMIT_MU: gravel, grass, sand, mud, snow; not wet tarmac 0.72, not ice
// 0.12) x COMMIT_K. MEASURED (tools/scratch/_aislip.mjs, Thruston and Knobhill laid in each
// surface): +1-3 % a lap for every car, no more offs for the 2WD cars, but the AWD cars off the
// road 1-3 s more a lap on gravel and snow, and every car on ice
const COMMIT_LOW = 0.25, COMMIT_MU = 0.7, COMMIT_K = 1.12;
/** The corner grip planned x this (1 without the switch). */
const commitOf = (grip: number, spec: AiCar["spec"]) => {
  const drive = spec.drive ?? 1, twoWheel = drive <= 0 || drive >= 1;
  return twoWheel && grip >= COMMIT_LOW && grip < COMMIT_MU ? COMMIT_K : 1;
};
// THE KERBS - beside a kerb the line may come to KERB_LINE_M m of the road's edge (the
// car's middle: ~0.3 m of wheel on the kerb), not LINE_MARGIN (the kerbs lie outside the edge, so
// the line never touched one)
const KERB_LINE_M = 0.6;
// m: hairpins get less of the grip, kC x R / (R + R_TIGHT). THE AI REWORK, A (owner-approved
// 11-23: faster corners): 2 m, not 6 - the plan took an R 11
// hairpin at 0.88 x 11 / 17 = 57 % of the car's grip, an R 25 one at 71 %. MEASURED 11-23
// (aifieldcheck, 8 circuits x hatch / F1 x 3 seeds, Realish, 6 cars): laps 0.8 % quicker,
// incidents 486 -> 548 (car-to-car hits 82 -> 49, solo spins / well off / put-backs up).
// TRIED, DROPPED: 0.95 of the grip (not 0.88) - incidents 641, the F1 at Naffcar 43 -> 137 and
// 26 % slower; 0.85 of the braking grip (not 0.70) - incidents 961; the downforce counted at the
// corner's own speed - the F1 at Thruston 0 -> 61 put-backs (tools/scratch/_aidiag.mjs).
const R_TIGHT = 2;
// m from an object on the road to the racing line (car half width 0.9 + tracking error)
const OBST_LINE = 1.6;
// m: a loose object closer than r + this to my lateral target is in the way (half a car + margin)
export const OBST_CLEAR = 1.1;
// m: the grip map is averaged along the track this far each way for the line's surface bias
const MU_SMOOTH = 20;
/**
 * The grip the AI plans with at a point. STANDING WATER (passed 11-07) is not planned round -
 * the line and the speed plan read the (damp) ground under a puddle, and the driver's feel for
 * the grip handles the slip, as on any change of ground. MEASURED (_ovalfield.mjs, Thruston, rain
 * 0.8, 6 AI): planning 0 / 30 / 60 / 100 % of a puddle's grip loss gave the same race - so none.
 * The damp ground stays in: the racing line is the drying line.
 * @param x m
 * @param y m
 * @returns mu
 */
function lineMu(x: number, y: number): number {
  const surface = groundAt(x, y).surface, grip = (surface && surface.mu) || 1;
  if (!surface || surface.id !== 'puddle' || !surface.under) return grip;
  return dampSurface(surfaceById(surface.under), WEATHER.wetness).mu || 1;
}
// m: line radius under which a stretch counts as a corner (mistakes are drawn per corner)
const CORNER_R = 70;

// ---------------------------------------------------------------- paths
// headings, radius over ~8 m, surface mu at every point
export function finishPath<P extends PathPoint>(pts: P[], closed: boolean, total: number,
  spacing?: number): Path<P> {
  const count = pts.length, step = spacing ?? total / (closed ? count : count - 1);
  for (let i = 0; i < count; i++) {
    const here = pts[i],
      next = closed ? pts[(i + 1) % count] : pts[Math.min(count - 1, i + 1)],
      prior = closed ? here : pts[Math.max(0, i - 1)];
    here.h = (closed || i < count - 1)
      ? Math.atan2(next.y - here.y, next.x - here.x)
      : Math.atan2(here.y - prior.y, here.x - prior.x);
  }
  const span = Math.max(2, Math.round(4 / Math.max(0.5, step)));
  for (let i = 0; i < count; i++) {
    const before = closed ? (i - span + count) % count : Math.max(0, i - span),
      after = closed ? (i + span) % count : Math.min(count - 1, i + span);
    let turnDelta = pts[after].h - pts[before].h;
    turnDelta = Math.atan2(Math.sin(turnDelta), Math.cos(turnDelta));
    const arc = Math.max(step, (closed ? 2 * span : after - before) * step);
    pts[i].R = arc / Math.max(1e-4, Math.abs(turnDelta));
    pts[i].turn = Math.sign(turnDelta);
  }
  for (const point of pts) point.mu = lineMu(point.x, point.y) * (point.edge ?? 1);
  return { pts, n: count, closed, total, sp: step, prof: {}, wetEpoch: groundEpoch() };
}

/** What racingLine reads about the level's road, made once and passed to its steps. */
interface LineCtx {
  level: Level;
  sub: NonNullable<Level["subtrack"]>;
  centre: NonNullable<Level["subtrack"]>["pts"];
  count: number;
  halfWidth: number;
  reach: number;
  // m kept from the edge on loose ground (the band's), 0 for none
  looseMargin: number;
}

/** Grip across the road at every point, smoothed along the track, and the best of each row. */
function gripMap(ctx: LineCtx) {
  const { sub, centre, count, reach } = ctx;
  // grip across the road at every point (1 m lateral steps): mu of whatever is there
  const lat: number[] = [];
  for (let offset = -reach; offset <= reach + 1e-6; offset += 1) lat.push(+offset.toFixed(2));
  const rawGrip = centre.map((point) => lat.map((offset) => lineMu(point.x + point.nx * offset,
    point.y + point.ny * offset)));
  // SMOOTHED ALONG THE TRACK (+-MU_SMOOTH m) before the surface bias reads it (requirement: Slidden
  // Hill dirt to tarmac, the AI still slows down!!). Where a surface edge crosses the road at an
  // angle, a few cross-sections are half dirt / half tarmac and the bias jerked the line
  // sideways there: a KINK (R 19-26 m on a straight, R 150-2000 either side) that the speed profile
  // read as a corner — 20 -> 11 m/s at Slidden's dirt -> tarmac (d 363), the same at 3 of its 4
  // changes (MEASURED, line dump).
  const smoothSpan = Math.max(1, Math.round(MU_SMOOTH / centreStep(sub, count)));
  const grip = rawGrip.map((row, i) => row.map((cell, col) => {
    let sum = 0;
    for (let shift = -smoothSpan; shift <= smoothSpan; shift++)
      sum += rawGrip[(i + shift + count) % count][col];
    return sum / (2 * smoothSpan + 1);
  }));
  const best = grip.map((row) => Math.max(...row));
  return { lat, grip, best };
}

/** The INSIDE of a hairpin: how far across the road the line may go on each side. */
function hairpinLimits(ctx: LineCtx) {
  const { sub, centre, count, reach } = ctx;
  // the INSIDE of a hairpin: an offset toward the centre of a tight centreline turn past ~0.6 R
  // folds the line back on itself (MEASURED: Slidden's start hairpin, offsets flipping +3.8 / -3.3
  // m every 5 m, line R 4 m, the AI crawling at 5 m/s)
  const low = new Float64Array(count).fill(-reach), high = new Float64Array(count).fill(reach);
  kerbReach(ctx, low, high);
  const span = Math.max(1, Math.round(4 / centreStep(sub, count)));
  for (let i = 0; i < count; i++) {
    const before = centre[(i - span + count) % count],
      after = centre[(i + span) % count],
      headBefore = Math.atan2(centre[i].y - before.y, centre[i].x - before.x),
      headAfter = Math.atan2(after.y - centre[i].y, after.x - centre[i].x);
    let turn = headAfter - headBefore;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const centreRadius = (2 * span * centreStep(sub, count)) / Math.max(1e-4, Math.abs(turn)),
      lim = Math.max(0.5, 0.6 * centreRadius);
    // turning left (turn > 0) the centre is on the left; the normal (nx, ny) = left of travel
    // when cross(t, n) > 0
    const tanX = after.x - before.x,
      tanY = after.y - before.y,
      nLeft = tanX * centre[i].ny - tanY * centre[i].nx > 0;
    if ((turn > 0) === nLeft) high[i] = Math.min(high[i], lim);
    else low[i] = Math.max(low[i], -lim);
  }
  return { low, high };
}

/**
 * Beside a kerb the line's limit on that side out to KERB_LINE_M from the road's edge.
 * @param ctx the line context
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
function kerbReach(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { sub, centre, count, halfWidth, reach } = ctx, wide = Math.max(reach,
    halfWidth - KERB_LINE_M);
  for (const kerb of sub.curvedKerbs || []) {
    const wraps = kerb.endDist < kerb.startDist;
    for (let i = 0; i < count; i++) {
      const dist = centre[i].dist;
      const beside = wraps ? dist >= kerb.startDist || dist <= kerb.endDist
        : dist >= kerb.startDist && dist <= kerb.endDist;
      if (!beside) continue;
      if (kerb.side === 'left') high[i] = wide;
      else low[i] = -wide;
    }
  }
}

/** OBJECTS ON THE ROAD narrow the limits for the line. */
function coneLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { level, sub, centre, count, halfWidth } = ctx;
  // OBJECTS ON THE ROAD narrow it for the line (requirement: try and avoid tyres and cones): a
  // resting cone / tyre / bale inside the road pushes that side's limit in to r + OBST_CLEAR from
  // it, over
  // its length; skipped if it would leave under 3 m (then it is a chicane of cones the line runs
  // through anyway). MEASURED before: Sweaty Lamb's apex tyres (0-2 m inside the edge) — 54 knocked
  // in 2 laps.
  for (const obj of level.cones || []) {
    if (obj.kind === 'banger' || obj.kind === 'caravan') continue;
    const hit = querySubtrack(sub, obj.x, obj.y);
    if (!(hit.dist < halfWidth + 0.5) || hit.seg == null) continue;
    const radius = obj.kind === 'bale' ? 0.8
        : obj.kind === 'tyrestack' ? 0.48 : obj.kind === 'tyre' ? 0.42 : 0.3,
      segIdx = hit.seg,
      stepM = centreStep(sub, count);
    for (let shift = -Math.ceil((radius + 2) / stepM);
      shift <= Math.ceil((radius + 2) / stepM); shift++) {
      const i = (segIdx + shift + count) % count,
        point = centre[i],
        across = (obj.x - point.x) * point.nx + (obj.y - point.y) * point.ny;
      if (across > 0) {
        const edge = across - radius - OBST_LINE;
        if (edge - low[i] >= 3) high[i] = Math.min(high[i], edge);
      } else {
        const edge = across + radius + OBST_LINE;
        if (high[i] - edge >= 3) low[i] = Math.max(low[i], edge);
      }
    }
  }
}

// WALLS BY THE EDGE (owner 11-08: "the fix should come from adjusting the racing line there"): an
// edge with a barrier within WALL_NEAR m of it - no run-off, as a pit wall - is given WALL_ROOM m
// more by the line than an edge with grass beyond (a driver leaves a wall more than a verge).
// MEASURED: Castle Kum's line ran 1.6 m off the edge along the pit wall through the grid, and a
// field funnelled onto it was squeezed into the wall (tools/scratch/_startcrash.mjs: every wall
// hit the pit wall). 20-car starts, 3 seeds, venue: wall hits 23 / 17 / 10 / 9, hard car hits
// 31 / 27 / 8 / 20 with no room / 1.5 / 2.5 / 3 m; the old level 2.5 m: 31 -> 7, 38 -> 11
const WALL_NEAR = 3.5, WALL_ROOM = 2.5;
// m between the points sampled along a barrier
const WALL_SAMPLE = 2;

/**
 * THE LOOSE-GROUND MARGIN: on the loose sectors (not tarmac, not broken tarmac) the
 * line keeps the band's margin from either edge - where the AI slides wider than the line's margin
 * allows for (MEASURED: tools/scratch/_pbzoff.mjs, every loose level).
 * @param ctx the line context (looseMargin: 0 for none)
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
function looseLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { sub, centre, count, halfWidth, looseMargin } = ctx;
  if (!looseMargin) return;
  const limit = Math.max(0.5, halfWidth - looseMargin);
  const sweeping = sweepingOf(centre, centreStep(sub, count));
  for (let i = 0; i < count; i++) {
    const dist = centre[i].dist, sector = sub.sectors.find((each) => dist >= each.startDist
      && dist < each.endDist);
    if (!sector || !isLoose(sector.surface?.id)) continue;
    // (none on a long sweeping bend - its radius LOOSE_SWEEP_R from either way along it for
    // LOOSE_SWEEP_M: the margin made the line turn tighter through it - MEASURED seeded, the grass
    // oval's dirt bends: off the inside 6 -> 26 times at the middle difficulty)
    if (sweeping[i]) continue;
    low[i] = Math.max(low[i], -limit);
    high[i] = Math.min(high[i], limit);
  }
}

// m: a bend's radius range that counts as sweeping, and how far along both ways it must hold;
// points either side a radius is read across
const LOOSE_SWEEP_R = [30, 150], LOOSE_SWEEP_M = 30, BEND_SPAN = 6;

/**
 * Whether each point lies on a long sweeping bend (radius in LOOSE_SWEEP_R for LOOSE_SWEEP_M
 * either way along the lap).
 * @param centre the road's points
 * @param stepM m between the points
 * @returns per point
 */
function sweepingOf(centre: LineCtx["centre"], stepM: number): boolean[] {
  const count = centre.length, span = Math.ceil(LOOSE_SWEEP_M / stepM);
  const sweep = centre.map((point, i) => {
    const radius = radiusAt(centre, i);
    return radius >= LOOSE_SWEEP_R[0] && radius <= LOOSE_SWEEP_R[1];
  });
  return sweep.map((isSweep, i) => {
    for (let off = -span; off <= span; off++) if (!sweep[(i + off + count) % count]) return false;
    return true;
  });
}

/**
 * The road's radius at a point (three points BEND_SPAN apart), m.
 * @param centre the road's points
 * @param i the point
 * @returns m (Infinity straight)
 */
function radiusAt(centre: LineCtx["centre"], i: number): number {
  const count = centre.length, here = centre[i];
  const back = centre[(i - BEND_SPAN + count) % count], ahead = centre[(i + BEND_SPAN) % count];
  const inX = here.x - back.x, inY = here.y - back.y, outX = ahead.x - here.x,
    outY = ahead.y - here.y;
  const cross = Math.abs(inX * outY - inY * outX);
  return cross < 1e-9 ? Infinity : Math.hypot(inX, inY) * Math.hypot(outX, outY)
    * Math.hypot(ahead.x - back.x, ahead.y - back.y) / (2 * cross);
}


/**
 * BARRIERS CLOSE BY THE EDGE narrow the limits for the line on their side.
 * @param ctx the line context
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
function wallLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { level, sub, centre, count, halfWidth, reach } = ctx, stepM = centreStep(sub, count),
    span = Math.ceil(WALL_SAMPLE / stepM), limit = Math.max(0.5, reach - WALL_ROOM);
  for (const barrier of level.barriers || []) {
    if (!BARRIER_HALF[barrier.kind]) continue;
    for (let seg = 0; seg < barrier.pts.length - 1; seg++) {
      const [fromX, fromY] = barrier.pts[seg], [toX, toY] = barrier.pts[seg + 1],
        samples = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / WALL_SAMPLE));
      for (let sample = 0; sample <= samples; sample++) {
        const share = sample / samples, x = fromX + (toX - fromX) * share,
          y = fromY + (toY - fromY) * share,
          hit = querySubtrack(sub, x, y), gap = hit.dist - halfWidth;
        if (hit.seg == null || !(gap >= 0 && gap <= WALL_NEAR)) continue;
        const point = centre[hit.seg], side = (x - point.x) * point.nx + (y - point.y) * point.ny;
        for (let shift = -span; shift <= span; shift++) {
          const i = (hit.seg + shift + count) % count;
          if (side > 0) high[i] = Math.min(high[i], limit);
          else low[i] = Math.max(low[i], -limit);
        }
      }
    }
  }
}

/** Gradient descent on each lateral offset, clamped to the road; returns the offsets. */
function smoothLine(
  ctx: LineCtx, map: ReturnType<typeof gripMap>, low: Float64Array, high: Float64Array,
) {
  const { sub, centre, count, reach } = ctx;
  const { lat, grip, best } = map;
  const off = new Float64Array(count),
    posX = new Float64Array(count),
    posY = new Float64Array(count),
    dx = new Float64Array(count),
    dy = new Float64Array(count);
  // energy = sum over i of |q(i-gap) - 2 q(i) + q(i+gap)|^2 (squared curvature at spacing gap);
  // gradient descent on each lateral offset, clamped to the road. (Neighbour-midpoint smoothing is
  // curve SHORTENING: it glued Naffcar's line to the inside all the way round.)
  // Coarse spacings first (whole-corner out-in-out shape), then fine, ending at gap = 1 (a coarser
  // gap couples only every gap-th point and the interleaved chains zig-zag against each other).
  const smooth = (gap: number, iters: number) => {
    for (let iter = 0; iter < iters; iter++) {
      for (let i = 0; i < count; i++) {
        posX[i] = centre[i].x + centre[i].nx * off[i];
        posY[i] = centre[i].y + centre[i].ny * off[i];
      }
      for (let i = 0; i < count; i++) {
        const before = (i - gap + count) % count, after = (i + gap) % count;
        dx[i] = posX[before] - 2 * posX[i] + posX[after];
        dy[i] = posY[before] - 2 * posY[i] + posY[after];
      }
      for (let i = 0; i < count; i++) {
        const before = (i - gap + count) % count, after = (i + gap) % count, point = centre[i];
        const gradX = dx[before] - 2 * dx[i] + dx[after],
          gradY = dy[before] - 2 * dy[i] + dy[after];
        let target = off[i] - 0.05 * (gradX * point.nx + gradY * point.ny);
        // SURFACE: if the line would sit on much worse grip than the best across this
        // cross-section, ease toward the nearest good offset
        const j = Math.max(0, Math.min(lat.length - 1, Math.round(target + reach)));
        if (grip[i][j] < 0.9 * best[i]) {
          let bestCol = -1, bestGap = Infinity;
          for (let col = 0; col < lat.length; col++)
            if (grip[i][col] >= 0.9 * best[i] && Math.abs(col - j) < bestGap) {
              bestGap = Math.abs(col - j);
              bestCol = col;
            }
          // a gentle bias (0.35 yanked the line into kinks at every patch edge)
          if (bestCol >= 0) target += 0.1 * (lat[bestCol] - target);
        }
        off[i] = Math.max(low[i], Math.min(high[i], target));
      }
    }
  };
  const step = centreStep(sub, count);   // m per point
  for (const metres of [40, 20, 10, 5, 2.5]) {
    const gap = Math.max(1, Math.round(metres / step));
    smooth(gap, 300);
  }
  smooth(1, 400);
  return off;
}

/** CORNERS: runs of R < CORNER_R (scanning from a straight); apex = tightest point. */
export function findCorners(pts: LinePoint[], count: number) {
  // CORNERS: runs of R < CORNER_R (scanning from a straight so a corner across the line is one
  // run); apex = tightest point
  const cid = new Int32Array(count).fill(-1), corners: Corner[] = [];
  let startIdx = pts.findIndex((point) => point.R >= CORNER_R);
  if (startIdx < 0) startIdx = 0;
  for (let scan = 0; scan < count; scan++) {
    const i = (startIdx + scan) % count;
    if (pts[i].R >= CORNER_R) continue;
    const prev = (i - 1 + count) % count;
    if (cid[prev] < 0) corners.push({ start: i, apex: i, turn: 0 });
    const corner = corners[corners.length - 1];
    cid[i] = corners.length - 1;
    if (pts[i].R < pts[corner.apex].R) corner.apex = i;
    corner.turn += pts[i].turn;
  }
  for (const corner of corners) corner.turn = Math.sign(corner.turn);
  return { cid, corners };
}

/** The racing line of a level (cached on the level), with its branch paths. */
export function racingLine(level: Level, band: number | null = null): RacingLine {
  if (band != null) return bandLine(level, band).line;
  if (level._line) return level._line;
  const made = buildLine(level, 0);
  level._line = made.line;
  level._branches = made.branches;
  return made.line;
}

/**
 * A band's line and branches, made once a level.
 * @param level the level
 * @param band the band's loose-ground margin, m
 * @returns the line and its branches
 */
function bandLine(level: Level, band: number) {
  const lines = (level._bandLines ??= new Map());
  let made = lines.get(band);
  if (!made) {
    made = buildLine(level, band);
    lines.set(band, made);
  }
  return made;
}

/**
 * The branches (joker, start lane) that go with a line from racingLine.
 * @param level the level
 * @param line the line
 * @returns its branches
 */
export function branchesOf(level: Level, line: RacingLine): Branches {
  for (const made of level._bandLines?.values() ?? []) if (made.line === line) return made.branches;
  return level._branches!;
}

/**
 * Builds a racing line and its branches.
 * @param level the level
 * @param looseMargin m kept from the edge on loose ground (0: none)
 * @returns the line and its branches
 */
function buildLine(level: Level, looseMargin: number) {
  // (! : a level with a lap has its subtrack by the time the AI looks)
  const sub = level.subtrack!,
    centre = sub.pts,
    count = centre.length,
    halfWidth = sub.width / 2,
    reach = Math.max(0.5, halfWidth - LINE_MARGIN);
  const ctx: LineCtx = { level, sub, centre, count, halfWidth, reach, looseMargin };
  const map = gripMap(ctx);
  const { low, high } = hairpinLimits(ctx);
  coneLimits(ctx, low, high);
  wallLimits(ctx, low, high);
  looseLimits(ctx, low, high);
  const off = smoothLine(ctx, map, low, high);
  // (cast: finishPath, just below, sets h, R, turn and mu on these points)
  const pts = centre.map((point, i) => ({
    x: point.x + point.nx * off[i], y: point.y + point.ny * off[i],
    nx: point.nx, ny: point.ny, dist: point.dist, off: off[i],
  } as LinePoint));
  const path = finishPath(pts, true, sub.totalDist, centreStep(sub, count));
  const { cid, corners } = findCorners(pts, count);
  const line: RacingLine = Object.assign(path, {
    hw: halfWidth, lat: map.lat, mu: map.grip, best: map.best, cid, corners,
  });
  return { line, branches: branches(level, line) };
}

// m of a road's half width a car needs before any is spare; the extra margin every
// road gives the least skilled (owner: "vary by skill even on narrow stages"), and how much of the
// spare width adds to it, up to LOOSE_EXTRA_MAX_M (a 13 m RX road: 1 m - LINE_MARGIN 1.6 m to 2.6 m
// by skill; a 9 m stage 0.2 m - a margin under LINE_MARGIN changes nothing: MEASURED seeded, the
// stages' lines byte-identical at 0.6-0.8 m); the bands' step
const LOOSE_ROOM_M = 4.5, LOOSE_SPREAD_M = 0.2, LOOSE_SPARE_K = 0.4, LOOSE_EXTRA_MAX_M = 1;
const LOOSE_BAND_M = 0.1;
// the skill range the field spans (ai/traits.ts: 0.3 at Mobile's weakest .. 1)
const SKILL_LOW = 0.3, SKILL_SPAN = 0.7;

/**
 * Whether a surface is loose ground for the line (not tarmac, broken tarmac or grass - MEASURED
 * seeded: the grass oval's AI off the road 6 -> 30 times at the middle difficulty with a margin).
 * @param surfaceId the surface's id
 * @returns true when loose
 */
const isLoose = (surfaceId?: string) => !!surfaceId && !/tarmac|broken|grass/.test(surfaceId);

/**
 * The loose-ground margin band a driver's line keeps (MEASURED, tools/scratch/
 * _pbzoff.mjs seeded, 16 seeds, every loose level at difficulties 0-4): LINE_MARGIN plus the road's
 * extra (LOOSE_SPREAD_M and some of its spare half width over LOOSE_ROOM_M) x (1 - skill)^2 - the
 * strong drivers near today's line (their margin over ~1.7 m put more of them off: Stade de Prance
 * at the hardest 19 -> 38) - a 13 m RX road 2.6 m at the weakest to 1.6 at the best, a 9 m stage
 * 1.8 to 1.6. A level with no loose sector (or the endless road): null (the one line).
 * @param level the level
 * @param skill the driver's skill, 0..1
 * @returns the band (m), or null
 */
export function looseBandOf(level: Level, skill: number): number | null {
  const sub = level.subtrack;
  if (level.endless || !sub) return null;
  if (!sub.sectors.some((sector) => isLoose(sector.surface?.id))) return null;
  const share = Math.max(0, Math.min(1, (skill - SKILL_LOW) / SKILL_SPAN));
  const spare = Math.max(0, sub.width / 2 - LOOSE_ROOM_M);
  const extra = Math.min(LOOSE_EXTRA_MAX_M, LOOSE_SPREAD_M + LOOSE_SPARE_K * spare);
  const margin = LINE_MARGIN + extra * (1 - share) ** 2;
  return Math.round(margin / LOOSE_BAND_M) * LOOSE_BAND_M;
}

// resample an open polyline at ~1 m and round its corners (ends fixed)
function openPath(coords: number[][], rounds = 40) {
  const out: PathPoint[] = [];
  for (let seg = 0; seg < coords.length - 1; seg++) {
    const [fromX, fromY] = coords[seg],
      [toX, toY] = coords[seg + 1],
      len = Math.hypot(toX - fromX, toY - fromY);
    if (len < 1e-3) continue;
    for (let along = 0; along < len; along += 1)
      out.push({
        x: fromX + (toX - fromX) * along / len, y: fromY + (toY - fromY) * along / len,
      } as PathPoint);
  }
  // (the two casts in openPath: finishPath sets h, R, turn and mu on these points)
  out.push({ x: coords[coords.length - 1][0], y: coords[coords.length - 1][1] } as PathPoint);
  for (let round = 0; round < rounds; round++)
    for (let i = 1; i < out.length - 1; i++) {
      out[i].x = 0.5 * out[i].x + 0.25 * (out[i - 1].x + out[i + 1].x);
      out[i].y = 0.5 * out[i].y + 0.25 * (out[i - 1].y + out[i + 1].y);
    }
  let total = 0;
  for (let i = 1; i < out.length; i++)
    total += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y);
  return { pts: out, total };
}
// (keep: only the points it passes - the road a car is on at a crossover, world/trackunder.ts)
export const nearestIdx = (pts: PathPoint[], x: number, y: number,
  keep?: (point: PathPoint) => boolean) => {
  let bestIdx = 0, bestDist = Infinity;
  for (let i = 0; i < pts.length; i++) {
    if (keep && !keep(pts[i])) continue;
    const dist = (pts[i].x - x) ** 2 + (pts[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; bestIdx = i; }
  }
  return bestIdx;
};
// a BRANCH: (main line for preM metres before entryI) -> the lane -> (merge onto the main line
// postA..postB metres after exitI); with usable its own racing line inside that ground (the joker)
export function branch(
  line: RacingLine, laneXY: number[][], entryI: number, exitI: number,
  preM = 25, postA = 15, postB = 35, rounds = 40,
  usable?: (x: number, y: number, margin: number) => boolean,
): Path {
  const count = line.n, step = line.sp, main = line.pts, raw = [];
  if (entryI >= 0)
    for (let dist = preM; dist > 0; dist -= 1) {
      const point = main[(entryI - Math.round(dist / step) + count * 4) % count];
      raw.push([point.x, point.y]);
    }
  raw.push(...laneXY);
  for (let dist = postA; dist <= postB; dist += 1) {
    const point = main[(exitI + Math.round(dist / step)) % count];
    raw.push([point.x, point.y]);
  }
  const open = openPath(raw, rounds);
  if (usable) open.total = flowBranch(open.pts, usable);
  const path = finishPath(open.pts, false, open.total);
  // the main-line index where it leaves
  path.switchI = entryI >= 0 ? (entryI - Math.round(preM / step) + count * 4) % count : -1;
  path.rejoin = (exitI + Math.round(postB / step)) % count;
  return path;
}
// m beside the pit lane's edge still read as the lane's (the fast lane only there)
const LANE_NEAR_M = 2;
function branches(level: Level, line: RacingLine): Branches {
  // (the two ! on level.subtrack: racingLine, our one caller, has already read it)
  const out: Branches = {}, lanes = level.lanes || [], halfWidth = level.subtrack!.width / 2;
  const laneDist = (lane: Lane, x: number, y: number) => {
    let bestDist = Infinity;
    const pts = lane.pts;
    for (let i = 0; i < pts.length - 1; i++) {
      const [fromX, fromY] = pts[i],
        [toX, toY] = pts[i + 1],
        vx = toX - fromX,
        vy = toY - fromY,
        lenSq = vx * vx + vy * vy || 1,
        frac = Math.max(0, Math.min(1, ((x - fromX) * vx + (y - fromY) * vy) / lenSq));
      bestDist = Math.min(bestDist, Math.hypot(fromX + vx * frac - x, fromY + vy * frac - y));
    }
    return bestDist;
  };
  const joker = level.joker;
  if (joker) {
    const lane = lanes.find(
      (cand) => laneDist(cand, joker.gate.x, joker.gate.y) < cand.width / 2 + 1,
    );
    if (lane) {
      const pts = lane.pts, laneXY = pts.map(([x, y]) => [x, y]);
      // its own racing line in the road or the lane, a longer run in and out to blend over
      // (ai/branchline.ts; passed 11-04)
      const sub = level.subtrack!, usable = (x: number, y: number, margin: number) => (
        querySubtrack(sub, x, y).dist <= halfWidth - margin
          || laneDist(lane, x, y) <= lane.width / 2 - margin);
      out.joker = branch(
        line, laneXY, nearestIdx(line.pts, pts[0][0], pts[0][1]),
        nearestIdx(line.pts, pts[pts.length - 1][0], pts[pts.length - 1][1]), 50, 15, 60, 25,
        usable,
      );
    }
  }
  // (?pitstops: the pit lane, a branch as the joker's - ai/driverPits.ts)
  const pits = (level as PitLevel).pits;
  if (pits) {
    const sub = level.subtrack!;
    // (on and beside the lane, its fast lane only - the half away from the boxes, the
    // line within FAST_SHARE of the lane's width of its middle, never at the lane's track-side edge
    // (MEASURED, Brands: the track's room let the line 0.3 m past it, into the pit wall);
    // ai/driverPits.ts crosses to its box)
    const fast = fastLane(pits);
    const fastOnly = (x: number, y: number, margin: number) => (
      distToLine(pits.pts, x, y) <= pits.width / 2 + LANE_NEAR_M
        ? distToLine(fast, x, y) <= pits.width * FAST_SHARE - margin
        : querySubtrack(sub, x, y).dist <= halfWidth - margin);
    const usable = fastOnly, laneXY = fast.map(([x, y]) => [x, y]);
    out.pit = branch(line, laneXY, nearestIdx(line.pts, pits.pts[0][0], pits.pts[0][1]),
      nearestIdx(line.pts, pits.pts[pits.pts.length - 1][0], pits.pts[pits.pts.length - 1][1]),
      50, 15, 60, 25, usable);
    // (from the fast lane across to a box and the aim past its middle - ai/driverPits.ts
    // onTheFastLane; a box can be more than half the lane's width off it)
    out.pit.latRoom = pits.width / 2 + LANE_NEAR_M;
  }
  // the START lane: the lane the spawn sits on, when the spawn is off the lap (Slidden Hill's RX
  // start straight)
  const spawn = level.spawn;
  if (spawn && querySubtrack(level.subtrack!, spawn.x, spawn.y).dist > halfWidth) {
    const lane = lanes.find((cand) => laneDist(cand, spawn.x, spawn.y) < cand.width / 2 + 1);
    if (lane) {
      const pts = lane.pts,
        // room for the grid behind
        back = [pts[0][0] - Math.cos(spawn.heading) * 60, pts[0][1] - Math.sin(spawn.heading) * 60];
      out.start = branch(
        line, [back, ...pts.map(([x, y]) => [x, y])], -1,
        nearestIdx(line.pts, pts[pts.length - 1][0], pts[pts.length - 1][1]), 0, 10, 30, 60,
      );
      out.startLane = lane;
    }
  }
  return out;
}
// STAGE RUN (main.ts: a rally stage with real start intervals): where a driver would be T s after
// leaving the start line from rest, or when it would reach toDist — its own speed profile x pace,
// with an acceleration limit (ACC_EST m/s^2, fading with speed) on a forward pass.
const ACC_EST = 4.5;
export function lineRun(
  level: Level, spec: AiCar["spec"], pace: number, seconds: number, toDist = Infinity,
) {
  return walkLine(level, spec, pace, seconds, toDist);
}

/**
 * A driver's planned run from the start line: the s at which it reaches each point of the line,
 * the same walk as lineRun (?projtime: a stage car's plan to compare its run with).
 * @param level the level
 * @param spec the car
 * @param pace its driver's pace
 * @param toDist m, where the plan ends
 * @returns the distance and the time at each point, from the start line
 */
export function lineTimes(level: Level, spec: AiCar["spec"], pace: number, toDist: number) {
  const dist: number[] = [0], time: number[] = [0];
  walkLine(level, spec, pace, Infinity, toDist, (at, elapsed) => {
    dist.push(at); time.push(elapsed);
  });
  return { dist: Float64Array.from(dist), time: Float64Array.from(time) };
}

/**
 * The planned time at a distance, from lineTimes' table (linear between its points).
 * @param plan lineTimes' result
 * @param dist m from the start line
 * @returns s (the table's last time past its end)
 */
export function planTimeAt(plan: { dist: Float64Array; time: Float64Array }, dist: number) {
  const { dist: ds, time: ts } = plan, last = ds.length - 1;
  if (!(dist > 0)) return 0;
  if (dist >= ds[last]) return ts[last];
  let lo = 0, hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ds[mid] <= dist) lo = mid; else hi = mid;
  }
  const span = ds[hi] - ds[lo];
  return span > 0 ? ts[lo] + (ts[hi] - ts[lo]) * (dist - ds[lo]) / span : ts[lo];
}

/**
 * lineRun's walk along the racing line, one point per step.
 * @param level the level
 * @param spec the car
 * @param pace its driver's pace
 * @param seconds s, where the run ends
 * @param toDist m, where the run ends
 * @param onStep called with each point's distance and the time there
 * @returns where it ended: x, y, heading, speed, time, distance
 */
function walkLine(level: Level, spec: AiCar["spec"], pace: number, seconds: number,
  toDist: number, onStep?: (dist: number, elapsed: number) => void) {
  const line = racingLine(level), prof = profileOf(line, spec, line),
    count = line.n, pts = line.pts;
  let startIdx = 0;
  // the start line (centreline distance 0)
  for (let i = 1; i < count; i++) if (pts[i].dist < pts[startIdx].dist) startIdx = i;
  let elapsed = 0, speed = 0;
  for (let step = 0; step < count; step++) {
    const target = Math.max(2, prof[startIdx] * pace),
      acc = Math.max(0.6, ACC_EST * (1 - speed / 70));
    speed = Math.min(target, Math.sqrt(speed * speed + 2 * acc * line.sp));
    elapsed += line.sp / Math.max(1, speed);
    startIdx = (startIdx + 1) % count;
    onStep?.(pts[startIdx].dist, elapsed);
    if (elapsed >= seconds || pts[startIdx].dist >= toDist) break;
  }
  const end = pts[startIdx];
  return { x: end.x, y: end.y, h: end.h, v: speed, t: elapsed, dist: end.dist };
}
export function aiPaths(level: Level) {
  const line = racingLine(level);
  return { line, ...level._branches };
}

// ------------------------------------------------ the speed profile (per path, per car model)
// from the car's MEASURED numbers (src/carstats.ts, lab surface mu 1.0): gripG = steady cornering
// g, brake100 = metres from 100 km/h
export function carGrip(spec: AiCar["spec"]) {
  const carId = String(spec.id).split('#')[0],
    stats: CarStat = CAR_STATS[carId] || {};
  // (?racegrip planGrip: a build's suspension and race tyre over its road car's measured grip)
  const gripG = (stats.gripG || spec.mu * 0.9) * (spec.planGrip || 1),
    brakeG = stats.brake100 ? (27.78 * 27.78) / (2 * stats.brake100) / GRAVITY : gripG * 0.8;
  return { id: carId, gripG, brakeG };
}
/**
 * The ground's grip epoch: the wetness step (weather.ts) and the cover field's (coverfield.ts).
 * @returns a number that changes when the ground's grip may have
 */
const groundEpoch = () => WEATHER.epoch * 1e6 + coverEpoch();

/**
 * The track got wetter or drier by a step (weather.ts): the path's grip is read again from the
 * ground (damp surfaces, the dry line) and every car's speed plan is made again from it, so the AI
 * brakes for the grip that is there.
 * @param path the path (changed in place)
 */
function regripPath(path: Path) {
  for (const point of path.pts) point.mu = lineMu(point.x, point.y) * (point.edge ?? 1);
  path.prof = {};
  path.wetEpoch = groundEpoch();
  path.muPlan ??= new Float64Array(path.n);
  planPatches(path.pts, path.closed, path.sp, path.muPlan);
}

/**
 * The speed plan's corner and braking grip factors for a car.
 * @param spec the car
 * @param kBo the driver's braking grip, if its own
 * @param paceK the PACE dial's multiplier (ai/tune.ts paceOf), 1 by default
 * @returns the corner and braking factors
 */
export function planGrips(spec: AiCar["spec"], kBo: number | undefined, paceK: number) {
  // aiK (cars.js, optional): a per-car confidence on the plan — a front-heavy AWD road car on loose
  // gravel ran 3 m/s hot into Sweaty Lamb corners and slid off 22 s a lap at Real with the roster's
  // numbers (MEASURED, aidrivecheck; the Subaroo WRZ)
  // (the two casts: debugValue is unknown; the tools set __AI_K / __AI_KB to numbers)
  const aiK = spec.aiK || 1;
  return { kCorner: (debugValue("AI_K") as number || K_CORNER) * aiK * paceK,
    kBrake: (kBo || debugValue("AI_KB") as number || K_BRAKE) * aiK * paceK };
}

export function profileOf(
  path: Path, spec: AiCar["spec"], main?: Path, kBo?: number, paceK = 1,
): SpeedProfile {
  const { id: carId, gripG, brakeG } = carGrip(spec);
  const { kCorner, kBrake } = planGrips(spec, kBo, paceK),
    key = carId + ':' + kCorner + ':' + kBrake;
  if (path.wetEpoch !== groundEpoch() || !path.muPlan) regripPath(path);
  if (path.prof[key]) return path.prof[key];
  // (the patches planned by their share - ai/patchPlan.ts)
  return path.prof[key] = planSpeeds(path, spec, main, paceK,
    { kCorner, kBrake, gripG, brakeG }, path.muPlan!);
}

/**
 * A path's speed plan: corner speeds, then the backward braking pass, by the grips given (null:
 * the points' own mu); main is a branch's main line, paceK the PACE dial's multiplier.
 * @returns m/s per point
 */
function planSpeeds(path: Path, spec: AiCar["spec"], main: Path | undefined, paceK: number,
  plans: PlanFactors, grips: Float64Array | null): SpeedProfile {
  const { kCorner, kBrake, gripG, brakeG } = plans;
  const count = path.n, speed = new Float64Array(count), spacing = path.sp, pts = path.pts;
  for (let i = 0; i < count; i++) {
    const radius = pts[i].R, grip = grips ? grips[i] : pts[i].mu;
    // (committed off tarmac - COMMIT_K)
    const steady = kCorner * commitOf(grip, spec) * (radius / (radius + R_TIGHT)) * grip * gripG
      * GRAVITY * radius;
    speed[i] = Math.min(95, Math.sqrt(steady));
  }
  // (a branch ends on its main line's speed; an open MAIN line - the highway's - has no rejoin)
  if (!path.closed && main && main !== path)
    speed[count - 1] = Math.min(speed[count - 1],
      profileOf(main, spec, undefined, undefined, paceK)[path.rejoin!]);
  // (over a kicker's flight the brakes do nothing - no braking credited there)
  const air = airFlags(pts, LEVEL.bumps);
  // backward braking pass (twice round a closed path so it wraps)
  for (let pass = 0; pass < (path.closed ? 2 : 1); pass++)
    for (let i = (path.closed ? count - 1 : count - 2); i >= 0; i--) {
      const nx = speed[(i + 1) % count], grip = grips ? grips[i] : pts[i].mu,
        decel = kBrake * grip * brakeG * GRAVITY;
      // (the braking left once the bend here takes its share of the grip)
      speed[i] = Math.min(speed[i], air && air[i] ? nx
        : brakeReach(nx, decel, speed[i], pts[i].R, grip * gripG * GRAVITY, spacing));
    }
  return speed;
}
