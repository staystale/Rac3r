// world/levels/tcgeo.ts - THE TEST CENTRE'S GEOMETRY HELPERS (testcentre.ts and its data files):
// points in metres, y down, an angle growing clockwise on the screen. Nothing here is a level's
// own number; the layout lives in the tc* data files.
import type { Point } from '../types.ts';

const RAD_PER_DEG = Math.PI / 180;

/**
 * Points round an arc, both ends included.
 * @param centre the arc's centre, m
 * @param radiusM the radius, m
 * @param fromDeg the angle of the first point, degrees
 * @param toDeg the angle of the last point, degrees
 * @param stepDeg the largest angle between two points, degrees
 * @returns the points
 */
export function arcPoints(centre: Point, radiusM: number, fromDeg: number, toDeg: number,
  stepDeg = 15): Point[] {
  const steps = Math.max(1, Math.ceil(Math.abs(toDeg - fromDeg) / stepDeg));
  const out: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = (fromDeg + ((toDeg - fromDeg) * i) / steps) * RAD_PER_DEG;
    out.push([centre[0] + radiusM * Math.cos(angle), centre[1] + radiusM * Math.sin(angle)]);
  }
  return out;
}

/**
 * A closed loop round a circle (its last point is its first).
 * @param centre the centre, m
 * @param radiusM the radius, m
 * @param stepDeg the angle between two points, degrees
 * @returns the points
 */
export function circleLoop(centre: Point, radiusM: number, stepDeg = 20): Point[] {
  return arcPoints(centre, radiusM, 0, 360, stepDeg);
}

/**
 * The length of a polyline.
 * @param pts the points
 * @returns metres
 */
export function lengthOf(pts: Point[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return total;
}

/**
 * The part of a polyline between two distances along it.
 * @param pts the polyline
 * @param fromM the start distance, m
 * @param toM the end distance, m
 * @returns its points (two or more)
 */
export function sliceAlong(pts: Point[], fromM: number, toM: number): Point[] {
  const out: Point[] = [];
  let walked = 0;
  for (let i = 1; i < pts.length; i++) {
    const [startX, startY] = pts[i - 1], [endX, endY] = pts[i];
    const seg = Math.hypot(endX - startX, endY - startY);
    if (seg > 0 && walked + seg > fromM && walked < toM) {
      const from = Math.max(0, (fromM - walked) / seg);
      const upTo = Math.min(1, (toM - walked) / seg);
      const spanX = endX - startX, spanY = endY - startY;
      if (!out.length) out.push([startX + spanX * from, startY + spanY * from]);
      out.push([startX + spanX * upTo, startY + spanY * upTo]);
    }
    walked += seg;
  }
  return out;
}

/**
 * A polyline cut into dashes.
 * @param pts the polyline
 * @param dashM the length of a dash, m
 * @param gapM the gap between two, m
 * @param offsetM where the first dash starts along the line, m
 * @returns each dash as its points
 */
export function dashesAlong(pts: Point[], dashM: number, gapM: number, offsetM = 0): Point[][] {
  const total = lengthOf(pts), out: Point[][] = [];
  for (let start = offsetM; start + dashM <= total + 1e-6; start += dashM + gapM) {
    out.push(sliceAlong(pts, start, start + dashM));
  }
  return out;
}

/**
 * A straight run of points, a step apart at most.
 * @param from the start, m
 * @param end the end, m
 * @param stepM the largest gap between two points, m
 * @returns the points, both ends included
 */
export function lineSteps(from: Point, end: Point, stepM: number): Point[] {
  const spanX = end[0] - from[0], spanY = end[1] - from[1];
  const parts = Math.max(1, Math.ceil(Math.hypot(spanX, spanY) / stepM));
  const out: Point[] = [];
  for (let i = 0; i <= parts; i++) {
    out.push([from[0] + (spanX * i) / parts, from[1] + (spanY * i) / parts]);
  }
  return out;
}

/** A cheap seeded random, 0..1: the same number for the same seed (a level is data). */
export function seeded(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * A smooth curve between two points that leaves the first along a direction and arrives at the
 * second along another (a cubic Hermite curve, the tangents as long as the chord).
 * @param from the start, m
 * @param fromDir the unit direction at the start
 * @param end the end, m
 * @param endDir the unit direction at the end
 * @param stepM the largest gap between two points, m
 * @param gain the tangents' length as a share of the chord (more is a rounder curve)
 * @returns the points, both ends included
 */
export function hermiteCurve(from: Point, fromDir: Point, end: Point, endDir: Point,
  stepM: number, gain = 1): Point[] {
  const chord = Math.hypot(end[0] - from[0], end[1] - from[1]) * gain;
  const parts = Math.max(2, Math.ceil(chord / gain / stepM));
  const out: Point[] = [];
  for (let i = 0; i <= parts; i++) {
    const along = i / parts, squared = along * along, cubed = squared * along;
    const h00 = 2 * cubed - 3 * squared + 1, h10 = cubed - 2 * squared + along;
    const h01 = -2 * cubed + 3 * squared, h11 = cubed - squared;
    out.push([
      h00 * from[0] + h10 * chord * fromDir[0] + h01 * end[0] + h11 * chord * endDir[0],
      h00 * from[1] + h10 * chord * fromDir[1] + h01 * end[1] + h11 * chord * endDir[1]]);
  }
  return out;
}
