// crashqueue.ts - THE CRASHES THE SIM NOTED, for the sound (audiocrash.ts): damage.ts
// hit() adds one note for each impact it resolves (a car, yours or an AI's), the game's sound
// code (game/crashsounds.ts) takes them every frame. A note only reads what hit() already
// computed; nothing here changes the sim. Capped, oldest dropped, so a run that never takes them
// (headless tools) cannot grow it.

import { CRASH_TYRE } from './crashtable.ts';

/** One impact: where, how big (the speed change m/s hit() works from), what it hit. */
export interface CrashNote {
  // the car that was hit (its position is read when the note is taken)
  car: { x: number; y: number };
  // m/s, the speed change of the impact (damage.ts hit(): size)
  size: number;
  // what the car hit (physics/punctures.ts: 'car', 'tyre', 'tyrestack', 'wall' ...), or null
  kind: string | null;
  // an exposed open wheel was struck (physics/openwheel.ts)
  isWheelHit: boolean;
  // who struck it, when `car` is the thing struck (a tyre): its sound is that car's
  striker?: object;
  // a tyre knocked by another loose object, not by a car
  isKnock?: boolean;
}

// notes held at most
const MAX_NOTES = 16;
const NOTES: CrashNote[] = [];

/**
 * Notes an impact.
 * @param note the impact
 */
export function noteCrash(note: CrashNote): void {
  NOTES.push(note);
  if (NOTES.length > MAX_NOTES) NOTES.shift();
}

// sim time (s) each tyre object last sounded
const TYRE_LAST = new WeakMap<object, number>();

/**
 * A loose tyre or tyre stack struck (cones/coneCar.ts hitByCar, cones/coneGrid.ts respond): noted
 * by its closing speed, at most once per CRASH_TYRE.cooldownS of sim time for each object.
 * @param obj the tyre object
 * @param closing the closing speed at it, m/s
 * @param clockS the cones' sim clock, s
 * @param striker the car that hit it (null: another loose object knocked it)
 */
export function noteTyreHit(obj: { x: number; y: number; kind: string }, closing: number,
  clockS: number, striker: object | null): void {
  if (closing < CRASH_TYRE.from) return;
  const last = TYRE_LAST.get(obj);
  if (last !== undefined && clockS >= last && clockS - last < CRASH_TYRE.cooldownS) return;
  TYRE_LAST.set(obj, clockS);
  noteCrash({ car: obj, size: closing, kind: obj.kind, isWheelHit: false,
    striker: striker ?? undefined, isKnock: !striker });
}

/**
 * Takes every impact noted since the last call.
 * @returns the notes, oldest first (a new array; empty when none)
 */
export function takeCrashes(): CrashNote[] {
  return NOTES.length ? NOTES.splice(0, NOTES.length) : [];
}

/** A car in sliding contact: its speed along what it touches, m/s, what it touches, and when. */
export interface ScrapeNote {
  car: { x: number; y: number };
  speed: number;
  kind: string | null;
  // wall-clock ms of its latest contact step
  atMs: number;
}

// a contact step this recently (ms) still counts as sliding: the steps are 8 ms apart
export const SCRAPE_GRACE_MS = 100;
// cars held at most
const MAX_SCRAPES = 12;
const SCRAPES = new Map<object, ScrapeNote>();

/**
 * Notes a car in sliding contact this step (damage.ts hit(): a touch under the impact floor).
 * @param car the car
 * @param speed its speed along the contact, m/s
 * @param kind what it touches
 */
export function noteScrape(car: { x: number; y: number }, speed: number, kind: string | null):
    void {
  const nowMs = performance.now();
  const held = SCRAPES.get(car);
  if (held) {
    held.speed = speed;
    held.kind = kind;
    held.atMs = nowMs;
    return;
  }
  if (SCRAPES.size >= MAX_SCRAPES) {
    const first = SCRAPES.keys().next().value;
    if (first !== undefined) SCRAPES.delete(first);
  }
  SCRAPES.set(car, { car, speed, kind, atMs: nowMs });
}

/**
 * The cars still sliding (a contact step within SCRAPE_GRACE_MS); older ones are forgotten.
 * @returns the notes (the live objects: read them, do not keep them)
 */
export function activeScrapes(): ScrapeNote[] {
  const nowMs = performance.now(), out: ScrapeNote[] = [];
  for (const [key, note] of SCRAPES) {
    if (nowMs - note.atMs > SCRAPE_GRACE_MS) SCRAPES.delete(key);
    else out.push(note);
  }
  return out;
}
