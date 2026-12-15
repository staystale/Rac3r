// world/driftevent.ts - A DRIFT EVENT'S ASK (?drift, docs/specs/drift.md): data on the event,
// read by the one AI (ai/driftEvent.ts). Level.drift is added to the Level type here (an
// augmentation, so the shared types file stays as it was).
export interface DriftEvent {
  // the drift angle (rad) a driver of full skill holds in a bend
  angle: number;
  // the zones the event scores: where along the lap (m), how long (m) and the room that counts (m)
  // m off the road's middle toward a bend's inside where the clip point (the paint ring) lies
  clipLateral?: number;
  zones?: { at: number; len: number; clip?: number }[];
}

declare module "./types.ts" {
  interface Level {
    // ?drift: a drift event is held here (ai/driftEvent.ts)
    drift?: DriftEvent;
  }
}
