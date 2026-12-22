// hedges.ts - HEDGEROWS round the highway's farm fields (owner: "highways should have bushes
// around farmers fields"). Each field's long-grass border (highway/fields.ts, HEDGE_W
// m all round) gets clumps of the bushes the other levels have (world/bushplan.ts, the 'bush'
// surface: drag, scratches, punctures, flattened to long grass; drawn as its square pixel clumps
// with tufts over the cars) as ONE CONTINUOUS HEDGE along all four sides (owner: "can that whole
// line around the field be a bush"), a gateway left on the road side and a break at each tree. They
// stream with the field: laid with it, dropped with it (passed, or cleared for a bridge / slip
// road), and indexed in the patch grid (world/load.ts reindexBushes), so the ground lookup stays
// a grid query however many are loaded. Own random stream per field: nothing else moves.

import { indexNewBushes, reindexBushes } from '../world/load.ts';
import type { Level, Patch } from '../world/types.ts';
import { hedgeSquares } from './hedgesquares.ts';
import type { FieldPlot, HedgeBush } from './hedgesquares.ts';

/** The highway level as the hedges read it. */
type HedgeLevel = Level & { _bushes?: Patch[] | null };

/**
 * Lays the hedge round one field (after its trees: highway/fields.ts).
 * @param level the highway level
 * @param plot the field
 */
export function addFieldHedges(level: HedgeLevel, plot: FieldPlot): void {
  const list = level._bushes || (level._bushes = []);
  const trunks = (level.props || []).filter((prop) => prop.kind === 'tree'
    && (prop as { field?: number }).field === plot.fieldId);
  const added = hedgeSquares(plot, trunks);
  list.push(...added);
  indexNewBushes(level, added);
}

/**
 * A new motorway (resetHighway: launch, RESTART): no hedges until its fields are laid.
 * @param level the highway level
 */
export function resetHedges(level: HedgeLevel): void {
  if (!level._bushes || !level._bushes.length) return;
  level._bushes = [];
  reindexBushes(level);
}

/**
 * Drops the hedges the road has left behind (highway.ts slide: what is before startDist).
 * @param level the highway level
 * @param startDist the road distance everything before is dropped, m
 */
export function pruneHedges(level: HedgeLevel, startDist: number): void {
  keepHedges(level, (bush) => bush._s >= startDist);
}

/**
 * Drops the hedges of fields cleared for a later feature (highway/fields.ts clearFields).
 * @param level the highway level
 * @param fieldIds the cleared fields
 */
export function dropFieldHedges(level: HedgeLevel, fieldIds: Set<number>): void {
  keepHedges(level, (bush) => !fieldIds.has(bush.field));
}

/**
 * Keeps the hedge bushes that pass a test; re-indexes when any went.
 * @param level the highway level
 * @param keep the test
 */
function keepHedges(level: HedgeLevel, keep: (bush: HedgeBush) => boolean) {
  const list = level._bushes;
  if (!list || !list.length) return;
  const kept = (list as HedgeBush[]).filter((bush) => bush.field == null || keep(bush));
  if (kept.length === list.length) return;
  level._bushes = kept;
  reindexBushes(level);
}
