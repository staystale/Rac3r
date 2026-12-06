// game/crashsounds.ts - THE GAME'S SIDE OF THE CRASH SOUNDS (?crashsfx): takes what damage.ts
// hit() noted this frame (crashqueue.ts) - impacts and sliding contacts - decides which are heard
// (yours, or another car's by its distance) and hands them to the sound (audiocrash.ts). An impact
// is heard once even when both cars of a collision noted it. Heard in the race behind the menu
// too (owner 12-06; quieter: audio.ts MENU_RACE_LEVEL), silent at pause, behind
// the loading screen and in a walkthrough. Read only: nothing here changes the sim.
import { takeCrashes, activeScrapes } from '../crashqueue.ts';
import { SCRAPE_HARD_KINDS } from '../crashtable.ts';
import type { CrashEvent, ScrapeEvent } from '../audiocrash.ts';
import { FIX } from '../core/fixes.ts';
import { game, shared } from './state.ts';
import { isSirenQuiet } from './sirens.ts';

// ms and m within which two notes are one collision (both cars note it): the louder is heard
const SAME_HIT_MS = 120, SAME_HIT_M = 6;
// the recent impacts heard: [ms, x, y, size]
const RECENT: number[][] = [];
// the frame's lists (reused)
const EVENTS: CrashEvent[] = [];
const SCRAPES: ScrapeEvent[] = [];
// ms of the previous frame (the voices' idle time)
let lastMs = 0;

/**
 * Whether a recent impact already covers this one (the other car's note of the same collision).
 * @param nowMs the time
 * @param x where
 * @param y where
 * @returns true when it is a repeat
 */
function isRepeat(nowMs: number, x: number, y: number): boolean {
  while (RECENT.length && nowMs - RECENT[0][0] > SAME_HIT_MS) RECENT.shift();
  for (const seen of RECENT) if (Math.hypot(seen[1] - x, seen[2] - y) < SAME_HIT_M) return true;
  RECENT.push([nowMs, x, y]);
  return false;
}

/**
 * One frame: this frame's impacts and the cars sliding on a hard thing, to the sound.
 */
export function stepCrashSounds(): void {
  const notes = takeCrashes(), scrapes = activeScrapes();
  const nowMs = performance.now(), frameS = Math.min(0.1, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  if (!FIX.crashsfx) return;
  EVENTS.length = 0;
  SCRAPES.length = 0;
  if (!isSirenQuiet()) {
    const you = game.car;
    for (const note of notes) {
      if (isRepeat(nowMs, note.car.x, note.car.y)) continue;
      EVENTS.push({ size: note.size, kind: note.kind, isWheelHit: note.isWheelHit,
        isOwn: note.car === you, distanceM: Math.hypot(note.car.x - you.x, note.car.y - you.y) });
    }
    for (const note of scrapes) {
      if (!note.kind || !SCRAPE_HARD_KINDS.includes(note.kind)) continue;
      SCRAPES.push({ key: note.car, speed: note.speed, isOwn: note.car === you,
        distanceM: Math.hypot(note.car.x - you.x, note.car.y - you.y) });
    }
    SCRAPES.sort((one, two) => one.distanceM - two.distanceM);
  }
  shared.audio.crashes(EVENTS, SCRAPES, frameS);
}
