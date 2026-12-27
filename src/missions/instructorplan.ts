// missions/instructorplan.ts - WHAT THE AI'S OWN SPEED PLAN HOLDS for a car on a track, read at the
// player's place. No new plan: this is ai/line.ts racingLine + profileOf (the same table the AI
// drives to), for the 'game' difficulty the ARDS times were measured with. Advice only.
import { racingLine, profileOf, planBrakeOf, nearestIdx } from '../ai/line.ts';
import { aiTraits } from '../ai/traits.ts';
import type { Level } from '../world/types.ts';
import type { AiCar } from '../ai/types.ts';

// the difficulty the ARDS targets were measured at (tools/ardstargets.mjs)
const PLAN_DIFFICULTY = 1;
// m: how far ahead the plan is read for the next corner
const LOOK_AHEAD_M = 110;
// points either side of the last place searched before a full search is made
const LOCAL_SPAN = 40;
// m: a car further than this from the line is searched for again over the whole line
const LOST_M = 25;

/** What the plan says at the car's place. */
export interface PlanView {
  index: number;   // the line point nearest the car
  planMps: number;   // m/s the AI plan holds there
  cornerId: number;   // the corner the point is in, -1 on a straight
  apexIndex: number;   // that corner's apex point, -1 on a straight
  apexMps: number;   // m/s the plan holds at that apex
  minAheadMps: number;   // the lowest plan speed within LOOK_AHEAD_M
  minAheadM: number;   // m to that lowest point
  radiusM: number;   // the line's radius here
  // the plan's time from the line's first point to here, as a share of its whole lap (0..1)
  lapShare: number;
}

/** A reader of the plan for one car on one level. */
export interface PlanReader { at: (x: number, y: number) => PlanView; count: number }

/**
 * The plan's time to each point as a share of its whole lap (the points stand evenly apart).
 * @param prof m/s at each point
 * @returns 0 at the first point, up to 1
 */
export function planShares(prof: ArrayLike<number>): number[] {
  let sumS = 0;
  const times: number[] = [];
  for (let i = 0; i < prof.length; i++) {
    times.push(sumS);
    sumS += 1 / Math.max(1, prof[i]);
  }
  return times.map((time) => time / sumS);
}

/**
 * A reader of the AI plan for a car.
 * @param level the level (its racing line is cached on it)
 * @param spec the car's spec
 * @returns the reader; at(x, y) gives the view at a place, m
 */
export function makePlanReader(level: Level, spec: AiCar['spec']): PlanReader {
  const line = racingLine(level);
  const traits = aiTraits(PLAN_DIFFICULTY, 0, 1);
  // (the AI drives to the profile x its pace: ai/driverPedals.ts vPlan)
  const plan = profileOf(line, spec, line, planBrakeOf(line, traits), traits.paceK);
  const prof = plan.map((speed) => speed * traits.pace);
  const count = line.n, ahead = Math.max(2, Math.round(LOOK_AHEAD_M / line.sp));
  const shares = planShares(prof);
  let last = -1;
  const view: PlanView = { index: 0, planMps: 0, cornerId: -1, apexIndex: -1, apexMps: 0,
    minAheadMps: 0, minAheadM: 0, radiusM: 1e9, lapShare: 0 };
  const find = (x: number, y: number): number => {
    if (last >= 0) {
      let best = last, bestSq = Infinity;
      for (let shift = -LOCAL_SPAN; shift <= LOCAL_SPAN; shift++) {
        const index = (last + shift + count) % count, point = line.pts[index];
        const distSq = (point.x - x) ** 2 + (point.y - y) ** 2;
        if (distSq < bestSq) { bestSq = distSq; best = index; }
      }
      if (bestSq < LOST_M * LOST_M) return best;
    }
    return nearestIdx(line.pts, x, y);
  };
  const readAt = (x: number, y: number): PlanView => {
    last = find(x, y);
    view.index = last;
    view.planMps = prof[last];
    view.radiusM = line.pts[last].R;
    view.lapShare = shares[last];
    view.cornerId = line.cid[last];
    const corner = view.cornerId >= 0 ? line.corners[view.cornerId] : null;
    view.apexIndex = corner ? corner.apex : -1;
    view.apexMps = corner ? prof[corner.apex] : 0;
    let low = Infinity, lowAt = 0;
    for (let step = 1; step <= ahead; step++) {
      const speed = prof[(last + step) % count];
      if (speed < low) { low = speed; lowAt = step; }
    }
    view.minAheadMps = low;
    view.minAheadM = lowAt * line.sp;
    return view;
  };
  return { at: readAt, count };
}

// the surfaces that are off the road for a circuit car (wheels on them = wheels off)
const OFF_GROUND = /grass|gravel|dirt|sand|mud|snow|bush|trap|salt|ice/;

/**
 * Whether a surface id is off the road for a circuit car.
 * @param surfaceId the surface's id
 * @returns true for grass, gravel, sand and the like
 */
export const isOffGround = (surfaceId: string | undefined): boolean => !!surfaceId
  && OFF_GROUND.test(surfaceId);

/**
 * The angle between where a car points and where it goes.
 * @param vx m/s east
 * @param vy m/s south
 * @param heading the car's heading, radians
 * @returns degrees, 0 when slower than 2 m/s
 */
export function slipDegOf(vx: number, vy: number, heading: number): number {
  if (Math.hypot(vx, vy) < 2) return 0;
  const across = vx * Math.sin(heading) - vy * Math.cos(heading);
  const along = vx * Math.cos(heading) + vy * Math.sin(heading);
  return Math.abs(Math.atan2(across, along)) * 180 / Math.PI;
}
