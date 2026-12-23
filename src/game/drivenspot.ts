// game/drivenspot.ts - THE RESET'S RECORD, ONLY WHERE THE CAR HAS DRIVEN (owner
// 11-23: "the reset system gets confused ... if you somehow cut ahead without getting reset: it
// then places you on the new bit of track"; "resetting at the crossover places you on a different
// bit of track"). A reset goes back to the car's record of where it was last on the road (the
// player's shared.lastOnTrack, an AI car's _lastOn); it was set from wherever the car was on the
// road - after a cut, the bit it cut to; on a bridge, the road below. Now the record only moves by
// driving: it follows the car's place while the car stays on the road; after a time off it (a cut)
// it is held where the car left the road, taking the place again only when that lies within what
// the car has driven (followDriven) - and the place is read at the car's own level (never the road
// below a bridge; none on a bridge or at a crossing on the ground, world/gradecross.ts: the record
// waits, the driving counted, and takes up past it).
import { lapAhead, notAheadOf } from './resetspot.ts';
import { queriesAt, querySubtrack } from '../world/tyrewall.ts';
import { inTrackUnderpass, queryLevelOf } from '../world/trackunder.ts';
import { onGround } from '../world/crossinggeo.ts';
import { atGradeCrossing } from '../world/gradecross.ts';
import { FIX } from '../core/fixes.ts';
import type { Level, Subtrack } from '../world/types.ts';

// m: how much further behind the record than the car has driven its own place may lie and still be
// taken by a reset (drivenFrom: a car on the road's other side, the centre line's own bends)
const DRIVEN_SLACK_M = 8;
// THE RECORD FOLLOWS THE CAR ON THE ROAD. m: the most the car's place may move round
// the lap in one step and still be followed (a car moves under 1 m a step; more is the place
// jumping to another stretch of road); the slack on the place taken back on the road after a time
// off it (the race's own cut that is put back, game/order.ts CUT_RESET: a smaller cut passes); the
// road driven after which a held record takes the car's place again
const FOLLOW_STEP_M = 3, REJOIN_SLACK_M = 25, RELEASE_M = 100;
// ?resetrejoin: the road driven since coming back on it (a brush across a verge resets the count)
// after which a held record follows the car again, wherever it rejoined
const REJOIN_CONFIRM_M = 25;

/**
 * A car's record: where it was last on the road it drove to, and what it has driven since; its
 * place on the road last step (null off it), whether the record is held (it did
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
 * Steps a car's record: the distance it has driven counted, and its place on the road followed
 * (followDriven).
 * @param level the level
 * @param sub its road
 * @param car the car
 * @returns the record (null until the car is first on the road)
 */
export function stepDriven(level: Level, sub: Subtrack, car: DrivenCar): DrivenRecord | null {
  const rec = car._driven, place = placeOnRoad(level, sub, car);
  if (!rec) {
    if (place) car._driven = { ...place, sinceM: 0, x: car.x, y: car.y, lastPlace: place.dist };
    return car._driven ?? null;
  }
  const movedM = Math.hypot(car.x - rec.x, car.y - rec.y);
  rec.sinceM += movedM;
  rec.x = car.x;
  rec.y = car.y;
  return followDriven(sub, rec, place, movedM);
}

/**
 * Steps the record - it follows the car's place while the car stays on the road and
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
    if (!near && !isReleased(rec)) return rec;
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
 * Whether a held record that does not lie near the car's place is let go: ?resetrejoin, once
 * the car has driven REJOIN_CONFIRM_M of road since it came back on it; else after RELEASE_M of
 * road, and only if it came back near the record.
 * @param rec the held record
 * @returns true when the record takes the car's place
 */
const isReleased = (rec: DrivenRecord): boolean => (FIX.resetrejoin
  ? (rec.heldRoadM ?? 0) >= REJOIN_CONFIRM_M
  : (rec.heldRoadM ?? 0) >= RELEASE_M && cameBackNear(rec));

/**
 * A held record: where the car came back on the road (its lap distance from the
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
 * Whether a held record may take the car's place after RELEASE_M on the road - only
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
 * Sets a car's record where it was put down (a reset, a put-back): driven from there.
 * @param car the car
 * @param dist its road distance, m
 * @param off its offset from the centre line, m
 */
export function restartDriven(car: DrivenCar, dist: number, off: number) {
  car._driven = { dist, off, sinceM: 0, x: car.x, y: car.y, lastPlace: dist };
}

/**
 * Steps a car's record and gives it as the car's last place on the road: game/order.ts
 * progressOf, every car.
 * @param level the level
 * @param sub its road
 * @param car the car
 */
export function noteDriven(level: Level, sub: Subtrack, car: DrivenCar) {
  const rec = stepDriven(level, sub, car);
  if (rec) car._lastOn = { dist: rec.dist, off: rec.off };
}

/**
 * Where a reset goes back from: the record, never ahead of the car. With no driven record yet,
 * game/resetspot.ts notAheadOf. The record only ever moved by driving, so it is never ahead of
 * the car; the car's own place (read at its level) is taken only when it lies behind the record
 * by no more than the car has driven since (it backed up, or slid back off it).
 * @param level the level
 * @param sub the road
 * @param rec the record
 * @param car the car
 * @returns road distance and offset, m
 */
export function drivenFrom(level: Level, sub: Subtrack, rec: { dist: number; off: number },
  car: DrivenCar): { dist: number; off: number } {
  const driven = car._driven;
  if (!driven) return notAheadOf(sub, rec, car);
  const place = placeOnRoad(level, sub, car);
  if (!place) return rec;
  const back = lapAhead(sub, place.dist, rec.dist);
  return back > 0 && back <= driven.sinceM + DRIVEN_SLACK_M ? place : rec;
}
