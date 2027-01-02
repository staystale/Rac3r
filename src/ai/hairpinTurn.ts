// ai/hairpinTurn.ts (?aihandbrake, owner 12-15: "the use of the handbrake, for rally drivers and
// drifters, should be an essential tool in their kit"): THE HANDBRAKE TURN OF THE ONE AI. Physics
// only - the car and the road, never the track's type. A bend is a handbrake bend when the car
// cannot turn through it at a speed worth having by steering alone: the plan's speed at its apex
// (the grip the tyres hold on its radius) is under HAIRPIN_V m/s and it turns the car through over
// HAIRPIN_TURN rad, on ground the rear bites on (gripShare). The turn: the plan takes the bend
// faster than the grip would (boostHairpins) and brakes the car to that in a straight line;
// LEAD_S before the apex the front is turned in and the handbrake pulled; the rear locks and steps
// out, the car rotates; the pull ends when the yaw rate is what the bend needs (its speed over its
// radius, with a margin); the throttle and countersteer after it are the driver's own (the slide
// step). The skill sets the timing and the length: a weak driver pulls early or late, too long (the
// tail swings round) or too short (the rotation stalls).
// MEASURED (tools/scratch/aitune/do_run.mjs hairpin sections, do_sweep.mjs).
import type { AiCar, CircuitState, RacingLine, Traits } from "./types.ts";

type Corner = RacingLine["corners"][number];

// the plan's apex speed (m/s) under which a bend is a handbrake bend, the turn (rad) it must make
const HAIRPIN_V = 9.5, HAIRPIN_TURN = 1.75;
// the lead before the apex (s of the car's speed, + m), the longest pull (s), the yaw margin on the
// rate the bend needs, the speed (m/s) under which no pull is made
const LEAD_S = 0.8, LEAD_M = 3, PULL_MAX_S = 0.6, YAW_MARGIN = 1.3, MIN_SPEED = 7;
// the weak driver's slips: the share of the pulls mistimed at skill 0, the pull's length then, and
// how far the moment moves (share of the lead)
const SLIP_SHARE = 0.25, LONG_PULL = 1.3, SHORT_PULL = 0.6, EARLY_SPREAD = 0.5;
// the share of the plan's apex speed a bend is taken at: the brakes bring the car to it in a
// straight line and the pull rotates it, instead of the grip holding it round the radius
const BOOST = 1.6;
// the line's grip under which the rear does not bite (no boost, no turn: the slide step's) and over
// which the boost is whole
const LOOSE_MU = 0.65, GRIPPY_MU = 0.9;

/** The pull of one bend: its corner, when it began, the yaw rate to reach, the driver's slips. */
export interface HairpinState {
  corner: number;
  t0: number;
  pulling: boolean;
  done: boolean;
  yawGoal: number;
  turn: number;
  early: number;   // the timing slip: the share of the lead the pull begins at
  lengthMul: number;   // the length slip: 1 clean, long or short
}

/**
 * Is the corner a handbrake bend: it turns the car through over HAIRPIN_TURN rad and the grip's
 * speed at its apex is under HAIRPIN_V.
 * @param angle the corner's total turn, rad
 * @param apexSpeed the speed the grip allows at its apex, m/s
 * @returns true for a handbrake bend
 */
export function isHairpin(angle: number, apexSpeed: number): boolean {
  return angle > HAIRPIN_TURN && apexSpeed < HAIRPIN_V;
}

/**
 * How much of the turn the ground gives: the rear must bite for the pull to turn the car, so
 * nothing on loose ground and whole on grippy ground.
 * @param grip the line's grip there
 * @returns 0..1
 */
function gripShare(grip: number): number {
  return Math.max(0, Math.min(1, (grip - LOOSE_MU) / (GRIPPY_MU - LOOSE_MU)));
}

/** The corners of each speed plan that are handbrake bends for its car and pace (boostHairpins). */
const BENDS = new WeakMap<object, Set<number>>();

/** The factor the plan's speed through a handbrake bend is raised by on ground of this grip. */
function boostAt(grip: number): number {
  return 1 + (BOOST - 1) * gripShare(grip);
}

/**
 * The total turn of a corner (rad), summed once along its run and kept on the corner.
 * @param line the racing line
 * @param corner the corner
 * @param cornerId its number
 * @returns rad
 */
function angleOf(line: RacingLine, corner: Corner, cornerId: number): number {
  if (corner.angle !== undefined) return corner.angle;
  let sum = 0;
  // (a loop that is one corner all the way round is walked once, not for ever)
  for (let idx = corner.start, seen = 0; line.cid[idx] === cornerId && seen < line.n;
    idx = (idx + 1) % line.n, seen++) {
    const step = line.pts[(idx + 1) % line.n].h - line.pts[idx].h;
    sum += Math.atan2(Math.sin(step), Math.cos(step));
  }
  return corner.angle = Math.abs(sum);
}

/**
 * The corner in front: the one the car is in, or the next one that starts within the lead.
 * @param line the racing line
 * @param nearIdx the car's point
 * @param lead m
 * @returns its number, or -1
 */
function cornerAhead(line: RacingLine, nearIdx: number, lead: number): number {
  const steps = Math.ceil(lead / line.sp);
  for (let ahead = 0; ahead <= steps; ahead++) {
    const found = line.cid[(nearIdx + ahead) % line.n];
    if (found >= 0) return found;
  }
  return -1;
}

/**
 * ?aihandbrake: the speed plan's corner speed raised through the handbrake bends - a bend the grip
 * holds at a crawl (isHairpin) on ground the rear bites on is taken at a rotation speed, and the
 * braking pass then brakes for it as for any corner.
 * @param path the path planned (the racing line has its corners)
 * @param speed m/s at each point, the grip plan's (changed in place)
 * @param paceK the pace dial's multiplier on the corner grip (the bend is judged on the grip's own
 *   speed, not the driver's)
 * @param grips the plan's grip at each point (the wet and the patches in it), or null: the points'
 */
export function boostHairpins(path: { pts: { mu: number }[]; n: number; sp: number },
  speed: Float64Array, paceK: number, grips: Float64Array | null): void {
  const line = path as unknown as Partial<RacingLine>;
  if (!line.corners || !line.cid) return;
  const whole = line as RacingLine, bends = new Set<number>();
  BENDS.set(speed, bends);
  line.corners.forEach((corner, cornerId) => {
    const gripSpeed = speed[corner.apex] / Math.sqrt(paceK);
    if (!isHairpin(angleOf(whole, corner, cornerId), gripSpeed)
      || !gripShare(grips ? grips[corner.apex] : whole.pts[corner.apex].mu)) return;
    bends.add(cornerId);
    for (let idx = corner.start, seen = 0; whole.cid[idx] === cornerId && seen < whole.n;
      idx = (idx + 1) % whole.n, seen++) {
      speed[idx] = Math.min(95, speed[idx] * boostAt(grips ? grips[idx] : whole.pts[idx].mu));
    }
  });
}

/** The handbrake turn's step over one driver's state, line, traits and random stream. */
export function createHairpinTurn(state: CircuitState, line: RacingLine, traits: Traits,
  rnd: () => number) {
  const skill = Math.max(0, Math.min(1, traits.skill));

  /** A bend met: the driver's slips, by skill - timing and length - drawn once. */
  function meet(cornerId: number): HairpinState {
    const early = 1 + (rnd() - 0.5) * EARLY_SPREAD * (1 - skill);
    const slip = rnd() < SLIP_SHARE * (1 - skill);
    const lengthMul = !slip ? 1 : rnd() < 0.5 ? LONG_PULL : SHORT_PULL;
    return { corner: cornerId, t0: 0, pulling: false, done: false, yawGoal: 0, turn: 1, early,
      lengthMul };
  }

  /** The pull in hand: 1 while it goes on, else 0 (and over). */
  function holdPull(car: AiCar, speed: number, held: HairpinState): number {
    const over = state.t - held.t0 > PULL_MAX_S || speed < 3
      || car.yawRate * held.turn > held.yawGoal;
    if (over) {
      held.pulling = false;
      held.done = true;
      return 0;
    }
    state.hbN = (state.hbN || 0) + 1;
    return 1;
  }

  /**
   * One step: 1 while the pull is on.
   * @param car my car
   * @param nearIdx my point on the racing line
   * @param speed m/s
   * @param plan the speed profile, m/s a point
   * @returns 1 while the pull is on, 0 between, null when no handbrake bend is in hand (the old
   *   pull's)
   */
  return function hairpinStep(car: AiCar, nearIdx: number, speed: number,
    plan: ArrayLike<number>): number | null {
    const held = state.hp;
    if (held && held.pulling) return holdPull(car, speed, held);
    if (speed < MIN_SPEED) return null;
    const lead = LEAD_S * speed + LEAD_M, cornerId = cornerAhead(line, nearIdx, lead * 1.5);
    if (cornerId < 0) return null;
    // (the bends the plan was raised through: judged on the grip's own speed, as it was planned)
    if (!BENDS.get(plan)?.has(cornerId)) return null;
    const corner = line.corners[cornerId];
    const here = held && held.corner === cornerId ? held : state.hp = meet(cornerId);
    const toApex = ((corner.apex - nearIdx + line.n) % line.n) * line.sp;
    if (here.done || toApex > lead * here.early) return 0;
    // (the apex within the lead: the front turned in as the pull begins)
    Object.assign(here, { pulling: true, t0: state.t, turn: corner.turn || 1,
      yawGoal: YAW_MARGIN * here.lengthMul * speed / Math.max(3, line.pts[corner.apex].R) });
    state.hbN = (state.hbN || 0) + 1;
    return 1;
  };
}
