// missions/testarrows.ts - THE ARROWS OF THE TESTS (?cleartests): the joker lane's arrow
// (render/jokerarrow.ts), laid on the road before a turn where the way is not plain, a little to
// the right of the line a car drives (painted on the ground: nothing to hit), tipped toward the
// way the road bends.
import { FIX } from '../core/fixes.ts';
import type { TestArrow } from '../world/testmarks.ts';
import { LANE_LAY } from './lessonlay2.ts';
import { RING_LAY } from './lessonlay.ts';

// rad: how far an arrow is tipped toward the bend; m: its length
const TIP = 0.35, LEN = 5;
// the lap of A NIGHT AND WET DRIVE: each arrow stands about 15 m before a corner of the lap (all
// four bend left): south of the start, before the far corner, the north bend and the roundabout
const NIGHT_ARROWS: TestArrow[] = [
  { x: 0.8, y: 35, rot: Math.PI / 2 - TIP, len: LEN },
  { x: 160, y: 61.6, rot: -TIP, len: LEN },
  { x: 203.6, y: 38, rot: -Math.PI / 2 - TIP, len: LEN },
  { x: 55, y: 0.6, rot: Math.PI - TIP, len: LEN },
];

// the driving test's first part: out of the bay and east along the service road to the box
const PULL_AWAY_ARROWS: TestArrow[] = [{ x: -162, y: -99.5, rot: 0, len: LEN }];

// (?clearlessons) lesson 4: a bent left-turn arrow 40 to 45 m before each left turn and a straight
// one
// at the start of the new road pointing down it (the left lane)
const LEFT = -Math.PI / 2, BENT_LEN = 8, DOWN_LEN = 6;
const bent = (posX: number, posY: number, rot: number): TestArrow =>
  ({ x: posX, y: posY, rot, len: BENT_LEN, bend: LEFT });
const LAP_ARROWS: TestArrow[] = [
  bent(1.9, 104, Math.PI / 2), { x: 30, y: 163.1, rot: 0, len: DOWN_LEN },
  bent(105, 163.1, 0), { x: 198.1, y: 124, rot: -Math.PI / 2, len: DOWN_LEN },
  bent(198.1, 108, -Math.PI / 2), { x: 150, y: 63.3, rot: Math.PI, len: DOWN_LEN },
  bent(60, 63.3, Math.PI), { x: 1.9, y: 84, rot: Math.PI / 2, len: DOWN_LEN },
];

// (?clearlessons) lesson 3: the way round, four arrows round the lane of the ring (clockwise); the
// one at 205 deg is just ahead of the car at its start (180 deg), on the screen at rest
const RING_ARROWS: TestArrow[] = [25, 115, 205, 295].map((deg): TestArrow => {
  const angle = deg * Math.PI / 180;
  return { x: RING_LAY.x + RING_LAY.R * Math.cos(angle),
    y: RING_LAY.y + RING_LAY.R * Math.sin(angle), rot: angle + Math.PI / 2, len: 7 };
});

// m past the gate, into the box: the way out's arrows, a line of them up the middle to the gate and
// on into the lane, so one is on the screen wherever in the box the turn ends
const OUT_ARROWS_M = [30, 18, 6, -7];

/**
 * @param turns the lesson 2 turns done so far (the turn arrow turns the other way for the second)
 * @param isOut the turn is made: the way out is shown then, the turn arrow before (?clearlessons)
 * @returns lesson 2's arrow now: the big U-turn arrow where the handbrake goes on, or the way out
 */
function laneArrows(turns: number, isOut: boolean): TestArrow[] {
  if (isOut) {
    return OUT_ARROWS_M.map((past): TestArrow =>
      ({ x: LANE_LAY.x, y: LANE_LAY.gateY + past, rot: -Math.PI / 2, len: 7 }));
  }
  return [{ x: LANE_LAY.x, y: LANE_LAY.pullY + 1, rot: Math.PI / 2, len: 18,
    bend: turns === 0 ? LEFT * 2 : -LEFT * 2 }];
}

const ARROWS: Record<string, TestArrow[]> = { adv4: NIGHT_ARROWS, tc1: PULL_AWAY_ARROWS };

/**
 * @param missionId the test or lesson
 * @param turns the lesson 2 turns done so far (the turn arrow turns the other way for the second)
 * @param isOut lesson 2: the turn is made, so the way out is shown
 * @returns the arrows of a test
 */
export function arrowsOf(missionId: string, turns = 0, isOut = false): TestArrow[] {
  if (FIX.clearlessons) {
    if (missionId === 'adv2') return laneArrows(turns, isOut);
    if (missionId === 'adv3') return RING_ARROWS;
    if (missionId === 'adv4') return LAP_ARROWS;
  }
  return ARROWS[missionId] ?? [];
}
