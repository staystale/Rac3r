// physics/touchfrom.ts - WHO RAN INTO WHOM (?fairtouch; coordinator's brief 12-27, for the owner's
// yes): each touch between two cars is noted on both, with their speeds where they met; whose it
// was is read later against the road's direction (missions/theirhit.ts). The ARDS lap
// (missions/engine.ts) lets a hit go that the other car made. Two cars that stay together make one
// touch: it is called once, until they have been apart for APART_S.

// s apart before two cars touching again is a new touch
const APART_S = 1;

/** A car as the note reads it. */
export interface TouchedCar { x: number; y: number; _touches?: Touch[] }

/** One touch as a car had it: the other car, the way to it (unit), both cars' m/s there; no blow
 * when they still overlap but are already parting. */
export interface Touch {
  other: TouchedCar; toX: number; toY: number;
  myVx: number; myVy: number; itsVx: number; itsVy: number; isBlow: boolean;
}

/** The touches called so far: whose each was, and when the two cars last touched. */
export type TouchCalls = Map<TouchedCar, { isTheirs: boolean; at: number }>;

/**
 * Notes a touch on both its cars, before it changes their speeds (closing: it is a blow).
 * @param first one car
 * @param second the other
 * @param meet the way from the first to the second (unit), and each car's m/s where they met
 */
export function noteTouchOf(first: TouchedCar, second: TouchedCar, meet: { nx: number; ny: number;
  vax: number; vay: number; vbx: number; vby: number }): void {
  const { nx, ny, vax, vay, vbx, vby } = meet,
    isBlow = (vbx - vax) * nx + (vby - vay) * ny < 0;
  (first._touches ??= []).push({ other: second, toX: nx, toY: ny,
    myVx: vax, myVy: vay, itsVx: vbx, itsVy: vby, isBlow });
  (second._touches ??= []).push({ other: first, toX: -nx, toY: -ny,
    myVx: vbx, myVy: vby, itsVx: vax, itsVy: vay, isBlow });
}

/**
 * Whether the other car made a touch. The speed they closed at is split: along the road it is the
 * faster car's, across the road each car's own. Mine, too, when I was moving across at it faster
 * than it was coming (turned in across its nose, the blow itself still lands from behind).
 * @param car my car
 * @param touch the touch
 * @param roadH the road's direction there, rad (either way round)
 * @returns it did
 */
export function isTheirTouch(car: TouchedCar, touch: Touch, roadH: number): boolean {
  const { other, toX, toY, myVx, myVy, itsVx, itsVy } = touch;
  const alongX = Math.cos(roadH), alongY = Math.sin(roadH);
  const across = (x: number, y: number) => -x * alongY + y * alongX,
    along = (x: number, y: number) => x * alongX + y * alongY;
  const gain = along(myVx - itsVx, myVy - itsVy), way = along(toX, toY), side = across(toX, toY);
  const isFaster = Math.abs(along(myVx, myVy)) > Math.abs(along(itsVx, itsVy)),
    closing = Math.max(0, gain * way);
  const mine = Math.max(0, across(myVx, myVy) * side) + (isFaster ? closing : 0),
    its = Math.max(0, -across(itsVx, itsVy) * side) + (isFaster ? 0 : closing);
  if (its <= mine) return false;
  const toIt = Math.sign(across(other.x - car.x, other.y - car.y));
  const turnedIn = Math.max(0, across(myVx, myVy) * toIt),
    cameOver = Math.max(0, -across(itsVx, itsVy) * toIt);
  return turnedIn <= Math.abs(gain) + cameOver;
}

/**
 * Takes the touches a car had since this was last asked and says whether the other cars made them
 * all. A touch with a car it touched less than APART_S ago keeps that touch's call.
 * @param car the car
 * @param calls the touches called so far (kept up to date here)
 * @param now s, any clock that runs on
 * @param roadH the road's direction, rad
 * @returns there were some, and every one was the other car's
 */
export function takeTheirTouches(car: TouchedCar, calls: TouchCalls, now: number,
  roadH: number): boolean {
  const touches = car._touches;
  if (!touches?.length) return false;
  car._touches = undefined;
  let isAllTheirs = true, called = 0;
  for (const touch of touches) {
    const known = calls.get(touch.other), isSame = !!known && now - known.at < APART_S;
    if (!isSame && !touch.isBlow) continue;
    const isTheirs = isSame ? known.isTheirs : isTheirTouch(car, touch, roadH);
    calls.set(touch.other, { isTheirs, at: now });
    isAllTheirs &&= isTheirs;
    called++;
  }
  return called > 0 && isAllTheirs;
}
