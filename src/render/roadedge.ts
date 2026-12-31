// render/roadedge.ts - WHERE A ROAD'S EDGE BAND LIES (render/glfield.ts draws snow lying over it
// toward a shade, so the edge of a snowed road always reads).
import { LEVEL } from '../world/state.ts';
import { querySubtrackInto } from '../world/tyrewall.ts';
import { groundSurfaceAt } from '../world/wear.ts';
import type { SubtrackHit } from '../world/types.ts';

// m: the band is the road's squares with other ground within this
const SNOW_EDGE_WIDTH_M = 0.8;
// the road grounds (a bridge's or tunnel's deck is tarmac, groundSurfaceAt: so it has a band too);
// a track's own ribbon (any surface: a gravel or dirt stage, a rallycross track, a packed snow
// road) is road wherever the level has a subtrack (isRoadAt)
export const ROAD_IDS = new Set(['racetarmac', 'tarmac', 'broken', 'kerb', 'wood']);
// the ribbon query's hit, reused (no allocation per square)
const RIBBON_HIT: SubtrackHit = { dist: Infinity, side: 'left', trackDist: 0, seg: null };
// directions probed around a square
const PROBES = 8;

/**
 * Whether a point is on a driven road: inside the level's track ribbon (whatever its surface), or
 * on a road ground (a pit lane, a bridge deck, a kerb).
 * @param x world x, m
 * @param y world y, m
 * @returns true on the road
 */
function isRoadAt(x: number, y: number): boolean {
  const track = LEVEL.subtrack;
  if (track && querySubtrackInto(track, x, y, RIBBON_HIT).dist <= track.width / 2) return true;
  return ROAD_IDS.has(groundSurfaceAt(x, y).id);
}

const isRoadGround = (x: number, y: number): boolean => ROAD_IDS.has(groundSurfaceAt(x, y).id);

/**
 * How to ask for the road in a square of land: where the track's ribbon is too far off to reach it,
 * only the ground is asked (the same answers, sooner).
 * @param x the square's middle x, m
 * @param y its middle y, m
 * @param sideM its side, m
 * @returns the question, for edgeOf
 */
export function roadNear(x: number, y: number, sideM: number): (x: number, y: number) => boolean {
  const track = LEVEL.subtrack, reach = sideM * Math.SQRT1_2 + SNOW_EDGE_WIDTH_M;
  const isFar = !track
    || querySubtrackInto(track, x, y, RIBBON_HIT).dist > track.width / 2 + reach + 1;
  return isFar ? isRoadGround : isRoadAt;
}

/**
 * Whether a square lies in the road's edge band: on road ground with non-road ground within
 * SNOW_EDGE_WIDTH_M metres of it, in any of 8 directions. Run once per square when its chunk is
 * made.
 * @param x the square's centre x, m
 * @param y its centre y, m
 * @param isRoad whether a point is on a driven road (far land: its ground alone says it)
 * @returns 255 in the band, else 0
 */
export function edgeOf(x: number, y: number, isRoad = isRoadAt): number {
  if (!isRoad(x, y)) return 0;
  for (let probe = 0; probe < PROBES; probe++) {
    const angle = probe * Math.PI * 2 / PROBES;
    if (!isRoad(x + Math.cos(angle) * SNOW_EDGE_WIDTH_M,
      y + Math.sin(angle) * SNOW_EDGE_WIDTH_M)) {
      return 255;
    }
  }
  return 0;
}
