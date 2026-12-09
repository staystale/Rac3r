// render/longcam.ts - THE LONG VEHICLE'S INPUTS TO THE CAMERA (?longcam). Not a camera of its own:
// render/camera.ts keeps its one follow, its one speed zoom with its spring and hold bands, its one
// look-ahead. A long vehicle - a cab with its trailer hitched (not pinFree), or one body of
// LONG_BODY_M or more (the buses, the Routemaster, the Kamass) - adds two inputs to them:
//  - its extent: the zoom that fits the whole rig with a margin becomes a second ceiling on the
//    zoom TARGET the speed zoom already chases (camera.ts stepZoom), so it eases as that does;
//  - reversing: a bias toward the rig's rear is added to the look-ahead (camera.ts followCar), and
//    the look-ahead is kept where the rig stays in view.
// Every other car keeps today's camera exactly.
import { FIX } from '../core/fixes.ts';

/** What this reads of a body: its place, size and heading. */
interface Body { x: number; y: number; heading: number; spec: { len: number; wid: number };
  pinFree?: boolean }
/** A car that may tow, and what it drives at. */
interface Towing extends Body { trailer?: Body | null; vx?: number; vy?: number;
  t?: { vLong?: number } }

// m: a single body this long or more is a long vehicle (the roster: Routemaster 8.4, Kamass 7.9,
// the buses 10.5 and 10.9; the longest van is 6.0); a rig with a trailer is always one
const LONG_BODY_M = 7;
// the share of the screen's width and height kept clear round the rig
const MARGIN = 0.06;
// the zoom target sits this share under the fit, so the speed zoom's hold band (it moves again once
// the zoom is a few per cent off its target) keeps the rig inside its margin before it moves
const FIT_HEADROOM = 0.88;
// reversing: the share of the room left over (view less rig) the look-ahead uses toward the rear,
// and the share the zoom target gives up to make that room
const REVERSE_ROOM = 0.8, REVERSE_ZOOM = 0.18;
// m/s backwards that starts reversing, and forwards that ends it (no flicker at a stop)
const REVERSE_ON_MPS = 0.5, REVERSE_OFF_MPS = 0.3;

/** The rig's box corners, world m. */
export type Rig = [number, number][];

/**
 * The corners of a body's box.
 * @param body the body
 * @returns four [x, y]
 */
function corners(body: Body): Rig {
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
export function longRig(car: unknown): Rig | null {
  if (!FIX.longcam) return null;
  const cab = car as Towing;
  if (!cab.spec || !Number.isFinite(cab.x + cab.y + cab.heading)) return null;
  const trailer = cab.trailer && !cab.trailer.pinFree ? cab.trailer : null;
  if (trailer) return [...corners(cab), ...corners(trailer)];
  return cab.spec.len >= LONG_BODY_M ? corners(cab) : null;
}

/** The size of the box round a rig, m. */
function extent(rig: Rig): { minX: number; maxX: number; minY: number; maxY: number } {
  const allX = rig.map((point) => point[0]), allY = rig.map((point) => point[1]);
  return { minX: Math.min(...allX), maxX: Math.max(...allX), minY: Math.min(...allY),
    maxY: Math.max(...allY) };
}

/**
 * The zoom that fits the whole rig on the screen with its margin: the ceiling the speed zoom's
 * target is held under.
 * @param rig the rig's corners
 * @param screen the view's width and height (css px) and its pixels per metre at zoom 1
 * @param reversing the car goes backwards (room is made for the rear)
 * @returns the zoom target ceiling
 */
export function rigZoom(rig: Rig, screen: { W: number; H: number; PPM: number },
  reversing: boolean): number {
  const box = extent(rig);
  const wide = Math.max(box.maxX - box.minX, 0.1), tall = Math.max(box.maxY - box.minY, 0.1);
  const fit = Math.min(screen.W * (1 - 2 * MARGIN) / (screen.PPM * wide),
    screen.H * (1 - 2 * MARGIN) / (screen.PPM * tall));
  return fit * FIT_HEADROOM * (1 - (reversing ? REVERSE_ZOOM : 0));
}

/**
 * Whether the car is going backwards (with a little hysteresis, so a stop does not flicker).
 * @param car the car
 * @param was it was reversing last frame
 * @returns reversing now
 */
export function isReversing(car: unknown, was: boolean): boolean {
  const body = car as Towing;
  const along = body.t && body.t.vLong !== undefined ? body.t.vLong
    : (body.vx ?? 0) * Math.cos(body.heading) + (body.vy ?? 0) * Math.sin(body.heading);
  return was ? along < REVERSE_OFF_MPS : along < -REVERSE_ON_MPS;
}

/**
 * The look-ahead (the camera's offset from the car, m) with the long vehicle added: toward the
 * rig's rear when reversing, then kept where the whole rig stays on the screen (the clamp is on the
 * look-ahead the camera already eases; the camera follows it as it does any).
 * @param lead the camera's look-ahead, m
 * @param car the followed car
 * @param rig the rig's corners
 * @param screen the view's width and height (css px) and the pixels per metre now
 * @param reversing the car goes backwards
 * @returns the look-ahead to ease toward
 */
export function leadForRig(lead: { x: number; y: number }, car: { x: number; y: number;
  heading: number }, rig: Rig, screen: { W: number; H: number; ppm: number },
reversing: boolean): { x: number; y: number } {
  const box = extent(rig);
  const halfW = screen.W / screen.ppm / 2 * (1 - 2 * MARGIN);
  const halfH = screen.H / screen.ppm / 2 * (1 - 2 * MARGIN);
  // the camera's place (relative to the car) keeping each side of the rig inside the view
  const range = (min: number, max: number, half: number, carPos: number) => {
    const low = max - half - carPos, high = min + half - carPos;
    return low <= high ? [low, high] : [(low + high) / 2, (low + high) / 2];
  };
  const [lowX, highX] = range(box.minX, box.maxX, halfW, car.x);
  const [lowY, highY] = range(box.minY, box.maxY, halfH, car.y);
  let goalX = lead.x, goalY = lead.y;
  if (reversing) {
    // the room left on each side, and the rear (behind the cab) is where it is spent
    const roomX = Math.max(0, highX - lowX) / 2, roomY = Math.max(0, highY - lowY) / 2;
    goalX = lead.x - Math.cos(car.heading) * roomX * REVERSE_ROOM;
    goalY = lead.y - Math.sin(car.heading) * roomY * REVERSE_ROOM;
  }
  return { x: Math.max(lowX, Math.min(highX, goalX)), y: Math.max(lowY, Math.min(highY, goalY)) };
}

/**
 * How far the HUD's push may move the camera (css px, positive = the camera moves toward the
 * left / up the screen) with the rig still inside the view's margin.
 * @param rig the rig's corners
 * @param cam the camera's place before the push, m
 * @param screen the view's width and height, css px
 * @param ppm the pixels per metre now
 * @returns the lowest and highest push on each axis (both 0 when the rig does not fit)
 */
export function pushLimits(rig: Rig, cam: { x: number; y: number },
  screen: { W: number; H: number }, ppm: number): { x: [number, number]; y: [number, number] } {
  const box = extent(rig);
  const axis = (min: number, max: number, camPos: number, half: number): [number, number] => {
    const lowest = max - half, highest = min + half;
    return lowest <= highest ? [(camPos - highest) * ppm, (camPos - lowest) * ppm] : [0, 0];
  };
  return { x: axis(box.minX, box.maxX, cam.x, screen.W / ppm / 2 * (1 - 2 * MARGIN)),
    y: axis(box.minY, box.maxY, cam.y, screen.H / ppm / 2 * (1 - 2 * MARGIN)) };
}
