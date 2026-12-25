// ai/driftJudge.ts - THE JUDGES' READING OF A DRIFT RUN (docs/specs/drift.md 4b):
// LINE, ANGLE and STYLE out of 100, less deductions, as a drift series judges a solo run. Pure: it
// reads the numbers it is told, one function for a player and for an AI. The rate-based score of
// ai/driftScore.ts stays beside it (the tools read it); a run's ranked points are this total.
import type { DriftEvent } from "../world/driftevent.ts";

// THE WEIGHTS (points of 100): one place to change them. Formula DRIFT's own judging page gives the
// line judge 25 and the angle judge 25, the style judge 30, and a style mark of 10 from each of the
// line and the angle judge: line 25, angle 25, style 50 (the page states no total: 100 is the sum).
export const WEIGHTS = { line: 25, angle: 25, style: 50 };
// style's parts, shares of its weight: speed, commitment (the share of the run spent drifting),
// smoothness (no hunting of the angle)
const STYLE_SHARE = { speed: 0.4, commit: 0.3, smooth: 0.3 };
// the deductions (percent of what the run earned): a zone STRAIGHTENED (the angle dropped inside
// it at speed), a SWING (a spin begun and caught), a second of WHEEL OFF the course, a CLIP MARKER
// hit (the car on the cones)
export const DEDUCT = { straighten: 3, swing: 5, offPerS: 1, offMax: 10, marker: 2 };
// the angle (rad) and speed (m/s, 30 km/h: the course's bends are R 22 to 40 m) from which the
// car counts as drifting
const ANGLE_MIN = 0.26, SPEED_MIN = 30 / 3.6;
// the line: full within CLIP_FULL_M of a clipping point or zone, none at CLIP_ZERO_M
const CLIP_FULL_M = 1.5, CLIP_ZERO_M = 6;
// the inner clip point's share of a zone's line (the rest is the outer zone before it)
const INNER_SHARE = 0.6;
// the angle counts in full from this share of the event's
const ANGLE_FULL = 0.8;
// style: the speed (m/s) a drift is full marks at, the share of the run spent drifting that is
// full marks, and the angle's rate (rad/s) over which the angle is hunting
const FULL_SPEED = 100 / 3.6, FULL_SHARE = 0.55, SMOOTH_FROM = 0.4, SMOOTH_TO = 2.2;
// how far past a stage's place (m along) the car's nearest approach is read
const STAGE_WINDOW_M = 3;

/** One judged stage: an outer zone or an inner clip point, in the order the lap meets them. */
interface Stage {
  at: number;      // m along the lap
  lateral: number; // m off the middle (+ inside)
  inner: boolean;
  zone: number;
  best: number;    // m: the closest the car came in the window
  done: boolean;
}

/** One zone's angle reading. */
interface ZoneAngle {
  inS: number;     // s in the zone
  slideS: number;  // s drifting in it
  angleSum: number; // rad x s drifting
  straight: boolean; // the angle dropped in it at speed after drifting
  marker: boolean;  // the car's middle was on the clip markers
}

/** The judges' running reading. */
export interface Judge {
  stages: Stage[] | null;
  zones: ZoneAngle[];
  stage: number;       // the next stage in the order
  timeS: number;
  slideS: number;
  speedSum: number;    // m/s x s drifting
  roughSum: number;    // rad drifting angle's |rate| x s
  prevAngle: number;
  offS: number;
  swings: number;
  wasSpun: boolean;
  lastLap: number;
}

/** The split a run is judged to. */
export interface Split { line: number; angle: number; style: number; deduct: number; total: number }

/**
 * A new judge's reading.
 * @returns the reading
 */
export const newJudge = (): Judge => ({ stages: null, zones: [], stage: 0, timeS: 0, slideS: 0,
  speedSum: 0, roughSum: 0, prevAngle: 0, offS: 0, swings: 0, wasSpun: false, lastLap: 0 });

/** @returns 1 at or under \`full\`, 0 at or over \`zero\`, linear between */
export const falloff = (miss: number, full: number, zero: number): number =>
  Math.max(0, Math.min(1, (zero - miss) / (zero - full)));

/** @returns the signed gap of two lap distances (m) in -lap/2..lap/2 */
function lapGap(from: number, other: number, lap: number): number {
  const gap = from - other;
  return gap - Math.round(gap / lap) * lap;
}

/**
 * The stages in the order along the lap, from the event's zones (outer zone, then clip point).
 * @param event the event
 * @param lap the lap's length, m
 * @param clipLateral m
 * @returns the stages
 */
function stagesOf(event: DriftEvent, lap: number, clipLateral: number): Stage[] {
  const list: Stage[] = [];
  (event.zones ?? []).forEach((zone, index) => {
    if (zone.outerAt !== undefined && zone.outerLateral !== undefined) {
      list.push({ at: (zone.at + zone.outerAt + lap) % lap, lateral: zone.outerLateral,
        inner: false, zone: index, best: Infinity, done: false });
    }
    list.push({ at: zone.at, lateral: clipLateral, inner: true, zone: index, best: Infinity,
      done: false });
  });
  return list.sort((first, second) => first.at - second.at);
}

/** What the judge reads of a car each step (ai/driftScore.ts DriftReading's own fields). */
interface Read {
  angle: number; speedMs: number; along: number; lateral: number; lap: number; spun: boolean;
  edgeM?: number;
}

/**
 * Advances the stage pointer: a stage ends when the car's place has passed it; in the order only.
 * Only a drifting car clips a stage: driven round with grip, the right line earns nothing.
 * @param judge the reading
 * @param read the car
 * @param sliding the car is drifting
 */
function stageStep(judge: Judge, read: Read, sliding: boolean): void {
  const stages = judge.stages!;
  if (judge.stage >= stages.length) return;
  const stage = stages[judge.stage], gap = lapGap(read.along, stage.at, read.lap);
  if (Math.abs(gap) <= STAGE_WINDOW_M) {
    if (sliding) stage.best = Math.min(stage.best, Math.abs(read.lateral - stage.lateral));
  } else if (gap > STAGE_WINDOW_M) {
    stage.done = true;
    judge.stage++;
  }
}

/**
 * The zone the car is in: its time, its drifting and angle, a straightening, the markers.
 * @param judge the reading (changed)
 * @param event the event
 * @param read the car now
 * @param dt the step, s
 * @param sliding the car is drifting
 */
function zoneStep(judge: Judge, event: DriftEvent, read: Read, dt: number,
  sliding: boolean): void {
  const zoneIndex = (event.zones ?? []).findIndex((zone) =>
    Math.abs(lapGap(read.along, zone.at, read.lap)) <= zone.len / 2);
  if (zoneIndex < 0) return;
  const zone = judge.zones[zoneIndex];
  zone.inS += dt;
  if (sliding) {
    zone.slideS += dt;
    zone.angleSum += read.angle * dt;
  } else if (zone.slideS > 0 && read.speedMs > SPEED_MIN) zone.straight = true;
  if (event.markLateral !== undefined && read.lateral > event.markLateral) zone.marker = true;
}

/**
 * Judges one step.
 * @param judge the reading (changed)
 * @param event the event
 * @param read the car now
 * @param dt the step, s
 * @param clipLateral m off the middle (+ inside) of the inner clip points
 */
export function judgeStep(judge: Judge, event: DriftEvent, read: Read, dt: number,
  clipLateral: number): void {
  if (!judge.stages) {
    judge.stages = stagesOf(event, read.lap, clipLateral);
    judge.zones = (event.zones ?? []).map(() => ({ inS: 0, slideS: 0, angleSum: 0,
      straight: false, marker: false }));
    // (a run starts before the line: the first stage ahead is the one it meets)
    judge.stage = judge.stages.findIndex((stage) => lapGap(stage.at, read.along, read.lap) >= 0);
    if (judge.stage < 0) judge.stage = 0;
  }
  judge.timeS += dt;
  const sliding = read.angle > ANGLE_MIN && read.speedMs > SPEED_MIN && !read.spun;
  if (read.spun && !judge.wasSpun) judge.swings++;
  judge.wasSpun = read.spun;
  if ((read.edgeM ?? -1) > 0) judge.offS += dt;
  stageStep(judge, read, sliding);
  zoneStep(judge, event, read, dt, sliding);
  if (sliding) {
    judge.slideS += dt;
    judge.speedSum += read.speedMs * dt;
    judge.roughSum += Math.abs(read.angle - judge.prevAngle);
  }
  judge.prevAngle = read.angle;
}

/**
 * The split of a run so far: line, angle and style, the deductions, the total (0 to 100).
 * @param judge the reading
 * @param event the event
 * @returns the split, whole numbers
 */
export function splitOf(judge: Judge, event: DriftEvent): Split {
  const stages = judge.stages ?? [], zones = event.zones ?? [];
  let lineSum = 0, angleSum = 0;
  zones.forEach((zone, index) => {
    const inner = stages.find((stage) => stage.zone === index && stage.inner);
    const outer = stages.find((stage) => stage.zone === index && !stage.inner);
    const innerScore = inner && inner.done ? falloff(inner.best, CLIP_FULL_M, CLIP_ZERO_M) : 0;
    const outerScore = !outer ? innerScore
      : outer.done ? falloff(Math.max(0, outer.best - (zone.outerR ?? 0)), CLIP_FULL_M, CLIP_ZERO_M)
        : 0;
    lineSum += INNER_SHARE * innerScore + (1 - INNER_SHARE) * outerScore;
    const reading = judge.zones[index];
    if (reading && reading.inS > 0 && reading.slideS > 0) {
      const mean = reading.angleSum / reading.slideS;
      angleSum += Math.min(1, mean / (ANGLE_FULL * event.angle)) * (reading.slideS / reading.inS);
    }
  });
  const count = Math.max(1, zones.length);
  const speed = judge.slideS > 0 ? Math.max(0, Math.min(1, (judge.speedSum / judge.slideS
    - SPEED_MIN) / (FULL_SPEED - SPEED_MIN))) : 0;
  const commit = Math.min(1, judge.slideS / Math.max(1, judge.timeS) / FULL_SHARE);
  const rate = judge.slideS > 0 ? judge.roughSum / judge.slideS : 0;
  const smooth = judge.slideS > 0 ? falloff(rate / 1, SMOOTH_FROM, SMOOTH_TO) : 0;
  // (speed and smoothness are read while drifting: they pay by how much of the run that was, so one
  // short slide does not earn them for the lap)
  const style = commit * (STYLE_SHARE.speed * speed + STYLE_SHARE.commit
    + STYLE_SHARE.smooth * smooth);
  const line = WEIGHTS.line * lineSum / count, angle = WEIGHTS.angle * angleSum / count;
  const styled = WEIGHTS.style * style;
  const faults = DEDUCT.straighten * judge.zones.filter((zone) => zone.straight).length
    + DEDUCT.marker * judge.zones.filter((zone) => zone.marker).length
    + DEDUCT.swing * judge.swings + Math.min(DEDUCT.offMax, DEDUCT.offPerS * judge.offS);
  // (a fault costs a share of what the slides earned: it can never wipe out a run that did drift)
  const earned = line + angle + styled;
  const deduct = earned * Math.min(100, faults) / 100;
  const total = Math.max(0, Math.min(100, earned - deduct));
  return { line: Math.round(line), angle: Math.round(angle), style: Math.round(styled),
    deduct: Math.round(deduct), total: Math.round(total) };
}
