// fw-aplap.mjs - the Albert Park lap as a resampled line (real m, game frame) and its corners.
// Shared by fw-apextras.mjs; run alone it prints the corners.
//   node tools/scratch/fw-aplap.mjs
import { ALBERTPARK_VENUE as DATA } from '../../src/world/levels/venues/albertpark.ts';

export const ORIGIN = [-37.8497, 144.9690];
export const STEP_M = 4;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
/** game real m -> [lat, lon] */
export const toLatLon = ([x, y]) => [+(ORIGIN[0] - y / mLat).toFixed(7), +(ORIGIN[1] + x / mLon).toFixed(7)];

/** The lap's centre line, one point every STEP_M, in driving order from the pit straight's start. */
export function lapLine() {
  const raw = [];
  for (const [name, dir] of DATA.layouts.gp) {
    const pts = DATA.pieces.find((piece) => piece.name === name).pts;
    for (const point of dir > 0 ? pts : pts.slice().reverse()) {
      const last = raw.at(-1);
      if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 0.5) raw.push(point);
    }
  }
  const line = [raw[0]];
  let carry = 0;
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = raw[i - 1];
    const [bx, by] = raw[i];
    const length = Math.hypot(bx - ax, by - ay);
    let at = STEP_M - carry;
    for (; at <= length; at += STEP_M) line.push([ax + (bx - ax) * at / length, ay + (by - ay) * at / length]);
    carry = length - (at - STEP_M);
  }
  return line;
}

/** Heading change in radians (positive = clockwise on screen) over `span` samples each side. */
export function turnAt(line, index, span) {
  const count = line.length;
  const heading = (j) => {
    const a = line[(j + count) % count];
    const b = line[(j + 1 + count) % count];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  let delta = heading(index + span) - heading(index - span);
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  return delta;
}

/** Corners: runs of samples where the heading turns faster than MIN_RATE rad per 20 m. */
export function findCorners(line) {
  const MIN_RATE = 0.14;
  const spanSamples = 5;
  const corners = [];
  let run = null;
  for (let i = 0; i < line.length; i++) {
    const rate = turnAt(line, i, spanSamples) / (2 * spanSamples * STEP_M / 20);
    if (Math.abs(rate) >= MIN_RATE) {
      if (run && Math.sign(rate) === run.sign) run.end = i;
      else {
        if (run) corners.push(run);
        run = { start: i, end: i, sign: Math.sign(rate) };
      }
    } else if (run && i - run.end > 6) {
      corners.push(run);
      run = null;
    }
  }
  if (run) corners.push(run);
  return corners.map((corner) => ({ ...corner, turn: turnAt(line, (corner.start + corner.end) >> 1,
    (corner.end - corner.start) >> 1) }));
}

if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const line = lapLine();
  console.log('lap', line.length * STEP_M, 'real m');
  for (const corner of findCorners(line)) {
    const mid = line[(corner.start + corner.end) >> 1];
    console.log(`s ${corner.start * STEP_M}-${corner.end * STEP_M}`, corner.sign > 0 ? 'right' : 'left',
      `${(Math.abs(corner.turn) * 180 / Math.PI).toFixed(0)} deg`, mid.map(Math.round).join(','));
  }
}
