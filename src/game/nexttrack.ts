// game/nexttrack.ts - THE MENU RACE'S NEXT TRACKS (?flyworld): a new track each time you fly out of
// your home, never one of the last few. Building one takes a third of a second and more, so the
// next ones are picked early and built beside the game, in a worker (world/trackworker.ts), and
// taken in while the home stands still: a flight finds its track built. One that comes too soon
// lands on a track that is built already.
import { keepFewBuilt, makeRoom } from '../core/memorybudget.ts';
import { isHomeLevel } from '../story/homes.ts';
import { unpackLevel } from '../world/levelpost.ts';
import { catOf } from '../world/levels/category.ts';
import { LEVELS } from '../world/levels/index.ts';
import { LEVEL } from '../world/state.ts';
import { isOneWorld } from './menuworld.ts';
import { shared } from './state.ts';
import type { PostedLevel } from '../world/levelpost.ts';
import type { Level } from '../world/types.ts';

// THE MENU RACE (passed 11-07): the kinds of track it picks from (lapped racing - not the rally
// stages or the test grounds; nor the highway, dropped 12-31: owner)
const MENU_CATS = new Set(['circuits', 'ovals', 'rx']);
// tracks kept ready for the next flights, and how many of the last ones are not picked again
const READY_MOST = 2, NOT_AGAIN = 8;
// levels kept built (2-18 MB each, 3 on average: MEASURED, all of the menu's tracks)
const BUILT_MOST = 8;
// ms the menu or the home has run before a track is asked for
const SETTLE_MS = 1000;
const WORKER_URL = './__trackworker.js';

// the last tracks raced behind the menu, the newest last; those ready (or being built) for it
const raced: string[] = [], ready: Level[] = [];
let asked: Level | null = null, answer: MessageEvent<PostedLevel | null> | null = null;
let worker: Worker | null = null, source: string | null = null, isOut = false;
let settledAt = 0, levelSeen: Level | null = null;

const any = (levels: Level[]): Level | undefined =>
  levels[Math.floor(Math.random() * levels.length)];

/** @returns the tracks the race behind the menu may be on: none just raced, if others are left */
function pool(isBuilt: boolean): Level[] {
  const all = LEVELS.filter((level) => MENU_CATS.has(catOf(level)) && !isHomeLevel(level.id)
    && level.id !== LEVEL.id).filter((level) => !isBuilt || !level._build);
  const fresh = all.filter((level) => !raced.includes(level.id) && !ready.includes(level)
    && level !== asked);
  return fresh.length ? fresh : all;
}

/**
 * The menu race's next track: one made ready, else a random one, never the one just raced nor a
 * Story home's. Else Thruston.
 * @param isBuilt true when nothing may be built for it (a flight is on its way)
 * @returns the level id
 */
export function nextTrack(isBuilt: boolean): string {
  // (one the memory budget has dropped since is no longer ready)
  while (ready.length) {
    const level = ready.shift()!;
    if (!level._build && level !== LEVEL) return level.id;
  }
  return ((isBuilt && any(pool(true))) || any(pool(false)))?.id ?? shared.DEMO_LEVEL;
}

/**
 * The race behind the menu runs on a track.
 * @param levelId the track
 */
export function noteRaced(levelId: string): void {
  const before = raced.indexOf(levelId);
  if (before >= 0) raced.splice(before, 1);
  raced.push(levelId);
  raced.splice(0, raced.length - NOT_AGAIN);
}

/** The worker is done with (its memory goes with it). */
function endWorker(): void {
  worker?.terminate();
  worker = null;
}

/** No worker here: the flights land on tracks that are built. */
function giveUp(): void {
  endWorker();
  asked = null;
  isOut = true;
}

/** Asks the worker for a track; its code is read once, and it reads the page's own switches. */
async function ask(level: Level): Promise<void> {
  asked = level;
  if (!source) {
    const reply = await fetch(WORKER_URL);
    if (!reply.ok) throw new Error(`track worker ${reply.status}`);
    const where = JSON.stringify({ search: location.search });
    source = URL.createObjectURL(new Blob([
      `Object.defineProperty(self, 'location', { value: ${where} });`, await reply.blob(),
    ], { type: 'text/javascript' }));
  }
  if (!worker) {
    worker = new Worker(source, { type: 'module' });
    worker.onerror = giveUp;
    // (the message is not opened before there is time for it: that is when it is copied)
    worker.onmessage = (event) => {
      answer = event;
    };
  }
  worker.postMessage(level.id);
}

/** Takes in the track the worker has built. */
function takeIn(): void {
  const posted = answer!.data, level = asked!;
  answer = asked = null;
  if (!posted) {
    // (one it cannot build is not asked for again soon)
    noteRaced(level.id);
    return;
  }
  // (built here meanwhile, for an event)
  if (level._build) {
    makeRoom(LEVEL, level);
    unpackLevel(level, posted);
    keepFewBuilt(BUILT_MOST, [LEVEL, level, ...ready]);
  }
  ready.push(level);
  if (ready.length >= READY_MOST) endWorker();
}

/**
 * A frame of the menu race or the home is drawn: the next tracks are asked for, and taken in while
 * the home stands still.
 * @returns true when this frame's spare time is used
 */
export function stepNextTrack(): boolean {
  if (isOut || shared.mode !== 'menu' || shared.flyStep || !isOneWorld()) return false;
  if (levelSeen !== LEVEL) {
    levelSeen = LEVEL;
    settledAt = performance.now();
  }
  if (answer) {
    if (!shared.hub) return false;
    takeIn();
    return true;
  }
  if (asked || ready.length >= READY_MOST || performance.now() - settledAt < SETTLE_MS)
    return false;
  const level = any(pool(false));
  if (!level) return false;
  if (level._build) ask(level).catch(giveUp);
  else ready.push(level);
  return false;
}
