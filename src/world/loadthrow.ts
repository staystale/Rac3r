// world/loadthrow.ts - A TRAILER'S LOAD THROWN OFF (?cargoloose; physics/cargoloose.ts load.out).
// Each piece that came loose becomes a loose object (the cones system, as a crashed car's part):
// pallets, crates and boxes the roadside debris kinds that already break, pipes, logs and a
// container the heavy new kinds (cones/coneConsts.ts DEBRIS). It starts where it lay on the
// trailer, with the trailer's speed and a push outward, counts among the parts on the ground (the
// cap, the fade) and, on the endless highway, carries its road distance so the road's cut takes
// it with the litter.
import { DEBRIS } from '../cones/coneConsts.ts';
import type { LoadBody } from '../physics/cargoloose.ts';
import { deckShiftOf } from './deckwear.ts';
import { adoptPart } from './debris.ts';
import { hit } from '../damage.ts';

/** m/s a piece is pushed out sideways from the trailer, and the spread of it. */
const PUSH_MPS = 1.5, PUSH_SPREAD_MPS = 3;
// the share of the trailer's speed a piece keeps
const KEEP_SPEED = 0.9;

/** The traffic's way of putting a driverless car on the road (traffic.ts dropWreck). */
interface CarDropper { dropWreck(pose: { x: number; y: number; heading: number; vx: number;
  vy: number }, carId?: string): { vx: number; vy: number } }

// m/s of speed change a car takes in coming off the deck and landing (hard: about a fall of 2 m to
// 10 m/s), at most; its damage and debris are then the traffic's own
const FALL_DV_MPS = 6;

/**
 * A car comes off the trailer's back: a real road car, driverless, with the trailer's speed, a
 * knock as it lands.
 * @param body the trailer
 * @param piece the car's place on it
 * @param traffic the traffic
 */
function dropCar(body: LoadBody, piece: { along: number; across: number; vx?: number; vy?: number;
  carId?: string }, traffic: CarDropper): void {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  // (out the back, the nose-end cars further back, a little aside: they do not pile on a spot)
  const back = body.spec.len / 2 + 2.5 + (body.spec.len / 2 - piece.along) * 0.5;
  const side = (Math.random() - 0.5) * 3;
  const car = traffic.dropWreck({ x: body.x - cosH * back - sinH * side,
    y: body.y - sinH * back + cosH * side,
    heading: body.heading + (Math.random() - 0.5) * 0.8,
    vx: (piece.vx ?? body.vx) * 0.7, vy: (piece.vy ?? body.vy) * 0.7 }, piece.carId);
  const knock = FALL_DV_MPS * (0.6 + Math.random() * 0.8);
  hit(car as never, car.vx + knock * cosH, car.vy + knock * sinH);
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
 * Throws what has come loose.
 * @param body the trailer (its load.out is emptied)
 * @param loose the loose objects (game.cones)
 */
export function throwLoad(body: LoadBody & { _hwS?: number; crossing?: number }, loose: Loose,
  traffic?: CarDropper): void {
  const load = body.load;
  if (!load || !load.out.length) return;
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading), shift = deckShiftOf(body);
  for (const piece of load.out.splice(0)) {
    // (a transporter's cars are real cars: driverless, put on the road)
    if (piece.kind === 'car') {
      if (traffic) dropCar(body, piece, traffic);
      continue;
    }
    const table = DEBRIS[piece.kind];
    if (!table) continue;
    const side = Math.sign(piece.across) || (Math.random() < 0.5 ? 1 : -1);
    const push = side * (PUSH_MPS + Math.random() * PUSH_SPREAD_MPS);
    const mode = piece.kind === 'pipe' || piece.kind === 'log' ? 'roll' : piece.kind;
    loose.add({ kind: piece.kind, mode, part: true, fromLoad: true, mass: table.mass, r: table.r,
      fade: 1,
      x: body.x + shift + cosH * piece.along - sinH * piece.across,
      y: body.y + sinH * piece.along + cosH * piece.across,
      vx: (piece.vx ?? body.vx) * KEEP_SPEED - sinH * push + (Math.random() - 0.5),
      vy: (piece.vy ?? body.vy) * KEEP_SPEED + cosH * push + (Math.random() - 0.5),
      ang: body.heading + (Math.random() - 0.5) * 0.6, spin: (Math.random() - 0.5) * 6,
      ...(body._hwS != null ? { _s: body._hwS + piece.along } : {}) });
    adoptPart(loose as never, loose.list[loose.list.length - 1]);
  }
}
