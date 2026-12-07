// world/levels/wrcdress.ts - THE WRC STAGES' STAGE DRESSING, the generated rally stages' own (owner
// 12-07: "make levels consistently as always"): chevrons, corner flags and cones at the corners,
// the start and finish gantries with their flags and tyre stacks, the FINISH and STOP boards,
// sponsor boards and marshals along the road, the service park beside the run-up - by stagegen.ts's
// own functions, so Turini, Ouninpohja and Sardinia are dressed as Col de Fromage is.
import { lcg } from '../../core/random.ts';
import { autoKerbs } from '../subtrack.ts';
import { trackKit } from './kit.ts';
import {
  dressStageCorners, dressStageServicePark, dressStageSigns, dressStageStartFinish,
} from '../../stagegen.ts';
import type { Barrier, Cone, Prop, Subtrack } from '../types.ts';

/**
 * The stage dressing of a road laid as a stage.
 * @param sub the road (course, ghost segment, run-up)
 * @param seed the stage's seed (its boards and flags)
 * @param finish the finish's road distance, m
 * @param ghostIdx the index of the ghost segment's start point
 * @param theme the stage theme (forest, alpine or desert: how its corners are dressed)
 * @returns the props, loose objects and barriers
 */
export function wrcStageDressing(sub: Subtrack, seed: number, finish: number, ghostIdx: number,
  theme: string): { props: Prop[]; cones: Cone[]; barriers: Barrier[] } {
  const kit = trackKit(sub, seed % 2147483646 + 1, []);
  const corners = autoKerbs(sub, { maxR: 70, exitR: 0, minTurn: 18, mergeGap: 10 })
    .filter((corner) => corner.startDist > 25 && corner.endDist < finish - 10);
  const dress = { rand: lcg(seed), kit, sub, theme, seed, width: sub.width,
    halfWidth: sub.width / 2, FIN: finish, endD: sub.pts[ghostIdx].dist,
    runD: sub.pts[ghostIdx + 1].dist, props: [] as Prop[], cones: [] as Cone[],
    barriers: [] as Barrier[] };
  dressStageCorners(dress, corners);
  dressStageStartFinish(dress);
  dressStageSigns(dress);
  dressStageServicePark(dress);
  return { props: dress.props, cones: dress.cones, barriers: dress.barriers };
}
