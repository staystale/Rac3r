// ai/driftScore.ts - WHAT A DRIFT EVENT SCORES (docs/specs/drift.md section 4): points for every
// moment the car is sliding: angle x speed x line, a combo raised by linked slides. Pure: it reads
// the numbers it is told, so one function scores a player and an AI (tools/scratch/_driftai.mjs).
import type { DriftEvent } from "../world/driftevent.ts";
import { judgeStep, newJudge } from "./driftJudge.ts";
import type { Judge } from "./driftJudge.ts";

// the angle counts from this (rad) up to ANGLE_MAX; under it the car is not drifting
const ANGLE_MIN = 0.26, ANGLE_MAX = 1.05;
// km/h under which a drift scores nothing
const SPEED_MIN_KMH = 50;
// the points a second at full angle (60 deg) and 100 km/h over SPEED_MIN: scales the number only
const POINTS_PER_S = 40;
// the line: 1.25 within CLIP_M of the zone's clipping point, falling to LINE_FAR at FAR_M; the
// share outside a zone
const CLIP_M = 1.5, FAR_M = 6, LINE_FAR = 0.4, LINE_OUTSIDE = 0.7, LINE_BEST = 1.25;
// the combo: +COMBO_STEP per slide linked within LINK_GAP_S of the last, to COMBO_MAX; a spin or
// a longer break resets it
const COMBO_STEP = 0.25, COMBO_MAX = 3, LINK_GAP_S = 0.6;

/** The running score of one driver in one event. */
export interface DriftScore {
  points: number;
  combo: number;
  gapS: number;       // s since the last scoring step
  slideS: number;     // s of drift (the angle over ANGLE_MIN at speed)
  angleSum: number;   // rad x s while scoring
  zoneHits: number;   // zones clipped (within CLIP_M at the apex)
  _zoneBest: number;  // m: the closest the car came to the clip point in the zone it is in
  _zone: number;      // the zone index it is in (-1: none)
  judge: Judge;       // the judges' 100-point reading of the run (ai/driftJudge.ts)
}

/**
 * A new score.
 * @returns the score
 */
export function newDriftScore(): DriftScore {
  return { points: 0, combo: 1, gapS: 0, slideS: 0, angleSum: 0, zoneHits: 0, _zoneBest: Infinity,
    _zone: -1, judge: newJudge() };
}

/** One step's reading of a car. */
export interface DriftReading {
  angle: number;       // rad, + into the bend (ai/driftControl.ts d)
  speedMs: number;
  along: number;       // m along the lap
  lateral: number;     // m off the road's middle, + toward the bend's inside
  lap: number;         // m, the lap's length
  spun: boolean;
  edgeM?: number;      // m the car's middle is past the road's edge (negative: on the road)
}

/**
 * Whether a lap distance is inside a zone, and how far into it.
 * @param event the event
 * @param along m
 * @param lap m
 * @returns the zone's index or -1
 */
function zoneAt(event: DriftEvent, along: number, lap: number): number {
  const zones = event.zones ?? [];
  for (let i = 0; i < zones.length; i++) {
    let rel = along - zones[i].at;
    rel -= Math.round(rel / lap) * lap;
    if (Math.abs(rel) <= zones[i].len / 2) return i;
  }
  return -1;
}

/**
 * Scores one step.
 * @param score the running score (changed)
 * @param event the event's ask
 * @param read the car now
 * @param dt the step, s
 * @param clipLateral m off the middle toward the inside the clip point lies at (the paint ring)
 */
export function scoreStep(score: DriftScore, event: DriftEvent, read: DriftReading, dt: number,
  clipLateral: number): void {
  const speedKmh = read.speedMs * 3.6;
  judgeStep(score.judge, event, read, dt, clipLateral);
  const sliding = read.angle > ANGLE_MIN && speedKmh > SPEED_MIN_KMH && !read.spun;
  if (read.spun) score.combo = 1;
  const zone = zoneAt(event, read.along, read.lap);
  if (zone !== score._zone) {
    if (score._zone >= 0 && score._zoneBest <= CLIP_M) score.zoneHits++;
    score._zone = zone;
    score._zoneBest = Infinity;
  }
  if (zone >= 0) score._zoneBest = Math.min(score._zoneBest, Math.abs(read.lateral - clipLateral));
  if (!sliding) {
    score.gapS += dt;
    if (score.gapS > LINK_GAP_S) score.combo = 1;
    return;
  }
  if (score.gapS > 0) {
    if (score.gapS <= LINK_GAP_S && score.slideS > 0) {
      score.combo = Math.min(COMBO_MAX, score.combo + COMBO_STEP);
    }
    score.gapS = 0;
  }
  const miss = Math.abs(read.lateral - clipLateral);
  const line = zone < 0 ? LINE_OUTSIDE : miss <= CLIP_M ? LINE_BEST
    : Math.max(LINE_FAR, 1 - (miss - CLIP_M) / (FAR_M - CLIP_M) * (1 - LINE_FAR));
  const angle = Math.min(ANGLE_MAX, read.angle);
  const rate = POINTS_PER_S * (angle / 1.05) * ((speedKmh - SPEED_MIN_KMH) / 100 + 0.5)
    * line * score.combo;
  score.points += rate * dt;
  score.slideS += dt;
  score.angleSum += read.angle * dt;
}
