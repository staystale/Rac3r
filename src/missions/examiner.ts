// missions/examiner.ts - THE EXAMINER (?tcexaminer): what he says, and when. A mission's lines are
// data (missions/types.ts ExaminerLine; THE TEST's are in missions/testcentre.ts); this picks the
// one to say now from the step the run is at and where the car is. The words are shown in the
// walkthrough's own box (guide.ts, guideexaminer.ts), not a banner of their own. What he adds
// (a wrong turn, a reminder to signal, a speed warning) is missions/examinerwatch.ts.
import type { ExaminerLine } from './types.ts';

// s: a line is shown from this much driving before its junction, at the car's speed, when that is
// further than the line's own distance
const LEAD_S = 5;

/** What examinerPick reads of the car. */
interface PickCar { x: number; y: number; speedMps: number; hillPhase?: number; hillX?: number;
  hillY?: number; needsLights?: boolean }

/** @returns the line's phase, and the car's distance from where it stood, allow it now */
function phaseAllows(line: ExaminerLine, car: PickCar): boolean {
  if (line.phase !== undefined && (car.hillPhase ?? 0) !== line.phase) return false;
  return line.movedM === undefined || Math.hypot(car.x - (car.hillX ?? 0),
    car.y - (car.hillY ?? 0)) < line.movedM;
}

/** @returns the line's place allows it now (the car is near enough to it) */
function placeAllows(line: ExaminerLine, car: PickCar): boolean {
  if (!line.at) return true;
  const reach = Math.max(line.leadM ?? 0, (line.leadS ?? LEAD_S) * car.speedMps);
  return Math.hypot(car.x - line.at[0], car.y - line.at[1]) <= reach;
}

/**
 * Is a direction's place near: its line is up, or will be within some seconds at this speed.
 * @param lines the mission's lines
 * @param stepIndex the step in hand
 * @param car the car
 * @param soonS s
 * @returns true when one is (the next step's lines count too)
 */
export const directionNear = (lines: ExaminerLine[], stepIndex: number, car: PickCar,
  soonS: number): boolean => lines.some((line) => {
  if (!line.at || line.fromStep > stepIndex + 1 || line.toStep <= stepIndex) return false;
  const reach = Math.max(line.leadM ?? 0, (line.leadS ?? LEAD_S) * car.speedMps);
  return Math.hypot(car.x - line.at[0], car.y - line.at[1]) <= reach + soonS * car.speedMps;
});

/**
 * The line to say now: the first whose step is in hand, whose time is not over and whose junction
 * is near enough.
 * @param lines the mission's lines
 * @param stepIndex the step in hand
 * @param runS seconds into the run
 * @param car the car's place (m) and speed (m/s)
 * @param stepS seconds since the step in hand came in hand (for a line with forS)
 * @returns the line's number in `lines`, or -1
 */
export function examinerPick(lines: ExaminerLine[], stepIndex: number, runS: number,
  car: PickCar, stepS = Infinity): number {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (stepIndex < line.fromStep || stepIndex >= line.toStep) continue;
    if (line.untilS !== undefined && runS >= line.untilS) continue;
    if (line.forS !== undefined && stepS >= line.forS) continue;
    if (line.needsLights && !car.needsLights) continue;
    if (phaseAllows(line, car) && placeAllows(line, car)) return i;
  }
  return -1;
}
