// world/looserocks.ts - THE LITTLE ROCKS MOVE (?looserocks, owner 12-07: "all the little rocks
// should move"): every static 'rock' prop up to SMALL_ROCK_S m across becomes a loose stone of the
// cones system (cones/stones.ts - the movable stones of Spikes Peak: shoved when hit, the heavier
// barely, asleep and free when untouched), by the one size rule of spikesdress.ts stoneKindOf.
// Bigger rocks stay solid props: the big stones that will not move. One post-pass of every level
// (world/load.ts finishLevel), not a rule of each level.
import { stoneKindOf } from './levels/spikesdress.ts';
import type { Cone, Level } from './types.ts';

/** m across: a rock prop this size or smaller is a stone you can shove (stonebig is 0.9 m). */
export const SMALL_ROCK_S = 1.2;

/**
 * Turns a level's small static rocks into loose stones.
 * @param level the level (its props, solids and cones are changed)
 */
export function looseSmallRocks(level: Level): void {
  const props = level.props || [];
  const small = props.filter((prop) => prop.kind === 'rock' && (prop.s || 1) <= SMALL_ROCK_S);
  if (!small.length) return;
  const gone = new Set(small.map((rock) => `${rock.x},${rock.y}`));
  level.props = props.filter((prop) => !(prop.kind === 'rock' && (prop.s || 1) <= SMALL_ROCK_S));
  // (the solid boxes the builder made of them go too)
  level.solids = (level.solids || []).filter((box) => !(box.kind === 'rock' && gone.has(
    `${box.x},${box.y}`)));
  const loose: Cone[] = small.map((rock) => ({ kind: stoneKindOf(rock.s || 1), x: rock.x,
    y: rock.y, rot: ((rock.seed || 0) % 628) / 100 }));
  level.cones = [...(level.cones || []), ...loose];
}
