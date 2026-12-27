// missions/cards.ts - THE MISSIONS' WALKTHROUGH CARDS: the guide's own RULES decks
// (guide.ts spreads MISSION_RULES into RULES): shown the first time a mission starts
// (carsim.rulesSeen tc1 .. tc5), replayed from the pause menu, and a card or two opened mid-run
// when the car nears the goal. They point at the controls with the guide's own highlight; no
// banner, no new HUD.
import { withProgressCards } from './progresscards.ts';
import { FIX } from '../core/fixes.ts';
import { missionNumber } from './testcentre.ts';
import { LESSON_BRIEFS } from './lessonbrief.ts';
import { withGoalCards } from './goalcards.ts';
import { ADV_LESSONS } from './advancedata.ts';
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
// the first words of a mission's first card: its number in the list
const lesson = (missionId: string): string => 'MISSION ' + missionNumber(missionId) + '. ';

/**
 * The cards of a rebuilt advanced lesson (?advlessons2): its title and the first two steps, the
 * rest of the steps, and how the car should end up (all read from the lesson's brief).
 * @param lessonId the lesson (adv1 .. adv4)
 * @returns the cards
 */
function lessonCards(lessonId: keyof typeof LESSON_BRIEFS): GuideCard[] {
  // (?clearlessons: the start card is the goal card alone, one headline and one line)
  if (FIX.clearlessons) return [];
  const brief = LESSON_BRIEFS[lessonId];
  const title = ADV_LESSONS.find((one) => one.id === lessonId)!.title;
  const steps = brief.slice(0, -1), ending = brief[brief.length - 1];
  return [{ title, text: () => steps.slice(0, 2).join(' '), target: onCar },
    { title: 'THEN', text: () => steps.slice(2).join(' '), target: onCar },
    { title: 'HOW IT SHOULD END', text: () => ending.replace('END UP: ', 'You should end up: '),
      target: onCar }];
}

/** The decks as the data has them. */
const RAW_RULES: Record<string, GuideCard[]> = {
  ...(FIX.advlessons2 ? { adv1: lessonCards('adv1'), adv2: lessonCards('adv2'),
    adv3: lessonCards('adv3'), adv4: lessonCards('adv4') } : {}),
  tc1: [
    { title: 'PULL AWAY',
      text: () => lesson('tc1') + 'Hold the pedal gently, steer to the box, then brake. '
        + 'Smooth stops are what an examiner wants. The first lesson: the car does what '
        + 'your feet and hands tell it.'
        + (FIX.tcexaminer ? ' Before you pull out, tap the RIGHT arrow (or press E). The test '
          + 'marks you on the indicator. Your TEACHER talks you through it, in a box on the '
          + 'screen.' : ''),
      target: onCar },
    { title: 'STEP 1: GAS',
      text: () => 'Ease the GAS down. A light press and the car rolls away. You do not need '
        + 'much: this car is small and quick to wake.',
      target: onPedals(['throttle']) },
    { title: 'STEP 2: THE BOX',
      text: () => (FIX.tcmissions2 ? 'Pull out of the bay, turn RIGHT and head east. The white '
        + 'STOP BOX is painted on the road about 50 m ahead of you: it comes into view as you '
        + 'drive. Steer with small moves.'
        : 'The white STOP BOX is painted on the road 60 m straight ahead: it comes into '
        + 'view as you drive. Keep the car straight and drive towards it. Steer with small '
        + 'moves.'),
      target: onCar },
    { title: 'STEP 3: BRAKE',
      text: () => 'Lift off the gas early, then press BRAKE gently so the whole car stops inside '
        + 'the box. Stand still for one second. Do not roll past the thick line at its end.',
      target: onPedals(['brake']) },
    { title: FAILS,
      text: () => 'Hitting anything, knocking a cone, using RESET, rolling well past the end of '
        + 'the box fails it. A nose just over the line is only an advisory on the sheet. '
        + 'RESTART is free: try again as often as you like.',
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
      text: () => lesson('tc2') + 'Keep left, stay on the road and keep to 30. A learner who '
        + 'brushes a kerb has not learned yet. Slow is fine.',
      target: onCar },
    { title: 'KEEP LEFT',
      text: () => (FIX.tcexaminer ? 'In the UK you drive on the LEFT. At roundabouts, give way '
        + 'to traffic from your RIGHT and go round clockwise. Drive round the ring road once, '
        + 'clockwise, in the left lane. Signal LEFT before you leave a roundabout. The test '
        + 'marks you on it.'
        : 'Drive round the ring road once, clockwise. Keep to the left lane, and slow '
        + 'down for the roundabouts: give way to anything already on them.'),
      target: onCar },
    { title: 'KEEP TO 30',
      text: () => 'Watch your speed here. Over 30 mph (48 km/h) is an advisory on the sheet. '
        + 'Over 35 mph (56 km/h) for more than a second fails the lap.',
      target: (scene: GuideScene) => scene.L.speed },
    { title: 'THE LAP',
      text: () => 'Your lap time starts when you move. The lap ends when you cross the line '
        + 'again.',
      target: (scene: GuideScene) => scene.L.lap },
    { title: FAILS,
      text: () => 'Hitting anything (a car, a post, a cone), using RESET, or a wheel off the '
        + 'tarmac for more than ' + (FIX.lessontips ? '2 seconds' : 'a second')
        + ' fails it. A light touch or a wheel off for a moment '
        + 'is only an advisory. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc3: [
    { title: 'PARK IT',
      text: () => lesson('tc3') + (FIX.tcexaminer
        ? 'All in car park A: roll into a bay nose first, pull out of it, then back into the next '
          + 'bay. '
        : 'Roll in nose first, then back into the next bay, then pull out. ')
        + 'Look round the car: the camera shows what you cannot.',
      target: onCar },
    { title: 'STEP 1: THE MARKED BAY',
      text: () => (FIX.tcexaminer ? 'You start at the entrance of car park A. The bay with the '
        + 'cross painted in it is ahead on your LEFT, between two parked cars. Drive in nose '
        + 'first and stop with the whole car inside the lines, straight (within 8 degrees), '
        + 'and stay still for a second. Your teacher says WELL PARKED when it counts, and '
        + 'tells you what is missing if it does not.'
        : 'In this car park, the bay with the cross painted in it is yours, between two '
        + 'parked cars. Drive in nose first and stop with the whole car inside the lines, '
        + 'straight (within 8 degrees). Stand still for one second.'),
      target: onCar },
    { title: FIX.tcexaminer ? 'STEP 2: PULL OUT' : 'STEP 2: THE REVERSE BAY',
      text: () => (FIX.tcexaminer ? 'Look behind you and hold R to reverse straight out '
        + 'of the bay into the aisle. Then drive on east through the painted box on the aisle, '
        + 'slowly.'
        : 'The next marked bay is in the car park across the grounds. Drive past it, stop, '
        + 'then hold R to reverse and back in. Straighten up and stop inside the lines.'),
      target: onPedals(['reverse']) },
    { title: FIX.tcexaminer ? 'STEP 3: THE REVERSE BAY' : 'STEP 3: PULL OUT',
      text: () => (FIX.tcexaminer ? 'Drive on east past the next marked bay, on your LEFT, and '
        + 'stop. Then hold R to reverse in, steering the back of the car into the bay. Straighten '
        + 'up, stop inside the lines and stay still. That ends the lesson.'
        : 'Drive forward out of the bay and out of the car park to the marked box on its '
        + 'entrance road.'),
      target: onCar },
    { title: FAILS,
      text: () => 'Hitting anything (a parked car too), knocking a cone, using RESET, parking '
        + 'across the next bay, or giving up with the car half in a bay fails it. A light '
        + 'touch, a wheel on the line or a slightly crooked park is only an advisory. '
        + 'RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
    ...(FIX.tcexaminer ? [{ title: 'WHAT THE TEST ADDS',
      text: () => 'The test also has a hill start, a parallel park, signalling and more '
        + 'roundabout exits. The last mission is the test: an examiner, not a teacher.',
      target: onCar }] : []),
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
      text: () => (FIX.tcexaminer ? 'Well parked. Reverse straight out of the bay into the aisle, '
        + 'then drive on east through the painted box.'
        : 'Well parked. Drive forward out of the bay and along the road to the marked box.'),
      target: onCar },
  ],
  tc4: [
    { title: 'CONES',
      text: () => lesson('tc4') + 'Weave round five cones, drive on through a coned box, then '
        + 'reverse back into it. The white line on the ground shows the way. Look at the '
        + 'next cone, not the one you are passing.',
      target: onCar },
    { title: 'STEP 1: THE SLALOM',
      text: () => 'Follow the white line east: it bends round each cone, one side then the '
        + 'other. Pass every cone on the side the line takes you. Go slowly and smoothly. '
        + 'Brushing a cone is only an advisory; knocking one over fails it.',
      target: onCar },
    { title: 'STEP 2: THE BOX',
      text: () => 'After the last cone drive straight on through the coned box and stop a few '
        + 'metres past it, at the arrow. Then hold R and reverse straight back in, so the '
        + 'whole car is inside the lines and straight. Stand still for one second.',
      target: onPedals(['reverse']) },
    { title: FAILS,
      text: () => 'Knocking a cone over, a cone passed on the wrong side, hitting anything, '
        + 'using RESET, or giving up with the car half in the box fails it. A brushed cone '
        + 'or a crooked park is only an advisory. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc4box: [
    { title: 'REVERSE INTO THE BOX',
      text: () => 'The coned box is ahead. Drive straight through it, stop at the arrow past it, '
        + 'then hold R and reverse straight back in between the cones.',
      target: onPedals(['reverse']) },
  ],
  tc6: [
    { title: 'THE CONE SLALOM',
      text: () => lesson('tc6') + 'Weave through the five cones'
        + (FIX.tcexaminer ? ': LEFT, RIGHT, LEFT, and so on (or RIGHT first, whichever you '
          + 'like), then drive' : ', then drive')
        + ' forward and stop in the painted box. No reversing. Look at the next cone, not the '
        + 'one you are passing.',
      target: onCar },
    { title: 'STEP 1: WEAVE',
      text: () => 'Drive east along the row of cones. Pass the first cone on either side, the '
        + 'next one on the OTHER side, and so on: left, right, left, right. Go slowly and '
        + 'smoothly. Brushing a cone is only an advisory; knocking one over fails it.',
      target: onCar },
    { title: 'STEP 2: STOP IN THE BOX',
      text: () => 'After the last cone drive straight on to the painted box and stop with the '
        + 'whole car inside it. Stand still for one second. Do not reverse.',
      target: onPedals(['brake']) },
    { title: FAILS,
      text: () => 'Knocking a cone over, passing two cones on the same side, hitting anything '
        + 'or using RESET fails it. A brushed cone or a nose over the line is only an '
        + 'advisory. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc6box: [
    { title: 'STOP IN THE BOX',
      text: () => 'The box is ahead. Come off the gas and brake gently: the whole car must stop '
        + 'inside the painted lines.',
      target: onPedals(['brake']) },
  ],
  tc5: [
    { title: 'THE TEST',
      text: () => lesson('tc5') + 'An examiner sits beside you. Drive the '
        + 'test route: it uses everything you learned. Five small mistakes or one big one and '
        + 'you resit this test only.',
      target: onCar },
    { title: 'THE ROUTE',
      text: () => 'You start at the kerb of the service road, facing the T: turn LEFT at the end. '
        + 'Over the zebra, take the '
        + '2ND EXIT at the roundabout. Stop in the HILL BOX and pull away. 3RD EXIT at the next '
        + 'roundabout, RIGHT into Park Street, reverse into the marked bay. Then west, RIGHT '
        + 'up the spine, 1ST EXIT, over the zebra, RIGHT and back to the office box.',
      target: onCar },
    { title: FIX.tcexaminer ? 'THE EXAMINER' : 'THE SIGNS',
      text: () => (FIX.tcexaminer ? 'The examiner tells you what he wants a few seconds before '
        + 'each junction, in a box on the screen: TAKE THE NEXT RIGHT, TAKE THE SECOND EXIT and '
        + 'so on. It goes when the junction is done. Follow the road ahead and keep LEFT unless '
        + 'he says otherwise. Read the arrows on the road. There is no line to follow. If you '
        + 'take a wrong turn he tells you to turn round and go back. He also reminds you to '
        + 'SIGNAL, and to WATCH YOUR SPEED.'
        : 'Blue boards stand at every turn and say what the examiner wants: TURN RIGHT, '
        + '2ND EXIT and so on. The hill and the parking bay are painted on the road. There is '
        + 'no painted line to follow: read the signs.'),
      target: onCar },
    { title: 'SLOW DOWN',
      text: () => 'The limit on the site is 30 mph (48 km/h), on the signs along the route. Over '
        + 'it is a minor fault; over 35 mph (56 km/h) for more than a second fails. There is '
        + 'no other speed to keep: slow down for roundabouts and the zebra as you would in '
        + 'real life, to give way to anyone.',
      target: (scene: GuideScene) => scene.L.speed },
    { title: 'BIG AND SMALL MISTAKES',
      text: () => 'FAIL AT ONCE: hitting anything, a cone knocked, RESET, off the road for '
        + 'over 2 seconds, over 35 mph, or giving up half-parked. FIVE MINORS FAIL: a light '
        + 'touch, a cone brushed, over 30 mph, rolling back on the hill, a crooked '
        + 'park'
        + (FIX.tcexaminer ? ', over the centre line for a second. SIGNALLING IS JUDGED: use '
          + 'the indicator (the arrow buttons, or Q and E) in good time before every turn, '
          + 'before you leave a roundabout, before you pull up and before you move off. '
          + 'Forgetting it, or signalling the wrong way, is a minor for each. The wrong side '
          + 'of the road for 3 seconds, or the wrong way round a roundabout, fails' : '')
        + '. The sheet lists each one. RESTART is free.',
      target: (scene: GuideScene) => scene.L.restart },
  ],
  tc5hill: [
    { title: 'HILL START',
      text: () => 'Stop with the whole car in the painted box on the slope and stand still for '
        + 'a second. Then pull away without rolling back: bring the gas up as you let the '
        + 'brake go. Rolling back over a metre is a minor fault.',
      target: onPedals(['throttle']) },
  ],
  tc5park: [
    { title: 'PARALLEL PARK',
      text: () => 'The marked bay is on the left, between two parked cars. Drive past it, stop, '
        + 'then hold R and back in, steering towards the kerb. Straighten up and stop inside '
        + 'the lines.',
      target: onPedals(['reverse']) },
  ],
};

/**
 * ?licflow: RESET starts a mission again instead of failing it, and the cards say so.
 * @param text a card's words
 * @returns the words with the old RESET rule taken out and the new one said
 */
function licflowWords(text: string): string {
  if (!FIX.licflow) return text;
  return text.replace('or using RESET fails', 'fails').replace('using RESET, ', '')
    .replace('a cone knocked, RESET, ', 'a cone knocked, ')
    .replace('RESTART is free', 'RESET or RESTART starts it again, free');
}

/** The decks, by the mission's id (guide.ts RULES keys). */
const GOALED = FIX.advlessons2 ? withGoalCards(RAW_RULES) : RAW_RULES;
// (?testprogress) the card that rings the progress box comes after each goal card
const DECKS = FIX.testprogress && FIX.advlessons2 ? withProgressCards(GOALED) : GOALED;
export const MISSION_RULES: Record<string, GuideCard[]> = Object.fromEntries(
  Object.entries(DECKS).map(([key, cards]) => [key, cards.map((card) => (card.text
    ? { ...card, text: (scene: GuideScene) => licflowWords(card.text!(scene)) } : card))]));
