// ai/tipplan.ts - ?rollsense: A DRIVER PLANS ITS CORNERS UNDER ITS OWN CAR'S TIP POINT. A tall car
// lifts onto two wheels before its tyres let go (physics/tip.ts), so the sideways g a driver asks
// of it in a corner is a share of the car's tip point, as well as of its grip: a better driver
// nearer the point, all of them under it. A car that slides first (a low one, or one that cannot
// lift by grip - ?lowstay) is unchanged. The cap is a number on the speed plan (ai/line.ts), so
// plans stay cached per car model and per share.
import { FIX } from '../core/fixes.ts';
import { canLiftByGrip, tipPoint } from '../physics/tip.ts';
import { isRoadCar } from '../physics/rollstance.ts';
import type { RollCar } from '../roll.ts';

// the share of its tip point the worst driver plans corners at, and what the best one adds
// (a rookie 0.78, an expert 0.93: the plan is cut under the point, the driver keeps the margin the
// lean and the line's tightening take); shares in steps of SHARE_STEP so the profiles stay shared
const SHARE_WORST = 0.78, SHARE_BEST_ADD = 0.15, SHARE_STEP = 0.05;
const GRAVITY = 9.81;

/**
 * The share of its tip point a driver plans corners at, by skill.
 * @param skill 0..1
 * @returns the share in steps of 0.05, or undefined with the switch off
 */
export function tipShareOf(skill: number): number | undefined {
  if (!FIX.rollsense) return undefined;
  const share = SHARE_WORST + SHARE_BEST_ADD * Math.max(0, Math.min(1, skill));
  return Math.round(share / SHARE_STEP) * SHARE_STEP;
}

/**
 * The most sideways acceleration a driver plans in a corner for a car, m/s^2.
 * @param spec the car's spec
 * @param share the driver's share of the tip point (undefined: no cap)
 * @returns m/s^2, or undefined for no cap (off, a lorry or bus, or a car that does not lift by grip)
 */
export function tipCapOf(spec: RollCar['spec'], share: number | undefined): number | undefined {
  if (share === undefined) return undefined;
  const car = { spec } as RollCar;
  if (!isRoadCar(spec) || !canLiftByGrip(car)) return undefined;
  return Math.round(share * tipPoint(car) / GRAVITY * 100) / 100 * GRAVITY;
}
