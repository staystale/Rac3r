import { alongTrack } from "../trackalong.ts";
import type { Subtrack, Paint, Cone, Barrier, Point } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";

/** A bend as autoKerbs reads it: where it runs along the lap (m) and the side it turns to. */
export interface DriftCorner {
  startDist: number;
  endDist: number;
  side: string;
}

/** The numbers one drift track's marks are laid with (Ebisoo Minimart's, the first). */
export interface DriftMarkSpec {
  // m: the road's width
  width: number;
  // m past the road's edge: the armco
  armcoOutM: number;
  // m the armco runs on past each bend's ends
  armcoRunM: number;
  // m off the road's middle toward a bend's inside where the clip ring (the paint) lies
  clipM: number;
  // m off the middle, toward the inside, of the cones (just past the road's inside edge)
  coneOutM: number;
  // the OUTER clipping zone: m along from the apex (before it: negative), m toward the outside
  // (a positive number), and its radius in m
  outerAtM: number;
  outerLateralM: number;
  outerRadiusM: number;
  // m: the length of a zone along the lap, and the clip count the judge reads
  zoneLenM: number;
}

// a corner's side of the road: the outside is the side away from the bend's inside kerb
const outerSide = (side: string) => (side === 'left' ? -1 : 1);

/**
 * The armco on the outside of every bend.
 * @param sub the lap's road
 * @param corners the bends
 * @param spec the track's numbers
 * @returns one armco run a bend
 */
export function driftArmco(sub: Subtrack, corners: DriftCorner[], spec: DriftMarkSpec): Barrier[] {
  const half = spec.width / 2;
  return corners.map((corner) => ({ kind: 'armco',
    pts: alongTrack(sub, corner.startDist - spec.armcoRunM, corner.endDist + spec.armcoRunM,
      outerSide(corner.side) * (half + spec.armcoOutM), 3) }));
}

/**
 * The apex of a bend (its kerb's middle) as a distance along the lap.
 * @param sub the lap's road
 * @param corner the bend
 * @returns m
 */
export function driftApex(sub: Subtrack, corner: DriftCorner): number {
  const end = corner.endDist < corner.startDist ? corner.endDist + sub.totalDist : corner.endDist;
  return (corner.startDist + end) / 2 % sub.totalDist;
}

/**
 * The clipping zones: a ring of paint and three cones on the inside of each bend's apex, and the
 * zone the event scores.
 * @param sub the lap's road
 * @param corners the bends
 * @param spec the track's numbers
 * @returns paint, cones and zones
 */
export function driftMarks(sub: Subtrack, corners: DriftCorner[], spec: DriftMarkSpec):
  { paint: Paint[]; cones: Cone[]; zones: NonNullable<DriftEvent['zones']> } {
  const paint: Paint[] = [], cones: Cone[] = [], zones: NonNullable<DriftEvent['zones']> = [];
  for (const corner of corners) {
    const apex = driftApex(sub, corner), inside = -outerSide(corner.side);
    const [centre] = alongTrack(sub, apex, apex, inside * spec.clipM, 1);
    paint.push({ kind: 'ring', x: centre[0], y: centre[1], r: 2.2, lw: 0.4, tone: 0.85 });
    for (const shift of [-2.5, 0, 2.5]) {
      const dist = (apex + shift + sub.totalDist) % sub.totalDist;
      const [spot] = alongTrack(sub, dist, dist, inside * spec.coneOutM, 1);
      cones.push({ x: spot[0], y: spot[1] });
    }
    zones.push({ at: apex, len: spec.zoneLenM, clip: 3, outerAt: spec.outerAtM,
      outerLateral: -spec.outerLateralM, outerR: spec.outerRadiusM });
  }
  return { paint, cones, zones };
}

/** A layout piece: a straight (m) or an arc (radius m, turn deg: + is a right-hander, - a left). */
export type DriftPiece = [string, number, number?];

/**
 * The road's points from a layout's pieces: exact arcs, the pieces driven `repeats` times (a
 * half lap driven twice, the second time turned half round, closes by itself), the start moved
 * `startIntoM` into the first piece, the whole centred on the origin.
 * @param pieces the layout
 * @param repeats how many times the pieces are driven
 * @param scale the whole layout's scale (1 = as written)
 * @param stepM the spacing of the points, m
 * @param startIntoM how far into the first straight the line is, m
 * @returns the closed loop's points, m
 */
export function driftLayoutPoints(pieces: DriftPiece[], repeats: number, scale: number,
  stepM: number, startIntoM: number): Point[] {
  const pts: Point[] = [];
  let posX = 0, posY = 0, heading = 0;
  for (let rep = 0; rep < repeats; rep++) {
    for (const [kind, size, turnDeg] of pieces) {
      const length = kind === 'straight' ? size * scale
        : Math.abs(turnDeg ?? 0) * Math.PI / 180 * size * scale;
      const count = Math.max(1, Math.round(length / stepM));
      const step = length / count;
      const turn = kind === 'straight' ? 0 : (turnDeg ?? 0) * Math.PI / 180 / count;
      for (let i = 0; i < count; i++) {
        pts.push([posX, posY]);
        heading += turn / 2;
        posX += Math.cos(heading) * step;
        posY += Math.sin(heading) * step;
        heading += turn / 2;
      }
    }
  }
  const skip = Math.round(startIntoM / stepM);
  const allX = pts.map((point) => point[0]), allY = pts.map((point) => point[1]);
  const midX = (Math.min(...allX) + Math.max(...allX)) / 2;
  const midY = (Math.min(...allY) + Math.max(...allY)) / 2;
  const centred = pts.map((point): Point =>
    [+(point[0] - midX).toFixed(2), +(point[1] - midY).toFixed(2)]);
  return [...centred.slice(skip), ...centred.slice(0, skip)];
}
