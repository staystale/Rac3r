// render/longcam.ts - THE CAMERA FOR LONG VEHICLES (?longcam). A rig (a cab with its trailer still
// hitched) or a single body of LONG_BODY_M or more (the buses, the Routemaster, the Kamass) is kept
// whole on the screen: the zoom is held at or under the zoom that fits its corners with a margin
// (eased back out slowly, never in late), the camera moved only as far as the rig needs to stay in
// view, and when it reverses the view eases toward the rear (the trailer's end and the ground
// behind it) with the rig still whole. The speed zoom and look-ahead of render/camera.ts stay as
// they are and work in addition; every other car keeps today's camera exactly. A detached
// trailer (pinFree) is no part of it: the cab's own camera.
import { FIX } from '../core/fixes.ts';

/** What the long camera reads of a body: its place, size, heading, speed. */
interface Body { x: number; y: number; heading: number; vx?: number; vy?: number;
  spec: { len: number; wid: number }; pinFree?: boolean;
  t?: { vLong?: number } }
/** A car that may tow. */
interface Towing extends Body { trailer?: Body | null }

// m: a single body this long or more is a long vehicle (the roster: Routemaster 8.4, Kamass 7.9,
// the buses 10.5 and 10.9; the longest van is 6.0); a rig with a trailer is always one
const LONG_BODY_M = 7;
// the share of the screen's width and height kept clear round the rig
const MARGIN = 0.06;
// 1/s the fitting zoom eases back OUT at (in, it follows at once: the rig must not leave)
const FIT_OUT_RATE = 1.2;
// 1/s the reverse bias eases in and out at; the share of the spare room it uses; the zoom share it
// gives up to make that room; the speed (m/s) backwards that counts as reversing
const REV_IN_RATE = 2.5, REV_OUT_RATE = 1.2, REV_ROOM = 0.8, REV_ZOOM_OUT = 0.18, REV_MPS = 0.25;

/** The long camera's state (render/types.ts CamState.long). */
export interface LongState {
  // the zoom the speed spring set (the clamp is applied over it, never fed back into it)
  base: number | null;
  // the zoom this module left the view at, to tell whether something else moved it
  set: number | null;
  // the eased fitting zoom, and the reverse bias 0..1
  fit: number | null; reverse: number;
}

/**
 * The corners of a body's box, world m.
 * @param body the body
 * @returns [x, y] x 4
 */
function corners(body: Body): [number, number][] {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const halfLen = body.spec.len / 2, halfWid = body.spec.wid / 2;
  const offsets = [[halfLen, halfWid], [halfLen, -halfWid], [-halfLen, halfWid],
    [-halfLen, -halfWid]];
  return offsets.map(([along, across]): [number, number] =>
    [body.x + cosH * along - sinH * across, body.y + sinH * along + cosH * across]);
}

/**
 * The corners of the long vehicle the camera frames, or null for a car that keeps today's camera.
 * @param car the followed car
 * @returns the corners of the cab and its hitched trailer, or of one long body
 */
export function longRig(car: unknown): [number, number][] | null {
  if (!FIX.longcam) return null;
  const cab = car as Towing;
  if (!cab.spec || !Number.isFinite(cab.x + cab.y + cab.heading)) return null;
  const trailer = cab.trailer && !cab.trailer.pinFree ? cab.trailer : null;
  if (trailer) return [...corners(cab), ...corners(trailer)];
  return cab.spec.len >= LONG_BODY_M ? corners(cab) : null;
}

/**
 * Whether the followed car is going backwards now.
 * @param car the car
 * @returns true when it reverses
 */
function reversing(car: Towing): boolean {
  const along = car.t && car.t.vLong !== undefined ? car.t.vLong
    : (car.vx ?? 0) * Math.cos(car.heading) + (car.vy ?? 0) * Math.sin(car.heading);
  return along < -REV_MPS;
}

/** A fresh state. */
export const newLongState = (): LongState => ({ base: null, set: null, fit: null, reverse: 0 });

/**
 * The zoom is the speed zoom the camera's spring made, held at or under the zoom that fits the rig.
 * @param state the long camera's state
 * @param view the view (its zoom is read and set)
 * @param view.zoom the zoom
 * @param view.W the width, px
 * @param view.H the height, px
 * @param view.PPM the pixels per metre at zoom 1
 * @param rig the rig's corners
 * @param floorZoom the lowest zoom the game allows
 * @param wallDt the wall-clock frame time, s
 * @param backing how far the reverse bias has come, 0..1
 */
export function clampZoom(state: LongState,
  view: { zoom: number; W: number; H: number; PPM: number },
  rig: [number, number][], floorZoom: number, wallDt: number, backing: number): void {
  const allX = rig.map((point) => point[0]), allY = rig.map((point) => point[1]);
  const span = { x: Math.max(...allX) - Math.min(...allX),
    y: Math.max(...allY) - Math.min(...allY) };
  // the zoom at which the rig fills the screen less its margin (and the room reversing wants)
  const raw = Math.min(view.W * (1 - 2 * MARGIN) / (view.PPM * Math.max(span.x, 0.1)),
    view.H * (1 - 2 * MARGIN) / (view.PPM * Math.max(span.y, 0.1))) * (1 - REV_ZOOM_OUT * backing);
  const fit = Math.max(floorZoom, raw);
  // in at once (the rig must not leave), out slowly
  state.fit = state.fit === null || fit < state.fit ? fit
    : state.fit + (fit - state.fit) * (1 - Math.exp(-FIT_OUT_RATE * wallDt));
  view.zoom = Math.min(view.zoom, state.fit);
  state.set = view.zoom;
}

/**
 * The reverse bias's step: it eases in with the car going backwards, out when it drives on.
 * @param state the state
 * @param car the car
 * @param wallDt the wall-clock frame time, s
 * @returns the bias, 0..1
 */
export function stepReverse(state: LongState, car: unknown, wallDt: number): number {
  const goal = reversing(car as Towing) ? 1 : 0;
  const rate = goal > state.reverse ? REV_IN_RATE : REV_OUT_RATE;
  state.reverse += (goal - state.reverse) * (1 - Math.exp(-rate * wallDt));
  return state.reverse;
}

/**
 * The camera moved just far enough that the whole rig is on the screen, and toward the rig's rear
 * as it reverses (by the share of the spare room the bias asks for).
 * @param cam the camera (its x, y are moved)
 * @param cam.x the centre x, m
 * @param cam.y the centre y, m
 * @param view the view
 * @param view.W the width, px
 * @param view.H the height, px
 * @param ppm the pixels per metre now
 * @param rig the rig's corners
 * @param back the unit vector from the cab toward the rig's rear
 * @param backing the reverse bias 0..1
 */
export function fitCamera(cam: { x: number; y: number }, view: { W: number; H: number },
  ppm: number, rig: [number, number][], back: [number, number], backing: number): void {
  const allX = rig.map((point) => point[0]), allY = rig.map((point) => point[1]);
  const lowX = Math.min(...allX), highX = Math.max(...allX);
  const lowY = Math.min(...allY), highY = Math.max(...allY);
  const halfW = view.W / ppm / 2, halfH = view.H / ppm / 2;
  // the camera may sit anywhere in [mid - room, mid + room] with the rig inside the margin
  const roomX = Math.max(0, halfW * (1 - 2 * MARGIN) - (highX - lowX) / 2);
  const roomY = Math.max(0, halfH * (1 - 2 * MARGIN) - (highY - lowY) / 2);
  const midX = (lowX + highX) / 2, midY = (lowY + highY) / 2;
  const place = (pos: number, mid: number, room: number, lead: number) => {
    // toward the rear by the bias (the rig toward the front of the screen), then held in range
    const goal = mid + lead * room * REV_ROOM;
    return Math.max(mid - room, Math.min(mid + room, pos + (goal - pos) * backing));
  };
  cam.x = place(cam.x, midX, roomX, back[0]);
  cam.y = place(cam.y, midY, roomY, back[1]);
}
