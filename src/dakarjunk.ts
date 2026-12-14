// dakarjunk.ts - THE DAKAR DESERT'S LOOSE JUNK AND STONES (owner 12-07: "junk cactuses and
// stuff like pallets or broken bits of fence, things that could cause puncture, change how you
// drive, pull you around"; "small stones like Pikes Peak that you can hit and they'll move, as well
// as big stones that won't"): the cones system's own loose objects - pallets, crates, torn fence,
// tumbleweed, skulls, barrels, tyres, the movable stones of Spikes Peak (cones/stones.ts) -
// scattered
// by the stage's seed, sparse, and never on a gate's line or on the route's corridor. (The big
// solid stones are the rock props of dakar.ts layScatter; the cactus is its too.)
import { beside } from './dakarlib.ts';
import type { Build } from './dakarlib.ts';
import type { Cone } from './world/types.ts';
import type { DakarGate } from './world/dakartypes.ts';
import { clearOfRoute } from './dakarterrain.ts';

// the junk's mix (by repetition) and how many pieces / stones a stage gets, how far each lies off
// the route (m), the tries
const JUNK = ['pallet', 'pallet', 'pallet', 'crate', 'crate', 'woodrail', 'woodrail', 'woodpost',
  'fencepost', 'fencepost', 'mesh', 'mesh', 'tumbleweed', 'tumbleweed', 'tumbleweed', 'skull',
  'barrel', 'barrel', 'tyre', 'tyre', 'box', 'exhaust', 'bumper', 'cactus', 'barrelcactus'];
const STONES = ['stone', 'stone', 'stone', 'stone', 'stonemid', 'stonemid', 'stonemid', 'stonebig'];
const JUNK_COUNT = 170, STONE_COUNT = 320, OFF_MIN_M = 10, OFF_MORE_M = 110;
// m: nothing lies within this of a gate's line (the gate must read and be fair)
const GATE_CLEAR_M = 16;

/**
 * Whether a point is clear of every gate's line.
 * @param gates the gates
 * @param x m
 * @param y m
 * @returns true when clear
 */
function clearOfGates(gates: DakarGate[], x: number, y: number): boolean {
  for (const gate of gates) {
    const nx = -Math.sin(gate.heading), ny = Math.cos(gate.heading);
    const along = (x - gate.x) * Math.cos(gate.heading) + (y - gate.y) * Math.sin(gate.heading);
    const across = (x - gate.x) * nx + (y - gate.y) * ny;
    const outside = Math.max(0, Math.abs(across) - gate.half);
    if (Math.hypot(along, outside) < GATE_CLEAR_M) return false;
  }
  return true;
}

/**
 * Scatters the loose junk and the movable stones.
 * @param build the stage so far
 * @param gates the stage's gates
 */
export function layJunk(build: Build, gates: DakarGate[]): void {
  const { rand, route, taken, cones, lengthM } = build;
  const scatter = (count: number, kinds: string[], size: number) => {
    for (let tries = 0; tries < count * 3 && count > 0; tries++) {
      const dist = rand() * lengthM, side = rand() < 0.5 ? -1 : 1;
      const spot = beside(route, dist, side * (OFF_MIN_M + rand() * OFF_MORE_M));
      const kind = kinds[Math.floor(rand() * kinds.length)];
      if (!clearOfRoute(build, spot.x, spot.y, 1) || !clearOfGates(gates, spot.x, spot.y)) continue;
      if (!taken.put(spot.x, spot.y, size)) continue;
      cones.push({ kind, x: spot.x, y: spot.y, rot: rand() * Math.PI * 2 } as Cone);
      count--;
    }
  };
  scatter(Math.round(JUNK_COUNT * build.theme.junkK), JUNK, 1.4);
  scatter(Math.round(STONE_COUNT * build.theme.junkK), STONES, 0.9);
}
