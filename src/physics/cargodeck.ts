// physics/cargodeck.ts - A TRAILER'S LOAD ON ITS DECK (?cargoloose; physics/cargoloose.ts owns the
// pieces and their straps). A piece whose strap is gone is FREE: it slides along its lane of the
// deck, driven by what the trailer does (braking throws it forward, accelerating or a climb back),
// held by the deck's friction, stopped by the headboard at the front, by the piece in front of it
// (a knock that wears that piece's strap, and frees it if it goes) and leaving only past the open
// rear. On its side or roof the open side is the exit: free pieces go across the width. A piece
// that leaves keeps its own velocity (the trailer's plus its slide), so it rolls off rather than
// popping up beside the trailer. No physics engine: the slide is one number a piece.
import { ROLLING_RESISTANCE } from '../cars.ts';
import type { LoadBody, LoadPiece } from './cargoloose.ts';
import { DECK_CAR_HEIGHT_M, DECK_FLOOR_M, TRANSPORTER_HEIGHT_M } from './loadcars.ts';

const GRAVITY = 9.81;
// deck friction by kind (steel on timber / wrapped pallets / tyres on a ramp); pipes and logs roll.
// A car with its strap gone sits on its own wheels: ALONG the deck it rolls (CAR_ROLL_MU, a road
// car's rolling resistance), across a tilted deck its tyres still grip (the car's entry)
const DECK_MU: Record<string, number> = { pallet: 0.4, palletstack: 0.4, box: 0.4, crate: 0.4,
  container: 0.3,
  car: 0.3, pipe: 0.18, log: 0.2 };
const DEFAULT_MU = 0.35;
const CAR_ROLL_MU = ROLLING_RESISTANCE;
// a log or a pipe lies ALONG the deck, so it rolls ACROSS it: freed on a tilted deck it is held
// by rolling resistance, not by the sliding friction of its kind (along the deck it still slides)
const ROUND_KINDS = new Set(['log', 'pipe']);
// s the trailer's acceleration is smoothed over (a step's joint impulses are not the deck's feel)
const ACCEL_TAU_S = 0.025;
// m/s2: the most acceleration the deck reads (a crash's spike is the hit's, not the slide's)
const ACCEL_MAX = 30;
// m/s: a piece slower than this along a stuck deck is at rest
const REST_MPS = 0.02;
// the strap speed: a piece stopped from VFAIL_MPS by a held piece of its own mass breaks that
// piece's strap (the knock's constant, wear = reduced mass x closing speed / (mass x VFAIL))
const VFAIL_MPS = 3;
// the share of their closing speed two pieces come apart at after a knock
const RESTITUTION = 0.35;
// m: the headboard stands this far inside the trailer's front end; the rear edge is the trailer's
const HEADBOARD_M = 0.6;
// the rolled trailer's tilt past which the deck's slope is the exit, rad
const ROLLED_RAD = 0.5;
// s upright before the pieces that slid across the deck are put back on it
const UPRIGHT_S = 0.5;
// rad/s: a trailer turning faster than this is rolling over (roll.ts SETTLE_W: slower and a body
// settles onto a face); its cars are thrown out by the turn, so they leave with the roll
export const CAR_FREE_W = 2.4;
// m the piece's middle must pass beyond the side edge before it is off
const SIDE_OVER_M = 0.3;

// m: how long each kind lies along the deck (a pallet and a crate a metre and a bit, a pipe and a
// log most of a deck's quarter, a 40 foot container, a car)
const KIND_LEN_M: Record<string, number> = { pallet: 1.2, palletstack: 1.2, box: 1.3, crate: 1.2,
  pipe: 6, log: 5,
  container: 12.2, car: 4.2 };
// the share of the gap to its neighbour in a lane a piece may take (they sit apart a little)
const LANE_FILL = 0.96;

/** What the slide reads of a trailer. */
export type DeckBody = LoadBody & { roll?: { phase?: string; phi?: number; w?: number } | null;
  groundF?: number; groundR?: number; spec: LoadBody['spec'] & { L?: number } };

/** The deck state a load carries (cargoloose.ts CargoLoad.deck). */
export interface DeckState {
  prevVx: number; prevVy: number; accel: number; ready: boolean;
  // s the trailer has been upright (a roll's state is absent for single steps in the middle of a
  // roll, so a slide across the deck is undone only after a while upright)
  uprightS: number;
}

/** A fresh deck state. */
export const newDeckState = (): DeckState => ({ prevVx: 0, prevVy: 0, accel: 0, ready: false,
  uprightS: 0 });

/** Whether a piece is a round load (a log, a pipe) that rolls across a tilted deck. */
export const isRoundLoad = (piece: LoadPiece): boolean => ROUND_KINDS.has(piece.kind);

/** A piece's lane: its deck (a transporter's) and its row across the trailer. */
export const laneOf = (piece: LoadPiece): string =>
  `${piece.deck ?? ''}|${Math.round(piece.across * 4)}`;

/**
 * Gives each piece its length: its kind's, less than the room it has in its lane.
 * @param pieces the load's pieces
 */
export function fitLengths(pieces: LoadPiece[]): void {
  for (const lane of groupLanes(pieces).values()) {
    lane.sort((first, second) => first.along - second.along);
    lane.forEach((piece, index) => {
      let room = KIND_LEN_M[piece.kind] ?? 1.2;
      for (const other of [lane[index - 1], lane[index + 1]]) {
        if (other) room = Math.min(room, Math.abs(other.along - piece.along) * LANE_FILL);
      }
      piece.len = room;
    });
  }
}

/** Whether a piece is free to move (strapped pieces hold still). */
const isFree = (piece: LoadPiece): boolean => piece.aboard && piece.strap <= 0;

/**
 * The trailer's acceleration along itself now, smoothed.
 * @param deck the deck state
 * @param body the trailer
 * @param dt the step, s
 * @returns m/s2, + forward
 */
function alongAcceleration(deck: DeckState, body: DeckBody, dt: number): number {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  if (deck.ready && dt > 0) {
    const raw = ((body.vx - deck.prevVx) * cosH + (body.vy - deck.prevVy) * sinH) / dt;
    const clamped = Math.max(-ACCEL_MAX, Math.min(ACCEL_MAX, raw));
    deck.accel += (clamped - deck.accel) * Math.min(1, dt / ACCEL_TAU_S);
  }
  deck.prevVx = body.vx;
  deck.prevVy = body.vy;
  deck.ready = true;
  return deck.accel;
}

/**
 * The climb's pull along the deck: the ground's slope under the axles.
 * @param body the trailer
 * @returns sin of the slope, + when the front is higher
 */
function slopeOf(body: DeckBody): number {
  const wheelbase = body.spec.L || body.spec.len * 0.6;
  if (!(wheelbase > 0) || body.groundF === undefined || body.groundR === undefined) return 0;
  const rise = (body.groundF - body.groundR) / wheelbase;
  return Number.isFinite(rise) ? Math.max(-0.3, Math.min(0.3, rise)) : 0;
}

/**
 * A piece's slide speed after the deck's push and friction for one step.
 * @param piece the free piece
 * @param push m/s2 along the deck the trailer's motion gives it (+ forward)
 * @param dt the step, s
 */
function accelerate(piece: LoadPiece, push: number, dt: number): void {
  const grip = (piece.kind === 'car' ? CAR_ROLL_MU : DECK_MU[piece.kind] ?? DEFAULT_MU) * GRAVITY;
  const speed = piece.vs ?? 0;
  if (Math.abs(speed) < REST_MPS && Math.abs(push) <= grip) {
    piece.vs = 0;
    return;
  }
  const direction = Math.abs(speed) < REST_MPS ? Math.sign(push) : Math.sign(speed);
  let next = speed + (push - direction * grip) * dt;
  // friction stops a piece; it does not turn it round
  if (speed !== 0 && Math.sign(next) !== Math.sign(speed) && Math.abs(push) <= grip) next = 0;
  piece.vs = next;
}

/**
 * Two pieces meet in a lane: they touch, a free piece shares its speed with a free one it hits, and
 * stops against a held one, whose strap takes the knock (and goes, taking the speed on, if it is
 * past what it holds).
 * @param behind the piece behind
 * @param ahead the piece ahead
 * @param gap the (negative) gap between their ends, m
 */
function meet(behind: LoadPiece, ahead: LoadPiece, gap: number): void {
  const mBehind = behind.kg, mAhead = ahead.kg;
  const speedBehind = behind.vs ?? 0, speedAhead = ahead.vs ?? 0;
  const closing = speedBehind - speedAhead;
  const behindFree = isFree(behind), aheadFree = isFree(ahead);
  if (behindFree && aheadFree) {
    behind.slide += gap / 2;
    ahead.slide -= gap / 2;
  } else if (behindFree) behind.slide += gap;
  else ahead.slide -= gap;
  if (closing <= 0) return;
  const reduced = mBehind * mAhead / (mBehind + mAhead);
  const total = mBehind + mAhead, momentum = mBehind * speedBehind + mAhead * speedAhead;
  // the two apart again after the knock (a share of their closing speed comes back)
  const behindAfter = (momentum - mAhead * RESTITUTION * closing) / total;
  const aheadAfter = (momentum + mBehind * RESTITUTION * closing) / total;
  if (behindFree && aheadFree) {
    behind.vs = behindAfter;
    ahead.vs = aheadAfter;
    return;
  }
  // the free piece stops against the held one, which takes the knock
  const held = behindFree ? ahead : behind, mover = behindFree ? behind : ahead;
  held.strap = Math.max(0, held.strap - reduced * closing / (held.kg * VFAIL_MPS));
  if (held.strap <= 0) {
    // it is free now and goes on with its share of the speed
    behind.vs = behindAfter;
    ahead.vs = aheadAfter;
  } else mover.vs = 0;
}

/** A piece's middle along the trailer now, m. */
const placeOf = (piece: LoadPiece): number => piece.along + piece.slide;

/**
 * One lane's pieces for one step: the free ones slide, meet, and may leave past the rear.
 * @param lane the lane's aboard pieces
 * @param body the trailer
 * @param push m/s2 the trailer's motion pushes a free piece along the deck (+ forward)
 * @param dt the step, s
 * @param leave puts a piece off the trailer (it keeps its own velocity)
 * @param closedRear the rear is shut (a freight box's doors): pieces stop at it
 */
function stepLane(lane: LoadPiece[], body: DeckBody, push: number, dt: number,
  leave: (piece: LoadPiece, how: 'rear' | 'side') => void, closedRear: boolean): void {
  const half = body.spec.len / 2;
  lane.sort((first, second) => placeOf(first) - placeOf(second));
  for (const piece of lane.filter(isFree)) {
    accelerate(piece, push, dt);
    piece.slide += (piece.vs ?? 0) * dt;
  }
  // two sweeps settle a pile (a piece into the one ahead, which may then move into the next)
  for (let sweep = 0; sweep < 2; sweep++) {
    for (let index = 0; index + 1 < lane.length; index++) {
      const behind = lane[index], ahead = lane[index + 1];
      const gap = (placeOf(ahead) - ahead.len / 2) - (placeOf(behind) + behind.len / 2);
      if (gap < 0 && (isFree(behind) || isFree(ahead))) meet(behind, ahead, gap);
    }
  }
  stopAtEnds(lane, half, closedRear, leave);
}

/**
 * The deck's ends: the headboard stops the front piece; the rear piece stops at a shut rear and
 * leaves over an open one once it has cleared the end (it appears where it is, not shifted).
 * @param lane the lane, rear first
 * @param half half the trailer's length, m
 * @param closedRear the rear is shut
 * @param leave puts a piece off the trailer
 */
function stopAtEnds(lane: LoadPiece[], half: number, closedRear: boolean,
  leave: (piece: LoadPiece, how: 'rear' | 'side') => void): void {
  const front = lane[lane.length - 1], stop = half - HEADBOARD_M;
  if (front && placeOf(front) + front.len / 2 > stop) {
    front.slide -= placeOf(front) + front.len / 2 - stop;
    if ((front.vs ?? 0) > 0) front.vs = 0;
  }
  const rear = lane[0];
  if (!rear || !isFree(rear)) return;
  const wall = -half + rear.len / 2;
  if (!closedRear) {
    if (placeOf(rear) + rear.len / 2 < -half) leave(rear, 'rear');
  } else if (placeOf(rear) < wall) {
    rear.slide += wall - placeOf(rear);
    if ((rear.vs ?? 0) < 0) rear.vs = 0;
  }
}

/**
 * Where a piece's middle is across the trailer, as seen from above. A transporter's car sits on its
 * deck's floor, so as the trailer leans the car swings round the trailer's middle (the rolled
 * body's own turn, render/rollbody.ts: its height measured from the middle of the body); a piece
 * that has slid off the deck is that much further out, on the side the trailer leans to.
 * @param piece the piece
 * @param lean the trailer's roll angle wrapped to -PI..PI, rad
 * @returns m, + toward the trailer's +y side
 */
export function rowOf(piece: LoadPiece, lean: number): number {
  const out = (piece.cross ?? 0) * (piece.side ?? 1);
  if (!piece.deck) return piece.across + out;
  const middle = DECK_FLOOR_M[piece.deck] + (DECK_CAR_HEIGHT_M - TRANSPORTER_HEIGHT_M) / 2;
  return piece.across * Math.cos(lean) + middle * Math.sin(lean) + out;
}

/**
 * What a roll's turn throws a car out with: the turn rate squared x the car's height from the
 * trailer's middle (the roll axis), over the deck's own slope while the trailer turns faster than
 * CAR_FREE_W, at most ACCEL_MAX.
 * @param piece the free piece
 * @param body the trailer
 * @returns m/s2 outward, 0 for anything but a car or a trailer that is not turning over
 */
function spinOut(piece: LoadPiece, body: DeckBody): number {
  const rate = Math.abs(body.roll?.w ?? 0);
  if (piece.kind !== 'car' || !piece.deck || rate < CAR_FREE_W) return 0;
  const height = Math.abs(DECK_FLOOR_M[piece.deck]
    + (DECK_CAR_HEIGHT_M - TRANSPORTER_HEIGHT_M) / 2);
  return Math.min(ACCEL_MAX, rate * rate * height);
}

/**
 * A free piece on a tilted deck moves across it, out to the side the trailer leans to (the rolled
 * trailer's open side is the exit).
 * @param piece the free piece
 * @param lean the trailer's roll angle wrapped to -PI..PI, rad
 * @param slope the deck's tilt, rad (what drives and what holds)
 * @param body the trailer
 * @param dt the step, s
 * @returns true when it has gone over the edge
 */
function slideAcross(piece: LoadPiece, lean: number, slope: number, body: DeckBody,
  dt: number): boolean {
  const friction = ROUND_KINDS.has(piece.kind) ? ROLLING_RESISTANCE
    : DECK_MU[piece.kind] ?? DEFAULT_MU;
  const grip = friction * Math.cos(slope) * GRAVITY;
  const drive = GRAVITY * Math.sin(Math.abs(slope)) + spinOut(piece, body);
  piece.side = lean >= 0 ? 1 : -1;
  const accel = drive - grip;
  const speed = piece.vc ?? 0;
  if (accel > 0 || speed > 0) piece.vc = Math.max(0, speed + accel * dt);
  piece.cross = (piece.cross ?? 0) + (piece.vc ?? 0) * dt;
  // (a car lies in the body's height, the rest across the deck)
  const edge = (piece.deck ? TRANSPORTER_HEIGHT_M : body.spec.wid) / 2 + SIDE_OVER_M;
  return Math.abs(rowOf(piece, lean)) >= edge;
}

/**
 * The trailer's lean from upright, wrapped to -PI..PI (a roll's angle keeps counting, a trailer
 * lying on its far side reads 3/2 PI).
 * @param body the trailer
 * @returns rad, + leaning to one side, - to the other
 */
export function leanOf(body: DeckBody): number {
  const angle = body.roll && body.roll.phi ? body.roll.phi : 0;
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/**
 * Whether the deck is tipped over far enough for its open side to be the exit.
 * @param body the trailer
 * @param tilt its roll angle, rad
 * @returns true when rolling, lying over or tipped far
 */
function isRolledOver(body: DeckBody, tilt: number): boolean {
  const phase = body.roll && body.roll.phase;
  return (!!phase && phase !== 'tipping') || Math.abs(tilt) > ROLLED_RAD;
}

/**
 * A trailer upright again: what had slid across its deck falls back onto it.
 * @param aboard the pieces aboard
 */
function settleAcross(aboard: LoadPiece[]): void {
  for (const piece of aboard) {
    if (!piece.cross && !piece.vc) continue;
    piece.cross = 0;
    piece.vc = 0;
  }
}

/**
 * The pieces by lane.
 * @param pieces the pieces aboard
 * @returns the lanes (each piece in one)
 */
function groupLanes(pieces: LoadPiece[]): Map<string, LoadPiece[]> {
  const lanes = new Map<string, LoadPiece[]>();
  for (const piece of pieces) {
    const key = laneOf(piece);
    if (!lanes.has(key)) lanes.set(key, []);
    lanes.get(key)!.push(piece);
  }
  return lanes;
}

/**
 * The load's deck for one physics step: strapped pieces hold, free ones slide, meet and leave.
 * @param body the trailer
 * @param deck the deck state (the trailer's acceleration)
 * @param dt the step, s
 * @param leave puts a piece off the trailer, with its slide as velocity (cargoloose.ts release)
 */
export function stepDeck(body: DeckBody, deck: DeckState, dt: number,
  leave: (piece: LoadPiece, how: 'rear' | 'side') => void): void {
  const load = body.load;
  if (!load) return;
  const aboard = load.pieces.filter((piece) => piece.aboard);
  const accel = alongAcceleration(deck, body, dt);
  if (!aboard.some(isFree)) return;
  const tilt = leanOf(body);
  if (isRolledOver(body, tilt)) {
    // a tilted deck: free pieces go across it, out the load's open side
    // (a deck on its side or roof: the pieces fall out as from a vertical one)
    deck.uprightS = 0;
    const slope = Math.min(Math.PI / 2, Math.max(Math.abs(tilt), ROLLED_RAD));
    for (const piece of aboard.filter(isFree)) {
      if (!slideAcross(piece, tilt, slope, body, dt)) continue;
      // it leaves from where it is drawn
      piece.across = rowOf(piece, tilt);
      piece.cross = 0;
      leave(piece, 'side');
    }
    return;
  }
  deck.uprightS += dt;
  if (deck.uprightS > UPRIGHT_S) settleAcross(aboard);
  // what the trailer's motion does to a free piece along the deck: it keeps its own velocity, so
  // the deck moves under it the other way; a climb pulls it back
  const push = -accel - GRAVITY * slopeOf(body);
  const lanes = groupLanes(aboard);
  const closedRear = !!body.spec.cargo && /^(box|curtain)/.test(body.spec.cargo);
  for (const lane of lanes.values()) stepLane(lane, body, push, dt, leave, closedRear);
}
