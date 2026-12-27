// missions/progressnow.ts - the progress line for the HUD now (?testprogress): the engine's run, as
// it already shows itself (the step in hand, the lesson's state), read by testprogress.ts.
import { game, shared } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { shareInBox } from '../world/pitpick.ts';
import { chosenMission, lessonStateNow, missionProgress, missionRunning } from './engine.ts';
import { pitBoxOf } from './steps.ts';
import { testProgress } from './testprogress.ts';
import type { Progress } from './testprogress.ts';

/** @returns what the lap box shows for the lesson or learner test now, or null (none running) */
export function progressNow(): Progress | null {
  const mission = chosenMission(), steps = missionProgress();
  if (!mission || !steps || !missionRunning() || shared.mode !== 'session') return null;
  const car = game.car, total = LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0;
  const goal = mission.goal;
  return testProgress({ mission, isPassed: false, stepIndex: steps.step, stepShare: steps.share,
    boxShare: goal.kind === 'stop' ? shareInBox(car, pitBoxOf(goal.box)) : 0,
    lesson: lessonStateNow(), carX: car.x, carY: car.y, carMps: Math.hypot(car.vx, car.vy),
    lapShare: total > 0 ? Math.min(1, shared.trackProgress / total) : 0 });
}
