// world/dakartypes.ts - the shapes of a Dakar stage's data (dakar.ts makes it, game/gates.ts and
// menu/dakarmap.ts read it), and the three fields it adds to Level and Subtrack (types.ts is at its
// line limit).

/** One checkpoint gate of a Dakar stage: where its middle is, the way the route runs through it. */
export interface DakarGate { x: number; y: number; heading: number; dist: number; half: number }
/** What the stage's map draws: a landmark by kind (never the route, the gates or the player). */
export interface DakarLandmark { kind: string; x: number; y: number; size: number; label?: string;
  rot?: number }
/** A Dakar stage's data (dakar.ts): its gates, its landmarks, the penalty of a missed gate. */
export interface DakarStage {
  seed: number; gates: DakarGate[]; landmarks: DakarLandmark[]; penaltyS: number;
  bounds: { x0: number; x1: number; y0: number; y1: number };
}

declare module './types.ts' {
  interface Level {
    /** a Dakar stage's gates and landmarks (?dakar) */
    dakar?: DakarStage;
    /** the hour its event starts at when the setup picks none (a Dakar dawn) */
    hour?: number;
    /** a RESET puts the car back on its own driven trail (the breadcrumbs), never on a road: a
     * level with no known road (game/session.ts doReset) */
    resetToTrail?: boolean;
  }
  interface Subtrack {
    /** the route is only the engine's line: no road is drawn (dakar.ts) */
    hidden?: boolean;
  }
}
