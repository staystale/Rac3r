// missions/cleartests.ts - EVERY TEST AT THE TEST CENTRE CLEAR AT A GLANCE (?cleartests=1): while
// one test or lesson runs, the cones that belong to another test (or to none) and the painted
// marks of the other tests are not there, and the arrows that point the way at a turn are drawn.
// Everything comes back when the test ends, is left, restarts or another begins (the cones from
// their homes, never twice). One hook each way: engine.ts startMission and setMission.
import { game } from '../game/state.ts';
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { dialUnits } from '../hud/dialunits.ts';
import { leadCam } from '../render/leadcam.ts';
import { PATH_LAY } from './lessonlay.ts';
import { LANE_LAY, RING2 } from './lessonlay2.ts';
import { hiddenPaint, testArrows } from '../world/testmarks.ts';
import { SKID_PAN, reverseSlalomCones } from '../world/levels/tcareas.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import { TEST_CENTRE_MISSIONS, slalomSpots } from './testcentre.ts';
import { arrowsOf } from './testarrows.ts';
import type { Mission } from './types.ts';
import type { Level } from '../world/types.ts';

// m: how near a level cone's home a spot is, to be that cone
const SAME_SPOT_M = 0.3;
// the cones taken off, and their level (a level made new brings them back itself)
let parked: { x: number; y: number }[] = [];
let parkedFrom: Level | null = null;

/** @returns the homes of the level's cones that belong to no test now (not this one's own) */
function foreignSpots(mission: Mission): { x: number; y: number }[] {
  return [...reverseSlalomCones(), ...(mission.id === 'tc6' ? [] : slalomSpots())];
}

/** Puts back what a test took: its cones (none twice), its paint and its arrows. */
export function standTestsBack(): void {
  dialUnits.forceMph = false;
  leadCam.on = false;
  leadCam.fit = null;
  leadCam.lap = false;
  hiddenPaint.clear();
  testArrows.length = 0;
  const gone = parkedFrom === LEVEL ? parked.filter((spot) => !game.cones.list.some((obj) =>
    obj.kind === 'cone' && Math.hypot((obj.hx ?? obj.x) - spot.x, (obj.hy ?? obj.y) - spot.y)
      < SAME_SPOT_M)) : [];
  parked = [];
  parkedFrom = null;
  if (gone.length) game.cones.spawn(gone.map((spot) => ({ kind: 'cone', x: spot.x, y: spot.y })));
}

/**
 * ?lessonpath: the test's words are in mph, so the dial is; the skid pan's painted rings, which run
 * across lesson 1's path and look like lines to obey, are not drawn while it runs.
 * @param mission the test or lesson that begins
 */
function lessonPathMarks(mission: Mission): void {
  dialUnits.forceMph = true;
  if (FIX.clearlessons && mission.id === 'adv2') {
    // (the lane and the box held whole in view)
    leadCam.fit = { x: LANE_LAY.x, y: (LANE_LAY.startY + LANE_LAY.boxEndY) / 2,
      w: 2 * LANE_LAY.boxHalfM + 4, h: LANE_LAY.boxEndY - LANE_LAY.startY + 6 };
  }
  if (FIX.clearlessons && mission.id === 'adv3') {
    // (the island and the ring held whole in view)
    const across = 2 * RING2.rOut + 3;
    leadCam.fit = { x: RING2.x, y: RING2.y, w: across, h: across };
  }
  if (FIX.clearlessons && mission.id === 'adv4') leadCam.lap = true;
  if (mission.id !== 'adv1') return;
  // (the camera looks down the path: the cluster stays on the screen)
  Object.assign(leadCam, { on: true, dirX: 0, dirY: 1, aimY: PATH_LAY.clusterY });
  for (const mark of LEVEL.paint) {
    if (mark.kind === 'ring' && Math.hypot(mark.x - SKID_PAN.at[0], mark.y - SKID_PAN.at[1]) < 1) {
      hiddenPaint.add(mark);
    }
  }
}

/**
 * A test begins at the Test Centre: the other tests' loose cones come off the track, their painted
 * marks are not drawn, and the arrows of this test's turns are set.
 * @param mission the test or lesson that begins (null: none)
 */
export function clearTests(mission: Mission | null): void {
  standTestsBack();
  if (FIX.lessonpath && mission?.levelId === 'testcentre' && LEVEL.id === 'testcentre') {
    lessonPathMarks(mission);
  }
  if (!FIX.cleartests || !mission || mission.levelId !== 'testcentre') return;
  if (LEVEL.id !== 'testcentre') return;
  const spots = foreignSpots(mission);
  const isForeign = (obj: { kind: string; hx?: number; hy?: number }): boolean =>
    obj.kind === 'cone' && obj.hx !== undefined && spots.some((spot) =>
      Math.hypot(obj.hx! - spot.x, obj.hy! - spot.y) < SAME_SPOT_M);
  parked = game.cones.list.filter(isForeign).map((obj) => ({ x: obj.hx!, y: obj.hy! }));
  parkedFrom = LEVEL;
  if (parked.length) game.cones.cull((obj) => !isForeign(obj));
  for (const other of [...TEST_CENTRE_MISSIONS, ...ADV_MISSIONS]) {
    if (other.id !== mission.id) for (const mark of other.paint) hiddenPaint.add(mark);
  }
  testArrows.push(...arrowsOf(mission.id));
}
