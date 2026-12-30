// world/levels/homes/carstle.ts - THE CARSTLE AS A HOME SCENE (docs/specs/home-scenes.md s. 3):
// a castle of the player's own - a keep with a turret on each corner, a curtain wall with round
// towers, a gatehouse with a drawbridge over the moat that runs round three sides - standing in
// parkland, and the apron in front of its gate where a hundred cars stand in rows on gravel. The
// outer bailey's walled yard holds the tyre rack, the lorry has its bay by the gate, and the
// private test track runs round the grounds: its near edge is the ring road. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { FIX } from '../../../core/fixes.ts';
import type { Yard } from '../../../story/yardpark.ts';
import { edgeSpots, treesAt, bayZone, gridRack, lampAt, lorryBayAt, lorryPaint, rackCage,
  roundedLoop, yardOfBays } from './parts.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import type { HomeScene } from './scene.ts';

// the apron's rows: twenty-four bays wide, five rows (gravel: no lines)
const BAYS = { eastX: 34.8, slots: 24, slotM: 2.9, rearY: 14, rowDeepM: 7, rows: 5 };
// the private track's loop (the ring road): its centre line, corner and width
const TRACK = { x0: -74, x1: 74, y0: -76, y1: 52 };
const TRACK_CORNER_M = 20, TRACK_WIDE_M = 9;
export const CAGE = { x0: -68, x1: -43.8, y0: 18, y1: 34.4 };
export const RACK_FIRST: Point = [-66.5, 19.5];
// ?homegarage: the stable-block garage east of the apron, three doors facing the cars (its box as
// the ground sees it: 8 m east to west, 15 m along), and the tyres' pad behind it
const GARAGE = { x: 46, y: 30.5, w: 8, h: 15 };
const PAD_BOX = { x0: 50, x1: 68, y0: 19, y1: 43 };
const RACK_BEHIND: Point = [52.5, 20.5];
// ?homegarage: the field the cars spill onto when the gravel is full, in the order they fill it:
// west of the apron, west of the moat's bank, north of that, then the lawn east of the moat
const FIELD_ROW_M = 7.6, FIELD_CALM = 1.7;
export const STAND = { noseX: 60, y: 14.5 };
// the curtain wall: its corners' centres (x west, east; y north, south), its thickness, the gate
export const WALL = { x0: -35, x1: 35, y0: -54, y1: 0, thickM: 2.6, gateHalfM: 6 };

/**
 * The field's yards for the cars the gravel has no room for (?homegarage). The north-west block
 * keeps off the bends of track C's west side, and takes the ground track B's gap in the wall needs
 * only when the home has track C (the track is locked in at the buying).
 * @param track the home's track key (none: the grounds before the pick)
 * @returns the yards, in the order they fill
 */
export function fieldYards(track?: string): Yard[] {
  const field = { rowDeepM: FIELD_ROW_M, calm: FIELD_CALM, capped: true };
  // (track C bends at the north end of its west side: its first rows stop short, the rest go on)
  const north = track === 'c' ? [{ rearY: -27.4, rows: 1, westX: -74 },
    { rearY: -19.8, rows: 3, westX: -81 }] : [{ rearY: -50.2, rows: 5, westX: -79 }];
  // (track C's west leg is straight there: the cars may stand to the screen's edge)
  const west = track === 'c' ? -81 : -80;
  return [{ ...field, eastX: -39, westX: west, rearY: 17.5, rows: 4, keepOut: [] },
    { ...field, eastX: -51.5, westX: west, rearY: 3, rows: 2, keepOut: [] },
    ...north.map((rows) => ({ ...field, eastX: -51.5, ...rows, keepOut: [] })),
    { ...field, eastX: 72, westX: 51, rearY: -22, rows: 5, keepOut: [] },
    { ...field, eastX: 68.5, westX: 52, rearY: 49.5, rows: 1, keepOut: [] }];
}

/** Where a track goes through the curtain wall: the middle (m) along the north and west sides. */
export interface WallGaps { north?: number; west?: number }
// the half width of a gap in the wall for a track through it, m (the road's half and room)
const GAP_HALF_M = 6;

/**
 * A straight stretch of wall, in pieces round a gap.
 * @param start the stretch's start along its axis, m
 * @param end its end, m
 * @param gap the gap's middle along the axis (none: whole)
 * @param piece makes one piece's prop from its middle and length along the axis
 * @returns the pieces
 */
function wallPieces(start: number, end: number, gap: number | undefined,
  piece: (middle: number, length: number) => Prop): Prop[] {
  if (gap === undefined) return [piece((start + end) / 2, end - start)];
  const low = gap - GAP_HALF_M, high = gap + GAP_HALF_M;
  return [piece((start + low) / 2, low - start), piece((high + end) / 2, end - high)];
}

/** @returns the castle: keep, curtain wall, towers, gatehouse and drawbridge */
export function castle(gaps: WallGaps = {}, isRingMoat = false): Prop[] {
  const { x0, x1, y0, y1, thickM, gateHalfM } = WALL;
  const side = (length: number) => ({ w: length, h: thickM, s: 1.2 });
  return [
    { kind: 'keep', x: 0, y: -30, w: 30, h: 30, s: 1.8 },
    ...wallPieces(x0, x1, gaps.north, (middle, length) => ({ kind: 'stonewall', x: middle, y: y0,
      ...side(length) })),
    ...wallPieces(y0, y1, gaps.west, (middle, length) => ({ kind: 'stonewall', x: x0, y: middle,
      rot: Math.PI / 2, ...side(length) })),
    { kind: 'stonewall', x: x1, y: (y0 + y1) / 2, rot: Math.PI / 2, ...side(y1 - y0) },
    { kind: 'stonewall', x: (x0 - gateHalfM) / 2, y: y1, ...side(x1 - gateHalfM) },
    { kind: 'stonewall', x: (x1 + gateHalfM) / 2, y: y1, ...side(x1 - gateHalfM) },
    ...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]): Prop => ({ kind: 'roundtower',
      x, y, s: 10, w: 10, h: 10 })),
    { kind: 'keep', x: 0, y: -2.6, w: 12, h: 6.4, s: 1.3 },
    { kind: 'roundtower', x: -7.5, y: -2.6, s: 5.6, w: 5.6, h: 5.6 },
    { kind: 'roundtower', x: 7.5, y: -2.6, s: 5.6, w: 5.6, h: 5.6 },
    // (with the ring moat the bridge is a deck of the crossings, lip to lip: carstlemoat.ts)
    ...(isRingMoat ? [] : [{ kind: 'drawbridge', x: 0, y: 4.1, w: 6, h: 8 }]),
  ];
}

/** @returns the moat: west, north and east of the wall, and the pool before the gate */
export function moat(): Prop[] {
  return [
    { kind: 'water', look: 'moat', x: -45, y: -30, w: 10, h: 78, seed: 1 },
    { kind: 'water', look: 'moat', x: 45, y: -30, w: 10, h: 78, seed: 2 },
    { kind: 'water', look: 'moat', x: 0, y: -63.5, w: 100, h: 9, seed: 3 },
    { kind: 'water', look: 'moat', x: -17.5, y: 3.5, w: 25, h: 7, seed: 4 },
    { kind: 'water', look: 'moat', x: 17.5, y: 3.5, w: 25, h: 7, seed: 5 },
  ];
}

/** @returns the parkland: a lake, a bench by it, the orchard rows and the courtyard's well */
export function parkland(): Prop[] {
  return [
    { kind: 'water', x: 60, y: -38, w: 17, h: 11, seed: 8 },
    { kind: 'bench', x: 52, y: -30, rot: 0.2 },
    { kind: 'flowerbed', x: -22, y: -8, w: 10, h: 2, seed: 41 },
    { kind: 'flowerbed', x: 22, y: -8, w: 10, h: 2, seed: 42 },
    { kind: 'house', x: -24, y: -40, w: 12, h: 6, pal: 'stone', n: 1, s: 1.2, seed: 51 },
    { kind: 'house', x: 24, y: -40, w: 12, h: 6, pal: 'stone', n: 1, s: 1.2, seed: 52 },
    { kind: 'fountain', x: 22, y: -22, s: 3.6, w: 3.6, h: 3.6 },
  ];
}

/** @returns the stable-block garage east of the apron, doors west (?homegarage; none off) */
export const garageProps = (): Prop[] => (FIX.homegarage ? [{ kind: 'house', x: GARAGE.x,
  y: GARAGE.y, w: GARAGE.h, h: GARAGE.w, rot: Math.PI / 2, look: 'hip', pal: 'stone', doors: 3,
  s: 1.6, seed: 61 }] : []);

// the lorry bay's gravel (its east end is where a service road leaves it)
export const LORRY_BAY = { x: 53, y: 14.5, w: 33, h: 6.2 };

/** @returns the gravel in front of the garage and its pad behind it (?homegarage) */
const garageZones = (): Zone[] => [{ x: 39.4, y: GARAGE.y, w: 5.2, h: 18, surface: SURFACES.gravel,
  wear: 0 }, { x: (PAD_BOX.x0 + PAD_BOX.x1) / 2, y: (PAD_BOX.y0 + PAD_BOX.y1) / 2,
  w: PAD_BOX.x1 - PAD_BOX.x0, h: PAD_BOX.y1 - PAD_BOX.y0, surface: SURFACES.gravel, wear: 0 }];

/** @returns the zones: the courtyard's flags, the gravel apron, the lorry bay and the bailey */
export function zones(): Zone[] {
  return [
    { x: 0, y: -27, w: 66, h: 52, surface: SURFACES.concrete, wear: 0 },
    { x: 0, y: 9, w: 14, h: 4, surface: SURFACES.concrete, wear: 0 },
    bayZone(BAYS, 2, SURFACES.gravel, 0),
    { ...LORRY_BAY, surface: SURFACES.gravel, wear: 0 },
    ...(FIX.homegarage ? garageZones() : [{ x: -55.9, y: 26.2, w: 28, h: 20,
      surface: SURFACES.gravel, wear: 0 }]),
    { x: 0, y: 46, w: 8, h: 6, surface: SURFACES.gravel, wear: 0 },
  ];
}

/** @returns the paint of the lorry bay by the gate */
export const lorryBayPaint = (): Paint[] => lorryPaint(lorryBayAt(STAND.noseX, STAND.y));

/** @returns the paint: the lorry bay by the gate and the track's chequered start line */
const paint = (): Paint[] => [...lorryBayPaint(),
  { kind: 'chequered', x: TRACK.x1, y: -12, len: 1.6, wid: TRACK_WIDE_M, rot: Math.PI / 2,
    tone: 1 }];

/** @returns the bailey's cage and the track's red kerb lines on both its edges */
function barriers(): Barrier[] {
  const edge = (offsetM: number): Barrier => {
    const box = { x0: TRACK.x0 - offsetM, x1: TRACK.x1 + offsetM, y0: TRACK.y0 - offsetM,
      y1: TRACK.y1 + offsetM };
    const pts = roundedLoop(box, TRACK_CORNER_M + offsetM, 2);
    return { kind: 'line', col: '#c8302c', pts: [...pts, pts[0]] };
  };
  return [...(FIX.homegarage ? [] : rackCage(CAGE, 3.2)), edge(TRACK_WIDE_M / 2),
    edge(-TRACK_WIDE_M / 2)];
}

/** @returns the lamps: the gate, the apron, the bailey, the lorry bay */
export function lamps(): Prop[] {
  const gate = [lampAt(-11, 7.2, [-9, 7.2]), lampAt(11, 7.2, [9, 7.2]),
    lampAt(-37.3, 12, [-35, 12]), lampAt(37.3, 12, [35, 12]), lampAt(-37.3, 40, [-35, 40]),
    lampAt(37.3, 40, [35, 40])];
  // (?homegarage: none where the field's cars stand; two by the garage and its pad)
  return FIX.homegarage ? [...gate, lampAt(51, 45, [51, 42]), lampAt(51.5, 19.5, [51.5, 22]),
    lampAt(-85.6, 24, [-83, 24]), lampAt(-85.6, 44, [-83, 44]), lampAt(-85.6, -22, [-83, -22])]
    : [...gate, lampAt(-40, 16, [-40, 20]), lampAt(38, 22, [38, 19]), lampAt(-56, 38, [-56, 35])];
}

/** @returns the trees: an orchard west, lime trees by the apron and the belt round the track */
export function trees(): Prop[] {
  const near: Point[] = [];
  for (let y = -60; y <= -10; y += 10) for (const x of [-62, -56]) near.push([x, y]);
  near.push([-40.5, 44], [41, 44]);
  for (let y = -66; y <= 0; y += 22) {
    near.push([-66, y + 4]);
    if (y !== -44) near.push([66, y]);
  }
  const edge = edgeSpots(-90);
  return treesAt([...near, ...edge], 250, 8);
}

// the ground a tree must stand off (boxes, m): the moat and the castle inside it, the car yard and
// the gate's approach, the lorry bay, the cage's gravel and the lake
const GROUND_BOXES = [{ x0: -50, x1: 50, y0: -68.5, y1: 11 },
  { x0: -34.8, x1: 34.8, y0: 14, y1: 49 },
  { x0: -4, x1: 4, y0: 43, y1: 49 }, { x0: 36.5, x1: 69.5, y0: 11.4, y1: 17.6 },
  FIX.homegarage ? { x0: -88, x1: -36, y0: -58, y1: 46 } : { x0: -69.9, x1: -41.9, y0: 16.2,
    y1: 36.2 }, { x0: 51.5, x1: 68.5, y0: -43.5, y1: -32.5 },
  ...(FIX.homegarage ? [{ x0: 36.5, x1: 70, y0: 19, y1: 46 }, { x0: 50, x1: 70, y0: -24, y1: 9 }]
    : [])];

/**
 * The props that stand clear of the castle, the moat, the car yard, the lorry bay, the cage and
 * the lake by a distance.
 * @param props the props
 * @param roomM the distance, m
 * @returns those that do
 */
export function clearOfGrounds(props: Prop[], roomM: number): Prop[] {
  return props.filter((prop) => GROUND_BOXES.every((box) => Math.hypot(Math.max(box.x0 - prop.x, 0,
    prop.x - box.x1), Math.max(box.y0 - prop.y, 0, prop.y - box.y1)) > roomM));
}

/** The puddles: the apron's low spot. */
export const COVERS: Cover[] = [{ x: 4, y: 30, w: 7, h: 3, cover: 'wet', shape: 'ellipse' }];

/**
 * The yard the cars stand in: the gravel, and with ?homegarage the field beyond it.
 * @param track the home's track key (none: before the pick)
 * @returns the yard
 */
export const carstleYard = (track?: string): Yard => yardOfBays(BAYS, [],
  FIX.homegarage ? fieldYards(track) : undefined);

/** The Carstle. */
export const carstleScene: HomeScene = {
  id: 'carstle', levelId: 'storyhub-carstle',
  road: { pts: () => roundedLoop(TRACK, TRACK_CORNER_M, 2), widthM: TRACK_WIDE_M },
  exit: { fromX: TRACK.x1, y: 22, widthM: 5.5 },
  floor: { x0: -110, x1: 124, y0: -100, y1: 100 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...moat(), ...castle(), ...parkland(), ...garageProps(), ...trees()], barriers,
  lamps,
  bays: () => [], hedge: () => [],
  house: { x: 0, y: -30, w: 30, h: 30 },
  stand: STAND,
  view: { x: 0, y: -12, wantW: 160, wantH: 114, minZoom: 0.08 },
  garage: FIX.homegarage ? GARAGE : undefined,
  yard: () => carstleYard(),
  isRigInRow: false,
  rack: (count) => (FIX.homegarage ? gridRack(count, RACK_BEHIND, 10)
    : gridRack(count, RACK_FIRST, 15)),
};
