// world/levels/tcsigns.ts - THE TEST CENTRE'S SIGNS AND STREET LIGHTS (testcentre.ts): the board
// props (a name, a speed, STOP, GIVE WAY, a car park's P), the street lights along the roads, and
// the chevrons on the roundabouts' islands. Each is a place and a word.
import { keepBoard } from '../../sponsorboards.ts';
import type { Entry } from './tcarms.ts';
import { CENTRE_ROUND, RING_EAST, RING_BOTTOM, RING_TOP, RING_WEST, RING_ROUNDABOUTS, ROAD_M }
  from './tcroads.ts';
import type { Point, Prop, Subtrack } from '../types.ts';

/** A sign: a place, its words, its width, and whether it is an information (blue) sign. */
type SignSpec = [number, number, string, number, boolean];

// the signs: x, y, words, board width m, blue; each stands 3 m or more off the road's edge, a
// STOP on the left of the driver who reads it
const SIGNS: SignSpec[] = [
  [-70, -173, 'TEST CENTRE', 9, true], [-85, -156, '30', 2, false], [120, -156, '30', 2, false],
  [-112, -75, 'CAR PARK A', 7, true], [60, -153, 'CAR PARK B', 7, true],
  [190, -108, 'SHOP PARKING', 8, true], [30, 50, 'PARK STREET', 8, true],
  [-90, 28, 'SKID PAN', 6, false], [55, 76, 'CONES', 5, false],
  [57, -12, 'HILL START 1 IN 12', 11, false], [-52, -9, 'ZEBRA', 4, false],
  [-108, -152, 'STOP', 3.2, false], [-143, -11, 'STOP', 3.2, false], [12, -128, 'STOP', 3.2, false],
  [190, -98, 'STOP', 3.2, false], [10, 72, 'STOP', 3.2, false], [190, 52, 'STOP', 3.2, false],
  [-248, -40, 'OAK CLOSE', 6, true], [218, 30, 'SLIP ROAD', 6, true],
  [225, 120, 'DUAL CARRIAGEWAY', 12, true],
];

// m: a give-way board stands this far from an entry's line along the road, and off its edge
const GIVE_WAY_BACK_M = 6, GIVE_WAY_BOARD_M = 5.2, GIVE_WAY_OFF_M = 3.2;

/**
 * The boards: the named signs, and a GIVE WAY on the left of every roundabout entry.
 * @param entries the roundabout entries (tcarms.ts)
 * @returns the boards
 */
export function signProps(entries: Entry[]): Prop[] {
  const out: Prop[] = SIGNS.map(([x, y, label, signW, blue]) => {
    const board: Prop = { kind: 'board', x, y, label, signW, ...(blue ? { blue: true } : {}) };
    // (a long instruction board is the test centre's own, kept under ?stagesigns)
    return signW >= 10 && !blue ? keepBoard(board) : board;
  });
  for (const entry of entries) {
    const awayX = entry.at[0] - entry.centre[0], awayY = entry.at[1] - entry.centre[1];
    const span = Math.hypot(awayX, awayY) || 1;
    const side = entry.roadM / 2 + GIVE_WAY_OFF_M, back = GIVE_WAY_BACK_M;
    // beside the road, back from the line, on the left of a driver coming in
    out.push({ kind: 'board', label: 'GIVE WAY', signW: GIVE_WAY_BOARD_M,
      x: entry.at[0] + (awayX * back - awayY * side) / span,
      y: entry.at[1] + (awayY * back + awayX * side) / span });
  }
  return out;
}

// m: street lights 7 m off the ring, a gap of 55 m, and well clear of the roundabouts
const RING_LAMP_OFF_M = 7, RING_LAMP_GAP_M = 55, ROUNDABOUT_CLEAR_M = 34;
const SIDE_LAMP_OFF_M = 7;

/** A street light at a place, its arm toward a point. */
const lampAt = (x: number, y: number, toward: Point): Prop =>
  ({ kind: 'streetlight', x, y, rot: Math.atan2(toward[1] - y, toward[0] - x) });

/**
 * The street lights: along the ring (outside), down the spine and the cross road (alternating
 * sides), and by the car parks and streets.
 * @param ring the ring's subtrack
 * @returns the lamps
 */
export function streetLamps(ring: Subtrack): Prop[] {
  const out: Prop[] = [];
  let since = RING_LAMP_GAP_M;
  for (let i = 1; i < ring.pts.length; i++) {
    since += ring.pts[i].dist - ring.pts[i - 1].dist;
    const point = ring.pts[i];
    const nearRound = RING_ROUNDABOUTS.some((round) =>
      Math.hypot(point.x - round.at[0], point.y - round.at[1])
        < round.radiusM + ROUNDABOUT_CLEAR_M);
    if (since < RING_LAMP_GAP_M || nearRound) continue;
    since = 0;
    out.push(lampAt(point.x - point.nx * RING_LAMP_OFF_M, point.y - point.ny * RING_LAMP_OFF_M,
      [point.x, point.y]));
  }
  const half = ROAD_M / 2 + 3;
  for (let step = 0, y = -130; y <= 130; y += 40, step++) {
    if (Math.abs(y) < CENTRE_ROUND.radiusM + 14) continue;
    const side = step % 2 ? half : -half;
    out.push(lampAt(side, y, [0, y]));
  }
  for (let step = 0, x = -170; x <= 170; x += 40, step++) {
    if (Math.abs(x) < CENTRE_ROUND.radiusM + 14 || Math.abs(x + 60) < 8) continue;
    const side = step % 2 ? half : -half;
    out.push(lampAt(x, side, [x, 0]));
  }
  const lots: Point[] = [[-130, -73], [-100, -73], [-76, -73], [30, -149], [55, -149], [80, -149],
    [108, -123], [140, -123], [172, -123], [30, 50], [70, 50], [110, 50], [150, 50], [-110, 40],
    [-247.5, 10], [-247.5, 50], [-247.5, 90], [-247.5, 130], [-93, -125]];
  for (const [x, y] of lots) out.push(lampAt(x, y, [x, y + SIDE_LAMP_OFF_M]));
  return out;
}

// m: a chevron stands inside the island's edge
const CHEVRON_IN_M = 5.5;
// the ways into each island, each as the direction from its middle out to where the traffic comes
// from (radians; the ring's own way in is its flare's, the road it comes along)
const ENTRIES_BY_ISLAND: [typeof RING_TOP, number[]][] = [
  [RING_TOP, [Math.PI, Math.PI / 2]], [RING_BOTTOM, [0, -Math.PI / 2]],
  [CENTRE_ROUND, [0, Math.PI / 2, Math.PI, -Math.PI / 2]],
  [RING_EAST, [-Math.PI / 2, Math.PI, 0]], [RING_WEST, [Math.PI / 2, 0, Math.PI]],
];

/**
 * The chevron boards on the islands. Each faces a driver coming in (its board across the way
 * he comes) with its arrows pointing to his left: traffic goes clockwise round a roundabout (the
 * game drives on the left).
 * @returns the boards
 */
export function islandChevrons(): Prop[] {
  const out: Prop[] = [];
  for (const [round, comesFrom] of ENTRIES_BY_ISLAND) {
    const reach = round.radiusM - ROAD_M / 2 - CHEVRON_IN_M + 4;
    for (const heading of comesFrom) {
      out.push({ kind: 'chevron', x: round.at[0] + Math.cos(heading) * reach,
        y: round.at[1] + Math.sin(heading) * reach, rot: heading + Math.PI / 2 });
    }
  }
  return out;
}
