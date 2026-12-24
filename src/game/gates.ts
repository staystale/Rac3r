// game/gates.ts - THE DAKAR STAGE'S CHECKPOINT GATES (dakar.ts): each gate is a line
// across the route, a flag at each end; your car must cross it, in order. Crossing one that is
// ahead of the next owed gate means the gates between were missed; a gate still owed at the
// finish was missed too. Each miss is a time penalty on the stage (game.stage.pen, the same sum a
// track cut adds), told on the notice card as a cut is. Only your car is judged: the AI drive gate
// by gate (ai/gateBlind.ts): each knows only the gate in front of it and picks its own point in it.
// Read the gates, never changes them.
import { sfx } from '../audiosfx.ts';
import { FIX } from '../core/fixes.ts';
import { trackPointNear } from '../world/subtrack.ts';
import { LEVEL } from '../world/state.ts';
import { keepStageBest } from './rules.ts';
import { game } from './state.ts';

// a step longer than this is a reset or a put-back, not driving through a gate
const MAX_STEP_M = 30;
// the gates ahead of the next owed one that are looked at each step
const LOOK_AHEAD = 3;

/** This run's gate book. */
interface GateBook { level: unknown; next: number; prevX: number; prevY: number; hasPrev: boolean;
  missed: number; settled: boolean }
const BOOK: GateBook = { level: null, next: 0, prevX: 0, prevY: 0, hasPrev: false, missed: 0,
  settled: false };

/** A point of a crossing test, m. */
interface Spot { x: number; y: number }

/**
 * Which side of the line from one point to another a third lies (its sign).
 * @param lineStart the line's start
 * @param lineEnd the line's end
 * @param spot the third point
 * @returns the cross product's z
 */
function sideOf(lineStart: Spot, lineEnd: Spot, spot: Spot): number {
  return (lineEnd.x - lineStart.x) * (spot.y - lineStart.y)
    - (lineEnd.y - lineStart.y) * (spot.x - lineStart.x);
}

/**
 * Whether the step from one point to another crosses a gate's line.
 * @param stepFrom the step's start
 * @param stepTo the step's end
 * @param gateFrom one end of the gate
 * @param gateTo the other end
 * @returns true when they cross
 */
export function segmentsCross(stepFrom: Spot, stepTo: Spot, gateFrom: Spot, gateTo: Spot): boolean {
  return sideOf(stepFrom, stepTo, gateFrom) * sideOf(stepFrom, stepTo, gateTo) < 0
    && sideOf(gateFrom, gateTo, stepFrom) * sideOf(gateFrom, gateTo, stepTo) < 0;
}

// stand (m), when the car crossed (performance.now), how long it blinks, ms, and each step, ms
// (m), when the car crossed (performance.now), how long it blinks, ms, and each step of it, ms
const POLES = { from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, at: -1e9 };
const POLE_BLINK_MS = 600, POLE_BLINK_STEP_MS = 100, POLE_REACH_M = 1.5;

/**
 * Starts a gate's two end poles blinking (the crossing's twin).
 * @param gateFrom one end of the gate
 * @param gateTo the other end
 */
function lightGatePoles(gateFrom: Spot, gateTo: Spot): void {
  POLES.from = gateFrom;
  POLES.to = gateTo;
  POLES.at = performance.now();
}

/**
 * Whether a gate pole is one of the just-crossed gate's two end poles, blinking now - and which
 * step of the blink it is on.
 * @param x the pole's place, m
 * @param y the pole's place, m
 * @returns null (not blinking), or 0 / 1 for the step
 */
export function gatePoleBlink(x: number, y: number): 0 | 1 | null {
  const since = performance.now() - POLES.at;
  if (since < 0 || since > POLE_BLINK_MS) return null;
  const isEnd = Math.hypot(x - POLES.from.x, y - POLES.from.y) < POLE_REACH_M
    || Math.hypot(x - POLES.to.x, y - POLES.to.y) < POLE_REACH_M;
  return isEnd ? (Math.floor(since / POLE_BLINK_STEP_MS) % 2 ? 1 : 0) : null;
}

/**
 * Charges missed gates: seconds on the stage and on your race result, as a track cut's
 * (game/order.ts penaliseCut), and a line on the notice card.
 * @param count how many were missed
 */
function charge(count: number): void {
  if (count <= 0 || !LEVEL.dakar) return;
  const penalty = count * LEVEL.dakar.penaltyS;
  BOOK.missed += count;
  game.stage.pen += penalty;
  game.car._cutPen = (game.car._cutPen || 0) + penalty;
  game.notice = { text: (count > 1 ? count + ' GATES MISSED +' : 'GATE MISSED +') + penalty + ' s',
    at: performance.now() };
}

/**
 * The gates, once per sim step (after the stage timer): crossings, misses, and the finish.
 */
export function stepGates(): void {
  const data = LEVEL.dakar;
  if (!data) return;
  const stage = game.stage, car = game.car;
  if (BOOK.level !== LEVEL || stage.state === 'ready') {
    Object.assign(BOOK, { level: LEVEL, next: 0, hasPrev: false, missed: 0, settled: false });
  }
  if (stage.state === 'done') {
    if (!BOOK.settled) {
      BOOK.settled = true;
      const owed = data.gates.length - BOOK.next;
      charge(owed);
      if (owed > 0 && stage.last != null) stage.last += owed * data.penaltyS;
      keepStageBest(stage);
    }
    return;
  }
  if (stage.state !== 'running') {
    BOOK.hasPrev = false;
    return;
  }
  if (BOOK.hasPrev && Math.hypot(car.x - BOOK.prevX, car.y - BOOK.prevY) < MAX_STEP_M) {
    for (let idx = BOOK.next; idx < Math.min(data.gates.length, BOOK.next + LOOK_AHEAD); idx++) {
      const gate = data.gates[idx], nx = -Math.sin(gate.heading), ny = Math.cos(gate.heading);
      const gateFrom = { x: gate.x - nx * gate.half, y: gate.y - ny * gate.half };
      const gateTo = { x: gate.x + nx * gate.half, y: gate.y + ny * gate.half };
      if (!segmentsCross({ x: BOOK.prevX, y: BOOK.prevY }, car, gateFrom, gateTo)) continue;
      charge(idx - BOOK.next);
      BOOK.next = idx + 1;
      sfx('checkpoint');   // (owner 12-07: the checkpoint beep is for real checkpoints only)
      lightGatePoles(gateFrom, gateTo);
      break;
    }
  }
  BOOK.prevX = car.x;
  BOOK.prevY = car.y;
  BOOK.hasPrev = true;
}

/**
 * The bearing to the next gate still owed: the heading from the car to it.
 * @returns rad in the compass's convention (0 east, y down), or null when none is owed
 */
export function nextGateHeading(): number | null {
  const data = LEVEL.dakar;
  if (!data || BOOK.level !== LEVEL) return null;
  const gate = data.gates[BOOK.next] ?? (FIX.compassfinish ? finishSpot() : null);
  if (!gate || game.stage.state === 'done') return null;
  return Math.atan2(gate.y - game.car.y, gate.x - game.car.x);
}

// the stage's finish line spot, found once per level (?compassfinish: the compass's last "gate")
const FINISH = { level: null as unknown, x: 0, y: 0 };

/** @returns the finish line's middle on the route, or null on a level without a stage finish */
function finishSpot(): { x: number; y: number } | null {
  const stageDef = LEVEL.stage, sub = LEVEL.subtrack;
  if (!stageDef || !sub || !sub.pts.length) return null;
  if (FINISH.level !== LEVEL) {
    const point = trackPointNear(sub, stageDef.finish);
    Object.assign(FINISH, { level: LEVEL, x: point.x, y: point.y });
  }
  return FINISH;
}

/**
 * What the tools read: gates passed, gates missed.
 * @returns the counts
 */
export function gateBook(): { passed: number; missed: number; total: number } {
  return { passed: BOOK.next - BOOK.missed, missed: BOOK.missed,
    total: LEVEL.dakar ? LEVEL.dakar.gates.length : 0 };
}
