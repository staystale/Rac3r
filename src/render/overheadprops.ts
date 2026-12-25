// The night layer's short lists of props: the few a pass over the light map can act on (a deck,
// a roof, a slat), filed once per level, so a night frame does not walk every prop of a forest
// level several times (MEASURED, node: Spa's 8257 props, the decks, roofs and slats' walks cost
// 0.49 ms a frame). List order is the level's, so the passes paint as before. The endless road
// streams its props in and out (highway/cuts.ts), so its list is the props themselves (47).
import { LEVEL, PROPS } from '../world/state.ts';
import type { Prop } from '../world/types.ts';

interface Filed { props: Prop[]; count: number; list: Prop[] }

// one entry per test (each pass has its own), valid for one props list at one length
const FILED = new Map<(prop: Prop) => boolean, Filed>();

/**
 * The props of the active level that pass a test, in list order (filed on first use, again when
 * the level's list changes).
 * @param matches the test (a stable function: it is the cache's key)
 * @returns the props that pass; the whole list on the endless road
 */
export function propsMatching(matches: (prop: Prop) => boolean): Prop[] {
  if (LEVEL.endless) return PROPS;
  let filed = FILED.get(matches);
  if (!filed || filed.props !== PROPS || filed.count !== PROPS.length) {
    filed = { props: PROPS, count: PROPS.length, list: PROPS.filter(matches) };
    FILED.set(matches, filed);
  }
  return filed.list;
}
