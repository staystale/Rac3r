// game/flyhand.ts - THE HAND-OVER FROM THE LAYER OF FIELDS TO THE LIVE GAME (?flyhand, needs
// ?flywarm; game/flyfields.ts). Two things made a jerk where the fields give way to the live game:
// the live game was woken in the one frame before the fields went (its first frames cost more), and
// the fields move on the compositor, which shows their place at display time, while the live
// canvas shows the place read at the start of the frame it was drawn in, so the land stepped by
// the speed over that lag. Here the live game draws under the fields for some smooth frames first,
// the fields then lie where the game's own frame step puts them (the pipeline of the canvas), and
// the fields' small lead over the live place is eased away by a slightly slower speed.
import { shared } from './state.ts';
import { TRAVEL_STEPS } from './flypath.ts';
import type { Trip } from './flytrip.ts';

// the frame length the lag is guessed from until frames have been seen, and the least and most
// lag (ms) believed
const START_FRAME_MS = 1000 / 60, LAG_LEAST_MS = 4, LAG_MOST_MS = 34;
// share of each frame that is taken into the frame length guess (a long frame counts at most twice)
const FRAME_TAKE = 0.1, FRAME_SPIKE = 2;
// s the fields' lead is eased away over (a slightly slower speed, never a jump), and the most
// share of the live flight over the new level it may take (the landing follows it)
const EASE_S = 0.4, EASE_SHARE = 0.4, EASE_LEAST_S = 0.05;
// ms the live game runs under the fields at least, and calm frames in a row before they go; past
// WAIT_SHARE of the flight left the fields go without the calm frames
const MIN_MS = 250, CALM_FRAMES = 4, WAIT_SHARE = 0.6;
// a frame is calm when it is no longer than this share of the frame length guessed
const CALM_SHARE = 1.4;
// s: the live game never runs longer under the fields (the strips in hand are cut to it)
const CAP_S = 0.9;
// ?flyworld: s of flight before the take-over the frame step takes the fields, and the share of it
// their lead is eased away in
const SETTLE_S = 1.2, SETTLE_SHARE = 0.85;
// s of flight the strips in hand must still have past the layer's place, or the fields go now; and
// frames before the landing starts by which they must be gone
const REACH_SPARE_S = 0.15, LANDING_FRAMES = 2;

/** What a trip keeps of its hand-over. */
export interface HandState {
  /** the live game is drawing under the fields now */
  isOn: boolean;
  /** frames and ms so far, the calm frames in a row */
  frames: number;
  ms: number;
  /** ms of the ease gone (a long frame counts as at most two normal ones) */
  easedMs: number;
  calm: number;
  /** ms: the last frame, the length guessed from those seen, the lag used (about one frame) */
  lastMs: number;
  frameMs: number;
  lagMs: number;
  /** m the fields lead the live place by now, and at the start; s they are eased away over */
  offsetM: number;
  offsetFromM: number;
  easeS: number;
  /** ms of live flight over the new level there was when it began */
  availMs: number;
}

/** @returns the hand-over's state before any frame */
export const newHand = (): HandState => ({ isOn: false, frames: 0, ms: 0, easedMs: 0, calm: 0,
  lastMs: 0, frameMs: START_FRAME_MS, lagMs: START_FRAME_MS, offsetM: 0, offsetFromM: 0,
  easeS: EASE_S, availMs: 0 });

/**
 * Takes a frame's length into the guess of the display lag.
 * @param hand the state
 * @param dtMs ms since the last frame
 */
export function noteFrame(hand: HandState, dtMs: number): void {
  hand.lastMs = dtMs;
  if (dtMs < 4 || dtMs > 100) return;
  hand.frameMs += (Math.min(dtMs, hand.frameMs * FRAME_SPIKE) - hand.frameMs) * FRAME_TAKE;
}

/** @returns the m the fields move in the lag between a frame's start and its reaching the glass */
export function lagMetres(one: Trip): number {
  const lag = Math.min(LAG_MOST_MS, Math.max(LAG_LEAST_MS, one.hand.frameMs));
  one.hand.lagMs = lag;
  return one.speed * lag / 1000;
}

/** @returns the m the live camera still flies before the landing starts */
const metresToLanding = (one: Trip): number =>
  one.homeMetres - one.landing[TRAVEL_STEPS] - one.metres;

/** @returns the m of strips the live game's frames under the fields need past the take-over */
export const handRoom = (one: Trip): number => one.speed * CAP_S;

/**
 * The live game has drawn this frame at a place: the fields leave the compositor and are set by
 * the frame step from here, starting where the compositor's motion would show them.
 * @param one the trip
 * @param place the place the live game draws at, m along the trip
 */
export function beginHand(one: Trip, place: number): void {
  // (?flyworld: the frame step has moved the fields for a while, and eased the lead away)
  const { hand } = one, lead = one.lead ? one.lead.nowM : lagMetres(one);
  const availMs = Math.max(0, metresToLanding(one) / one.speed * 1000);
  Object.assign(hand, { isOn: true, frames: 0, ms: 0, easedMs: 0, calm: 0, offsetM: lead,
    offsetFromM: lead, availMs,
    easeS: Math.max(EASE_LEAST_S, Math.min(EASE_S, availMs / 1000 * EASE_SHARE)) });
  one.layer.handOver(place + lead);
  const { stats } = shared.renderer.flyView;
  Object.assign(stats, { handFrame: 0, handLagMs: hand.lagMs,
    handOffsetPx: lead * one.size.cssPerM, handFrames: 0, handUp: true });
}

/**
 * ?flyworld: the fields leave the compositor well ahead of the take-over, still covering the
 * screen, and their lead over the live place is eased away there, far slower than under the live
 * game: at the take-over both are at one place.
 * @param one the trip
 * @param dtMs ms since the last frame
 * @returns true once the frame step moves the fields
 */
export function settleLayer(one: Trip, dtMs: number): boolean {
  const { layer, speed } = one, { slow } = one.plan;
  if (!one.lead) {
    const place = layer.placeNow();
    if (!one.isPainted || one.takeOver - place > speed * SETTLE_S * slow) return false;
    const fromM = lagMetres(one);
    one.metres = place;
    one.lead = { fromM, nowM: fromM, fromPlace: place };
    layer.handOver(place + fromM);
    shared.renderer.flyView.stats.handOffsetPx = fromM * one.size.cssPerM;
    return true;
  }
  const room = Math.max(0, layer.reach() - one.metres - one.lead.nowM);
  one.metres += Math.min(speed * dtMs / 1000, room);
  const gone = Math.min(1, (one.metres - one.lead.fromPlace)
    / Math.max(1, (one.takeOver - one.lead.fromPlace) * SETTLE_SHARE));
  one.lead.nowM = one.lead.fromM * (1 - gone * gone * (3 - 2 * gone));
  layer.setPlace(one.metres + one.lead.nowM);
  shared.renderer.flyView.stats.handOffsetPx = one.lead.nowM * one.size.cssPerM;
  return true;
}

/**
 * One frame of the live game under the fields (after the live camera is placed for the frame).
 * @param one the trip
 * @param dtMs ms since the last frame
 * @param rain draws the rain on the fields for the frame
 */
export function stepHand(one: Trip, dtMs: number, rain: () => void): void {
  const { hand, layer } = one, { stats } = shared.renderer.flyView;
  hand.frames++;
  hand.ms += dtMs;
  hand.easedMs += Math.min(dtMs, hand.frameMs * FRAME_SPIKE);
  hand.calm = hand.lastMs <= CALM_SHARE * hand.frameMs ? hand.calm + 1 : 0;
  // (the lead goes down a smooth curve: the speed changes by degrees, not at once)
  const gone = Math.min(1, hand.easedMs / (hand.easeS * 1000));
  hand.offsetM = hand.offsetFromM * (1 - gone * gone * (3 - 2 * gone));
  layer.setPlace(one.metres + hand.offsetM);
  layer.trim();
  rain();
  Object.assign(stats, { handFrame: hand.frames, handOffsetPx: hand.offsetM * one.size.cssPerM });
  const isEased = hand.offsetM <= 0 && hand.ms >= MIN_MS;
  const isCalm = isEased && (hand.calm >= CALM_FRAMES || hand.ms >= hand.availMs * WAIT_SHARE);
  const isShort = layer.reach() - layer.placeNow() < one.speed * REACH_SPARE_S;
  const isLate = metresToLanding(one) < one.speed * hand.frameMs * LANDING_FRAMES / 1000;
  const isCapped = hand.ms >= CAP_S * 1000;
  if (!isCalm && !isShort && !isCapped && !isLate) return;
  if (!isEased) stats.handCapped++;
  endHand(one);
}

/**
 * The fields go: the live game shows alone from the next frame.
 * @param one the trip
 */
export function endHand(one: Trip): void {
  const { hand } = one, { stats } = shared.renderer.flyView;
  hand.isOn = false;
  stats.handFrames = hand.frames;
  stats.handFrame = 0;
  stats.handUp = false;
  one.layer.end(0);
}

/** @returns the hand-over's columns of a phone-report frame row (src/ui/gpustat.ts fields) */
export function handColumns(): number[] {
  const { stats } = shared.renderer.flyView, tenth = (value: number) => Math.round(value * 10) / 10;
  return [stats.handFrame, tenth(stats.handLagMs), tenth(stats.handOffsetPx), stats.handFrames];
}
