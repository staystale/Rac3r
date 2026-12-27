// missions/testarrows.ts - THE ARROWS OF THE TESTS (?cleartests): the joker lane's arrow (render/road.ts),
// laid on the road before a turn where the way is not plain, a little to the right of the line a car
// drives (painted on the ground: nothing to hit), tipped toward the way the road bends.
import type { TestArrow } from '../world/testmarks.ts';

// rad: how far an arrow is tipped toward the bend; m: its length
const TIP = 0.35, LEN = 5;
// the lap of A NIGHT AND WET DRIVE: each arrow stands about 15 m before a corner of the lap (all four
// bend left): the first south of the start, the second before the far corner, then the north
// bend and the way round the roundabout to the box
const NIGHT_ARROWS: TestArrow[] = [
  { x: 0.8, y: 35, rot: Math.PI / 2 - TIP, len: LEN },
  { x: 160, y: 61.6, rot: -TIP, len: LEN },
  { x: 203.6, y: 38, rot: -Math.PI / 2 - TIP, len: LEN },
  { x: 55, y: 0.6, rot: Math.PI - TIP, len: LEN },
];

// the driving test's first part: out of the bay and east along the service road to the box
const PULL_AWAY_ARROWS: TestArrow[] = [{ x: -162, y: -99.5, rot: 0, len: LEN }];

const ARROWS: Record<string, TestArrow[]> = { adv4: NIGHT_ARROWS, tc1: PULL_AWAY_ARROWS };

/** @returns the arrows of a test */
export const arrowsOf = (missionId: string): TestArrow[] => ARROWS[missionId] ?? [];
