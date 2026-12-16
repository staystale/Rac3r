// world/levels/tcareas.ts - THE TEST CENTRE'S OPEN AREAS (testcentre.ts): the tarmac of the
// forecourt, the car parks and the coned course; the wet SKID PAN (wet tarmac on a tarmac apron:
// the pan is the wet surface, the apron beside it plain tarmac); the coned course's cones; the
// HILL START (a table bump on the cross road's east leg); and the paint that belongs to them.
import { SURFACES } from '../surfaces.ts';
import { prepBumps } from '../terrain.ts';
import { circleLoop } from './tcgeo.ts';
import type { Bump, Cone, Paint, Point, Zone } from '../types.ts';

/** The skid pan: the centre and the radius of the wet circle, m. */
export const SKID_PAN = { at: [-100, 95] as Point, radiusM: 40 };
// m: the painted rings in the pan (a skid pan's drill circles), and their line
const PAN_RINGS_M = [12, 26, 40], PAN_RING_LINE_M = 0.3;
// the pan's outline: a polygon a point every this many degrees
const PAN_OUTLINE_DEG = 15;

// tarmac with no name: a boxed zone is a made panel with crisp edges and writes its surface's
// name across itself, which a car park should not
const PLAIN_TARMAC = { ...SURFACES.tarmac, label: '' };

/** A tarmac rectangle (centre and size, m) with crisp edges. */
const tarmacArea = (x: number, y: number, width: number, height: number): Zone =>
  ({ x, y, w: width, h: height, surface: PLAIN_TARMAC, boxed: true });

/** The zones: the wet pan first (the first zone that holds a point wins), then the tarmac. */
export function areaZones(): Zone[] {
  const [panX, panY] = SKID_PAN.at, side = SKID_PAN.radiusM * 2;
  return [
    { x: panX, y: panY, w: side, h: side, surface: SURFACES.wet,
      poly: circleLoop(SKID_PAN.at, SKID_PAN.radiusM, PAN_OUTLINE_DEG) },
    // the pan's apron, the forecourt, car parks A and B, the supermarket's car park, the coned
    // course's apron
    tarmacArea(-100, 95, 104, 104),
    tarmacArea(-145, -100, 90, 44),
    tarmacArea(-109, -47.5, 74, 49),
    tarmacArea(57, -126, 58, 44),
    tarmacArea(144, -93.5, 80, 67),
    tarmacArea(109, 117, 170, 66),
  ];
}

// m: the hill start's table on the cross road's east leg: 150 long (the rise takes the first
// 45 m, the top 60 m, the fall the last 45 m), 60 wide so the road's width is level across, and
// its height: the sin-squared rise's steepest 8 % (height x pi / (2 x 45 m)) at its middle
export const HILL = { x: 110, y: 0, lenM: 150, widM: 60, heightM: 2.3 };
/** Where the 8 % is steepest: the middle of the rise, m on the cross road. */
export const HILL_STOP_X_M = HILL.x - HILL.lenM / 2 + HILL.lenM * 0.15;

/** The level's bumps: the hill start. */
export function areaBumps(): Bump[] {
  return prepBumps([{ kind: 'table', x: HILL.x, y: HILL.y, rot: 0, len: HILL.lenM,
    wid: HILL.widM, h: HILL.heightM }]);
}

/** A cone. */
const cone = (x: number, y: number): Cone => ({ x, y, kind: 'cone' });

/** @returns the apron's reversing slalom: six cones along y 128 (x 40..105) */
export function reverseSlalomCones(): Cone[] {
  const out: Cone[] = [];
  for (let i = 0; i < 6; i++) out.push(cone(40 + i * 13, 128 + (i % 2 ? 3.5 : -3.5)));
  return out;
}

/**
 * The coned course on the south-east apron: an eight-cone slalom, a reversing slalom, three
 * gates (3.4 m, the car 1.8 m wide) and a coned reverse box (6 x 3 m).
 * @returns the cones
 */
export function coneCourse(): Cone[] {
  const out: Cone[] = [];
  for (let i = 0; i < 8; i++) out.push(cone(40 + i * 11, 100 + (i % 2 ? 3.5 : -3.5)));
  out.push(...reverseSlalomCones());
  for (const [gateX, gateY] of [[132, 97], [146, 111], [160, 97]]) {
    out.push(cone(gateX, gateY - 1.7), cone(gateX, gateY + 1.7));
  }
  out.push(cone(160, 136), cone(166, 136), cone(160, 139), cone(166, 139));
  return out;
}

/** A painted ring. */
const ring = (centre: Point, radiusM: number): Paint =>
  ({ kind: 'ring', x: centre[0], y: centre[1], r: radiusM, lw: PAN_RING_LINE_M, tone: 0.8 });
/** A painted box (centre and size, m). */
const box = (x: number, y: number, width: number, height: number): Paint =>
  ({ kind: 'box', x, y, w: width, h: height, lw: 0.14, tone: 0.85 });

/**
 * The paint of the areas: the pan's rings, the forecourt's start boxes, the hill start's stop
 * box, the reverse box (not with ?tcmissions: mission 4 paints its own).
 * @param withOldBox the old reverse box
 * @returns the paint
 */
export function areaPaint(withOldBox = true): Paint[] {
  const out = PAN_RINGS_M.map((radiusM) => ring(SKID_PAN.at, radiusM));
  for (let i = 0; i < 4; i++) out.push(box(-176 + i * 4.2, -88, 2.6, 5.5));
  out.push(box(HILL_STOP_X_M, 2, 12, 3.6));
  if (withOldBox) out.push(box(163, 137.5, 6, 3));
  return out;
}
