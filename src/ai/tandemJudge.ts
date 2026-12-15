// ai/tandemJudge.ts - THE JUDGES' READING OF A TANDEM CHASE (?driftevent, docs/specs/drift.md
// section 13): the car behind is judged on PROXIMITY (staying close), mimicking the lead's LINE and
// ANGLE (matching or out-angling it) and its own STYLE, less deductions for passing, causing
// contact, a swing or going off. The lead is judged as a qualifying run (ai/driftJudge.ts). Pure:
// one function for a player and for an AI. All the numbers are EST (Formula DRIFT's judges give no
// formula).
import { falloff, WEIGHTS } from "./driftJudge.ts";

// the chase's weights (points of 100): proximity, line match, angle match, own style
export const CHASE = { prox: 40, line: 20, angle: 20, style: 20 };
// the chase's numbers (EST): centre-to-centre m at full / no proximity marks; lateral m off the
// lead's line for full / no line marks; the share of the lead's angle that counts in full; the lead
// angle (rad) under which there is nothing to match; m the chase is ahead of the lead for PASS_S s
// to count as a pass; s between two passes / two contacts counted; a contact is the centres
// nearer than this share of a car's length
export const CHASE_RULES = { proxFullM: 10, proxZeroM: 35, lineFullM: 1.5, lineZeroM: 6,
  angleShare: 0.9, angleMin: 0.1, passM: 2.5, passS: 0.5, passEveryS: 4, contactEveryS: 2,
  contactLen: 0.85, angleNone: 0.5, lineNone: 0.5 };
// points off the chase: a pass, a contact (caused by the chaser), at most
export const CHASE_DEDUCT = { pass: 10, contact: 5, swing: 5, offPerS: 1, max: 40 };
// the lead's mistake (spin, off, stop) ends the pair run: the chase keeps this share of its marks
// plus the rest by how far it got
export const MISTAKE_KEEP = 0.6;
// m/s: a lead under this speed is as good as stopped
export const STALLED_MS = 3;
// a battle within this many points is a draw: ONE MORE TIME (EST)
export const OMT_MARGIN = 3;
// the gap (m, centres) a chasing AI holds behind the lead
export const TARGET_GAP_M = 11;

/** One car as the chase judge reads it this step. */
export interface Mark {
  x: number; y: number; along: number; lateral: number; angle: number; len: number;
  stalled: boolean;   // under STALLED_MS or spun: a mistake (a pass or a touch is no fault)
}

/** The chase judge's running reading. */
export interface ChaseJudge {
  lap: number;
  lat: Float32Array;      // the lead's lateral by lap metre
  ang: Float32Array;      // the lead's angle by lap metre
  has: Uint8Array;        // the lead has been through this metre
  measS: number; proxSum: number;
  lineS: number; lineSum: number;
  angS: number; angSum: number;
  passes: number; contacts: number;
  aheadS: number; passCool: number; contactCool: number;
  leadAngle: number;      // the lead's angle, low-passed (the chaser's ask)
  mistaken: boolean;      // the lead has made a mistake
}

/**
 * A new chase judge.
 * @param lap the lap's length, m
 * @returns the judge
 */
export function newChaseJudge(lap: number): ChaseJudge {
  const size = Math.ceil(lap) + 2;
  return { lap, lat: new Float32Array(size), ang: new Float32Array(size), has: new Uint8Array(size),
    measS: 0, proxSum: 0, lineS: 0, lineSum: 0, angS: 0, angSum: 0, passes: 0, contacts: 0,
    aheadS: 0, passCool: 0, contactCool: 0, leadAngle: 0, mistaken: false };
}

/** @returns the signed gap of two lap distances (m) in -lap/2..lap/2 */
export function lapGapOf(from: number, other: number, lap: number): number {
  const gap = from - other;
  return gap - Math.round(gap / lap) * lap;
}

/**
 * The lead's trace: where it has been, its lateral and angle there.
 * @param judge the reading
 * @param lead the lead
 */
function trace(judge: ChaseJudge, lead: Mark): void {
  const idx = Math.floor(((lead.along % judge.lap) + judge.lap) % judge.lap);
  judge.lat[idx] = lead.lateral;
  judge.ang[idx] = lead.angle;
  judge.has[idx] = 1;
}

/**
 * Line and angle against the lead's trace at the chaser's place.
 * @param judge the reading (changed)
 * @param chase the chaser
 * @param dt the step, s
 */
function mimic(judge: ChaseJudge, chase: Mark, dt: number): void {
  const idx = Math.floor(((chase.along % judge.lap) + judge.lap) % judge.lap);
  if (!judge.has[idx]) return;
  judge.lineS += dt;
  judge.lineSum += dt * falloff(Math.abs(chase.lateral - judge.lat[idx]), CHASE_RULES.lineFullM,
    CHASE_RULES.lineZeroM);
  const leadAng = judge.ang[idx];
  if (leadAng <= CHASE_RULES.angleMin) return;
  judge.angS += dt;
  judge.angSum += dt * Math.min(1, Math.max(0, chase.angle)
    / (CHASE_RULES.angleShare * leadAng));
}

/**
 * Judges one step of a chase.
 * @param judge the reading (changed)
 * @param lead the lead car
 * @param chase the chasing car
 * @param leadMistake the lead's run has ended on a rule (spin, off, stop)
 * @param dt the step, s
 */
export function chaseStep(judge: ChaseJudge, lead: Mark, chase: Mark, leadMistake: boolean,
  dt: number): void {
  if (leadMistake) {
    judge.mistaken = true;
    return;
  }
  trace(judge, lead);
  judge.leadAngle += (Math.max(0, lead.angle) - judge.leadAngle) * Math.min(1, dt / 0.7);
  judge.passCool = Math.max(0, judge.passCool - dt);
  judge.contactCool = Math.max(0, judge.contactCool - dt);
  const dist = Math.hypot(lead.x - chase.x, lead.y - chase.y);
  const ahead = -lapGapOf(lead.along, chase.along, judge.lap);
  judge.measS += dt;
  const lame = lead.stalled;
  judge.proxSum += dt * falloff(dist, CHASE_RULES.proxFullM, CHASE_RULES.proxZeroM);
  mimic(judge, chase, dt);
  judge.aheadS = ahead > CHASE_RULES.passM && !lame ? judge.aheadS + dt : 0;
  if (judge.aheadS >= CHASE_RULES.passS && judge.passCool <= 0) {
    judge.passes++;
    judge.passCool = CHASE_RULES.passEveryS;
  }
  const near = dist < CHASE_RULES.contactLen * (lead.len + chase.len) / 2;
  if (near && !lame && judge.contactCool <= 0) {
    judge.contacts++;
    judge.contactCool = CHASE_RULES.contactEveryS;
  }
}

/** The split a chase is judged to. */
export interface ChaseSplit {
  prox: number; line: number; angle: number; style: number; deduct: number; total: number;
}

/**
 * The chase's marks so far (or at its end).
 * @param judge the reading
 * @param styleShare the chaser's own style as a share of its weight (0..1, ai/driftJudge.ts)
 * @param swings spins begun and caught
 * @param offS s past the road's edge
 * @param progress the share of the lap the chaser has done (0..1)
 * @returns the split, whole numbers
 */
export function chaseSplit(judge: ChaseJudge, styleShare: number, swings: number, offS: number,
  progress: number): ChaseSplit {
  const prox = judge.measS > 0 ? judge.proxSum / judge.measS : 1;
  const line = judge.lineS > 0 ? judge.lineSum / judge.lineS : CHASE_RULES.lineNone;
  const angle = judge.angS > 0 ? judge.angSum / judge.angS : CHASE_RULES.angleNone;
  const deduct = Math.min(CHASE_DEDUCT.max, CHASE_DEDUCT.pass * judge.passes
    + CHASE_DEDUCT.contact * judge.contacts + CHASE_DEDUCT.swing * swings
    + CHASE_DEDUCT.offPerS * offS);
  const marks = CHASE.prox * prox + CHASE.line * line + CHASE.angle * angle
    + CHASE.style * Math.max(0, Math.min(1, styleShare));
  const kept = judge.mistaken ? MISTAKE_KEEP + (1 - MISTAKE_KEEP) * Math.min(1, progress) : 1;
  const total = Math.max(0, Math.min(100, marks * kept - deduct));
  return { prox: Math.round(CHASE.prox * prox), line: Math.round(CHASE.line * line),
    angle: Math.round(CHASE.angle * angle), style: Math.round(CHASE.style * styleShare),
    deduct: Math.round(deduct), total: Math.round(total) };
}

/** @returns the weight a style share is of (ai/driftJudge.ts WEIGHTS.style) */
export const styleWeight = (): number => WEIGHTS.style;
