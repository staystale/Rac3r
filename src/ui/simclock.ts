// ui/simclock.ts - with ?report=1: where the sim's real time goes, for the phone report row
// (ui/gpustat.ts appends these after the layer numbers). Modelled on the layer clock: a section's
// time is added where it runs; without the report nothing is read and nothing is allocated.
// The top sections do not overlap (physics, ai, traffic, contacts, cones, marks, lamps, world,
// flow); aiPhysics, aiThink (the driver's decision) and aiRest (injury, joker, stuck) sit in ai,
// and clamp (every car against the fence, barriers, solids: clampWorld) and ground
// (applyGround: the surface under the wheels) inside physics and ai; stepMs is every
// step's own time, stepMax the slowest single step of the frame (the spikes a mean hides).
// What no section holds is stepMs less them.
import { atLoad } from '../core/fixes.ts';

// on with the phone report (?report=1; REPORT=1 for the node tools)
const IS_ON = atLoad('report');

/** The sim's clock fields, in the order they go in a report row (after the layer fields). */
export const SIM_FIELDS = ['simPhysics', 'simAi', 'simAiPhysics', 'simAiThink', 'simAiRest',
  'simClamp', 'simGround', 'simTraffic', 'simContacts', 'simCones', 'simMarks', 'simLamps',
  'simWorld', 'simFlow', 'simStepMs', 'simStepMax'] as const;
/** A sim section's name. */
export type SimSection = 'simPhysics' | 'simAi' | 'simAiPhysics' | 'simAiThink' | 'simAiRest'
  | 'simClamp' | 'simGround' | 'simTraffic' | 'simContacts' | 'simCones' | 'simMarks' | 'simLamps'
  | 'simWorld' | 'simFlow';

// this frame's ms by field (the last two are written by noteSimStep)
const simMs = new Float64Array(SIM_FIELDS.length);
const STEP_AT = SIM_FIELDS.indexOf('simStepMs'), MAX_AT = SIM_FIELDS.indexOf('simStepMax');

/**
 * The time now with the report on (0 without: no clock read).
 * @returns ms (performance.now)
 */
export const simNow = () => (IS_ON ? performance.now() : 0);

/**
 * Adds time to a sim section.
 * @param name the section
 * @param since performance.now when it began (simNow)
 */
export function addSimMs(name: SimSection, since: number) {
  if (!IS_ON) return;
  simMs[SIM_FIELDS.indexOf(name)] += performance.now() - since;
}

/**
 * One whole sim step is done: its time is added, and the frame's slowest step kept.
 * @param since performance.now when the step began (simNow)
 */
export function noteSimStep(since: number) {
  if (!IS_ON) return;
  const took = performance.now() - since;
  simMs[STEP_AT] += took;
  if (took > simMs[MAX_AT]) simMs[MAX_AT] = took;
}

/** A frame begins: its sim numbers start from zero. */
export function resetSimClock() {
  if (IS_ON) simMs.fill(0);
}

/**
 * This frame's sim numbers (SIM_FIELDS' order).
 * @returns the numbers, rounded to 0.01
 */
export function takeSimStats() {
  return Array.from(simMs, (value) => Math.round(value * 100) / 100);
}
