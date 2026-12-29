// opening.mjs - the OPENING of a race for tools/aifieldcheck.mjs (OPENING=1): the first lap up to the
// exit of the second real corner. Per car: the time it takes to that exit against the same car and
// driver alone from the same grid place, the incidents on the way (by where they happened), the
// places held at the first corner's exit, the second's, and at the end of lap 1.
// A REAL CORNER here: the road's heading turns at least MIN_TURN_RAD along a stretch whose radius
// is under CORNER_RADIUS_M (a kink taken flat is not one); stretches within JOIN_M of each other
// are one corner, whatever the side (a chicane is one).
import { PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';

const SAMPLE_M = 3, CORNER_RADIUS_M = 150, MIN_TURN_RAD = 0.6, JOIN_M = 40;
const SOLO_CAP_S = 150, TOUCH_GAP_S = 1;

const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

/**
 * The corners after the start line, in order.
 * @param lab the lab module (onTrack)
 * @param sub the subtrack
 * @param lineDist the road distance to scan from (the spawn)
 * @returns the corners: start and end m after the line, the turn in radians
 */
export function findCorners(lab, sub, lineDist) {
  const total = sub.totalDist, runs = [];
  let open = null;
  for (let at = 0; at < total; at += SAMPLE_M) {
    const here = lab.onTrack(sub, (lineDist + at) % total, 0, {}).rot;
    const next = lab.onTrack(sub, (lineDist + at + SAMPLE_M) % total, 0, {}).rot;
    const turn = wrap(next - here);
    if (Math.abs(turn) / SAMPLE_M > 1 / CORNER_RADIUS_M) {
      if (open && at - open.end <= JOIN_M) { open.end = at + SAMPLE_M; open.turn += Math.abs(turn); }
      else { open = { start: at, end: at + SAMPLE_M, turn: Math.abs(turn) }; runs.push(open); }
    }
  }
  return runs.filter((run) => run.turn >= MIN_TURN_RAD);
}

/** The zone of a road distance after the line: 0 the run to corner 1, 1 corner 1, 2 to corner 2's exit, 3 past. */
const zoneOf = (corners, prog) => (prog < corners[0].start ? 0 : prog < corners[0].end ? 1
  : prog < corners[1].end ? 2 : 3);

/**
 * One car and its driver alone from its own grid place, to the second corner's exit.
 * @param make builds the entry for a grid place
 * @param place the grid place
 * @param lab the lab module
 * @param step the vehicle step
 * @param exitDist the road distance after the line that ends the opening
 * @returns the seconds taken, or null if it never got there
 */
function soloTime(make, place, lab, step, exitDist) {
  const entry = make(place), car = entry.car, total = lab.LEVEL.subtrack.totalDist;
  let last = null, prog = 0, seconds = 0;
  while (seconds < SOLO_CAP_S) {
    lab.barrierClamp(car);
    lab.solidClamp(car);
    lab.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, entry.drv.drive(car, PHYSICS_STEP_SECONDS, { cars: [], lap: 1, laps: 1 }),
      PHYSICS_STEP_SECONDS);
    seconds += PHYSICS_STEP_SECONDS;
    const q = lab.querySubtrack(lab.LEVEL.subtrack, car.x, car.y);
    let rel = q.trackDist;
    if (rel < -total / 2) rel += total;
    if (rel > total / 2) rel -= total;
    if (last !== null) {
      let delta = rel - last;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;
      prog += delta;
    } else prog = rel;
    last = rel;
    if (prog >= exitDist) return seconds;
  }
  return null;
}

/**
 * The opening's recorder.
 * @param ctx lab, startDist (the spawn road distance), field, make (entry builder), step, rankOf (rank name of a slot)
 * @returns the recorder: tick, note, contact, report
 */
export function makeOpening(ctx) {
  const { lab, field } = ctx, total = lab.LEVEL.subtrack.totalDist;
  // (road distances here are the field's progress: 0 at the lap line, the grid just before it)
  const offset = ctx.startDist > total / 2 ? ctx.startDist - total : ctx.startDist;
  const corners = findCorners(lab, lab.LEVEL.subtrack, ctx.startDist).map((corner) => ({
    ...corner, start: corner.start + offset, end: corner.end + offset }));
  if (corners.length < 2) throw new Error('fewer than two real corners: ' + corners.length);
  const exitDist = corners[1].end;
  const solo = field.map((entry, place) => soloTime(ctx.make, place, lab, ctx.step, exitDist));
  const rows = field.map((entry, place) => ({ place, solo: solo[place], x1: null, x2: null, end: null,
    dmg: 0, spin: [0, 0, 0, 0], off: [0, 0, 0, 0], hit: [0, 0, 0, 0], touch: [0, 0, 0, 0],
    reset: [0, 0, 0, 0], stopped: 0, stopSince: null, stoppedNow: false }));
  const pairs = [], lastTouch = new Map();
  let now = 0;
  const zone = (index) => (field[index].prog == null ? 0 : zoneOf(corners, field[index].prog));
  return {
    corners, exitDist,
    /** An incident of a kind for a car, counted in the zone it is in. */
    note(index, kind) { rows[index][kind][zone(index)]++; },
    /** A new touch of two cars, counted in the zone of the one further back. */
    contact(first, second, big) {
      // (a pair rubbing on and off counts once a second: the touches of the race, not its flicker)
      const key = first * 100 + second, before = lastTouch.get(key) ?? -9;
      lastTouch.set(key, now);
      if (now - before < TOUCH_GAP_S) return;
      const back = Math.min(zone(first), zone(second)), kind = big ? 'hit' : 'touch';
      if (back < 3) pairs.push({ rear: (field[first].prog ?? 0) <= (field[second].prog ?? 0) ? first : second, front: (field[first].prog ?? 0) <= (field[second].prog ?? 0) ? second : first, big, zone: back });
      rows[first][kind][back]++;
      rows[second][kind][back]++;
    },
    /** Once a step: the times the exits are passed, cars standing still, the lap-1 order. */
    tick(time) {
      now = time;
      field.forEach((entry, index) => {
        const row = rows[index], prog = entry.prog;
        if (prog == null) return;
        if (row.x1 === null && prog >= corners[0].end) row.x1 = time;
        if (row.x2 === null && prog >= exitDist) { row.x2 = time; row.dmg = entry.car.dmgBill || 0; }
        if (row.end === null && prog >= total) row.end = time;
        const speed = Math.hypot(entry.car.vx, entry.car.vy);
        if (prog < exitDist && time > 3 && speed < 1.5) {
          row.stopSince ??= time;
          if (time - row.stopSince > 1.5 && !row.stoppedNow) { row.stoppedNow = true; row.stopped++; }
        } else { row.stopSince = null; row.stoppedNow = false; }
      });
    },
    /** The order by progress now, one place per car, 0 = leader. */
    order() {
      return field.map((entry, index) => [entry.prog ?? -1e9, index]).sort((a, b) => b[0] - a[0])
        .map((pair) => pair[1]);
    },
    /** The finished report: the field's rows. */
    report(lead1Order) {
      const exitOrder = rows.map((row, index) => [row.x1 ?? 1e9, index]).sort((a, b) => a[0] - b[0])
        .map((pair) => pair[1]);
      const x2Order = rows.map((row, index) => [row.x2 ?? 1e9, index]).sort((a, b) => a[0] - b[0])
        .map((pair) => pair[1]);
      return { corners, exitDist, rows, pairs, exitOrder, x2Order, lead1Order };
    },
  };
}
