// game/dakarvoice.ts - THE DAKAR CO-DRIVER'S GENERAL PHRASES (?dakarvoice=1; owner 12-21: "voice
// clips ... 'You're going off course, mind that'"; a Dakar stage has no pace notes). VOICE ONLY:
// nothing is drawn. A few spoken ideas, each triggered by what the stage knows: the next gate and
// its bearing (gates.ts), the distance off the route, the dune and rock landmarks ahead
// (Level.dakar), a gate missed, a big hit, the last gate and the finish.
//
// The phrases are spoken once into clips (tools/pacevoice-render.py --phrases, from
// docs/specs/dakarvoice-phrases.txt): assets/codriver/dakar-voice/phrases.json lists them by idea;
// the clips play through the game's one sound path (audiosfx.ts, the CAR group), so the master
// volume and the CO-DRIVER mute apply, and the CO-DRIVER timing (EARLY / NORMAL / LATE) moves how
// far ahead a dune, rocks or a gate is called.
//
// SPARSE: never two at once; a phrase idea has a cooldown and a landmark or gate is called once; a
// gap of GLOBAL_GAP_S between any two phrases; an idea that is due while the voice is busy waits
// (a state trigger, until it is no longer true; an event, HOLD_S) and is dropped, never read late.
import { LEVEL } from '../world/state.ts';
import { querySubtrackInto } from '../world/tyrewall.ts';
import type { SubtrackHit } from '../world/types.ts';
import { sfx, stopSfx, loadSfxClips } from '../audiosfx.ts';
import { CODRIVER, LEAD_S, coDriverGainDb } from '../core/codriver.ts';
import { FIX } from '../core/fixes.ts';
import { game, shared } from './state.ts';
import { reactionHolds, noteRoutineVoice, reactionOwnsDamage, driverResets, requestResetLine }
  from './codriverreact.ts';
import { gateBook, nextGateHeading } from './gates.ts';

/** One phrase: its idea (what it says), its clip, how long it runs (s) and its words. */
interface Phrase { idea: string; clip: string; durS: number; text: string }

/** What happened to each phrase (the tools read it; capped). */
export interface VoiceLog { atS: number; idea: string; text: string; what: 'play' | 'muted';
  why: string; offM: number; speedMs: number }
export const DAKARVOICE_LOG: VoiceLog[] = [];
const LOG_MAX = 200;

const CLIPS_BASE = 'assets/codriver/dakar-voice/';
// s between tries to load the clips (the audio is not up yet, or the files failed)
const RETRY_S = 1;
// the speed a look-ahead is counted at, at least (m/s)
const MIN_SPEED_MS = 12;
// a dune, rocks or gate is called when it is this many times the CO-DRIVER lead (LEAD_S: 3 s at
// NORMAL) ahead at the car's speed: ~9 s, about 180 m at 20 m/s
const AHEAD_K = 3;
// the landmark or gate must lie within this angle of the car's heading to be "ahead" (rad)
const AHEAD_RAD = 0.9;
// the landmark kinds (Level.dakar.landmarks) each idea is called for
const LANDMARK_KINDS: Record<string, string> = { dunes: 'dunes', rocks: 'rocks', butte: 'rocks',
  hoodoo: 'rocks', arch: 'rocks' };
// off course: further than this from the route (m) for this long (s); the gates are 72 m wide
const OFF_M = 80, OFF_HOLD_S = 3;
// at most this many off-course warnings in one time off the route (a stuck car is not nagged)
const OFF_MAX_SAID = 2;
// the bearing to the next gate beyond this (rad) is a "bear left / right", under it a plain warning
const BEAR_RAD = 0.35;
// a hit of this much on the repair bill in one step is worth a word (with ?codriverreact the
// word is for light damage only: below its HIT_BILL)
const BIG_HIT_BILL = 150;
// the last gate is called inside this many metres of it
const LAST_GATE_M = 250;
// s of quiet between two phrases, and how long an event waits for the voice before it is dropped
const GLOBAL_GAP_S = 6, HOLD_S = 4;
// s before an idea may be said again (once-only ideas have none)
const COOLDOWN_S: Record<string, number> = { gate: 40, off: 20, missed: 15, dunes: 60, rocks: 60,
  damage: 60, praise: 120 };
// s of off course for a "back on course" to be praised, how near the route it must be, and how
// soon after the car left it
const PRAISE_AFTER_S = 8, PRAISE_NEAR_M = 25, PRAISE_WITHIN_S = 30;
// the order they win when several are due
const PRIORITY = ['missed', 'off', 'damage', 'lastgate', 'gate', 'dunes', 'rocks', 'praise',
  'finish'];

let phrases: Phrase[] = [];
let loadedFor: unknown = null;
let isReady = false;
let nextTryS = 0;

/** What the stage has told so far (reset with the run). */
const RUN = { level: null as unknown, called: new Set<string>(),
  lastSaid: {} as Record<string, number>, turn: {} as Record<string, number>, freeAtS: 0,
  lastEndS: -1e9, offSince: -1, offFor: 0, offSaid: 0,
  wasOffS: -1e9, missed: 0, bill: 0, event: {} as Record<string, number>, seenResets: 0 };
const hit: SubtrackHit = { dist: 0, side: 'left', trackDist: 0, seg: null };

/** Forgets what was told (a new level, a restart). */
function resetRun(): void {
  Object.assign(RUN, { level: LEVEL, called: new Set<string>(), lastSaid: {}, turn: {}, freeAtS: 0,
    lastEndS: -1e9, offSince: -1, offFor: 0, offSaid: 0, wasOffS: -1e9, missed: 0,
    bill: game.car.dmgBill || 0, event: {}, seenResets: driverResets() });
}

/**
 * The player's RESET (?codriverfirst): the gates and landmarks still ahead are called again, the
 * first without waiting out the gap, and the reset line is asked for.
 * @param nowS the clock, s
 */
function recallAfterReset(nowS: number): void {
  for (const key of RUN.called) {
    if (/^(gate|lastgate|dunes|rocks)\d/.test(key)) RUN.called.delete(key);
  }
  for (const idea of ['gate', 'lastgate', 'dunes', 'rocks']) delete RUN.lastSaid[idea];
  if (nowS >= RUN.freeAtS) RUN.lastEndS = -1e9;
  requestResetLine(nowS);
}

/**
 * Loads the phrases and clips (once a visit to the page; again after a failed try).
 * @param nowS the clock, s
 */
function ensureLoaded(nowS: number): void {
  if (loadedFor !== null || nowS < nextTryS) return;
  nextTryS = nowS + RETRY_S;
  fetch(CLIPS_BASE + 'phrases.json').then((reply) => reply.json())
    .then((data: { phrases: Phrase[] }) => {
      const files: Record<string, string> = {};
      for (const phrase of data.phrases) files['dakarvoice-' + phrase.clip] = phrase.clip + '.mp3';
      const loading = loadSfxClips(CLIPS_BASE, files, 0);
      if (!loading) return;
      loadedFor = data;
      phrases = data.phrases;
      loading.then(() => { isReady = true; }).catch(() => {});
    }).catch(() => { /* no phrases: stays silent */ });
}

/**
 * Silences the voice (a pause, the menu).
 */
export function quietDakarVoice(): void {
  if (RUN.freeAtS === 0) return;
  RUN.freeAtS = 0;
  stopSfx((event) => event.startsWith('dakarvoice-'), 0.05);
}

/**
 * The angle from the car's heading to a point, folded to +-pi.
 * @param x the point
 * @param y the point
 * @returns rad, + is to the right on the screen
 */
function relBearing(x: number, y: number): number {
  const car = game.car;
  let rel = Math.atan2(y - car.y, x - car.x) - car.heading;
  rel -= Math.round(rel / (2 * Math.PI)) * 2 * Math.PI;
  return rel;
}

/**
 * Whether a landmark of a kind we call lies ahead, not yet called.
 * @param idea dunes or rocks
 * @param lookM how far ahead (m)
 * @returns the landmark's key, or null
 */
function landmarkAhead(idea: string, lookM: number): string | null {
  const marks = LEVEL.dakar!.landmarks, car = game.car;
  for (let index = 0; index < marks.length; index++) {
    const mark = marks[index];
    if (LANDMARK_KINDS[mark.kind] !== idea) continue;
    const key = idea + index;
    if (RUN.called.has(key)) continue;
    const away = Math.hypot(mark.x - car.x, mark.y - car.y) - mark.size / 2;
    if (away < 0 || away > lookM || Math.abs(relBearing(mark.x, mark.y)) > AHEAD_RAD) continue;
    return key;
  }
  return null;
}

/** What an idea says now: the variant group, why (for the log), and what to remember it by. */
interface Due { group: string; why: string; key?: string }

/**
 * Whether an idea has waited out its cooldown.
 * @param idea the idea
 * @param nowS the clock, s
 * @returns true when it may be said
 */
const cooled = (idea: string, nowS: number): boolean =>
  nowS - (RUN.lastSaid[idea] ?? -1e9) >= (COOLDOWN_S[idea] ?? 0);

/**
 * An event idea (a gate missed, a big hit, the finish) that happened within HOLD_S.
 * @param idea the idea
 * @param nowS the clock, s
 * @returns what to say, or null
 */
function eventDue(idea: string, nowS: number): Due | null {
  const fresh = nowS <= (RUN.event[idea] ?? -1e9) + HOLD_S;
  return fresh && cooled(idea, nowS) ? { group: idea, why: idea } : null;
}

/**
 * The off-course warning: a bear left or right from the bearing to the next gate, or a plain one.
 * @param nowS the clock, s
 * @returns what to say, or null
 */
function offDue(nowS: number): Due | null {
  if (RUN.offFor < OFF_HOLD_S || RUN.offSaid >= OFF_MAX_SAID || !cooled('off', nowS)) return null;
  const heading = nextGateHeading();
  const rel = heading === null ? 0
    : relBearing(game.car.x + Math.cos(heading), game.car.y + Math.sin(heading));
  const group = rel > BEAR_RAD ? 'offright' : rel < -BEAR_RAD ? 'offleft' : 'offcourse';
  return { group, why: `off the route ${hit.dist.toFixed(0)} m` };
}

/**
 * The next gate ahead (not the last: it has its own call), or the last gate near.
 * @param idea gate or lastgate
 * @param nowS the clock, s
 * @param lookM how far ahead a gate is called, m
 * @returns what to say, or null
 */
function gateDue(idea: string, nowS: number, lookM: number): Due | null {
  const gates = LEVEL.dakar!.gates, book = gateBook(), next = book.passed + book.missed;
  const gate = gates[next], isLast = next === gates.length - 1;
  if (!gate || isLast !== (idea === 'lastgate') || RUN.called.has(idea + next)
    || !cooled(idea, nowS)) return null;
  const away = Math.hypot(gate.x - game.car.x, gate.y - game.car.y);
  const near = isLast ? away <= LAST_GATE_M
    : away <= lookM && Math.abs(relBearing(gate.x, gate.y)) <= AHEAD_RAD;
  return near ? { group: idea, why: `gate ${next + 1} ${away.toFixed(0)} m`, key: idea + next }
    : null;
}

/**
 * The "back on course" after a long way off: near the route again, once per time off.
 * @param nowS the clock, s
 * @returns what to say, or null
 */
function praiseDue(nowS: number): Due | null {
  const key = 'praised' + RUN.wasOffS;
  const back = RUN.offFor === 0 && RUN.wasOffS > 0 && nowS - RUN.wasOffS <= PRAISE_WITHIN_S
    && hit.dist < PRAISE_NEAR_M;
  return back && cooled('praise', nowS) && !RUN.called.has(key)
    ? { group: 'praise', why: 'back on the route', key } : null;
}

/**
 * What an idea has to say now, or null.
 * @param idea the idea
 * @param nowS the clock, s
 * @param lookM how far ahead a gate or landmark is called, m
 * @returns what to say, or null
 */
function dueOf(idea: string, nowS: number, lookM: number): Due | null {
  if (idea === 'missed' || idea === 'damage' || idea === 'finish') return eventDue(idea, nowS);
  if (idea === 'off') return offDue(nowS);
  if (idea === 'gate' || idea === 'lastgate') return gateDue(idea, nowS, lookM);
  if (idea === 'praise') return praiseDue(nowS);
  const key = cooled(idea, nowS) ? landmarkAhead(idea, lookM) : null;
  return key ? { group: idea, why: `${idea} landmark ahead`, key } : null;
}

/**
 * Watches the run each step: the distance off the route, a gate missed, a big hit, the finish.
 * @param nowS the clock, s
 */
function watch(nowS: number): void {
  const car = game.car, sub = LEVEL.subtrack;
  if (sub) querySubtrackInto(sub, car.x, car.y, hit);
  const state = game.stage.state;
  if (state === 'running' && hit.dist > OFF_M) {
    if (RUN.offSince < 0) RUN.offSince = nowS;
    RUN.offFor = nowS - RUN.offSince;
    if (RUN.offFor >= PRAISE_AFTER_S) RUN.wasOffS = nowS;
  } else {
    RUN.offSince = -1;
    RUN.offFor = 0;
    RUN.offSaid = 0;
  }
  const missed = gateBook().missed;
  if (missed > RUN.missed) RUN.event.missed = nowS;
  RUN.missed = missed;
  const bill = car.dmgBill || 0;
  const step = bill - RUN.bill;
  // (?codriverreact: a big hit or a roll is the crash reaction's; this is light damage only)
  if (step >= BIG_HIT_BILL && state === 'running' && !reactionOwnsDamage(step, nowS)) {
    RUN.event.damage = nowS;
  }
  RUN.bill = bill;
  if (state === 'done' && !RUN.called.has('finish')) {
    RUN.called.add('finish');
    RUN.event.finish = nowS;
  }
}

/**
 * One frame of the Dakar voice (called while the race is live): loads the phrases, then says
 * what is due. Does nothing off a Dakar stage or without ?dakarvoice=1.
 */
export function stepDakarVoice(): void {
  if (!FIX.dakarvoice || !LEVEL.dakar || shared.mode !== 'session') return;
  const nowS = performance.now() / 1000;
  ensureLoaded(nowS);
  if (!isReady) return;
  if (RUN.level !== LEVEL || game.stage.state === 'ready') resetRun();
  if (game.stage.state === 'ready') return;
  watch(nowS);
  if (driverResets() !== RUN.seenResets) {
    RUN.seenResets = driverResets();
    if (game.stage.state === 'running') recallAfterReset(nowS);
  }
  if (nowS < RUN.freeAtS || nowS - RUN.lastEndS < GLOBAL_GAP_S || reactionHolds(nowS)) return;
  const speed = Math.hypot(game.car.vx, game.car.vy);
  const lookM = LEAD_S[CODRIVER.timing] * AHEAD_K * Math.max(speed, MIN_SPEED_MS);
  for (const idea of PRIORITY) {
    const due = dueOf(idea, nowS, lookM);
    if (!due) continue;
    say(due, idea, nowS, speed);
    return;
  }
}

/**
 * Says one variant of an idea (or notes it muted): the variants take turns.
 * @param due what is due
 * @param idea the idea (its cooldown's name)
 * @param nowS the clock, s
 * @param speed the car's speed, m/s
 */
function say(due: Due, idea: string, nowS: number, speed: number): void {
  const variants = phrases.filter((phrase) => phrase.idea === due.group);
  if (!variants.length) return;
  const turn = RUN.turn[due.group] ?? 0;
  RUN.turn[due.group] = turn + 1;
  const phrase = variants[turn % variants.length];
  if (due.key) RUN.called.add(due.key);
  RUN.lastSaid[idea] = nowS;
  if (idea === 'off') RUN.offSaid++;
  delete RUN.event[idea];
  const muted = CODRIVER.muted;
  if (!muted) {
    sfx('dakarvoice-' + phrase.clip, { gainDb: coDriverGainDb() });
    RUN.freeAtS = nowS + phrase.durS;
    RUN.lastEndS = RUN.freeAtS;
    noteRoutineVoice(RUN.freeAtS);
  }
  DAKARVOICE_LOG.push({ atS: +nowS.toFixed(2), idea: due.group, text: phrase.text,
    what: muted ? 'muted' : 'play', why: due.why, offM: +hit.dist.toFixed(0),
    speedMs: +speed.toFixed(1) });
  if (DAKARVOICE_LOG.length > LOG_MAX) DAKARVOICE_LOG.shift();
}
