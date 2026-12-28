// _carstlelayouts.mjs - the Carstle's three candidate tracks as DATA (plan pictures only, nothing is
// driven): the grounds' obstacles (m, y down), the lines, and what is measured on a line: its
// length, its corners, the room it leaves round every obstacle and a rough lap in a middling car.

/** Obstacles the line must stay clear of: [name, middle x, middle y, wide, high] in metres. */
// (from the scene's own data, world/levels/homes/carstle.ts: the moat's outer edges, the car yard's
// rows, the cage's gravel, the lorry bay's zone, the lake, and the lane out: it leaves the track at
// y 22 eastward and is kept clear from the east leg's outer edge on)
export const OBSTACLES = [
  ['the moat', 0, -30.5, 100, 75], ['the car yard', 0, 31.5, 69.6, 35],
  ['the tyre cage', -55.9, 26.2, 28, 20], ['the lorry bay', 53, 14.5, 33, 6.2],
  ['the lake', 60, -38, 17, 11], ['the keep', 0, -27, 30, 30], ['the lane out', 162, 22, 152, 6],
];
export const ROAD_HALF_M = 4.5;
import { TRACKS, trackLine } from '../../src/world/levels/homes/carstletracks.ts';

/** The road's own line (src/world/levels/homes/carstletracks.ts), a point every 2 m. */
export const spline = trackLine;

/**
 * What is measured on a line: length, corners (a run of bend tighter than 60 m radius turning at
 * least 25 degrees), a rough lap (limit 42 m/s, 9 m/s2 sideways, 5 m/s2 on the throttle, 9 m/s2
 * braking: a middling road car on good tyres) and the room left round every obstacle.
 * @param points the layout's control points
 * @returns the figures
 */
export function measure(points) {
  const gap = 2, line = trackLine(points), count = line.length;
  const heading = (i) => Math.atan2(line[(i + 1) % count][1] - line[i][1],
    line[(i + 1) % count][0] - line[i][0]);
  const turn = (i, span) => {
    let delta = heading((i + span) % count) - heading((i - span + count) % count);
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    return delta;
  };
  const span = 4, kappa = line.map((unused, i) => Math.abs(turn(i, span)) / (2 * span * gap));
  const top = kappa.map((value) => Math.min(42, Math.sqrt(9 / Math.max(value, 1e-6))));
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < count * 2; i++) {
    const at = i % count, next = (i + 1) % count;
    top[next] = Math.min(top[next], Math.sqrt(top[at] ** 2 + 2 * 5 * gap));
  }
  for (let i = count * 2; i > 0; i--) {
    const at = i % count, before = (i - 1 + count) % count;
    top[before] = Math.min(top[before], Math.sqrt(top[at] ** 2 + 2 * 9 * gap));
  }
  let lapS = 0;
  for (let i = 0; i < count; i++) lapS += gap / ((top[i] + top[(i + 1) % count]) / 2);
  let corners = 0, bend = 0, inside = false;
  for (let i = 0; i < count; i++) {
    if (kappa[i] > 1 / 60) {
      inside = true;
      bend += kappa[i] * gap;
    } else if (inside) {
      if (bend > 0.44) corners++;
      inside = false;
      bend = 0;
    }
  }
  const room = OBSTACLES.map(([name, x, y, wide, high]) => {
    let nearest = 1e9;
    for (const [px, py] of line) {
      const dx = Math.max(Math.abs(px - x) - wide / 2, 0), dy = Math.max(Math.abs(py - y) - high / 2, 0);
      nearest = Math.min(nearest, Math.hypot(dx, dy) - ROAD_HALF_M);
    }
    return [name, nearest];
  });
  return { line, lengthM: count * gap, lapS, corners, room };
}

// A: all of it outside the moat, fast and flowing
export const LAYOUT_A = { key: 'A', name: 'A ' + TRACKS.a.name, start: TRACKS.a.start,
  points: TRACKS.a.points,
  names: [[172, 62, 'FAST SWEEP RIGHT'], [92, -176, 'HAIRPIN'], [118, -112, 'ESSE ONE'],
    [-130, -126, 'ESSE TWO'], [-176, -20, 'LONG LEFT'], [-7, 83, 'CHICANE BY THE GATE']],
  notes: ['THE LINE NEVER CROSSES THE MOAT; THE CAR YARD IS INSIDE IT'] };

// B: through the castle: in by a north bridge, round the west of the keep, out by a west bridge,
// with an esse of A's on the outer north side
export const LAYOUT_B = { key: 'B', name: 'B ' + TRACKS.b.name, start: TRACKS.b.start,
  points: TRACKS.b.points,
  names: [[172, 46, 'FAST SWEEP'], [96, -142, 'NORTH ESSE'], [-6, -94, 'NORTH BRIDGE'],
    [-29, -30, 'ROUND THE KEEP'], [-64, -6, 'WEST BRIDGE'], [-192, 22, 'HAIRPIN']],
  notes: ['THE DRAWBRIDGE AND GATEHOUSE STAY FOR CARS ONLY'] };

// C: short and tight, close round the moat, no crossing
export const LAYOUT_C = { key: 'C', name: 'C ' + TRACKS.c.name, start: TRACKS.c.start,
  points: TRACKS.c.points,
  names: [[72, -66, 'TIGHT RIGHT BY THE MOAT'], [-10, -78, 'ALONG THE MOAT'], [-72, -100, 'HAIRPIN ONE'],
    [52, -120, 'HAIRPIN TWO'], [-88, -116, 'BACK AROUND'], [-30, 60, 'SOUTH ESSE']],
  notes: ['NO CROSSING: AN OVERPASS NEEDS ABOUT 100 M OF STRAIGHT, THE GROUNDS ARE TOO SMALL'] };

export const LAYOUTS = [LAYOUT_A, LAYOUT_B, LAYOUT_C];

/** @returns the way round on the page (y down): the sign of the area the line encloses */
export function directionOf(line) {
  let area = 0;
  line.forEach(([x, y], i) => {
    const [nx, ny] = line[(i + 1) % line.length];
    area += x * ny - nx * y;
  });
  return area > 0 ? 'CLOCKWISE' : 'ANTICLOCKWISE';
}
