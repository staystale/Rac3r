// physics/touchfrom.ts - WHO RAN INTO WHOM (?fairtouch; coordinator's brief 12-27, for the owner's
// yes): each blow between two cars is noted on both, by what the other did at that moment: it came
// from behind (its nose no further forward than this car's middle, and faster the way this car
// points) or not. The ARDS lap (missions/engine.ts) lets a hit go that the other car made so.

/** A car as the note reads it, and the blows noted on it since they were last taken. */
export interface TouchedCar {
  x: number; y: number; vx: number; vy: number; heading: number;
  spec: { len: number };
  _touchFrom?: { fromBehind: number; other: number };
}

/**
 * Whether the other car came from behind: its nose no further forward than this car's middle, and
 * its speed along this car's heading the higher.
 * @param car the car that was touched
 * @param other the other car
 * @returns it did
 */
export function cameFromBehind(car: TouchedCar, other: TouchedCar): boolean {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading),
    ahead = (other.x - car.x) * cosH + (other.y - car.y) * sinH,
    faster = (other.vx - car.vx) * cosH + (other.vy - car.vy) * sinH;
  return ahead <= -other.spec.len / 2 && faster > 0;
}

/**
 * Notes a blow on one car, before it changes either car's speed.
 * @param car the car
 * @param other what it touched
 */
function noteOn(car: TouchedCar, other: TouchedCar): void {
  const note = car._touchFrom ??= { fromBehind: 0, other: 0 };
  note[cameFromBehind(car, other) ? 'fromBehind' : 'other']++;
}

/**
 * Notes a blow on both its cars, before it changes their speeds.
 * @param first one car
 * @param second the other
 */
export function noteBlow(first: TouchedCar, second: TouchedCar): void {
  noteOn(first, second);
  noteOn(second, first);
}

/**
 * The blows a car took since this was last asked, taken off it.
 * @param car the car
 * @returns there were some, and every one came from behind
 */
export function takeOnlyFromBehind(car: TouchedCar): boolean {
  const note = car._touchFrom;
  if (!note) return false;
  car._touchFrom = undefined;
  return note.fromBehind > 0 && note.other === 0;
}
