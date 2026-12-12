// world/loadthrow.ts - A TRAILER'S LOAD THROWN OFF (?cargoloose; physics/cargoloose.ts load.out).
// Each piece that came loose becomes a loose object (the cones system, as a crashed car's part):
// pallets, crates and boxes the roadside debris kinds that already break, pipes, logs and a
// container the heavy new kinds (cones/coneConsts.ts DEBRIS). It starts where it lay on the
// trailer, with the trailer's speed and a push outward, counts among the parts on the ground (the
// cap, the fade) and, on the endless highway, carries its road distance so the road's cut takes
// it with the litter.
import { DEBRIS } from '../cones/coneConsts.ts';
import type { LoadBody, LoadPiece } from '../physics/cargoloose.ts';
import { deckShiftOf } from './deckwear.ts';
import { adoptPart } from './debris.ts';
import { hit } from '../damage.ts';

/** m/s a piece is pushed out sideways from the trailer, and the spread of it. */
const PUSH_MPS = 1.5, PUSH_SPREAD_MPS = 3;
// the share of the trailer's speed a piece keeps
const KEEP_SPEED = 0.9;

/** The traffic's way of putting a driverless car on the road (traffic.ts dropWreck). */
interface CarDropper { dropWreck(pose: { x: number; y: number; heading: number; vx: number;
  vy: number }, carId?: string): { vx: number; vy: number; yawRate: number } }

// m/s of speed change a car takes in coming off the rear end and landing: a fall of about 1.4 m
// (5 m/s down, mostly taken by its springs); its damage and debris are then the traffic's own
const FALL_REAR_MPS = 3;

/**
 * A car comes off the trailer: a real road car, driverless. It leaves exactly as it was drawn on
 * the deck: where it lay, at the trailer's heading and turn, with the trailer's speed at that spot
 * and its own slide, and at the trailer's roll angle and rate (roll.ts, as any car's), so it goes
 * on tumbling as the trailer did. Off the rear it also lands with a knock.
 * @param body the trailer
 * @param piece the car's place on it and the speed it left with
 * @param traffic the traffic
 */
function dropCar(body: LoadBody, piece: LoadPiece, traffic: CarDropper): void {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const along = piece.along + piece.slide;
  const across = piece.across + (piece.cross ?? 0) * (piece.side ?? 1);
  const car = traffic.dropWreck({ x: body.x + cosH * along - sinH * across,
    y: body.y + sinH * along + cosH * across, heading: body.heading,
    vx: piece.vx ?? body.vx, vy: piece.vy ?? body.vy }, piece.carId);
  car.yawRate = body.yawRate;
  if (piece.exit !== 'side') {
    const knock = FALL_REAR_MPS * (0.6 + Math.random() * 0.8);
    hit(car as never, car.vx + knock * cosH, car.vy + knock * sinH);
  }
  if (piece.rollPhi) {
    (car as unknown as { roll: object }).roll = { phase: 'rolling', phi: piece.rollPhi,
      w: piece.rollW ?? 0, still: 0 };
  }
}

/** What this needs of the loose objects (cones.ts). */
interface Loose { list: { part?: boolean }[]; add(extra: object): void }

/**
 * A RESET or RESTART puts the load back on its trailer, so what it threw goes: the pieces on the
 * ground and the cars it let off (?cargoloose).
 * @param loose the loose objects (game.cones)
 * @param traffic the traffic
 */
export function clearThrownLoad(
  loose: { cull(keep: (obj: { fromLoad?: boolean }) => boolean): number },
  traffic: { clearLoadCars(): number }): void {
  loose.cull((obj) => !obj.fromLoad);
  traffic.clearLoadCars();
}

/**
 * A piece as a loose object. One that slid off or fell off a rolled deck leaves with the speed it
 * had (no pop beside the trailer); one a hit threw from its slot is pushed out as it always was.
 * @param body the trailer
 * @param piece the piece
 * @param table its debris kind's table (mass, size)
 * @param shift how far the deck's wear has moved the pieces along, m
 * @returns the object to add
 */
function looseObject(body: LoadBody & { _hwS?: number }, piece: LoadPiece,
  table: { mass: number; r: number }, shift: number): object {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const slid = piece.exit !== undefined;
  const side = Math.sign(piece.across) || (Math.random() < 0.5 ? 1 : -1);
  const push = slid ? 0 : side * (PUSH_MPS + Math.random() * PUSH_SPREAD_MPS);
  // (off a rolled trailer: its heading and turn, nothing invented)
  const rolled = piece.exit === 'side';
  const keep = slid ? 1 : KEEP_SPEED, jitter = rolled ? 0 : slid ? 0.1 : 1;
  const along = piece.along + piece.slide;
  const across = piece.across + (piece.cross ?? 0) * (piece.side ?? 1);
  const mode = piece.kind === 'pipe' || piece.kind === 'log' ? 'roll' : piece.kind;
  return { kind: piece.kind, mode, part: true, fromLoad: true, mass: table.mass, r: table.r,
    fade: 1,
    x: body.x + shift + cosH * along - sinH * across,
    y: body.y + sinH * along + cosH * across,
    vx: (piece.vx ?? body.vx) * keep - sinH * push + (Math.random() - 0.5) * jitter,
    vy: (piece.vy ?? body.vy) * keep + cosH * push + (Math.random() - 0.5) * jitter,
    ang: body.heading + (Math.random() - 0.5) * 0.6 * jitter,
    spin: rolled ? body.yawRate : (Math.random() - 0.5) * 6 * jitter,
    ...(body._hwS != null ? { _s: body._hwS + along } : {}) };
}

/**
 * Throws what has come loose.
 * @param body the trailer (its load.out is emptied)
 * @param loose the loose objects (game.cones)
 */
export function throwLoad(body: LoadBody & { _hwS?: number; crossing?: number }, loose: Loose,
  traffic?: CarDropper): void {
  const load = body.load;
  if (!load || !load.out.length) return;
  const shift = deckShiftOf(body);
  for (const piece of load.out.splice(0)) {
    // (a transporter's cars are real cars: driverless, put on the road)
    if (piece.kind === 'car') {
      if (traffic) dropCar(body, piece, traffic);
      continue;
    }
    const table = DEBRIS[piece.kind];
    if (!table) continue;
    loose.add(looseObject(body, piece, table, shift));
    adoptPart(loose as never, loose.list[loose.list.length - 1]);
  }
}
