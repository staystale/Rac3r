// game/fieldahead.ts - A FIELD'S RACING LINES MADE A PIECE AT A TIME (?flyworld): a race lined up
// under the Story fly's fields took 100-250 ms at once, nearly all of it the first car's racing
// line. Here the lines the field's drivers will ask for are made first, in slices between the
// frames; the field is then lined up in one go as ever, and finds them made. The same work on the
// same ground, so the same lines: only the field's seed is drawn a little earlier.
import { foldedTraits } from '../ai/cornerpace.ts';
import { lineSteps, looseBandOf } from '../ai/line.ts';
import { tuneOf } from '../ai/tune.ts';
import { aiTraits } from '../ai/traits.ts';
import type { Traits } from '../ai/types.ts';
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { racerCount } from './racercount.ts';
import { shared } from './state.ts';

// ms of the lines' work between two frames
const SLICE_MS = 8;

// (a timer in a chain waits 4 ms more each time)
const { port1: bell, port2: waiting } = new MessageChannel();
let heldSeed: number | null = null, isComing = false;
let afterLines: (() => void)[] = [], wanted: Traits[] = [];

/** @returns the seed the field about to line up was given ahead, once; or null */
export function takeHeldSeed(): number | null {
  const seed = heldSeed;
  heldSeed = null;
  return seed;
}

/** @returns true while a field waits for its lines: nothing may be planned from the grid yet */
export const isFieldComing = (): boolean => isComing;

/** @returns true when a field now lines up under the Story fly's fields */
export const isFieldCovered = (): boolean => !!(FIX.flyworld && shared.flyCovers
  && LEVEL.subtrack && !LEVEL.endless);

/**
 * Has a driver made once its line is there too (the menu's own), before the field lines up.
 * @param traits its traits
 * @param make makes it
 */
export function makeWithField(traits: Traits, make: () => void): void {
  wanted.push(traits);
  afterLines.push(make);
}

/** The lines of a list of drivers, piece by piece. */
function* linesOf(drivers: Traits[]): Generator<undefined, void> {
  // (a stage's laid tracks follow the plain line)
  if (LEVEL.stage) yield* lineSteps(LEVEL, null, 0);
  for (const plain of drivers) {
    const { skill, linkShare = 0 } = foldedTraits(LEVEL, plain), band = looseBandOf(LEVEL, skill);
    yield* lineSteps(LEVEL, band, 0);
    if (linkShare > 0) yield* lineSteps(LEVEL, band, linkShare);
  }
}

/**
 * Lines a field up: at once, or under the Story fly's fields once its racing lines are made, a
 * slice between two frames.
 * @param lineUp lines it up
 */
export function lineUpInPieces(lineUp: () => void): void {
  // (a home has no field: it is lined up now, its vehicle is put in its place right after)
  if (!isFieldCovered() || (!racerCount() && !wanted.length)) {
    lineUp();
    return;
  }
  const level = LEVEL, count = racerCount(), tune = shared.aiTune || tuneOf(shared.aiDiff);
  const seed = shared.dealSeed ?? 1 + Math.floor(Math.random() * 1e6);
  const drivers = Array.from({ length: count }, (unused, i) =>
    aiTraits(shared.aiDiff, i, count, seed, tune));
  const steps = linesOf([...wanted, ...drivers]), makes = afterLines;
  wanted = [];
  afterLines = [];
  isComing = true;
  const next = () => {
    // (the flight was broken off: the rest at once; the level left: nothing to line up here)
    const until = shared.flyCovers ? performance.now() + SLICE_MS : Infinity;
    while (LEVEL === level && performance.now() < until) {
      if (!steps.next().done) continue;
      isComing = false;
      heldSeed = seed;
      for (const make of makes) make();
      lineUp();
      heldSeed = null;
      return;
    }
    if (LEVEL === level) bell.postMessage(0);
    else {
      isComing = false;
      lineUp();
    }
  };
  waiting.onmessage = next;
  next();
}
