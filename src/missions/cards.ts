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
  tc3: [
    { title: 'PARK IT',
      text: () => 'MISSION 3. Roll in nose first, then back into the next bay, then pull out. '
        + 'Look round the car: the camera shows what you cannot.',
      target: onCar },
    { title: 'STEP 1: THE MARKED BAY',
      text: () => 'In this car park, the bay with the cross painted in it is yours, between two '
        + 'parked cars. Drive in nose first and stop with the whole car inside the lines, '
        + 'straight (within 8 degrees). Stand still for one second.',
      target: onCar },
    { title: 'STEP 2: THE REVERSE BAY',
      text: () => 'The next marked bay is in the car park across the grounds. Drive past it, stop, '
        + 'then hold R to reverse and back in. Straighten up and stop inside the lines.',
      target: onPedals(['reverse']) },
    { title: 'STEP 3: PULL OUT',
      text: () => 'Drive forward out of the bay and out of the car park to the marked box on its '
        + 'entrance road. Take your time: three minutes is plenty.',
      target: onCar },
    { title: FAILS,
      text: () => 'Hitting anything (a parked car too), knocking a cone, using RESET, putting a '
        + 'wheel over a bay line into the next bay, or taking more than five minutes fails it. A '
        + 'badly parked car is not a fail: pull out and try again. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc3fwd: [
    { title: 'THE MARKED BAY',
      text: () => 'The crossed bay is ahead, between two parked cars. Go slowly, swing wide, then '
        + 'turn in. Stop with the whole car inside the lines.',
      target: onCar },
  ],
  tc3rev: [
    { title: 'REVERSE IN',
      text: () => 'The crossed bay is the one to back into. Drive past it, stop, then hold R and '
        + 'steer the back of the car into the bay. Go gently.',
      target: onPedals(['reverse']) },
  ],
  tc3out: [
    { title: 'NOW PULL OUT',
      text: () => 'Well parked. Drive forward out of the bay and along the road to the marked box.',
      target: onCar },
  ],
  tc4: [
    { title: 'CONES',
      text: () => 'MISSION 4. Weave through, gate by gate, then reverse into the box. Hit a cone '
        + 'and you go again. Look at the next cone, not the one you are passing.',
      target: onCar },
    { title: 'STEP 1: THE SLALOM',
      text: () => 'Drive east between the eight cones, passing each one on its other side from '
        + 'the last. Slow and smooth beats quick.',
      target: onCar },
    { title: 'STEP 2: THE GATES',
      text: () => 'Three gates, two cones each. Follow the painted arrows: through the first '
        + 'going east, loop round and back through the second going west, loop round and '
        + 'through the third going east. Missing a gate fails the course.',
      target: onCar },
    { title: 'STEP 3: THE BOX',
      text: () => 'Last, the coned box. Drive past it, stop, hold R and back in so the whole car '
        + 'is inside, straight with the box. Stand still for one second.',
      target: onPedals(['reverse']) },
    { title: FAILS,
      text: () => 'Knocking or moving a cone, missing a gate, hitting anything, using RESET or '
        + 'taking more than three minutes fails it. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc4box: [
    { title: 'REVERSE INTO THE BOX',
      text: () => 'The coned box is ahead. Drive past it, stop, then hold R and back in between '
        + 'the cones.',
      target: onPedals(['reverse']) },
  ],
};
