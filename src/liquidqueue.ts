// liquidqueue.ts - THE TYRE AND LIQUID MOMENTS THE SIM NOTED, for the sound (audioliquid.ts): a
// tyre going (physics/tyrepressure.ts startLeak), oil landing in a crash (world/oil.ts), a
// radiator bursting onto the ground (physics/engineheat.ts waterBurst). Each is noted only when
// it really happens (a tyre that was not already leaking, a patch that landed). The game's sound
// code (game/liquidsounds.ts) takes them every frame. A note only reads what was computed;
// nothing here changes the sim. Capped, oldest dropped, so a run that never takes them (headless
// tools) cannot grow it.

/** What happened: a tyre burst (flat in half a second), a hit's puncture (fast leak), a slow
 * puncture, oil landing from a crash or roll, a radiator bursting. */
// (and a tanker's tank splitting: its gush, world/tankspill.ts)
export type LiquidKind = 'blowout' | 'puncture' | 'slowpunct' | 'oilspill' | 'burst' | 'tankgush';

/** One moment: where (the car's, when it happened), and the car it happened to. */
export interface LiquidNote { kind: LiquidKind; car: object; x: number; y: number }

// notes held at most
const MAX_NOTES = 16;
const NOTES: LiquidNote[] = [];

/**
 * Notes a moment.
 * @param note the moment
 */
export function noteLiquid(note: LiquidNote): void {
  NOTES.push(note);
  if (NOTES.length > MAX_NOTES) NOTES.shift();
}

/**
 * Takes every moment noted since the last call.
 * @returns the notes (a copy; the queue is emptied)
 */
export function takeLiquid(): LiquidNote[] {
  return NOTES.splice(0, NOTES.length);
}
