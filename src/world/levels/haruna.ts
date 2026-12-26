// world/levels/haruna.ts - HAIRUNA PASS (Mount Haruna, Gunma; ?harunapass; a parody name: the
// owner picks): the real mountain road from the pass down toward Ikaho (prefectural roads 33 and
// 15), a DOWNHILL point to point timed as the hill climbs are (shelsley.ts buildWoodedClimb: the
// run-up, the start and finish lines, the stop zone, the ground falling with the road). The
// course is the 1,600 m of the real road that holds its linked hairpins (venues/haruna.ts from
// tools/shelsleytrace.mjs --venue haruna; the ways chained by tools/scratch/n28-chain-haruna.mjs;
// roads are OpenStreetMap, heights SRTM 30 m made a steady fall: 99 m down, a mean 6.2 %), at
// FULL SIZE as the English climbs are: eight hairpins of 11 to 15 m radius, the first six
// linked within 520 m. What is left out: the other 8.9 km of the road to Ikaho and the climb
// before the pass. The road is ROAD_M wide (EST: no page gives it; two narrow lanes). Dressed
// as the real road: a guard rail on the outside of every bend, a concrete wall on the bank side
// of the hairpins, a pale drainage gutter along their inside edge (paint only), a solid
// yellow centre line, the forest close to the road. What the player is meant to fail at:
// braking for the next hairpin from the speed the fall builds. North up.
import { autoKerbs, createSubtrack } from '../subtrack.ts';
import { alongTrack } from '../trackalong.ts';
import { buildWoodedClimb } from './shelsley.ts';
import { VALLEY_WOODS } from './shelsleydress.ts';
import { HARUNA_RISE, HARUNA_ROAD } from './venues/haruna.ts';
import type { Barrier, Level, Paint } from '../types.ts';

// m: the road width (EST); a guard rail and a wall stand this far past the road edge (barriercheck:
// at least 2 m)
const ROAD_M = 6.5, RAIL_OUT_M = 2.1, WALL_OUT_M = 2.1;
// m the rail and wall run on past each bend's ends; the pale gutter's distance in from the edge
const RUN_M = 14, GUTTER_IN_M = 0.7;
// the bends: turns of 25 deg or more; a hairpin: 100 deg or more
const BEND_OPTS = { maxR: 70, exitR: 0, width: 2.0, minTurn: 25, mergeGap: 12 };
const HAIRPIN_DEG = 100;
// the centre line's ink and the gutter's (paint tone: how strong the ink shows); the centre
// line is yellow on this road only (the shared line painter draws white unless a mark has an ink)
const CENTRE_INK = '#e8b923';
const CENTRE_TONE = 0.85, CENTRE_LW_M = 0.16, GUTTER_TONE = 0.4, GUTTER_LW_M = 0.45;

/**
 * Builds HAIRUNA PASS (?harunapass; on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildHaruna(): Level {
  const level = buildWoodedClimb({ id: 'hairuna-pass', name: 'Hairuna Pass', road: HARUNA_ROAD,
    rises: HARUNA_RISE, crowds: [], woods: VALLEY_WOODS, hairpinRise: false, roadM: ROAD_M });
  const sub = level.subtrack!, finish = level.stage!.finish!, half = ROAD_M / 2;
  const bare = createSubtrack(sub.pts.map((point): [number, number] => [point.x, point.y]),
    sub.width, sub.sectors, [], true);
  const bends = autoKerbs(bare, BEND_OPTS).filter((bend) => bend.endDist < finish);
  const barriers: Barrier[] = [], paint: Paint[] = [];
  for (const bend of bends) {
    const outer = bend.side === 'left' ? -1 : 1;
    const from = Math.max(2, bend.startDist - RUN_M);
    const until = Math.min(finish - 2, bend.endDist + RUN_M);
    const railAt = outer * (half + RAIL_OUT_M);
    barriers.push({ kind: 'armco', pts: alongTrack(sub, from, until, railAt, 3) });
    const turn = Math.abs(sub.pts.find((point) => point.dist >= bend.endDist)!.heading
      - sub.pts.find((point) => point.dist >= bend.startDist)!.heading);
    const wrapped = Math.min(turn, 2 * Math.PI - turn);
    if (wrapped * 180 / Math.PI < HAIRPIN_DEG) continue;
    const wallAt = -outer * (half + WALL_OUT_M);
    barriers.push({ kind: 'jersey', pts: alongTrack(sub, from, until, wallAt, 3) });
    paint.push({ kind: 'line', x: 0, y: 0, tone: GUTTER_TONE, lw: GUTTER_LW_M,
      pts: alongTrack(sub, from, until, -outer * (half - GUTTER_IN_M), 2) });
  }
  paint.push({ kind: 'line', x: 0, y: 0, tone: CENTRE_TONE, lw: CENTRE_LW_M, ink: CENTRE_INK,
    pts: alongTrack(sub, 2, finish - 2, 0, 3) });
  return { ...level, ghostDir: 'down', cones: [],
    barriers: [...(level.barriers || []), ...barriers],
    paint: [...level.paint, ...paint] } as Level;
}
