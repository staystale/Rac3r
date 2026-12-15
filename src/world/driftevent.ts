// world/driftevent.ts - A DRIFT EVENT'S ASK (?drift, docs/specs/drift.md): data on the event,
// read by the one AI (ai/driftEvent.ts). Level.drift is added to the Level type here (an
// augmentation, so the shared types file stays as it was).
export interface DriftEvent {
  // the drift angle (rad) a driver of full skill holds in a bend
  angle: number;
  // the zones the event scores: where along the lap (m), how long (m) and the room that counts (m)
  // m off the road's middle toward a bend's inside where the clip point (the paint ring) lies
  clipLateral?: number;
  // each zone: its inner clipping point is the paint ring (clipLateral) at `at`; `outerAt` m along
  // from `at` (before it: negative) the OUTER clipping zone: `outerLateral` m off the middle (+
  // toward the bend's inside, so negative is the outside) the line should pass within `outerR` m
  zones?: { at: number; len: number; clip?: number; outerAt?: number; outerLateral?: number;
    outerR?: number }[];
  // ?driftevent, per driver: how hard it pushes now, -1 (safe) to 1 (all in): its running score
  // against its target (game/driftdeal.ts driftPush); the ask's angle and speed plan scale by it
  push?: number;
  // ?driftevent, a tandem CHASE (game/tandemsim.ts): the speed plan's scale that holds the car at
  // its target gap behind the lead (1: none)
  pace?: number;
  // the same chase: a brake (0..1) when it is too close and closing
  brake?: number;
  // m off the middle (+ inside) past which the car's middle is on the clip markers (the cones)
  markLateral?: number;
}

declare module "./types.ts" {
  interface Level {
    // ?drift: a drift event is held here (ai/driftEvent.ts)
    drift?: DriftEvent;
  }
}
