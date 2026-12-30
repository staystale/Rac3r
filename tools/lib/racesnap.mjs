// racesnap.mjs - a car's and a driver's state as plain data, and back, for the section and replay
// tools (tools/lib/sectionrace.mjs). Numbers that are not finite are kept as {"$n": "NaN"} so the
// JSON file holds them; functions, other objects' references (path, cars) and class instances are
// left out: they are rebuilt by the new car and driver the state is put on.

// car fields that point at the world or are made again every step
const CAR_SKIP = new Set(['_p', 'wheelSurf', 'surface', 'trailer', 'streamers']);
// driver state fields that point at other objects (a path, a car) or hold per-pair memory
const DRV_SKIP = new Set(['path', 'atk', 'cover', 'leadCar', 'sights', 'seenV', 'steerHold', 'mist',
  'quick', 'view', 'stopCar', 'oncomingCar', 'stopClear']);
const MAX_DEPTH = 6;

/**
 * A value as plain data.
 * @param value anything
 * @param skip the object keys to leave out
 * @param depth how deep we are
 * @returns the plain copy, or undefined for what cannot be kept
 */
export function snapValue(value, skip = new Set(), depth = 0) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : { $n: String(value) };
  if (typeof value !== 'object' || depth > MAX_DEPTH) return undefined;
  if (Array.isArray(value)) return value.map((each) => snapValue(each, skip, depth + 1) ?? null);
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return undefined;
  const out = {};
  for (const [key, each] of Object.entries(value)) {
    if (skip.has(key) || typeof each === 'function') continue;
    const kept = snapValue(each, skip, depth + 1);
    if (kept !== undefined) out[key] = kept;
  }
  return out;
}

const isPlain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && value.$n === undefined;

/**
 * Plain data back to a value.
 * @param value what snapValue made
 * @returns a fresh copy
 */
function unsnap(value) {
  if (value && typeof value === 'object') {
    if (value.$n !== undefined) return Number(value.$n);
    if (Array.isArray(value)) return value.map(unsnap);
    const out = {};
    for (const [key, each] of Object.entries(value)) out[key] = unsnap(each);
    return out;
  }
  return value;
}

/** @returns a fresh value from plain data (what snapValue made) */
export const fromSnap = (snap) => unsnap(snap);

/**
 * Puts plain data onto an object, in place: plain objects merge, everything else is replaced.
 * @param target the object
 * @param snap the plain data
 */
export function deepAssign(target, snap) {
  for (const [key, each] of Object.entries(snap)) {
    if (isPlain(each) && isPlain(target[key])) deepAssign(target[key], each);
    else target[key] = unsnap(each);
  }
}

/** @returns a car's state as plain data (its spec's numbers too: wear changes them) */
export const carState = (car) => snapValue(car, CAR_SKIP);
/** @returns a driver's state as plain data, without the references to other objects */
export const driverState = (drv) => snapValue(drv.state, DRV_SKIP);

/**
 * A car put back to a recorded state.
 * @param car the car (a fresh one of the same model)
 * @param snap its carState
 */
export function putCarState(car, snap) {
  const { spec, spec0, mods, ...rest } = snap;
  deepAssign(car, rest);
  if (spec) deepAssign(car.spec, spec);
  if (spec0 && car.spec0) deepAssign(car.spec0, spec0);
  if (mods) deepAssign(car.mods, mods);
}

/**
 * A driver put back to a recorded state (the numbers and flags; the references it rebuilds).
 * @param drv the driver (a fresh one with the same traits)
 * @param snap its driverState
 * @param keepPlace also its place on the line (a replay; a section finds it again)
 */
export function putDriverState(drv, snap, keepPlace = false) {
  const { i, ...rest } = snap;
  deepAssign(drv.state, keepPlace ? snap : rest);
}
