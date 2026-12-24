// physics/contactpoint.ts - WHERE TWO BODIES TOUCH: the middle of the area their two boxes share.
// contact.ts turns each car by a hit's push times how far that point is from the car's middle, so a
// clip near a lorry's tail pushes the car where it was clipped, not halfway to the lorry's middle.

/** One body's box on the ground. */
export interface GroundBox {
  x: number; y: number;   // its middle, m
  heading: number;   // rad
  halfLen: number; halfWid: number;   // m
}

// the shared area's corners as it is cut down, x and y in turn: four corners cut by four straight
// edges never pass eight, and the two lists take turns (reused: no allocation per hit)
const MOST_CORNERS = 8;
let shape = new Float64Array(MOST_CORNERS * 2), cut = new Float64Array(MOST_CORNERS * 2);
// m2: a shared area smaller than this is a line or a point, its middle the mean of its corners
const FLAT_AREA_M2 = 1e-9;

/**
 * A box's four corners into the shape, measured from an origin near by.
 * @param box the box
 * @param originX the origin, m
 * @param originY the origin, m
 */
function layCorners(box: GroundBox, originX: number, originY: number): void {
  const cos = Math.cos(box.heading), sin = Math.sin(box.heading);
  for (let i = 0; i < 4; i++) {
    const along = i === 0 || i === 3 ? box.halfLen : -box.halfLen,
      across = i < 2 ? box.halfWid : -box.halfWid;
    shape[i * 2] = box.x - originX + along * cos - across * sin;
    shape[i * 2 + 1] = box.y - originY + along * sin + across * cos;
  }
}

/**
 * Cuts the shape to the inner side of one straight edge.
 * @param count the shape's corners
 * @param normalX the edge's outward direction
 * @param normalY the edge's outward direction
 * @param reach how far out the edge lies along it, m
 * @returns the corners left
 */
function cutByEdge(count: number, normalX: number, normalY: number, reach: number): number {
  let kept = 0;
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count, fromX = shape[i * 2], fromY = shape[i * 2 + 1],
      toX = shape[next * 2], toY = shape[next * 2 + 1];
    const inFrom = reach - fromX * normalX - fromY * normalY,
      inTo = reach - toX * normalX - toY * normalY;
    if (inFrom >= 0) {
      cut[kept * 2] = fromX;
      cut[kept++ * 2 + 1] = fromY;
    }
    if (inFrom * inTo < 0) {
      const share = inFrom / (inFrom - inTo);
      cut[kept * 2] = fromX + (toX - fromX) * share;
      cut[kept++ * 2 + 1] = fromY + (toY - fromY) * share;
    }
  }
  [shape, cut] = [cut, shape];
  return kept;
}

/**
 * The middle of the shape's area (its corners' mean when it has none).
 * @param count its corners
 * @param out the point is left here
 */
function middleOfShape(count: number, out: { x: number; y: number }): void {
  let area = 0, sumX = 0, sumY = 0, meanX = 0, meanY = 0;
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count, fromX = shape[i * 2], fromY = shape[i * 2 + 1],
      toX = shape[next * 2], toY = shape[next * 2 + 1], cross = fromX * toY - toX * fromY;
    area += cross;
    sumX += (fromX + toX) * cross;
    sumY += (fromY + toY) * cross;
    meanX += fromX / count;
    meanY += fromY / count;
  }
  const isFlat = Math.abs(area) < FLAT_AREA_M2;
  out.x = isFlat ? meanX : sumX / (3 * area);
  out.y = isFlat ? meanY : sumY / (3 * area);
}

/**
 * Where two overlapping boxes touch: the middle of the area they share.
 * @param first one box
 * @param second the other
 * @param out the point is left here, m (untouched when they share none)
 * @returns whether they share any
 */
export function findContactPoint(first: GroundBox, second: GroundBox,
  out: { x: number; y: number }): boolean {
  // (from the second box's middle: small numbers keep a thin overlap exact far from the map's 0)
  layCorners(first, second.x, second.y);
  const cos = Math.cos(second.heading), sin = Math.sin(second.heading);
  let count = 4;
  for (let edge = 0; edge < 4 && count > 0; edge++) {
    const sign = edge < 2 ? 1 : -1, isEnd = edge % 2 === 0;
    count = cutByEdge(count, sign * (isEnd ? cos : -sin), sign * (isEnd ? sin : cos),
      isEnd ? second.halfLen : second.halfWid);
  }
  if (count === 0) return false;
  middleOfShape(count, out);
  out.x += second.x;
  out.y += second.y;
  return true;
}
