// game/codriver.ts - THE CO-DRIVER (?codriver=1; owner 12-21): on a rally stage with pace notes a
// voice reads each call before its corner. VOICE ONLY: nothing is drawn.
//
// The notes of a stage are made by one rule (tools/pacenotes.mjs) and spoken once into clips
// (tools/pacevoice-render.py --clips): assets/codriver/<level id>/notes.json says where along the
// stage each call starts (m from the start line, the first corner it names) and how long its clip
// runs; the clips play through the game's one sound path (audiosfx.ts, the CAR group), so the
// master volume and mute apply.
//
// WHEN: a call is due when the car is LEAD_S (core/codriver.ts: EARLY 4, NORMAL 3, LATE 2 s) from
// its corner at its own speed (never counted under MIN_SPEED_MS: from a standing start a call is
// not read a car-length before the corner). Due calls QUEUE: never two at once, and a call is
// DROPPED, never played late, when its corner is under MIN_USEFUL_S away or passed by the time
// its turn comes. A restart or reset (the car back up the stage) re-arms the calls ahead; with
// ?codriverfirst the player's RESET always does, however short the way back, and the co-driver says
// its reset line first (game/codriverreact.ts). The FIRST call waits for the start line: it is read
// as the car crosses it, not during the lights.
import { LEVEL } from '../world/state.ts';
import { FIX } from '../core/fixes.ts';
import { sfx, stopSfx, loadSfxClips } from '../audiosfx.ts';
import { CODRIVER, CODRIVER_STAGES, LEAD_S, coDriverGainDb } from '../core/codriver.ts';
import { game, shared } from './state.ts';
import { reactionHolds, reactionYields, noteRoutineVoice, driverResets, requestResetLine }
  from './codriverreact.ts';

/**
 * One call of a stage: where it starts (m), its clip and how long it runs (s); with ?ailongcall
 * the clips of its parts too, each part starting at its own first corner.
 */
interface Call { s: number; clip: string; durS: number; text: string; parts?: Call[] }
/** A call waiting to be read: its clip, and the call it belongs to (the log's number). */
interface Spoken { call: Call; index: number }

// m/s: the speed a call's lead is counted at, at least (54 km/h)
const MIN_SPEED_MS = 15;
// s: a call with less than this before its corner is too late to act on: dropped
const MIN_USEFUL_S = 0.8;
// s (?ailongcall): a part of a chained call further ahead than this at your speed is not read with
// the call, but as a call of its own when its corner is due
const FAR_S = 8;
// s of quiet after a clip before the next starts
const GAP_S = 0.25;
// s a reset line needs before the corner of the first call after it: the longest line (1.6 s), the
// gap and the least useful time; with less, the call goes first
const RESET_ROOM_S = 1.6 + GAP_S + MIN_USEFUL_S;
// m the car's progress must fall to count as a restart or a reset
const RESTART_M = 20;
// s between tries to load the clips (the audio is not up yet, or the files failed)
const RETRY_S = 1;
const CLIPS_BASE = 'assets/codriver/';
/** The sfx id a clip plays as. */
const eventOf = (levelId: string, clip: string) => `codriver-${levelId}-${clip}`;

/** What happened to each call (the tools read it; capped). */
export interface CallLog { atS: number; call: number; text: string; what: 'play' | 'drop' | 'muted';
  aheadM: number; speedMs: number; why?: string }
export const CODRIVER_LOG: CallLog[] = [];
const LOG_MAX = 200;

// the stage's calls, once loaded; the level they are for; the load's state
let calls: Call[] = [];
let loadedFor: string | null = null;
let isReady = false;
let nextTryS = 0;
// the next call not yet due, the queue of due ones, when the voice is free again (s), the last
// progress seen
let nextCall = 0;
const queue: Spoken[] = [];
// (?ailongcall) the parts of a chained call that were too far ahead to read with it
const deferred: Spoken[] = [];
let freeAtS = 0;
let lastProgress = -Infinity;
// how many resets the co-driver has seen
let seenResets = 0;

/**
 * Notes a call's fate.
 * @param item the call (or part of one)
 * @param what what happened
 * @param progress the car's progress, m
 * @param speed the car's speed, m/s
 * @param why the reason, for a drop
 */
function logCall(item: Spoken, what: CallLog['what'], progress: number, speed: number,
  why?: string): void {
  CODRIVER_LOG.push({ atS: +(performance.now() / 1000).toFixed(2), call: item.index,
    text: item.call.text, what, aheadM: +(item.call.s - progress).toFixed(1),
    speedMs: +speed.toFixed(1), ...(why ? { why } : {}) });
  if (CODRIVER_LOG.length > LOG_MAX) CODRIVER_LOG.shift();
}

/**
 * Loads the level's calls and clips (once; again after a failed try).
 * @param levelId the level
 * @param nowS the clock, s
 */
function ensureLoaded(levelId: string, nowS: number): void {
  if (loadedFor === levelId || nowS < nextTryS) return;
  nextTryS = nowS + RETRY_S;
  const base = `${CLIPS_BASE}${levelId}/`;
  fetch(base + 'notes.json').then((reply) => reply.json()).then((data: { notes: Call[] }) => {
    const files: Record<string, string> = {};
    for (const note of data.notes) {
      files[eventOf(levelId, note.clip)] = note.clip + '.mp3';
      for (const part of FIX.ailongcall ? note.parts ?? [] : []) {
        files[eventOf(levelId, part.clip)] = part.clip + '.mp3';
      }
    }
    const loading = loadSfxClips(base, files, 0);
    if (!loading) return;
    loadedFor = levelId;
    calls = data.notes;
    isReady = false;
    resetCalls(lastProgress);
    loading.then(() => { isReady = loadedFor === levelId; }).catch(() => {});
  }).catch(() => { /* no notes: stays silent */ });
}

/**
 * Re-arms the calls from a progress: the ones ahead are due again, the queue is emptied.
 * @param progress the car's progress along the stage, m
 * @param keepVoice true when a clip that is playing is left to end (the reset)
 */
function resetCalls(progress: number, keepVoice = false): void {
  queue.length = 0;
  deferred.length = 0;
  nextCall = calls.findIndex((call) => call.s > progress);
  if (nextCall < 0) nextCall = calls.length;
  if (!keepVoice) freeAtS = 0;
}

/**
 * The player's RESET: the calls for the corners still ahead are due again, and the reset line is
 * asked for unless the first of them is too close to wait for it.
 * @param progress the car's progress, m
 * @param speed the car's speed, m/s
 * @param nowS the clock, s
 */
function recallAfterReset(progress: number, speed: number, nowS: number): void {
  resetCalls(progress, true);
  const first = calls[nextCall];
  const left = first ? (first.s - progress) / Math.max(speed, MIN_SPEED_MS) : Infinity;
  if (left > RESET_ROOM_S) requestResetLine(nowS);
}

/**
 * Silences the voice and empties the queue (a pause, a held start, the menu).
 */
export function quietCoDriver(): void {
  if (!queue.length && !deferred.length && freeAtS === 0) return;
  queue.length = 0;
  deferred.length = 0;
  freeAtS = 0;
  stopSfx((event) => event.startsWith('codriver-'), 0.05);
}

/**
 * Queues a call that is due. With ?ailongcall a chained call whose later parts are far ahead at
 * your speed is read as its near parts now (each its own clip) and the far ones when due.
 * @param index the call's number
 * @param progress the car's progress, m
 * @param speed the car's speed, m/s
 */
function queueCall(index: number, progress: number, speed: number): void {
  const call = calls[index], parts = FIX.ailongcall ? call.parts : undefined;
  if (!parts || parts.length < 2) {
    queue.push({ call, index });
    return;
  }
  const reach = FAR_S * Math.max(speed, MIN_SPEED_MS);
  const near = parts.filter((part, place) => place === 0 || part.s - progress <= reach).length;
  if (near === parts.length) {
    queue.push({ call, index });
    return;
  }
  parts.forEach((part, place) => (place < near ? queue : deferred).push({ call: part, index }));
}

/**
 * Queues the calls that are due: the car is within the lead of the corner.
 * @param progress the car's progress, m
 * @param speed the car's speed, m/s
 */
function queueDue(progress: number, speed: number): void {
  // (the first call is read as the car crosses the start line, not during the lights)
  if (nextCall === 0 && progress < 0) return;
  const lead = LEAD_S[CODRIVER.timing] * Math.max(speed, MIN_SPEED_MS);
  while (nextCall < calls.length && calls[nextCall].s - progress <= lead) {
    if (calls[nextCall].s >= progress) queueCall(nextCall, progress, speed);
    else logCall({ call: calls[nextCall], index: nextCall }, 'drop', progress, speed, 'passed');
    nextCall++;
  }
  // (?ailongcall: a deferred part whose own corner is now due)
  for (const item of deferred.filter((each) => each.call.s - progress <= lead)) {
    deferred.splice(deferred.indexOf(item), 1);
    queue.push(item);
  }
}

/**
 * Starts the call at the head of the queue when the voice is free; drops one that is too late.
 * @param progress the car's progress, m
 * @param speed the car's speed, m/s
 * @param nowS the clock, s
 * @param levelId the level
 */
function playNext(progress: number, speed: number, nowS: number, levelId: string): void {
  // (a crash reaction is speaking: the queue waits, and a call gone stale is dropped below;
  // ?codriverfirst: unless the call cannot wait for it, then the reaction is cut)
  if (reactionHolds(nowS)) {
    const head = queue[0];
    const left = head ? (head.call.s - progress) / Math.max(speed, MIN_SPEED_MS) : Infinity;
    if (nowS < freeAtS || !reactionYields(nowS, left, MIN_USEFUL_S)) return;
  }
  while (queue.length && nowS >= freeAtS) {
    const item = queue.shift()!, { call, index } = item;
    const left = (call.s - progress) / Math.max(speed, MIN_SPEED_MS);
    // (the stage's first call is read as you cross the start line however close its corner is:
    // owner 12-22; only a passed corner drops it)
    if (left < 0 || (left < MIN_USEFUL_S && index > 0)) {
      logCall(item, 'drop', progress, speed, left < 0 ? 'passed' : 'too late');
      continue;
    }
    if (CODRIVER.muted) {
      logCall(item, 'muted', progress, speed);
      continue;
    }
    sfx(eventOf(levelId, call.clip), { gainDb: coDriverGainDb() });
    logCall(item, 'play', progress, speed);
    freeAtS = nowS + call.durS + GAP_S;
    noteRoutineVoice(freeAtS);
  }
}

/**
 * One frame of the co-driver (called while the race is live): loads the stage's calls, then reads
 * the ones that are due. Does nothing off a stage with notes.
 */
export function stepCoDriver(): void {
  const levelId = LEVEL.id;
  const progress = game.car._prog;
  if (shared.mode !== 'session' || !CODRIVER_STAGES.has(levelId) || progress === undefined) {
    seenResets = driverResets();
    return;
  }
  const nowS = performance.now() / 1000;
  ensureLoaded(levelId, nowS);
  if (loadedFor !== levelId || !isReady) return;
  const speed = Math.hypot(game.car.vx, game.car.vy);
  if (driverResets() !== seenResets && game.stage.state === 'running') {
    recallAfterReset(progress, speed, nowS);
  } else if (progress < lastProgress - RESTART_M) resetCalls(progress);
  seenResets = driverResets();
  lastProgress = progress;
  queueDue(progress, speed);
  playNext(progress, speed, nowS, levelId);
}
