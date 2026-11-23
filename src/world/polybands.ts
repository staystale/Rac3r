// world/polybands.ts - A BIG OUTLINE'S EDGES BY HORIZONTAL BAND (?venuegrid), for the even-odd
// inside test (world/zones.ts insidePolygon): a point's test reads only the edges whose height
// range reaches the point's band, not every edge - the very edges that can cross its row, each
// tested exactly as before, so the answer is the full test's. Made once per outline (by its array
// and length) the first time it is asked about.
import type { Point } from './types.ts';

// m: a band's height; an outline is banded only from this many points (a small one is quicker
// tested whole)
const BAND_M = 4, BANDED_FROM = 24;

/** An outline's bands: the lowest y, and per band the edges (by their end's index). */
interface Bands { minY: number; length: number; bands: number[][] }

const BANDS = new WeakMap<Point[], Bands>();

/**
 * The outline's edges filed by band (each edge i runs from point i - 1, wrapping, to point i).
 * @param poly the outline
 * @returns the bands
 */
function bandsOf(poly: Point[]): Bands {
  const known = BANDS.get(poly);
  if (known && known.length === poly.length) return known;
  let minY = Infinity;
  for (const point of poly) minY = Math.min(minY, point[1]);
  const bands: number[][] = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const low = Math.min(poly[i][1], poly[j][1]), high = Math.max(poly[i][1], poly[j][1]);
    for (let band = Math.floor((low - minY) / BAND_M); band <= Math.floor((high - minY) / BAND_M);
      band++) (bands[band] ||= []).push(i);
  }
  const made = { minY, length: poly.length, bands };
  BANDS.set(poly, made);
  return made;
}

/**
 * Whether a point lies inside an outline (even-odd), reading only the edges that can cross its
 * row: null for an outline too small to band (the caller tests it whole).
 * @param poly the outline's points
 * @param x world x
 * @param y world y
 * @returns true inside, false outside, null not banded
 */
export function insideBanded(poly: Point[], x: number, y: number): boolean | null {
  if (poly.length < BANDED_FROM) return null;
  const { minY, bands } = bandsOf(poly);
  const edges = bands[Math.floor((y - minY) / BAND_M)];
  if (!edges) return false;
  let inside = false;
  for (const i of edges) {
    const j = i === 0 ? poly.length - 1 : i - 1;
    const [thisX, thisY] = poly[i], [prevX, prevY] = poly[j];
    if ((thisY > y) !== (prevY > y)
      && x < (prevX - thisX) * (y - thisY) / (prevY - thisY) + thisX) inside = !inside;
  }
  return inside;
}
