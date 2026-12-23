// game/codriverreact.ts - THE CO-DRIVERS' REACTIONS (?codriverreact=1; owner 12-22): one system
// for the rally co-driver (game/codriver.ts, pace notes) and the Dakar co-driver
// (game/dakarvoice.ts). VOICE ONLY: nothing is drawn. It reads the car's own state and says: TIP
// (the car starts to tip onto two wheels), ROLL (it goes over), HIT (a big hit), WRECKED (the car
// cannot go on) and, now and then, a COMPLAINT (a Dakar co-driver's sand and heat, a rally one's
// mud and cold).
//
// The phrases are spoken once into clips (tools/pacevoice-render.py --phrases, from
// docs/specs/codriverreact-phrases.txt): assets/codriver/reactions/phrases.json lists them by
// idea; the clips play through the game's one sound path (audiosfx.ts, the CAR group), so the
// master volume and the CO-DRIVER mute apply.
//
// PRIORITY: a reaction wins over a routine call (the routine's clip is cut off and its next
// call waits: reactionHolds). With ?codriverfirst the routine call wins instead: its clip is never
// cut, a reaction waits until it (and its gap) is over, and a call that is due is read before a
// waiting reaction; a call that cannot wait for a reaction (reactionYields: under MIN_USEFUL_S
// would be left before its corner) cuts the reaction off.
// A TIP is cut off by any bigger reaction; the others wait their
// turn (a wreck does not talk over a roll); never two at once. A complaint is the lowest: only
// in a quiet spell, never close to a crash. An event waits HOLD_S for the voice and is dropped,
// never said late. A reaction that has been said takes the smaller ones of the same crash with
// it (a wreck is not also a hit), and a wreck is said after a roll, not over it. A cooldown per
// idea keeps it from nagging.
//
// THE RESET LINE (?codriverfirst): after the player's RESET (noteDriverReset, from doReset) the
// co-driver says one short line ("like magic", "good as new"), the idea 'reset': it is said
// before the re-armed calls (the routine calls wait for it: reactionHolds), after a crash
// reaction, and is dropped when it would be late.
import { LEVEL } from '../world/state.ts';
import { sfx, stopSfx, loadSfxClips } from '../audiosfx.ts';
import { tooInjured } from '../damage.ts';
import { CODRIVER, CODRIVER_STAGES, coDriverGainDb } from '../core/codriver.ts';
import { FIX } from '../core/fixes.ts';
import { isTipping } from '../physics/tip.ts';
import { rolling } from '../roll.ts';
import { game, shared } from './state.ts';

/** One phrase: its idea (what it says), its clip, how long it runs (s) and its words. */
interface Phrase { idea: string; clip: string; durS: number; text: string }

/** What happened to each reaction (the tools read it; capped). */
export interface ReactLog { atS: number; idea: string; text: string;
  what: 'play' | 'muted' | 'cut' | 'drop'; why: string; speedMs: number; hits: number;
  bill: number }
export const CODRIVERREACT_LOG: ReactLog[] = [];
const LOG_MAX = 200;

const CLIPS_BASE = 'assets/codriver/reactions/';
// s between tries to load the clips (the audio is not up yet, or the files failed)
const RETRY_S = 1;
// the ideas, biggest first: the one that wins when several are due, and cuts a smaller one off
const PRIORITY = ['wrecked', 'roll', 'hit', 'tip', 'complaint'];
// how long a due event waits for the voice before it is dropped (s); a wreck waits out a roll
const HOLD_S: Record<string, number> = { wrecked: 8, roll: 2.5, hit: 2.5, tip: 2.5, reset: 3 };
// s before an idea may be said again
const COOLDOWN_S: Record<string, number> = { wrecked: 20, roll: 12, hit: 10, tip: 12, reset: 0 };
// a tip must last this long to be one (s): a lean that rights itself at once is not called
const TIP_MIN_S = 0.1;
// the repair bill one impact must add to be a big hit (GBP): a head-on impact of about 30 km/h
export const HIT_BILL = 300;
// s after a roll in which its impacts are not called as hits
const ROLL_QUIET_S = 6;
// the complaint: the first after this many s of racing, then every COMPLAIN_EVERY_S, at most
// COMPLAIN_MAX in a run; only when the voice has been quiet COMPLAIN_QUIET_S and no crash
// reaction came within COMPLAIN_CRASH_S
const COMPLAIN_FIRST_S = 75, COMPLAIN_EVERY_S = 150, COMPLAIN_MAX = 3;
const COMPLAIN_QUIET_S = 5, COMPLAIN_CRASH_S = 20;

let phrases: Phrase[] = [];
let loaded = false;
let isReady = false;
let nextTryS = 0;

/** What the run has told so far (reset with the run). */
const RUN = { level: null as unknown, lastSaid: {} as Record<string, number>,
  turn: {} as Record<string, number>, due: {} as Record<string, number>, playing: '',
  endS: 0, routineEndS: 0, lastCrashS: -1e9, tipSince: -1, wasTipping: false, wasRolling: false,
  rollEndS: -1e9, wasInjured: false, hits: 0, bill: 0, racingS: 0, lastStepS: 0, complained: 0 };

/** Forgets what was told (a new level, a restart). */
function resetRun(): void {
  Object.assign(RUN, { level: LEVEL, lastSaid: {}, turn: {}, due: {}, playing: '', endS: 0,
    routineEndS: 0, lastCrashS: -1e9, tipSince: -1, wasTipping: false, wasRolling: false,
    rollEndS: -1e9, wasInjured: false, hits: game.car.dmgHits || 0, bill: game.car.dmgBill || 0,
    racingS: 0, lastStepS: 0, complained: 0 });
}

/**
 * Loads the phrases and clips (once; again after a failed try).
 * @param nowS the clock, s
 */
function ensureLoaded(nowS: number): void {
  if (loaded || nowS < nextTryS) return;
  nextTryS = nowS + RETRY_S;
  fetch(CLIPS_BASE + 'phrases.json').then((reply) => reply.json())
    .then((data: { phrases: Phrase[] }) => {
      const files: Record<string, string> = {};
      for (const phrase of data.phrases) {
        files['codriverreact-' + phrase.clip] = phrase.clip + '.mp3';
      }
      const loading = loadSfxClips(CLIPS_BASE, files, 0);
      if (!loading) return;
      loaded = true;
      phrases = data.phrases;
      loading.then(() => { isReady = true; }).catch(() => {});
    }).catch(() => { /* no phrases: stays silent */ });
}

/**
 * Which co-driver is on this stage.
 * @returns 'dakar', 'rally', or null when none (or the switch is off)
 */
function coDriverKind(): 'dakar' | 'rally' | null {
  if (!FIX.codriverreact || shared.mode !== 'session') return null;
  if (LEVEL.dakar) return FIX.dakarvoice ? 'dakar' : null;
  return CODRIVER_STAGES.has(LEVEL.id) ? 'rally' : null;
}

/**
 * Whether a reaction is speaking: the routine calls wait.
 * @param nowS the clock, s
 * @returns true while a reaction runs
 */
export function reactionHolds(nowS: number): boolean {
  if (!FIX.codriverreact) return false;
  const dueAtS = RUN.due.reset;
  return nowS < RUN.endS || (dueAtS !== undefined && nowS <= dueAtS + HOLD_S.reset);
}

/**
 * ?codriverfirst: a routine call that cannot wait for the reaction (its corner would be less than
 * minUsefulS away when the reaction ends) cuts it off, and takes the pending reset line with it.
 * @param nowS the clock, s
 * @param leftS the seconds before the call's corner at the car's speed
 * @param minUsefulS the least time before a corner a call is still worth reading, s
 * @returns true when nothing holds the call any more
 */
export function reactionYields(nowS: number, leftS: number, minUsefulS: number): boolean {
  if (!FIX.codriverfirst || !reactionHolds(nowS)) return false;
  const waitS = Math.max(RUN.endS - nowS, 0);
  if (leftS - waitS >= minUsefulS) return false;
  delete RUN.due.reset;
  if (waitS > 0) {
    stopSfx((event) => event.startsWith('codriverreact-'), 0.05);
    note(RUN.playing, null, 'cut', 'cut by a call', 0);
    RUN.endS = 0;
    RUN.playing = '';
  }
  return true;
}

// how many times the player has pressed RESET (the co-drivers watch it)
let resets = 0;

/**
 * The player's RESET (game/session.ts doReset): the co-drivers re-arm and say their line.
 */
export function noteDriverReset(): void {
  if (FIX.codriverfirst) resets++;
}

/**
 * How many resets there have been; a co-driver that saw fewer re-arms.
 * @returns the count
 */
export const driverResets = (): number => resets;

/**
 * Asks for the reset line: said as soon as the voice is free, before the calls that follow, unless
 * it would be late.
 * @param nowS the clock, s
 */
export function requestResetLine(nowS: number): void {
  if (FIX.codriverfirst && isReady) RUN.due.reset = nowS;
}

/**
 * Whether a bill step belongs to a crash reaction, not to the Dakar co-driver's light-damage
 * phrase: a big hit (HIT_BILL or more), or any step during or just after a roll or a crash
 * reaction. One voice a hit.
 * @param stepBill the repair bill added since the last frame (GBP)
 * @param nowS the clock, s
 * @returns true when a reaction speaks for it
 */
export function reactionOwnsDamage(stepBill: number, nowS: number): boolean {
  if (!FIX.codriverreact) return false;
  return stepBill >= HIT_BILL || RUN.wasRolling || nowS - RUN.lastCrashS < ROLL_QUIET_S;
}

/**
 * The routine co-driver tells when its clip ends, so a complaint waits for a quiet spell.
 * @param endS when the routine's clip ends, s
 */
export function noteRoutineVoice(endS: number): void {
  RUN.routineEndS = Math.max(RUN.routineEndS, endS);
}

/**
 * Silences a reaction (a pause, the menu).
 */
export function quietCoDriverReact(): void {
  // (a routine clip the pause cut off no longer holds a reaction back)
  if (FIX.codriverfirst) RUN.routineEndS = 0;
  if (RUN.endS === 0) return;
  RUN.endS = 0;
  RUN.playing = '';
  RUN.due = {};
  stopSfx((event) => event.startsWith('codriverreact-'), 0.05);
}

/**
 * Marks a tip due once the car has been up on two wheels for TIP_MIN_S.
 * @param nowS the clock, s
 * @param isTip the car is tipping now
 * @param isRoll the car is rolling now
 */
function watchTip(nowS: number, isTip: boolean, isRoll: boolean): void {
  if (isTip && !RUN.wasTipping) RUN.tipSince = nowS;
  if (isTip && RUN.tipSince >= 0 && nowS - RUN.tipSince >= TIP_MIN_S && !isRoll) {
    RUN.due.tip = RUN.due.tip ?? nowS;
    RUN.tipSince = -1;
  }
  if (!isTip) RUN.tipSince = -1;
}

/**
 * Watches the car each step and marks what is due: a tip, a roll, a big hit, a wreck.
 * @param nowS the clock, s
 */
function watch(nowS: number): void {
  const car = game.car, bill = car.dmgBill || 0, hits = car.dmgHits || 0;
  const isTip = isTipping(car), isOver = rolling(car);
  // tumbling: the body still turning over (not lying on its side or roof)
  const isRoll = !!car.roll && car.roll.phase === 'rolling';
  watchTip(nowS, isTip, isOver);
  if (isRoll && !RUN.wasRolling) RUN.due.roll = nowS;
  if (isRoll) RUN.rollEndS = nowS;
  const isBig = hits > RUN.hits && bill - RUN.bill >= HIT_BILL;
  if (isBig && !isRoll && nowS - RUN.rollEndS > ROLL_QUIET_S) RUN.due.hit = nowS;
  const injured = tooInjured(car);
  if (injured && !RUN.wasInjured) RUN.due.wrecked = nowS;
  Object.assign(RUN, { wasTipping: isTip, wasRolling: isRoll, wasInjured: injured, hits, bill });
}

/**
 * The complaint, when it is its time and the voice has been quiet.
 * @param nowS the clock, s
 * @returns true when one is due
 */
function complaintDue(nowS: number): boolean {
  const next = COMPLAIN_FIRST_S + RUN.complained * COMPLAIN_EVERY_S;
  return RUN.complained < COMPLAIN_MAX && RUN.racingS >= next
    && nowS - Math.max(RUN.endS, RUN.routineEndS) >= COMPLAIN_QUIET_S
    && nowS - RUN.lastCrashS >= COMPLAIN_CRASH_S;
}

/**
 * Notes a reaction in the log.
 * @param idea the phrase's group
 * @param phrase the phrase, or null
 * @param what what happened
 * @param why the trigger
 * @param speed the car's speed, m/s
 */
function note(idea: string, phrase: Phrase | null, what: ReactLog['what'], why: string,
  speed: number): void {
  CODRIVERREACT_LOG.push({ atS: +(performance.now() / 1000).toFixed(2), idea,
    text: phrase ? phrase.text : '', what, why, speedMs: +speed.toFixed(1),
    hits: game.car.dmgHits || 0, bill: Math.round(game.car.dmgBill || 0) });
  if (CODRIVERREACT_LOG.length > LOG_MAX) CODRIVERREACT_LOG.shift();
}

/**
 * Says one variant of an idea (or notes it muted): picked at random, never twice running.
 * @param idea the idea: tip, roll, hit, wrecked or complaint
 * @param group the phrase group (the complaint's depends on the co-driver)
 * @param nowS the clock, s
 */
function say(idea: string, group: string, nowS: number): void {
  const variants = phrases.filter((phrase) => phrase.idea === group);
  if (!variants.length) return;
  // a variant at random, never the one just said
  const last = RUN.turn[group] ?? -1;
  let chosen = Math.floor(Math.random() * variants.length);
  if (chosen === last && variants.length > 1) chosen = (chosen + 1) % variants.length;
  RUN.turn[group] = chosen;
  const phrase = variants[chosen];
  const speed = Math.hypot(game.car.vx, game.car.vy);
  RUN.lastSaid[idea] = nowS;
  const rank = PRIORITY.indexOf(idea);
  if (rank >= 0) for (const smaller of PRIORITY.slice(rank)) delete RUN.due[smaller];
  delete RUN.due[idea];
  if (idea === 'complaint') RUN.complained++;
  else if (idea !== 'reset') RUN.lastCrashS = nowS;
  if (CODRIVER.muted) {
    note(group, phrase, 'muted', idea, speed);
    return;
  }
  if (RUN.playing && nowS < RUN.endS) {
    stopSfx((event) => event.startsWith('codriverreact-'), 0.05);
    note(RUN.playing, null, 'cut', 'cut by ' + idea, speed);
  }
  // (?codriverfirst: a routine call is never cut)
  if (idea !== 'complaint' && !FIX.codriverfirst) {
    stopSfx((event) => event.startsWith('codriver-') || event.startsWith('dakarvoice-'), 0.05);
  }
  sfx('codriverreact-' + phrase.clip, { gainDb: coDriverGainDb() });
  RUN.playing = idea;
  RUN.endS = nowS + phrase.durS;
  note(group, phrase, 'play', idea, speed);
}

/**
 * Picks what to say now: the biggest due reaction that beats what is playing, else a complaint.
 * @param nowS the clock, s
 * @param kind the co-driver
 */
function pick(nowS: number, kind: 'dakar' | 'rally'): void {
  for (const idea of ['wrecked', 'roll', 'hit', 'tip', 'reset']) {
    const dueAtS = RUN.due[idea];
    if (dueAtS === undefined) continue;
    if (nowS > dueAtS + HOLD_S[idea]) {
      delete RUN.due[idea];
      note(idea, null, 'drop', 'stale', 0);
      continue;
    }
    if (idea === 'wrecked' && RUN.wasRolling) continue;
    // (only a tip is cut off, and not by the reset line: a bigger crash does not talk over a roll
    // or a hit; ?codriverfirst: nor over a routine call, which is never cut)
    const busy = (nowS < RUN.endS && (RUN.playing !== 'tip' || idea === 'reset'))
      || (FIX.codriverfirst && nowS < RUN.routineEndS);
    if (busy || nowS - (RUN.lastSaid[idea] ?? -1e9) < COOLDOWN_S[idea]) continue;
    say(idea, idea, nowS);
    return;
  }
  if (nowS >= RUN.endS && complaintDue(nowS)) say('complaint', 'complaint' + kind, nowS);
}

/**
 * One frame of the reactions (called while the race is live): loads the phrases, watches the car,
 * says what is due. Does nothing without ?codriverreact=1 or off a stage with a co-driver.
 */
export function stepCoDriverReact(): void {
  const kind = coDriverKind();
  if (!kind) return;
  const nowS = performance.now() / 1000;
  ensureLoaded(nowS);
  if (!isReady) return;
  if (RUN.level !== LEVEL || game.stage.state === 'ready') resetRun();
  if (game.stage.state === 'ready') return;
  if (game.stage.state === 'running') RUN.racingS += Math.min(nowS - RUN.lastStepS, 0.25);
  RUN.lastStepS = nowS;
  watch(nowS);
  pick(nowS, kind);
}
