// enginelevel.ts - ?enginelevel: THE ENGINE LEVEL RULES of the baked voice (audiosamples.ts).
// Three measured tables (enginelevel-data.ts, written by tools/enginelevelbake.mjs from the same
// browser render the sound audit uses): the loops' CRANK PHASES (the two loops of a crossfade are
// the same engine pitched to one note, so they either add or cancel by their phase: each loop
// starts where the crank is plus its own offset, chosen so the blend keeps its level), a LEVEL
// CURVE per family variant and load (the loops' loudness over the rpm, taken out), and a TRIM per
// car (its mean level over its own sweep brought to one target, plus a small character offset).
import { CAR_IDLE_TRIM, CAR_TRIM, CURVE_NODES, LEVEL_CURVE, LEVEL_PHASE }
  from './enginelevel-data.ts';
import { CARS35_IDLE_TRIM, CARS35_TRIM } from './enginelevel35.ts';
import { CARS36_IDLE_TRIM, CARS36_TRIM } from './enginelevel36.ts';

/** One family variant's level data. */
export interface BankLevel {
  /** crank-phase offsets, cycles, by rpm point, per load */
  phase: { on: number[]; off: number[] };
  /** level correction, dB, at CURVE_NODES nodes from rpmLow to rpmHigh, per load */
  curve: { on: number[]; off: number[] };
  rpmLow: number; rpmHigh: number;
}
/** The crank the voice follows: its phase, and the glided rpm that turns it. */
export interface Crank { phase: number; effRpm: number; at: number }

// the rpm level over a car's own idle..redline: the voice gets this much louder from idle to the
// redline (the old rule's span and size, 0.8..1.0, now the car's own span, not the family's)
const REV_LEVEL_LOW = 0.8;

/**
 * A family variant's level data (when the tables hold it).
 * @param famId the family
 * @param varId the variant
 * @param points the family's rpm points
 * @returns the data, or undefined
 */
export function bankLevelOf(famId: string, varId: string, points: number[]): BankLevel | undefined {
  const key = famId + varId;
  const phaseOn = LEVEL_PHASE[key + '.on'];
  if (!phaseOn) return undefined;
  const flat = new Array<number>(CURVE_NODES).fill(0);
  return { phase: { on: phaseOn, off: LEVEL_PHASE[key + '.off'] ?? phaseOn },
    curve: { on: LEVEL_CURVE[key + '.on'] ?? flat, off: LEVEL_CURVE[key + '.off'] ?? flat },
    rpmLow: points[0] * 0.5, rpmHigh: points[points.length - 1] * 1.2 };
}

/**
 * The level correction at an rpm (linear between the nodes, held past the ends).
 * @param level the variant's data
 * @param load on or off
 * @param rpm engine rpm
 * @returns dB
 */
export function curveDbAt(level: BankLevel, load: 'on' | 'off', rpm: number): number {
  const nodes = level.curve[load];
  const position = (rpm - level.rpmLow) / (level.rpmHigh - level.rpmLow) * (CURVE_NODES - 1);
  const clamped = Math.max(0, Math.min(CURVE_NODES - 1, position));
  const low = Math.min(CURVE_NODES - 2, Math.floor(clamped));
  return nodes[low] + (nodes[low + 1] - nodes[low]) * (clamped - low);
}

/**
 * A car's trim: its level correction and character offset, dB (0 for a car with none).
 * @param carId the roster id (an AI's "id#n" too)
 * @returns dB
 */
export function trimOfCar(carId: string): number {
  const base = String(carId).split('#')[0];
  return CAR_TRIM[base] ?? CARS35_TRIM[base] ?? CARS36_TRIM[base] ?? 0;
}

/**
 * A car's extra trim at idle, dB (0 for a car with none): the bass shelf lifts a big engine's idle
 * more than its top, so the trim fades from this at idle to nothing at the redline.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns dB
 */
export function idleTrimOfCar(carId: string): number {
  const base = String(carId).split('#')[0];
  return CAR_IDLE_TRIM[base] ?? CARS35_IDLE_TRIM[base] ?? CARS36_IDLE_TRIM[base] ?? 0;
}

/**
 * The voice's gain by the revs over the car's own idle..redline.
 * @param rpm engine rpm
 * @param span the car's idle and redline rpm
 * @param idleTrimDb the car's extra trim at idle, dB
 * @returns the gain, about 0.8..1 times the idle trim
 */
export function revLevel(rpm: number, span: [number, number], idleTrimDb = 0): number {
  const revs = Math.max(0, Math.min(1, (rpm - span[0]) / Math.max(1, span[1] - span[0])));
  return (REV_LEVEL_LOW + (1 - REV_LEVEL_LOW) * revs) * 10 ** (idleTrimDb * (1 - revs) / 20);
}

/**
 * Moves the crank on: the loops follow the rpm through a glide, so the crank turns at the glided
 * rpm (the same exponential the loops' playbackRate follows).
 * @param crank the crank (changed)
 * @param targetRpm the rpm the loops glide to (pitch included)
 * @param now audio clock s
 * @param glideS the glide's time constant, s
 */
export function stepCrank(crank: Crank, targetRpm: number, now: number, glideS: number): void {
  if (crank.effRpm < 0) {
    crank.effRpm = targetRpm;
    crank.at = now;
    return;
  }
  const dtS = Math.max(0, now - crank.at), before = crank.effRpm;
  crank.effRpm += (targetRpm - before) * (1 - Math.exp(-dtS / glideS));
  crank.phase += 0.5 * (before + crank.effRpm) / 120 * dtS;
  crank.at = now;
}

/**
 * Where in a loop to start so it sits at the crank plus its own offset.
 * @param crank the crank
 * @param offsetCycles the loop's own phase offset, engine cycles
 * @param loop the loop's length, s, and the rpm point it was baked at
 * @returns the start offset into the loop, s
 */
export function loopStartS(crank: Crank, offsetCycles: number,
  loop: { durationS: number; pointRpm: number }): number {
  const cycles = Math.max(1, Math.round(loop.pointRpm * loop.durationS / 120));
  const fraction = (crank.phase + offsetCycles) % 1;
  return (fraction < 0 ? fraction + 1 : fraction) * loop.durationS / cycles;
}
