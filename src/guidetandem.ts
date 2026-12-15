// guidetandem.ts - THE TANDEM BATTLES' RULES CARDS (?driftevent, docs/specs/drift.md 12), in
// guide.ts's one card style: shown the first time a battle starts, replayed from PAUSE > RULES.
import type { GuideCard, GuideScene } from './guide.ts';

export const TANDEM_RULES: Record<string, GuideCard[]> = {
  tandem: [
    {
      title: 'TANDEM BATTLES',
      text: () => 'The best qualifiers go head to head, 1st against last. A battle is 2 RUNS: you '
        + 'LEAD once and CHASE once. Each run is scored out of 100. Your two scores added make '
        + 'your battle total; the higher total goes through. A draw: ONE MORE TIME.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'WHEN YOU LEAD',
      text: () => 'You are judged as in qualifying: line, angle, style. The other car chases '
        + 'you: drive your best lap. The chaser is judged on how close it stays, and you are '
        + 'judged on your own run.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'WHEN YOU CHASE',
      text: () => 'Stay CLOSE behind the lead, copy its LINE and its ANGLE, and match or beat '
        + 'it. Points: closeness 40, line 20, angle 20, style 20. The box shows LEAD or CHASE, '
        + 'the battle and your points.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'CHASE: POINTS LOST',
      text: () => 'Passing the lead (unless it makes a mistake) and hitting it both cost points. '
        + 'A spin, a stop or leaving the course ends your run with 0. If the lead spins, your '
        + 'run ends there and keeps most of its points.',
      target: (scene: GuideScene) => scene.L.lap,
    },
  ],
};
