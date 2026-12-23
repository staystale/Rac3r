// highway/hedgesquares.ts - the squares of a HEDGE round a field (highway/hedges.ts lays them
// on the highway; world/countryside.ts round a level): one continuous line of bush
// squares along all four sides of the field's long-grass border (highway/fieldkinds.ts
// HEDGE_W), a gateway on the road side and a break at each tree. Pure: it makes the bushes and
// indexes nothing.
import { seededRng } from '../world/blend.ts';
import { SURFACES } from '../world/surfaces.ts';
import type { Patch } from '../world/types.ts';

/** A field plot as highway/fields.ts lays it (the parts a hedge reads). */
export interface FieldPlot {
  centre: { x: number; y: number };
  axisX: number; axisY: number; nx: number; ny: number; side: number;
  fieldLen: number; depth: number; fieldId: number; dist: number;
}
/** A hedge bush: a bush patch that knows its field and its road distance. */
export type HedgeBush = Patch & { field: number; _s: number };

// m: the border the hedge stands in (highway/fields.ts HEDGE_W)
const BAND_M = 2.5;
// m between the hedge's squares along an edge (under a square's side: no holes, even where the
// field's edge runs diagonally to the squares)
const STEP_M = 2;
// m: the gateway left in the road-side hedge
const GATE_M = 8;
// m: a hedge square's side; now and then a smaller one bulging out of the line
const SIDE_MIN_M = 2.3, SIDE_SPREAD_M = 0.5, BULGE_CHANCE = 0.2;
// the chance one square is another kind of bush than the hedge's own
const MIXED_CHANCE = 0.1;
// m a bush's centre keeps from a hedgerow tree's trunk
const TRUNK_CLEAR_M = 1.6;
// the kinds of bush (render/ground/art.ts addBushLooks)
const BUSH_LOOKS = ['bush', 'bushOlive', 'bushTeal'];
// the look of a dry stone wall's squares (the gravel's)
const WALL_ART = 'gravel';


/**
 * A point of a field by its own axes (along the road, across away from it), m.
 * @param plot the field
 * @param along m along the road from the centre
 * @param across m away from the road from the centre
 * @returns world x, y
 */
function fieldPoint(plot: FieldPlot, along: number, across: number): [number, number] {
  return [plot.centre.x + plot.axisX * along + plot.nx * across * plot.side,
    plot.centre.y + plot.axisY * along + plot.ny * across * plot.side];
}

/**
 * The squares of the hedge round one field: one continuous line along all four sides, a gateway
 * on the road side and a break at each tree. The highway's and the countryside's (world/
 * countryside.ts, which asks for a coarser hedge: seen from high up).
 * @param plot the field
 * @param trunks the hedgerow trees' places, m
 * @param scale the squares' size and spacing, 1 as the highway's
 * @param thickness the squares' size alone, 1 as the highway's (a thicker hedge, the same spacing)
 * @param isWall dry stone, not bushes: grey squares of gravel that are not bushes
 * @returns the hedge's bushes
 */
export function hedgeSquares(plot: FieldPlot, trunks: { x: number; y: number }[],
  scale = 1, thickness = 1, isWall = false): Patch[] {
  const rnd = seededRng('hedge' + plot.fieldId);
  const halfL = plot.fieldLen / 2 + BAND_M / 2, halfD = plot.depth / 2 + BAND_M / 2;
  const gateAt = (rnd() - 0.5) * (plot.fieldLen - 2 * GATE_M);
  // the four sides: [from (along, across), to (along, across), the road side?]
  const sides: [number, number, number, number, boolean][] = [
    [-halfL, -halfD, halfL, -halfD, true], [-halfL, halfD, halfL, halfD, false],
    [-halfL, -halfD, -halfL, halfD, false], [halfL, -halfD, halfL, halfD, false],
  ];
  const added: Patch[] = [];
  const own = BUSH_LOOKS[Math.floor(rnd() * BUSH_LOOKS.length)];
  for (const [fromU, fromV, toU, toV, roadSide] of sides) {
    const length = Math.hypot(toU - fromU, toV - fromV);
    for (let run = 0; run <= length; run += STEP_M * scale) {
      const along = fromU + (toU - fromU) * run / length;
      const across = fromV + (toV - fromV) * run / length;
      if (roadSide && Math.abs(along - gateAt) < GATE_M / 2) continue;
      const [x, y] = fieldPoint(plot, along, across);
      if (trunks.some((tree) => Math.hypot(tree.x - x, tree.y - y) < TRUNK_CLEAR_M)) continue;
      const art = rnd() < MIXED_CHANCE ? BUSH_LOOKS[Math.floor(rnd() * BUSH_LOOKS.length)] : own;
      const side = (SIDE_MIN_M + rnd() * SIDE_SPREAD_M) * scale * thickness;
      addHedgeSquare(added, plot, x, y, side, isWall ? WALL_ART : art, isWall);
      if (rnd() < BULGE_CHANCE) {
        const out = (rnd() - 0.5) * 1.4 * scale;
        addHedgeSquare(added, plot, x + plot.nx * plot.side * out, y + plot.ny * plot.side * out,
          SIDE_MIN_M * (0.5 + rnd() * 0.2) * scale * thickness, isWall ? WALL_ART : art, isWall);
      }
    }
  }
  return added;
}

/**
 * One square of the hedge.
 * @param added the field's new bushes (added to)
 * @param plot the field
 * @param x world x, m
 * @param y world y, m
 * @param side the square's side, m
 * @param art its kind of bush (a wall: the gravel's look)
 * @param isWall a dry stone square
 */
function addHedgeSquare(added: Patch[], plot: FieldPlot, x: number, y: number, side: number,
  art: string, isWall = false) {
  const bush: HedgeBush = { x, y, w: side, h: side, sq: true,
    surface: isWall ? SURFACES.gravel : SURFACES.bush, bush: !isWall, art, field: plot.fieldId,
    _s: plot.dist };
  added.push(bush);
}

