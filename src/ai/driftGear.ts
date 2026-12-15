// ai/driftGear.ts - THE DRIVER'S GEAR REQUEST in a drift event (?drift, behind GAINS.gearReq: its
// own flag, docs/specs/drift.md 10.8): the auto box holds its gear while the car slides
// (physics/powertrain.ts), so at 15-18 m/s the car sits in 1st or 2nd with the rear wheels spinning
// at twice the road speed and the rev limiter cutting its torque (docs/specs/drift.md 10.7). A
// driver with this switch on changes gear itself, as a driver with a manual box does: up before
// the limiter, down when the next gear down still has revs. It sets the car's box to manual: the
// one thing it changes.
import type { DriveInput } from "./types.ts";

// the revs (share of the redline) it changes up at, changes down under, and the next gear down's
// revs it will accept (the power band: 6000-6800 rpm on the S13)
const UP_AT = 0.93, DOWN_AT = 0.66, DOWN_TO = 0.9;

/** The fields of the car's gearbox it reads (vehicle.ts Car). */
interface GearCar {
  rpm: number; gear: number; autoBox: boolean; shiftTimer: number;
  spec: { redline: number; gears: number[]; downshiftRpm: number };
}

/**
 * The shift the driver asks for this step.
 * @param car the car (its box is set to manual)
 * @returns shiftUp or shiftDown (neither: hold the gear)
 */
export function gearRequest(car: object): Pick<DriveInput, 'shiftUp' | 'shiftDown'> {
  const box = car as GearCar;
  if (box.autoBox) box.autoBox = false;
  if (box.shiftTimer > 0 || box.gear < 1) return {};
  const { redline, gears, downshiftRpm } = box.spec;
  if (box.gear < gears.length && box.rpm > UP_AT * redline) return { shiftUp: true };
  if (box.gear > 1) {
    const lower = box.rpm * gears[box.gear - 2] / gears[box.gear - 1];
    if (box.rpm < Math.max(downshiftRpm, DOWN_AT * redline) && lower < DOWN_TO * redline) {
      return { shiftDown: true };
    }
  }
  return {};
}
