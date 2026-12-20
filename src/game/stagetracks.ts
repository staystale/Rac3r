// game/stagetracks.ts - A STAGE'S TYRE TRACKS FROM THE CARS ALREADY THROUGH (owner
// 11-22: "paint tyre tracks from the start line for each car that has already driven,
// randomised", connected to where each car is when it appears down the stage; cheap - no run is
// simulated). Each car started before you lays its wheels' marks (the skid-mark layer's own:
// marks.ts, a rut on loose ground, nothing on tarmac where a rolling tyre leaves nothing) along
// the racing line from the start line to where it was placed (game/grid.ts spawnAI) - or the
// whole stage for a car already home - off the line by a smooth wander of its own, easing back
// onto the line over TRACK_JOIN_M before the car so its own marks carry straight on (the painted
// wheels are the car's: the layer joins each wheel's next mark to its last).
import { racingLine } from '../ai/line.ts';
import { lcg } from '../core/random.ts';
import { groundAt } from '../world/wear.ts';
import { FIX } from '../core/fixes.ts';
import { MARK_WET } from '../world/surfaces.ts';
import { START_STEP } from './order.ts';
import { beginPass, addPoint, endPass, type TrackPass } from '../world/trackline.ts';
import type { MarkTracks } from '../marktrack.ts';
import { LEVEL } from '../world/state.ts';
import { incidentsOf, laidLeanOf } from '../ai/laidline.ts';
import { gateLeanOf } from '../ai/gateBlind.ts';
import { game } from './state.ts';
import type { GameCar } from './state.ts';

// m: a car's own line off the racing line (its base, either side); the long and the short wander's
// size and length; the run back onto the line before the car
// (owner on round202: the cars' ruts merged into one dark band - each car now further off the
// next, its own line wandering less: two thin tracks a car)
const TRACK_BASE_M = 1, TRACK_LONG_M = 0.4, TRACK_LONG_L = 120, TRACK_SHORT_M = 0.15,
  TRACK_SHORT_L = 37, TRACK_JOIN_M = 25;
// m between the painted wheels' stamps: a car's own at ~30 m/s (the sim's 120 Hz step). At the
// racing line's own spacing (~1.5 m) every joint of two strokes doubled up into a dark bar across
// the rut - the owner's "strange horizontal lines" (round202).
const TRACK_STAMP_M = 0.25;
// ?tracks: the stored wheels' points are POINT_STEP_M apart (world/trackline.ts), not stamps
const TRACK_STORE_STEP_M = 1;
// m: kept this far inside the road's edge
const TRACK_EDGE_M = 1;

/**
 * A number of the level's own (its id), so each stage's tracks are its own.
 * @returns the seed
 */
const levelSeed = () => [...LEVEL.id].reduce((sum, char) => Math.imul(sum, 31) + char.charCodeAt(0)
  | 0, 7);

/**
 * A car's wander off the racing line along the stage: smooth, its own (seeded by its number).
 * @param seed the car's seed
 * @returns m off the line at a stage distance, m
 */
function wanderOf(seed: number): (dist: number) => number {
  const rand = lcg(seed >>> 0);
  const base = (rand() * 2 - 1) * TRACK_BASE_M, phaseLong = rand() * Math.PI * 2,
    phaseShort = rand() * Math.PI * 2;
  return (dist) => base + TRACK_LONG_M * Math.sin(dist / TRACK_LONG_L * Math.PI * 2 + phaseLong)
    + TRACK_SHORT_M * Math.sin(dist / TRACK_SHORT_L * Math.PI * 2 + phaseShort);
}

/**
 * ?linevary: a car's own line off the racing line and its incidents (ai/laidline.ts): by its
 * live driver's own numbers (traits, band line, corner habit), so its tracks are where it drives;
 * ?gateblind adds its runs from gate to gate.
 * @param car the car
 * @param line the racing line
 * @returns its lean between two points of the line and its incidents by stage distance, or null
 */
function ownLine(car: GameCar, line: ReturnType<typeof racingLine>) {
  const traits = car._traits;
  if (!traits) return null;
  // (?gateblind: the straight runs from gate to gate its live driver makes, ai/gateBlind.ts)
  const gates = FIX.gateblind && LEVEL.dakar ? gateLeanOf(LEVEL, line, traits) : null;
  if (!FIX.linevary && !gates) return null;
  const choice = FIX.linevary ? laidLeanOf(LEVEL, line, traits, car) : () => 0;
  return {
    lean: (prior: number, next: number, share: number) => choice(prior) * (1 - share)
      + choice(next) * share + (gates ? gates(prior) * (1 - share) + gates(next) * share : 0),
    incident: FIX.linevary ? incidentsOf(traits, LEVEL.stage?.finish ?? 0) : () => 0,
  };
}

/**
 * Walks a car's tracks from the start line to a stage distance: its position on the racing line
 * plus its own wander, every `stepM`.
 * @param car the car (its marks carry on from these)
 * @param endDist the stage distance its tracks run to, m
 * @param stepM m between two samples
 * @param onSample called with the painted body (placed, on its ground) and its stage distance
 * @returns the samples
 */
function walkTracks(car: GameCar, endDist: number, stepM: number,
  onSample: (painter: GameCar, dist: number) => void): number {
  const line = racingLine(LEVEL), pts = line.pts, count = line.n;
  let index = 0;
  for (let i = 1; i < count; i++) if (pts[i].dist < pts[index].dist) index = i;
  // (the car's own mark id first: the painted wheels share it, so its marks join on)
  game.marks.wheelsOf(car);
  const wander = wanderOf(Math.imul(car.num || 1, 2654435761) ^ levelSeed()), painter =
    Object.create(car) as GameCar;
  painter.t = { ...car.t, slipSpeedF: 0, slipSpeedR: 0 };
  painter.wheelSurf = null;
  const own = ownLine(car, line);
  let samples = 0;
  const room = line.hw - TRACK_EDGE_M;
  let prev = pts[index];
  for (let step = 1; step < count; step++) {
    const prevIndex = index;
    index = (index + 1) % count;
    const point = pts[index];
    // (past the car, or round the line's end)
    if (point.dist < prev.dist || prev.dist >= endDist) break;
    // every stepM between two of the line's points
    const span = point.dist - prev.dist, parts = Math.max(1, Math.ceil(span / stepM));
    for (let part = 1; part <= parts; part++) {
      const share = part / parts, dist = prev.dist + span * share;
      if (dist > endDist) break;
      const ease = Math.min(1, (endDist - dist) / TRACK_JOIN_M);
      const lineOff = prev.off + (point.off - prev.off) * share;
      const lean = own ? own.lean(prevIndex, index, share) : wander(dist);
      const off = Math.max(-room, Math.min(room, lineOff + lean * ease)) - lineOff
        + (own ? own.incident(dist) * ease : 0);
      const normalX = prev.nx + (point.nx - prev.nx) * share,
        normalY = prev.ny + (point.ny - prev.ny) * share;
      painter.x = prev.x + (point.x - prev.x) * share + normalX * off;
      painter.y = prev.y + (point.y - prev.y) * share + normalY * off;
      painter.heading = Math.atan2(point.y - prev.y, point.x - prev.x);
      painter.surface = groundAt(painter.x, painter.y).surface as GameCar['surface'];
      onSample(painter, dist);
      samples++;
    }
    prev = point;
  }
  return samples;
}

/**
 * Lays one car's tracks from the start line to a stage distance, stamped into the marks layer.
 * @param car the car
 * @param endDist the stage distance its tracks run to, m
 * @returns the marks stamped
 */
function layTracks(car: GameCar, endDist: number): number {
  return walkTracks(car, endDist, TRACK_STAMP_M,
    (painter) => game.marks.stamp(game.marks.wheelsOf(painter)));
}

/**
 * ?tracks: lays one car's tracks into the tyre-track store (no canvas painting): each wheel's
 * path a point a metre where its ground takes a mark, each point with the time the car passed it
 * (its start interval and its pace: before the green it is negative), so the marks fade by their
 * own age.
 * @param car the car
 * @param endDist the stage distance its tracks run to, m
 * @param tracks the store's marks side
 * @returns the samples walked
 */
function layStoredTracks(car: GameCar, endDist: number, tracks: MarkTracks): number {
  const passes: (TrackPass | null)[] = [null, null, null, null];
  // (its time since its start when you were first placed: grid.ts placeStageCar's headS)
  const sinceStart = -(car._stageStart ?? 0) - 4 * START_STEP, pace = car._projK ?? 1;
  const base = tracks.now(), store = tracks.store;
  const samples = walkTracks(car, endDist, TRACK_STORE_STEP_M, (painter, dist) => {
    const time = base - Math.max(0, sinceStart - (car._predAt ? car._predAt(dist) * pace : 0));
    const wheels = game.marks.wheelsOf(painter);
    for (let slot = 0; slot < wheels.length; slot++) {
      const wheel = wheels[slot], mark = wheel.mark;
      if (!mark || mark === MARK_WET) {
        if (passes[slot]) endPass(store, passes[slot]!);
        passes[slot] = null;
        continue;
      }
      const pass = passes[slot]
        || (passes[slot] = beginPass(parseInt(wheel.key, 10), slot, false));
      const kind = tracks.kindFor(mark, wheel.width);
      addPoint(store, pass, wheel.x, wheel.y, time, tracks.laidAlpha(mark.alpha * 0.6, kind),
        kind);
    }
  });
  for (const pass of passes) if (pass) endPass(store, pass);
  return samples;
}

/**
 * Lays the tracks of every car already through the start (a rally stage): on the
 * road ahead of you to where it is, home over the whole stage.
 * @returns ms it took (the tools read it: window.__game.stageTracksMs)
 */
export function layStageTracks(): number {
  const began = performance.now();
  if (!LEVEL.stage) return 0;
  const tracks = FIX.tracks ? game.marks.tracks : null;
  const lay = (car: GameCar, endDist: number) => tracks ? layStoredTracks(car, endDist, tracks)
    : layTracks(car, endDist);
  for (const entry of game.ai) {
    const car = entry.car;
    if ((car._slot ?? 0) < 0 && car._prog != null) lay(car, car._prog);
  }
  for (const car of game.aiDone || []) lay(car, LEVEL.stage.finish);
  return performance.now() - began;
}
