// ai/line.js — the racing line, branch paths and speed profiles.
//
// 1. RACING LINE, once per level (cached): lateral offsets from the centreline by MINIMUM-CURVATURE
//    descent inside the road (half width - LINE_MARGIN; the inside of a hairpin limited to 0.6 of
//    its radius so the line cannot fold), biased off any cross-section offset whose grip is well
//    below the best there (SURFACE AWARENESS). Corners found on it (runs with R < CORNER_R).
// 2. BRANCH PATHS: the JOKER lane (main line -> joker -> merge back onto the line) and the START
//    lane (an RX start straight off the lap), resampled and rounded, each with its own profile.
// 3. SPEED PROFILE per car model (cached per path): sqrt(K_CORNER x mu x gripG x g x R) from the
//    car's MEASURED grip (carstats.ts), then a backward braking pass, so the target at any point
//    already brakes for everything ahead.
import { distToLine } from "../world/venuegeo.ts";
import { FAST_SHARE, fastLane } from "../world/pitlane.ts";
import type { PitLevel } from "../world/pitlane.ts";
import { debugValue } from "../core/debug.ts";
import { FIX } from "../core/fixes.ts";
import { openCorners, type GripMap } from "./wideLine.ts";
import { linkedOffsets } from "./linkedLine.ts";
import { boostHairpins } from "./hairpinTurn.ts";
import { centreStep } from "./centreStep.ts";
import { groundAt, groundSurfaceOnly, layersAt } from "../world/wear.ts";
import { tyreGripOn } from "../physics/tyres.ts";
import { dampSurface, surfaceById } from "../world/wet.ts";
import { WEATHER } from "../world/weather.ts";
import { coverEpoch } from "../world/coverfield.ts";
import { bareMu, planPatches } from "./patchPlan.ts";
import { querySubtrack } from "../world/tyrewall.ts";
import { hairpinLimits, coneLimits, wallLimits, looseLimits, isLoose } from "./lineLimits.ts";
import type { LineCtx } from "./lineLimits.ts";
import { GRAVITY } from "../cars.ts";
import type { Surface } from "../world/types.ts";
import { CAR_STATS } from "../carstats.ts";
import { brakeReach } from "./planBrake.ts";
import { tipCapOf } from "./tipplan.ts";
import { airFlags } from "./airSpan.ts";
import { LEVEL } from "../world/state.ts";
import { flowBranch } from "./branchline.ts";
import { openHalfWidth } from "./gateBlind.ts";
import type { Level, Lane } from "../world/types.ts";
import type {
  AiCar, PlanFactors, Branches, CarStat, Corner, LinePoint, Path, PathPoint, RacingLine,
  SpeedProfile,
} from "./types.ts";
// (?wideline: WIDE_MARGIN m from the edge on tarmac, the car's side 0.3 m off the edge)
const WIDE_MARGIN = 1.2;
const LINE_MARGIN = 1.6;     // m kept from the road edge (car half width ~0.9 + room)
// fraction of the measured cornering grip a PRO uses (calibrated: tools/aidrivecheck.mjs, 0.88)
export const K_CORNER = 0.88;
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
// m: hairpins get less of the grip, kC x R / (R + R_TIGHT). THE AI REWORK, A (owner-approved
// 11-23: faster corners): 2 m, not 6 - the plan took an R 11
// hairpin at 0.88 x 11 / 17 = 57 % of the car's grip, an R 25 one at 71 %. MEASURED 11-23
// (aifieldcheck, 8 circuits x hatch / F1 x 3 seeds, Realish, 6 cars): laps 0.8 % quicker,
// incidents 486 -> 548 (car-to-car hits 82 -> 49, solo spins / well off / put-backs up).
// TRIED, DROPPED: 0.95 of the grip (not 0.88) - incidents 641, the F1 at Naffcar 43 -> 137 and
// 26 % slower; 0.85 of the braking grip (not 0.70) - incidents 961; the downforce counted at the
// corner's own speed - the F1 at Thruston 0 -> 61 put-backs (tools/scratch/_aidiag.mjs).
const R_TIGHT = 2;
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
  return surfaceLineMu(groundAt(x, y).surface);
}

/**
 * lineMu for a surface already read.
 * @param surface the ground's surface at the point
 * @returns mu
 */
function surfaceLineMu(surface: Surface | undefined): number {
  const grip = (surface && surface.mu) || 1;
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
/**
 * The grip the line's SHAPE is laid by: the level's own ground, not what the weather has put on it
 * (its snow, ice and frost come and go, but the line is made once a level: made on a snowy day, it
 * swung round patches that were gone by the next race). The speed plan and the driver's feel
 * handle what lies there now (ai/patchPlan.ts).
 * @param x m
 * @param y m
 * @returns mu
 */
function shapeMu(x: number, y: number): number {
  const { cover, area, fixed } = layersAt(x, y);
  return cover && !area && !fixed ? bareMu(x, y) : lineMu(x, y);
}
// rows of grip read, and rounds of smoothing, between two breaks of the line's work (lineSteps)
const PIECE_ROWS = 48, PIECE_ROUNDS = 20;

/** Grip across the road at every point, smoothed along the track, and the best of each row. */
function* gripMap(ctx: LineCtx): Generator<undefined, GripMap> {
  const { sub, centre, count, reach } = ctx;
  // grip across the road at every point (1 m lateral steps): mu of whatever is there
  const lat: number[] = [];
  for (let offset = -reach; offset <= reach + 1e-6; offset += 1) lat.push(+offset.toFixed(2));
  const rawGrip: number[][] = [];
  for (const point of centre) {
    rawGrip.push(lat.map((offset) => shapeMu(point.x + point.nx * offset,
      point.y + point.ny * offset)));
    if (rawGrip.length % PIECE_ROWS === 0) yield;
  }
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


/** Gradient descent on each lateral offset, clamped to the road; returns the offsets. */
function* smoothLine(
  ctx: LineCtx, map: GripMap, low: Float64Array, high: Float64Array,
): Generator<undefined, Float64Array> {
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
  for (const metres of [40, 20, 10, 5, 2.5, 0]) {
    const rounds = metres > 0 ? 300 : 400;
    const gap = Math.max(1, Math.round(metres / step));
    for (let done = 0; done < rounds; done += PIECE_ROUNDS) {
      smooth(gap, PIECE_ROUNDS);
      yield;
    }
  }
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
export function racingLine(level: Level, band: number | null = null, share = 0): RacingLine {
  if (share > 0) return bandLine(level, band ?? 0, share).line;
  if (band != null) return bandLine(level, band).line;
  if (!level._line) wholeOf(lineSteps(level, null, 0));
  return level._line!;
}

/** Runs a line's work to its end at once. */
function wholeOf<Made>(steps: Generator<undefined, Made>): Made {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/**
 * Makes the line racingLine then finds, in pieces (a caller with frames to keep short stops
 * between them). The ground must not change meanwhile.
 * @param level the level
 * @param band as racingLine's
 * @param share as racingLine's
 * @yields after each piece
 */
export function* lineSteps(level: Level, band: number | null, share: number):
  Generator<undefined, void> {
  if (share <= 0 && band === null) {
    if (level._line) return;
    const { line, branches: lanes } = yield* buildLine(level, 0);
    level._line = line;
    level._branches = lanes;
    return;
  }
  const lines = (level._bandLines ??= new Map()), key = lineKey(band ?? 0, Math.max(0, share));
  if (!lines.has(key)) lines.set(key, yield* buildLine(level, band ?? 0, Math.max(0, share)));
}

/** One line per band and share: the share's hundredths ride above the band's tenths. */
const lineKey = (band: number, share: number): number => band + Math.round(share * 100) * 1000;

/**
 * A band's line and branches, made once a level.
 * @param level the level
 * @param band the band's loose-ground margin, m
 * @param share ?linkedbends: the share of the quickest line through linked bends (0: none)
 * @returns the line and its branches
 */
function bandLine(level: Level, band: number, share = 0) {
  const key = lineKey(band, share);
  if (!level._bandLines?.has(key)) wholeOf(lineSteps(level, band, share));
  return level._bandLines!.get(key)!;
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
 * @param share ?linkedbends: the share of the quickest line through linked bends (0: none)
 * @yields after each piece of the work
 * @returns the line and its branches
 */
function* buildLine(level: Level, looseMargin: number, share = 0) {
  // (! : a level with a lap has its subtrack by the time the AI looks)
  const sub = level.subtrack!,
    centre = sub.pts,
    count = centre.length,
    halfWidth = sub.width / 2,
    reach = Math.max(0.5, halfWidth - (FIX.wideline && !debugValue("WNOLINE")
      ? (debugValue("WIDE_MARGIN") as number || WIDE_MARGIN) : LINE_MARGIN));
  const wallReach = Math.max(0.5, halfWidth - LINE_MARGIN);
  const ctx: LineCtx = { level, sub, centre, count, halfWidth, reach, wallReach, looseMargin };
  const map = yield* gripMap(ctx);
  const { low, high } = hairpinLimits(ctx);
  coneLimits(ctx, low, high);
  wallLimits(ctx, low, high);
  looseLimits(ctx, low, high);
  const base = yield* smoothLine(ctx, map, low, high);
  const wide = FIX.wideline && !debugValue("WNOLINE");
  const opened = wide ? yield* openCorners(ctx, map, low, high, base) : base;
  // (LB_MODE 2: the quick line starts from the plain line, not the wide line)
  const start = debugValue("LB_MODE") === 2 ? base : opened;
  const off = share > 0 ? yield* linkedOffsets(ctx, low, high, start, share) : opened;
  // (cast: finishPath, just below, sets h, R, turn and mu on these points)
  const pts = centre.map((point, i) => ({
    x: point.x + point.nx * off[i], y: point.y + point.ny * off[i],
    nx: point.nx, ny: point.ny, dist: point.dist, off: off[i],
  } as LinePoint));
  const path = finishPath(pts, true, sub.totalDist, centreStep(sub, count));
  const { cid, corners } = findCorners(pts, count);
  const line: RacingLine = Object.assign(path, {
    hw: openHalfWidth(level, halfWidth),
    lat: map.lat, mu: map.grip, best: map.best, cid, corners,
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
// (onStep: called with each point's distance and the time there - ai/lineplan.ts's table)
export function lineRun(
  level: Level, spec: AiCar["spec"], pace: number, seconds: number, toDist = Infinity,
  onStep?: (dist: number, elapsed: number) => void,
) {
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
 * Whether the ground along a path is what its plans were made on: the same surface at every point
 * and the same wetness (a patch of mud drying off the line moves the epoch too).
 * @param path the path, read before
 * @returns true when its plans still hold
 */
function isGroundSame(path: Path): boolean {
  const { surfaces, pts } = path;
  return !!surfaces && path.wetnessRead === WEATHER.wetness
    && pts.every((point, place) => surfaces[place] === groundSurfaceOnly(point.x, point.y));
}

/**
 * The track got wetter or drier by a step (weather.ts): the path's grip is read again from the
 * ground (damp surfaces, the dry line) and every car's speed plan is made again from it, so the AI
 * brakes for the grip that is there.
 * @param path the path (changed in place)
 */
function regripPath(path: Path) {
  if (path.muPlan && isGroundSame(path)) {
    path.wetEpoch = groundEpoch();
    return;
  }
  // (the ground read ONCE per point: the grip, the patches' bare road and the braking grip
  // share it; the bare road's own surface never changes, so it is kept)
  const surfaces = path.surfaces ??= new Array<Surface | undefined>(path.n);
  path.pts.forEach((point, place) => {
    const surface = surfaces[place] = groundSurfaceOnly(point.x, point.y);
    point.mu = surfaceLineMu(surface) * (point.edge ?? 1);
  });
  path.prof = {};
  path.wetEpoch = groundEpoch();
  path.wetnessRead = WEATHER.wetness;
  path.muPlan ??= new Float64Array(path.n);
  path.bareSurfaces ??= path.pts.map((point) => surfaceById(layersAt(point.x, point.y).base));
  planPatches(path.pts, path.closed, path.sp, path.muPlan, path.bareSurfaces);
  if (FIX.wideline && path.closed && !debugValue("WNOBRAKE"))
    path.brakeK = brakeKOf(path, surfaces);
}

/**
 * (?wideline) The ground's braking grip over its cornering grip at each point: the surface's
 * longK (gravel 1.30, wet 0.92, mud 0.85). MEASURED (tools/scratch/fd-braketest.mjs): the car's
 * full-brake decel on a level's ground is its lab decel x mu x longK (gravel: 8.35 m/s2 real,
 * 4.5 planned from mu alone).
 * @param path the path
 * @param surfaces the ground's surface at each point
 * @returns longK per point
 */
function brakeKOf(path: Path, surfaces: (Surface | undefined)[]): Float64Array {
  const out = new Float64Array(path.n);
  for (let i = 0; i < path.n; i++) {
    out[i] = surfaces[i]?.longK || 1;
  }
  return out;
}

// (?wideline) the braking grip the plan counts (a share of the car's real braking on the ground):
// the field's weakest keeps LIGHT_WEAK, the best driver plans up to LIGHT_TOP, the others between
// by their skill share (traits.brakeShare); round 4 measured tops 0.65 .. 0.80 (ai-tuning.md)
const LIGHT_WEAK = 0.585, LIGHT_TOP = 0.65;

/**
 * The braking grip a driver plans on a path (?wideline: on a circuit or stage line the plan counts
 * a share of the car's real braking, a skilled driver's later; the highway's open lanes keep the
 * plain one; tools' dials: WTOP = the best driver's share, WR0 = the round-2 plain wide line).
 * @param path the path
 * @param traits the driver's traits
 * @returns the kBrake for profileOf
 */
export function planBrakeOf(path: Path,
  traits: { kBrake?: number; brakeGain?: number; brakeShare?: number }) {
  if (!FIX.wideline || !path.closed || traits.kBrake === undefined) return traits.kBrake;
  if (debugValue("WR0")) return Math.round((traits.kBrake + (traits.brakeGain ?? 0)) * 100) / 100;
  const top = (debugValue("WTOP") as number | undefined) ?? LIGHT_TOP;
  return Math.round((LIGHT_WEAK + (top - LIGHT_WEAK) * (traits.brakeShare ?? 0)) * 100) / 100;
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

/**
 * The planned grip per point for a car on a tyre (?wideline): the path's planned grip times what
 * the fitted tyre gives on the ground at that point (physics/tyres.ts tyreGripOn: its own number
 * for the surface, the wet number as the ground is wet). The measured stock grip (carstats) is of
 * the stock tyre, which counts 1 everywhere, so the ratio is the tyre's own factor.
 * @param path the path (muPlan made, its surfaces read)
 * @param tyre the fitted tyre
 * @returns the grip per point
 */
function tyreGrips(path: Path, tyre: Parameters<typeof tyreGripOn>[0]): Float64Array {
  const grips = new Float64Array(path.n);
  for (let i = 0; i < path.n; i++) {
    const surface = path.surfaces![i];
    grips[i] = path.muPlan![i] * (surface ? tyreGripOn(tyre, surface) : 1);
  }
  return grips;
}

export function profileOf(
  path: Path, spec: AiCar["spec"], main?: Path, kBo?: number, paceK = 1, tipShare?: number,
): SpeedProfile {
  const { id: carId, gripG, brakeG } = carGrip(spec);
  const { kCorner, kBrake } = planGrips(spec, kBo, paceK);
  // (?rollsense: the corners planned under the car's tip point - ai/tipplan.ts)
  const tipAy = tipCapOf(spec as never, tipShare);
  // (?wideline on a circuit, ?aityres on any road: the plan reads whatever tyre is fitted, per
  // surface - tyreGrips)
  const tyre = (FIX.wideline && path.closed) || FIX.aityres ? spec.tyre : null,
    key = carId + ':' + kCorner + ':' + kBrake + (tyre ? ':' + tyre.id + ':' + gripG : '')
      + (tipAy ? ':t' + tipAy.toFixed(1) : '');
  if (path.wetEpoch !== groundEpoch() || !path.muPlan) regripPath(path);
  if (path.prof[key]) return path.prof[key];
  // (the patches planned by their share - ai/patchPlan.ts)
  return path.prof[key] = planSpeeds(path, spec, main, paceK,
    { kCorner, kBrake, gripG, brakeG, tipAy }, tyre ? tyreGrips(path, tyre) : path.muPlan!);
}

/**
 * The backward braking pass over a speed plan (twice round a closed path so it wraps).
 * @param path the path
 * @param speed the corner speeds, m/s (changed to the plan)
 * @param plans the plan's factors
 * @param grips the planned grip per point (null: the points' own mu)
 * @param air which points are in flight (no braking credited there), or null
 */
function brakePass(path: Path, speed: Float64Array, plans: PlanFactors, grips: Float64Array | null,
  air: ReturnType<typeof airFlags>) {
  const { kBrake, gripG, brakeG } = plans;
  const count = path.n, spacing = path.sp, pts = path.pts;
  for (let pass = 0; pass < (path.closed ? 2 : 1); pass++)
    for (let i = (path.closed ? count - 1 : count - 2); i >= 0; i--) {
      const nx = speed[(i + 1) % count], grip = grips ? grips[i] : pts[i].mu,
        decel = kBrake * grip * (path.brakeK ? path.brakeK[i] : 1) * brakeG * GRAVITY;
      // (the braking left once the bend here takes its share of the grip)
      speed[i] = Math.min(speed[i], air && air[i] ? nx
        : brakeReach(nx, decel, speed[i], pts[i].R, grip * gripG * GRAVITY, spacing));
    }
}

/**
 * A path's speed plan: corner speeds, then the backward braking pass, by the grips given (null:
 * the points' own mu); main is a branch's main line, paceK the PACE dial's multiplier.
 * @returns m/s per point
 */
function planSpeeds(path: Path, spec: AiCar["spec"], main: Path | undefined, paceK: number,
  plans: PlanFactors, grips: Float64Array | null): SpeedProfile {
  const { kCorner, gripG } = plans;
  const count = path.n, speed = new Float64Array(count), pts = path.pts;
  for (let i = 0; i < count; i++) {
    const radius = pts[i].R, grip = grips ? grips[i] : pts[i].mu;
    // (committed off tarmac - COMMIT_K)
    const steady = kCorner * commitOf(grip, spec) * (radius / (radius + R_TIGHT)) * grip * gripG
      * GRAVITY * radius;
    speed[i] = Math.min(95, Math.sqrt(steady));
  }
  boostHairpins(path, speed, paceK, grips);
  // (?rollsense: no corner planned past the sideways g the car lifts at, in its driver's share)
  if (plans.tipAy) for (let i = 0; i < count; i++)
    speed[i] = Math.min(speed[i], Math.sqrt(plans.tipAy * pts[i].R));
  // (a branch ends on its main line's speed; an open MAIN line - the highway's - has no rejoin)
  if (!path.closed && main && main !== path)
    speed[count - 1] = Math.min(speed[count - 1],
      profileOf(main, spec, undefined, undefined, paceK, undefined)[path.rejoin!]);
  // (over a kicker's flight the brakes do nothing - no braking credited there)
  const air = airFlags(pts, LEVEL.bumps);
  brakePass(path, speed, plans, grips, air);
  return speed;
}
