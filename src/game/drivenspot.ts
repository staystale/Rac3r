// game/drivenspot.ts - THE RESET'S RECORD, ONLY WHERE THE CAR HAS DRIVEN (?resetdriven; owner
// 11-23: "the reset system gets confused ... if you somehow cut ahead without getting reset: it
// then places you on the new bit of track"; "resetting at the crossover places you on a different
// bit of track"). A reset goes back to the car's record of where it was last on the road (the
// player's shared.lastOnTrack, an AI car's _lastOn); it was set from wherever the car was on the
// road - after a cut, the bit it cut to; on a bridge, the road below. Now the record only moves by
// driving: it takes the car's place on the road only when that place is no further on round the
// lap than the car has driven since the record last moved (and DRIVEN_SLACK_M) - so after a cut
// it stays where the car left the road, catching up when the car comes round to it again - and
// the place is read at the car's own level (never the road below a bridge; none on a bridge or at
// a crossing on the ground, world/gradecross.ts: the record waits, the driving counted, and
// takes up past it).
import { lapAhead, notAheadOf } from './resetspot.ts';
import { queriesAt, querySubtrack } from '../world/tyrewall.ts';
import { inTrackUnderpass, queryLevelOf } from '../world/trackunder.ts';
import { onGround } from '../world/crossinggeo.ts';
import { atGradeCrossing } from '../world/gradecross.ts';
import { FIX } from '../core/fixes.ts';
import type { Level, Subtrack } from '../world/types.ts';

// m: how much further round the lap than the car has driven a place on the road may lie and still
// be taken (a car on the road's other side, the centre line's own bends)
const DRIVEN_SLACK_M = 8;
// ?resetfollow - THE RECORD FOLLOWS THE CAR ON THE ROAD. m: the most the car's place may move round
// the lap in one step and still be followed (a car moves under 1 m a step; more is the place
// jumping to another stretch of road); the slack on the place taken back on the road after a time
// off it (the race's own cut that is put back, game/order.ts CUT_RESET: a smaller cut passes); the
// road driven after which a held record takes the car's place again
const FOLLOW_STEP_M = 3, REJOIN_SLACK_M = 25, RELEASE_M = 100;

/**
 * A car's record: where it was last on the road it drove to, and what it has driven since; with
 * ?resetfollow its place on the road last step (null off it), whether the record is held (it did
 * not follow: a time off the road or a jump), and the road driven since it was held.
 */
export interface DrivenRecord { dist: number; off: number; sinceM: number; x: number; y: number;
  lastPlace?: number | null; held?: boolean; heldRoadM?: number;
  // (held: where the car came back on the road - its lap distance from the record and the m the
  // car had driven then - and the lap distance its place has moved on the road since)
  backAhead?: number; backSinceM?: number; backRunM?: number }

/** What the record is kept on. */
interface DrivenCar { x: number; y: number; crossing?: number; _driven?: DrivenRecord | null;
  _lastOn?: { dist: number; off: number } }

/**
 * The car's place on the road as the record reads it: at its own level, on the road (within half
 * its width), none on a bridge or tunnel off the lap or at a crossing on the ground.
 * @param level the level
 * @param sub its road
 * @param car the car
 * @returns its road distance and offset (+ the left), m, or null
 */
function placeOnRoad(level: Level, sub: Subtrack, car: DrivenCar) {
  if (!onGround(car) && !inTrackUnderpass(car)) return null;
  if (atGradeCrossing(level, car.x, car.y)) return null;
  const was = queriesAt(queryLevelOf(car));
  const hit = querySubtrack(sub, car.x, car.y);
  queriesAt(was);
  if (!(hit.dist <= sub.width / 2)) return null;
  return { dist: hit.trackDist, off: hit.side === 'left' ? hit.dist : -hit.dist };
}

/**
 * Steps a car's record: the distance it has driven counted, and its place on the road taken
 * when it lies no further on than that.
 * @param level the level
 * @param sub its road
 * @param car the car
 * @returns the record (null until the car is first on the road)
 */
export function stepDriven(level: Level, sub: Subtrack, car: DrivenCar): DrivenRecord | null {
  const rec = car._driven, place = placeOnRoad(level, sub, car);
  if (!rec) {
    if (place) car._driven = { ...place, sinceM: 0, x: car.x, y: car.y };
    if (place && FIX.resetfollow) car._driven!.lastPlace = place.dist;
    return car._driven ?? null;
  }
  const movedM = Math.hypot(car.x - rec.x, car.y - rec.y);
  rec.sinceM += movedM;
  rec.x = car.x;
  rec.y = car.y;
  if (FIX.resetfollow) return followDriven(sub, rec, place, movedM);
  if (!place) return rec;
  const ahead = lapAhead(sub, rec.dist, place.dist);
  if (ahead < 0 || ahead > rec.sinceM + DRIVEN_SLACK_M) return rec;
  rec.dist = place.dist;
  rec.off = place.off;
  rec.sinceM = 0;
  return rec;
}

/**
 * ?resetfollow: steps the record - it follows the car's place while the car stays on the road and
 * the place moves on smoothly; otherwise (back on the road after a time off it, or a jump) it is
 * held, and takes the place when that lies no further on than the car has driven plus the race's
 * cut slack, or once the car has driven RELEASE_M on the road since it was held.
 * @param sub its road
 * @param rec the record (its distance driven already counted)
 * @param place the car's place on the road now, or null
 * @param movedM m the car moved this step
 * @returns the record
 */
function followDriven(sub: Subtrack, rec: DrivenRecord,
  place: { dist: number; off: number } | null, movedM: number): DrivenRecord {
  const last = rec.lastPlace ?? null;
  rec.lastPlace = place ? place.dist : null;
  if (!place) {
    rec.held = true;
    rec.heldRoadM = 0;
    return rec;
  }
  const smooth = last !== null && Math.abs(lapAhead(sub, last, place.dist)) <= FOLLOW_STEP_M;
  if (!rec.held && !smooth) {
    rec.held = true;
    rec.heldRoadM = 0;
  }
  if (rec.held) {
    rec.heldRoadM = (rec.heldRoadM ?? 0) + movedM;
    noteBack(sub, rec, last, place.dist, smooth);
    const ahead = lapAhead(sub, rec.dist, place.dist);
    const near = ahead >= -FOLLOW_STEP_M && ahead <= rec.sinceM + REJOIN_SLACK_M;
    if (!near && (rec.heldRoadM < RELEASE_M || !cameBackNear(rec))) return rec;
  }
  rec.dist = place.dist;
  rec.off = place.off;
  rec.sinceM = 0;
  rec.held = false;
  rec.heldRoadM = 0;
  rec.backAhead = undefined;
  return rec;
}

/**
 * ?resetfollow, a held record: where the car came back on the road (its lap distance from the
 * record, the m it had driven then), and the lap distance its place has moved on smoothly since.
 * @param sub its road
 * @param rec the record
 * @param last its place last step, or null (off the road)
 * @param now its place now
 * @param smooth it moved on smoothly (no jump)
 */
function noteBack(sub: Subtrack, rec: DrivenRecord, last: number | null, now: number,
  smooth: boolean) {
  if (!smooth || rec.backAhead === undefined) {
    rec.backAhead = lapAhead(sub, rec.dist, now);
    rec.backSinceM = rec.sinceM;
    rec.backRunM = 0;
    return;
  }
  rec.backRunM = (rec.backRunM ?? 0) + lapAhead(sub, last!, now);
}

/**
 * ?resetfollow: whether a held record may take the car's place after RELEASE_M on the road - only
 * when the car came back on the road within what it had driven (either way round, + the cut
 * slack) of the record, as its place has moved since says. A place on a stretch it crossed to
 * without driving the lap between (MEASURED, tools/scratch/_resetahead.mjs: Moanaco's 1175 m, 13 m
 * from its 160 m and 1015 m further on, was taken after 100 m on it) never is: the record waits
 * for the car where it left the road (never ahead).
 * @param rec the record
 * @returns it may
 */
const cameBackNear = (rec: DrivenRecord) => Math.abs(rec.backAhead ?? Infinity)
  <= (rec.backSinceM ?? 0) + REJOIN_SLACK_M;

/**
 * Sets a car's record where it was put down (a reset, a put-back): driven from there
 * (?resetdriven; nothing without it).
 * @param car the car
 * @param dist its road distance, m
 * @param off its offset from the centre line, m
 */
export function restartDriven(car: DrivenCar, dist: number, off: number) {
  if (!FIX.resetdriven) return;
  car._driven = { dist, off, sinceM: 0, x: car.x, y: car.y };
  if (FIX.resetfollow) car._driven.lastPlace = dist;
}

/**
 * Steps a car's record and gives it as the car's last place on the road (?resetdriven; nothing
 * without it): game/order.ts progressOf, every car.
 * @param level the level
 * @param sub its road
 * @param car the car
 */
export function noteDriven(level: Level, sub: Subtrack, car: DrivenCar) {
  if (!FIX.resetdriven) return;
  const rec = stepDriven(level, sub, car);
  if (rec) car._lastOn = { dist: rec.dist, off: rec.off };
}

/**
 * A car's last place on the road read from its lap query (without ?resetdriven; with it the
 * record does: noteDriven).
 * @param car the car
 * @param dist its road distance, m
 * @param off its offset, m
 */
export function noteOnRoad(car: DrivenCar, dist: number, off: number) {
  if (!FIX.resetdriven) car._lastOn = { dist, off };
}

/**
 * Where a reset goes back from: the record, never ahead of the car. Without ?resetdriven (or no
 * driven record yet) game/resetspot.ts notAheadOf - the car's nearest place on the road when the
 * record is the short way round ahead of it, which after a cut of near half a lap is the bit it
 * cut to. With it the record only ever moved by driving, so it is never ahead of the car; the car's
 * own place (read at its level) is taken only when it lies behind the record by no more than the
 * car has driven since (it backed up, or slid back off it).
 * @param level the level
 * @param sub the road
 * @param rec the record
 * @param car the car
 * @returns road distance and offset, m
 */
export function drivenFrom(level: Level, sub: Subtrack, rec: { dist: number; off: number },
  car: DrivenCar): { dist: number; off: number } {
  const driven = car._driven;
  if (!FIX.resetdriven || !driven) return notAheadOf(sub, rec, car);
  const place = placeOnRoad(level, sub, car);
  if (!place) return rec;
  const back = lapAhead(sub, place.dist, rec.dist);
  return back > 0 && back <= driven.sinceM + DRIVEN_SLACK_M ? place : rec;
}
