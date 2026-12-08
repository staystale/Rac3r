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

/** m/s a piece is pushed out sideways from the trailer, and the spread of it. */
const PUSH_MPS = 1.5, PUSH_SPREAD_MPS = 3;
// the share of the trailer's speed a piece keeps
const KEEP_SPEED = 0.9;

/** What this needs of the loose objects (cones.ts). */
interface Loose { list: { part?: boolean }[]; add(extra: object): void }

/**
 * Throws what has come loose.
 * @param body the trailer (its load.out is emptied)
 * @param loose the loose objects (game.cones)
 */
export function throwLoad(body: LoadBody & { _hwS?: number; crossing?: number }, loose: Loose):
  void {
  const load = body.load;
  if (!load || !load.out.length) return;
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading), shift = deckShiftOf(body);
  for (const piece of load.out.splice(0)) {
    const table = DEBRIS[piece.kind];
    // (a transporter's cars are cars, not debris: the next step)
    if (!table) continue;
    const side = Math.sign(piece.across) || (Math.random() < 0.5 ? 1 : -1);
    const push = side * (PUSH_MPS + Math.random() * PUSH_SPREAD_MPS);
    const mode = piece.kind === 'pipe' || piece.kind === 'log' ? 'roll' : piece.kind;
    loose.add({ kind: piece.kind, mode, part: true, mass: table.mass, r: table.r, fade: 1,
      x: body.x + shift + cosH * piece.along - sinH * piece.across,
      y: body.y + sinH * piece.along + cosH * piece.across,
      vx: (piece.vx ?? body.vx) * KEEP_SPEED - sinH * push + (Math.random() - 0.5),
      vy: (piece.vy ?? body.vy) * KEEP_SPEED + cosH * push + (Math.random() - 0.5),
      ang: body.heading + (Math.random() - 0.5) * 0.6, spin: (Math.random() - 0.5) * 6,
      ...(body._hwS != null ? { _s: body._hwS + piece.along } : {}) });
    adoptPart(loose as never, loose.list[loose.list.length - 1]);
  }
}
