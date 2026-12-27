// world/pitbitsolids.ts - THE SOLID BOXES OF A PADDOCK'S OWN PROPS (?grassovals): a gazebo, a road
// grader and a catering cabin, as the drawings in render/props/pitbits.ts measure them.
import type { Prop, Solid } from "./types.ts";

// m: a grader's length and width
const GRADER_LEN_M = 8.4, GRADER_WID_M = 2;

/**
 * The solid boxes of the gazebos, graders and cabins among some props.
 * @param props the level's props
 * @returns one box for each such prop (none for any other kind)
 */
export function pitBitSolids(props: Prop[]): Solid[] {
  const out: Solid[] = [];
  for (const prop of props) {
    const box = prop.kind === 'gazebo' ? [prop.size || 3, prop.size || 3]
      : prop.kind === 'grader' ? [GRADER_LEN_M, GRADER_WID_M]
        : prop.kind === 'cabin' ? [prop.w || 4.5, prop.h || 2] : null;
    if (!box) continue;
    const solid: Solid = { x: prop.x, y: prop.y, w: box[0], h: box[1], rot: prop.rot || 0,
      kind: prop.kind };
    solid.r = Math.hypot(solid.w, solid.h) / 2;
    out.push(solid);
  }
  return out;
}
