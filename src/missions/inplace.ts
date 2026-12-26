// missions/inplace.ts - A MISSION STARTS AGAIN WHERE IT STANDS (?licflow): RESET in a driving
// mission or a lesson, and RESTART, begin the attempt again from the mission's start with the
// level left as it is (no loading screen, no fly-in), and the mission's prompt shown again by the
// systems that already show it (the start cards, the instructor's cues).
import { FIX } from '../core/fixes.ts';
import { shared } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { chosenMission, missionRunning, startMission } from './engine.ts';

/**
 * RESET in a driving mission or a lesson is no fail: the attempt starts again from the mission's
 * start. The ARDS test (a lent car on a circuit) keeps its rule.
 * @returns true when the run was started again in place (the caller does nothing more)
 */
export function restartMissionInPlace(): boolean {
  const mission = chosenMission();
  if (!FIX.licflow || !mission || mission.lent || !missionRunning() || shared.mode !== 'session'
    || LEVEL.id !== mission.levelId) return false;
  startMission();
  return true;
}

/** @returns RESTART may start the chosen mission again with no loading screen */
export function missionStaysLoaded(): boolean {
  const mission = chosenMission();
  return FIX.licflow && !!mission && shared.mode === 'session' && LEVEL.id === mission.levelId;
}
