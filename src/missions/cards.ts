// missions/cards.ts - THE MISSIONS' WALKTHROUGH CARDS (?tcmissions): the guide's own RULES decks
// (guide.ts spreads MISSION_RULES into RULES): shown the first time a mission starts
// (carsim.rulesSeen tc1 .. tc5), replayed from the pause menu, and a card or two opened mid-run
// when the car nears the goal. They point at the controls with the guide's own highlight; no
// banner, no new HUD.
import type { GuideCard, GuideScene } from '../guide.ts';

/** The rect round the named pedals (the guide's `circles`), or null when there are none. */
function pedalRect(scene: GuideScene, names: string[]) {
  const picked = scene.pedals.filter((pedal) => names.includes(pedal.name));
  if (!picked.length) return scene.hint;
  const left = Math.min(...picked.map((pedal) => pedal.x - pedal.r)),
    top = Math.min(...picked.map((pedal) => pedal.y - pedal.r)),
    right = Math.max(...picked.map((pedal) => pedal.x + pedal.r)),
    bottom = Math.max(...picked.map((pedal) => pedal.y + pedal.r));
  return { x: left, y: top, w: right - left, h: bottom - top };
}
const onCar = (scene: GuideScene) => scene.carRect;
const onPedals = (names: string[]) => (scene: GuideScene) => scene.touch
  ? pedalRect(scene, names) : scene.hint;

const FAILS = 'WHAT FAILS IT';

/** The decks, by the mission's id (guide.ts RULES keys). */
export const MISSION_RULES: Record<string, GuideCard[]> = {
  tc1: [
    { title: 'PULL AWAY',
      text: () => 'MISSION 1. Hold the pedal gently, steer to the box, then brake. Smooth stops '
        + 'are what an examiner wants. The first lesson: the car does what your feet and hands '
        + 'tell it.',
      target: onCar },
    { title: 'STEP 1: GAS',
      text: () => 'Ease the GAS down. A light press and the car rolls away. You do not need '
        + 'much: this car is small and quick to wake.',
      target: onPedals(['throttle']) },
    { title: 'STEP 2: THE BOX',
      text: () => 'The white STOP BOX is painted on the road 60 m straight ahead: it comes into '
        + 'view as you drive. Keep the car straight and drive towards it. Steer with small '
        + 'moves.',
      target: onCar },
    { title: 'STEP 3: BRAKE',
      text: () => 'Lift off the gas early, then press BRAKE gently so the whole car stops inside '
        + 'the box. Stand still for one second. Do not roll past the thick line at its end.',
      target: onPedals(['brake']) },
    { title: FAILS,
      text: () => 'Hitting anything, knocking a cone, using RESET, rolling past the end of the '
        + 'box or taking more than 90 seconds fails it. RESTART is free: try again as often as '
        + 'you like.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  // the card that comes up as the car nears the box
  tc1brake: [
    { title: 'BRAKE NOW',
      text: () => 'The box is close. Come off the gas and brake gently: the whole car must stop '
        + 'inside the painted lines.',
      target: onPedals(['brake']) },
  ],
  tc2: [
    { title: 'ONE CLEAN LAP',
      text: () => 'MISSION 2. Keep left, stay on the road and keep to 30. A learner who brushes a '
        + 'kerb has not learned yet. Slow is fine.',
      target: onCar },
    { title: 'KEEP LEFT',
      text: () => 'Drive round the ring road once, clockwise. Keep to the left lane, and slow '
        + 'down for the roundabouts: give way to anything already on them.',
      target: onCar },
    { title: 'KEEP TO 30',
      text: () => 'Watch your speed here. Over 50 km/h (30 mph) for more than two seconds in '
        + 'all fails the lap.',
      target: (scene: GuideScene) => scene.L.speed },
    { title: 'THE LAP',
      text: () => 'Your lap time starts when you move. The lap ends when you cross the line '
        + 'again.',
      target: (scene: GuideScene) => scene.L.lap },
    { title: FAILS,
      text: () => 'Touching anything (a car, a kerb, a post, a cone), using RESET, or putting a '
        + 'wheel off the tarmac for more than a second fails it. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
};
