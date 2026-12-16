// ai/driftLearn.ts - THE AI THAT LEARNS FROM THE OWNER (?drift, docs/specs/drift.md section 14):
// the targets of the slide controller (ai/driftControl.ts) come from the owner's own recorded
// profile of the course (Level.drift.profile: his line, slip angle, speed and handbrake places per
// metre, world/levels/driftprofile.ts), and a driver sometimes makes one of HIS mistakes
// (Level.drift.mistakes). Nothing here steers: the controller reaches the targets with its own
// physics, steering and throttle, so this is the one AI with a better ask, not a replay.
//
// PER DRIVER (its seed, its skill): a tolerance band round the profile (wider at low skill: the
// targets wander inside it, the line error inside it is let go), a small style offset (a bit more
// angle, a line a little in or out, a little faster), the share of the owner's angle it carries,
// and, once a run, the draw of a mistake and of each handbrake place.
import { GAINS } from "./driftControl.ts";
import type { DriftEvent, DriftMistake, DriftProfile } from "../world/driftevent.ts";

/** What the controller reads of the owner's profile this step. */
export interface LearnRef {
  beta: number;       // rad: the body slip to hold (signed as the physics: - is the nose left)
  line: number;       // m: the line to hold, off the road's middle (+ left)
  lineAhead: number;  // m: the same line GAINS.drT s of travel ahead (the line-in-slide law's look-ahead)
  band: number;       // m: a line error inside this is let go (the tolerance)
  speed: number;      // m/s: the speed the owner carried here, looking ahead for the braking
  hand: number;       // 0 or 1: the handbrake (his places, or a mistake's)
  slack: number;      // 1 while a mistake is fed: the controller does not catch the slide yet
  kind: 'angle' | 'wide' | 'hand' | null;   // the mistake being made
}

/** One driver's memory of its learning. */
export interface LearnState {
  rand: () => number;
  seed: number;
  styleAngle: number;   // x the owner's angle
  styleLine: number;    // m
  stylePace: number;    // x the owner's speed
  mistake: DriftMistake | null;   // the pattern this run will make (null: a clean run)
  mistakeAt: number;    // lap metre it starts at
  mistakeT: number;     // s: when it began (-1: not yet)
  pulls: boolean[];     // per handbrake place: this driver pulls there this run
  pullT: number;        // s: when the last pull began
  pullIdx: number;      // the place pulled now (-1: none)
  ref: LearnRef;
}

// the tolerance (x the owner's spread): at skill 0 and at skill 1
const TOL_LOW = 1, TOL_HIGH = 0.25;
// the style offsets' reach: the angle (share), the line (m), the pace (share)
const STYLE_ANGLE = 0.1, STYLE_LINE = 0.6, STYLE_PACE = 0.04;
// the share of the owner's angle a driver of skill 0 carries (1 at skill 1)
const ANGLE_SKILL_0 = 0.6;
// the targets wander inside the band at this rate (rad/s) and this share of its spread
const WANDER_RATE = 0.7, WANDER_BETA = 0.5, WANDER_LINE = 0.6;
// m: the angle is read this far (and this many s of travel) ahead of the car (the flick is early)
const BETA_LEAD_M = 3;
// the speed's look-ahead: m, and the braking the plan allows (m/s2)
const SPEED_AHEAD_M = 60, SPEED_BRAKE = 6;
// a mistake: a run makes one with this chance at skill 1, and this much more at skill 0 (the
// owner made one in 7 of his 16 runs); it starts within MISTAKE_JITTER_M of where he made his
const MISTAKE_BASE = 0.06, MISTAKE_LOW = 0.5, MISTAKE_POWER = 1.6, MISTAKE_JITTER_M = 8;
// s: a driver notices its mistake after this + REACT_SLOW x (1 - skill), and the mistake's own
// input runs a further HOLD_AFTER_S
const REACT_S = 0.25, REACT_SLOW = 0.9, HOLD_AFTER_S = 0.5;
// the share of the angle asked while the car runs wide (the line is lost, the slip small)
const WIDE_ANGLE = 0.3;
// m: a mistake begins within this far past its place (a car that is late there is not caught by it)
const MISTAKE_WINDOW_M = 25;
// handbrake: m before the owner's place the pull starts, and the speeds it is used at (m/s)
const PULL_LEAD_M = 2, PULL_V_MIN = 8, PULL_V_MAX = 22;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/**
 * A small seeded random number source (mulberry32).
 * @param seed integer
 * @returns a function giving 0..1
 */
function seeded(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The chance a run of this skill makes one of the owner's mistakes.
 * @param skill 0..1
 * @returns 0..1
 */
export function mistakeChance(skill: number): number {
  return clamp(GAINS.lnMist * (MISTAKE_BASE + MISTAKE_LOW
    * Math.pow(1 - clamp(skill, 0, 1), MISTAKE_POWER)), 0, 1);
}

/**
 * A new learner: the driver's style, its mistake and its handbrake places for this run.
 * @param seed the driver's seed
 * @param skill 0..1
 * @param event the event (its profile and mistakes)
 * @returns the state
 */
export function newLearnState(seed: number, skill: number, event: DriftEvent): LearnState {
  const rand = seeded(seed * 7919 + 13);
  const own = (): number => rand() * 2 - 1;
  const mistakes = event.mistakes ?? [];
  const makes = mistakes.length > 0 && rand() < mistakeChance(skill);
  const mistake = makes ? mistakes[Math.floor(rand() * mistakes.length)] ?? null : null;
  const pulls = (event.profile?.pulls ?? []).map((place) => rand() < place.share * GAINS.lnPull);
  return { rand, seed, styleAngle: 1 + STYLE_ANGLE * own(), styleLine: STYLE_LINE * own(),
    stylePace: 1 + STYLE_PACE * own(), mistake,
    mistakeAt: mistake ? mistake.s + MISTAKE_JITTER_M * own() : 0, mistakeT: -1, pulls,
    pullT: -9, pullIdx: -1,
    ref: { beta: 0, line: 0, lineAhead: 0, band: 0, speed: 0, hand: 0, slack: 0, kind: null } };
}

/**
 * A profile channel at a lap metre (linear between its samples, the lap wraps).
 * @param channel the samples
 * @param profile the profile
 * @param lapS lap metre
 * @returns the value
 */
export function profileAt(channel: number[], profile: DriftProfile, lapS: number): number {
  const count = channel.length;
  const pos = (((lapS / profile.step) % count) + count) % count;
  const low = Math.floor(pos), frac = pos - low;
  return channel[low % count] * (1 - frac) + channel[(low + 1) % count] * frac;
}

/**
 * The speed to be at HERE so that the owner's slower places ahead can be reached by braking.
 * @param profile the profile
 * @param lapS lap metre
 * @returns m/s
 */
function planSpeed(profile: DriftProfile, lapS: number): number {
  let plan = Infinity;
  for (let ahead = 0; ahead <= SPEED_AHEAD_M; ahead += profile.step * 2) {
    const there = profileAt(profile.speed, profile, lapS + ahead);
    plan = Math.min(plan, Math.sqrt(there * there + 2 * SPEED_BRAKE * ahead));
  }
  return plan;
}

/** The grown value of a mistake's curve at `since` s (the curve is every growS s, 4 numbers). */
function growth(mistake: DriftMistake, since: number, column: number): number {
  const rows = Math.floor(mistake.grow.length / 4), pos = clamp(since / mistake.growS, 0, rows - 1);
  const low = Math.floor(pos), high = Math.min(rows - 1, low + 1), frac = pos - low;
  return mistake.grow[low * 4 + column] * (1 - frac) + mistake.grow[high * 4 + column] * frac;
}

/**
 * The mistake's inputs this step: when it begins, what it feeds the controller and when the driver
 * notices.
 * @param mem the learner
 * @param lapS lap metre
 * @param clock s
 * @param skill 0..1
 * @param out the targets (changed)
 */
function mistakeStep(mem: LearnState, lapS: number, clock: number, skill: number,
  out: LearnRef): void {
  const mistake = mem.mistake;
  if (!mistake || !GAINS.lnMist) return;
  if (mem.mistakeT < 0) {
    const gone = lapS - mem.mistakeAt;
    if (gone < 0 || gone > MISTAKE_WINDOW_M) return;
    mem.mistakeT = clock;
  }
  const since = clock - mem.mistakeT;
  const react = REACT_S + REACT_SLOW * (1 - clamp(skill, 0, 1));
  if (since > react + HOLD_AFTER_S) return;
  out.kind = mistake.kind;
  if (mistake.kind === 'angle') {
    out.beta = Math.sign(mistake.beta || out.beta) * Math.max(Math.abs(out.beta),
      growth(mistake, since, 1));
    out.slack = since < react ? 1 : 0;
  } else if (mistake.kind === 'wide') {
    out.line += growth(mistake, since, 0);
    out.beta *= WIDE_ANGLE;
  } else if (since < mistake.handS * (1.5 - clamp(skill, 0, 1))) out.hand = 1;
}

/**
 * The handbrake at the owner's places: a pull starts just before his place, for his length.
 * @param mem the learner
 * @param profile the profile
 * @param lapS lap metre
 * @param speed m/s
 * @param clock s
 * @returns 0 or 1
 */
function pullStep(mem: LearnState, profile: DriftProfile, lapS: number, speed: number,
  clock: number): number {
  if (mem.pullIdx >= 0) {
    const place = profile.pulls[mem.pullIdx];
    if (clock - mem.pullT < place.len) return 1;
    mem.pullIdx = -1;
  }
  if (speed < PULL_V_MIN || speed > PULL_V_MAX) return 0;
  for (let idx = 0; idx < profile.pulls.length; idx++) {
    const place = profile.pulls[idx], gap = place.s - PULL_LEAD_M - lapS;
    if (!mem.pulls[idx] || gap > 0 || gap < -2 || clock - mem.pullT < 1) continue;
    mem.pullIdx = idx;
    mem.pullT = clock;
    mem.pulls[idx] = false;
    return 1;
  }
  return 0;
}

/**
 * The owner's targets for this driver here and now.
 * @param mem the learner (its shared ref is returned)
 * @param profile the owner's profile
 * @param lapS lap metre of the car
 * @param speed m/s
 * @param skill 0..1
 * @param clock s since the run began
 * @returns the targets (shared: read before the next call)
 */
export function learnStep(mem: LearnState, profile: DriftProfile, lapS: number, speed: number,
  skill: number, clock: number): LearnRef {
  const out = mem.ref, grade = clamp(skill, 0, 1);
  const tol = TOL_LOW + (TOL_HIGH - TOL_LOW) * grade;
  const phase = clock * WANDER_RATE + mem.seed;
  const wobble = Math.sin(phase) + 0.6 * Math.sin(phase * 2.3 + 1.7 * mem.seed);
  const ahead = lapS + BETA_LEAD_M + GAINS.lnLead * speed;
  const share = (ANGLE_SKILL_0 + (1 - ANGLE_SKILL_0) * grade) * mem.styleAngle * GAINS.lnAngle;
  out.beta = (profileAt(profile.beta, profile, ahead) + wobble * WANDER_BETA * tol
    * profileAt(profile.betaSd, profile, ahead)) * share;
  out.line = profileAt(profile.lat, profile, lapS + BETA_LEAD_M) + mem.styleLine
    + Math.sin(phase * 1.3 + 0.7) * WANDER_LINE * tol * profileAt(profile.latSd, profile, lapS);
  out.lineAhead = profileAt(profile.lat, profile, lapS + Math.max(BETA_LEAD_M, GAINS.drT * speed)) + mem.styleLine
    + Math.sin(phase * 1.3 + 0.7) * WANDER_LINE * tol * profileAt(profile.latSd, profile, lapS);
  out.band = tol * GAINS.lnBand;
  out.speed = planSpeed(profile, lapS) * mem.stylePace * GAINS.lnSpeed;
  out.hand = 0;
  out.slack = 0;
  out.kind = null;
  if (GAINS.lnHand) out.hand = pullStep(mem, profile, lapS, speed, clock);
  mistakeStep(mem, lapS, clock, grade, out);
  return out;
}
