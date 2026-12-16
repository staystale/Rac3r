// contactfault.ts - WHO CLOSED THE GAP in a car-to-car contact (?tcfault): each car of a closing
// contact notes how fast it was moving toward the other along the contact normal and how fast the
// other was moving toward it. The rule that reads them (isAtFault) is the one rule for every
// mission and for the learner's back-off. Speeds are the cars' centre velocities before the jolt.

// m/s: a car must be closing on the other at least this fast (3.6 km/h, a walking pace) to have
// made the contact; slower than that it was standing, creeping in its lane, or struck from behind
export const FAULT_OWN_MS = 1;

/** What a car noted of its latest closing contact (contact.ts writes, the readers clear). */
export interface FaultNoter {
  _cfOwn?: number;
  _cfOther?: number;
  _cfWith?: object | null;
}

/** A body the contact reads the fault of. */
interface FaultBody extends FaultNoter { vx: number; vy: number }

/**
 * Notes a closing contact on both cars (the harder contact of the step is the one kept).
 * @param first one car
 * @param second the other
 * @param nx the contact normal x, from the first car to the second
 * @param ny the contact normal y
 */
export function noteClosing(first: FaultBody, second: FaultBody, nx: number, ny: number): void {
  const firstToward = first.vx * nx + first.vy * ny;
  const secondToward = -(second.vx * nx + second.vy * ny);
  const strength = Math.max(0, firstToward) + Math.max(0, secondToward);
  const kept = (car: FaultBody) => (car._cfWith ? (car._cfOwn ?? 0) + (car._cfOther ?? 0) : -1);
  if (strength > kept(first)) {
    first._cfOwn = firstToward;
    first._cfOther = secondToward;
    first._cfWith = second;
  }
  if (strength > kept(second)) {
    second._cfOwn = secondToward;
    second._cfOther = firstToward;
    second._cfWith = first;
  }
}

/**
 * The rule: a car is at fault for a contact when it was closing on the other car at
 * FAULT_OWN_MS or more AND at least as fast as the other was closing on it (a tie is its fault).
 * @param own m/s the car moved toward the other along the contact normal
 * @param other m/s the other moved toward it
 * @returns true when the car made the contact
 */
export const isAtFault = (own: number, other: number): boolean =>
  own >= FAULT_OWN_MS && own >= other;

/**
 * Takes the car's noted contact off it.
 * @param body the car
 * @returns the other body and the two speeds, or null when none was noted
 */
export function takeFault(body: object): { other: object; own: number; far: number } | null {
  const car = body as FaultNoter, other = car._cfWith;
  if (!other) return null;
  const note = { other, own: car._cfOwn ?? 0, far: car._cfOther ?? 0 };
  car._cfWith = null;
  return note;
}
