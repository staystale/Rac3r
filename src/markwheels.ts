// markwheels.ts - WHERE EACH WHEEL OF A CAR IS and what it marks (split from marks.ts): the four
// corners (a trailer's six) in world space, each with its own ground's mark and spray, its slip and
// heat. Read by the marks layer, the tyre-track store and the particles.

import { MARK_WET, SURFACES } from "./world/surfaces.ts";
import { WEATHER } from "./world/weather.ts";
import {
  CORNER_OF_WHEEL, halfTrackAt, wheelGone, metalCorner, hasOwnWheelWear, trailerAxleX,
  trailerHalfTrack,
} from "./world/wheels.ts";
import { MARK_GOUGE } from "./world/metalscrape.ts";
import { dragReach } from "./world/debris.ts";
import type { Mark, Spray, Surface, WheelGround } from './world/types.ts';

let nextMarkId = 0;

/** One wheel this step: where, how hard it slips, how wide, what it marks and throws, its heat. */
export interface MarkWheel {
  key: string; x: number; y: number; slip: number; width: number;
  mark?: Mark | null;   // set only by loose surfaces (undefined = ordinary skid marks), or a rim
  spray?: Spray | null; heat: number;
  liquid?: string | null; under?: string;   // standing liquid under it (render/watersplash.ts)
  front: boolean;   // on the front axle (render/tyresmoke.ts)
  slot: number;   // its own number on the body, 0..5: the same when another wheel is gone
}

/** What the marks read of a car. */
/** The ground as the marks read it (the car's, cars.ts, or a level's). */
export type MarkSurface = WheelGround & { id?: string; under?: string };

export interface MarkCar {
  x: number; y: number; heading: number;
  spec: { lf: number; lr: number; trackWidth: number; trackR?: number; tyreWidth: number;
    wid?: number };
  t: { slipSpeedF: number; slipSpeedR: number };
  surface: MarkSurface; wheelSurf?: (MarkSurface | null)[] | null;   // the ground under each wheel
  tyreT?: number[]; rimSparks?: boolean[]; wheelOff?: boolean[]; onRim?: boolean[];
  suspOff?: number[];
  // a trailer's six wheels' slip speeds (physics/trailer.ts)
  wheelSlip?: number[];
  _markId?: number;
}

/**
 * Where a wheel is in world space, and how hard it is slipping.
 *
 * Four contact points from the axle positions and the track width. The slip figure comes
 * straight out of the vehicle telemetry — vehicle.js computes it from the contact patch, so
 * there is exactly one derivation of it. EACH CAR'S OWN WHEEL KEYS (requirement: AI share tyre
 * tracks? it gets messy quick): the keys were just fl/fr/rl/rr, so with AI cars the stamp joined
 * one car's wheel to ANOTHER car's same wheel — long lines criss-crossing
 * the track. Now prefixed by a per-car id.
 *
 * @param car the car
 * @returns the four wheels { key, x, y, slip, width, mark, heat }
 */
/**
 * The ground under one wheel: stepWear's sample, else the car's own.
 * @param car the car
 * @param under car.wheelSurf
 * @param slot the wheel's place in car.wheelSurf
 * @returns the surface
 */
function surfaceOfWheel(car: MarkCar, under: (MarkSurface | null)[] | null | undefined,
  slot: number) {
  return (under && under[slot]) || car.surface;
}

// WET TRAILS ONLY IN A PUDDLE OR HEAVY RAIN (owner 11-01): damp hard ground
// (world/wet.ts buildDamp) lays the wet trail only while it rains at least this hard (light
// rain 0.45, heavy 1: world/weather.ts); otherwise the dry ground's own mark - rubber where a
// tyre slips. Look only: the damp grip is unchanged.
const HEAVY_TRAIL_RAIN = 0.7;
/**
 * The mark a wheel lays on a surface.
 * @param surface the ground under the wheel
 * @returns the mark (undefined = ordinary skid marks)
 */
function markOf(surface: MarkSurface) {
  if (surface.mark !== MARK_WET || surface.id === 'puddle' || surface.id === 'wet'
    || WEATHER.rain >= HEAVY_TRAIL_RAIN) return surface.mark;
  const dry = (SURFACES as Record<string, Surface>)[surface.id!];
  return dry ? dry.mark : undefined;
}

/**
 * A wheel that lays no mark here (it still throws its spray): a rim or a hub off hard
 * ground (no rubber, no rut); a wheel in a standing bush - the bush is drawn under this
 * layer, so its marks lay over the leaves (owner 11-03); flattened, it is long grass and marks.
 * @param car the car
 * @param corner the damage corner
 * @param ground the ground under the wheel
 * @returns true when it marks nothing
 */
function marksNothing(car: MarkCar, corner: number, ground: MarkSurface): boolean {
  return metalCorner(car, corner) || ground.id === 'bush';
}

/**
 * How far across the car a wheel's mark lies: its wheel's place, or a torn-off
 * wheel's score from its snapped arm, in from the hub (world/debris.ts dragReach).
 * @param car the car
 * @param corner the damage corner
 * @param side m across the car of its wheel (signed)
 * @param gone its wheel is gone
 * @returns m across (signed)
 */
function markAcross(car: MarkCar, corner: number, side: number, gone: boolean): number {
  return gone ? Math.sign(side) * dragReach(car, corner) : side;
}

/**
 * The standing liquid under a wheel: puddle or oil (render/watersplash.ts).
 * @param ground the ground under the wheel
 * @returns its id, or null
 */
function liquidIdOf(ground: MarkSurface): string | null {
  return ground.id === 'puddle' || ground.id === 'oil' || ground.id === 'fuel'
    || ground.id === 'milk' ? ground.id : null;
}

/** One wheel of a body: its key, its place along and across, its slip, its corner, its ground. */
type WheelRow = [key: string, along: number, side: number, slip: number, corner: number,
  under: number];

/**
 * The wheels a body is marked on: a car's four corners, or a trailer's six, where
 * they are drawn (world/wheels.ts), each with its own slip and its own ground's slot.
 * @param car the body
 * @returns its wheels
 */
function wheelRowsOf(car: MarkCar): WheelRow[] {
  const spec = car.spec, telem = car.t;
  if (hasOwnWheelWear(car)) {
    const half = trailerHalfTrack(spec);
    const rows: WheelRow[] = [];
    for (let i = 0; i < 6; i++) rows.push([`a${i >> 1}${i & 1 ? 'r' : 'l'}`,
      trailerAxleX(spec, i >> 1), i & 1 ? -half : half, car.wheelSlip ? car.wheelSlip[i] : 0,
      i & 1 ? 2 : 3, i]);
    return rows;
  }
  const halfTrack = halfTrackAt(spec, false), halfRear = halfTrackAt(spec, true);
  return [
    ['fl', spec.lf, -halfTrack, telem.slipSpeedF, 0, CORNER_OF_WHEEL[0]],
    ['fr', spec.lf, halfTrack, telem.slipSpeedF, 1, CORNER_OF_WHEEL[1]],
    ['rl', -spec.lr, -halfRear, telem.slipSpeedR, 2, CORNER_OF_WHEEL[2]],
    ['rr', -spec.lr, halfRear, telem.slipSpeedR, 3, CORNER_OF_WHEEL[3]],
  ];
}

export function listWheels(car: MarkCar): MarkWheel[] {
  if (car._markId === undefined) car._markId = nextMarkId++;
  const spec = car.spec;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const out: MarkWheel[] = [];
  // a wheel on its rim over hard ground scores a pale line (world/metalscrape.ts); every other
  // mark and spray comes off the ground under that wheel (world/wear.ts stepWear), the car's
  // one sample until it has moved
  const rims = car.rimSparks, under = car.wheelSurf;
  for (const [key, along, side, slip, corner, slot] of wheelRowsOf(car)) {
    // a wheel gone leaves no rubber, trail or spray: only its hub's score while it sparks
    const gone = wheelGone(car, corner), gouge = !!(rims && rims[corner]);
    if (gone && !gouge) continue;
    const across = markAcross(car, corner, side, gone);
    const ground = surfaceOfWheel(car, under, slot), bare = !gouge && marksNothing(car, corner,
      ground);
    out.push({
      key: car._markId + key,
      x: car.x + along * cosH - across * sinH,
      y: car.y + along * sinH + across * cosH,
      slip: bare ? 0 : slip,
      width: spec.tyreWidth,
      // set only by loose surfaces (undefined = ordinary skid marks), or a rim's score
      mark: gouge ? MARK_GOUGE : bare ? null : markOf(ground),
      spray: gone ? undefined : ground.spray,
      liquid: gone ? null : liquidIdOf(ground),
      under: ground.under,
      heat: car.tyreT ? car.tyreT[(along > 0 ? 0 : 2) + (side > 0 ? 0 : 1)] : 60,
      front: along > 0, slot,
    });
  }
  return out;
}
