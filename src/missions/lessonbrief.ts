// missions/lessonbrief.ts - WHAT EACH REBUILT LESSON ASKS, AS DATA (?advlessons2): a line a
// step and the last the way the car should END UP. The lesson's first cards (cards.ts) and the
// prompt a reset or restart shows again read it; the teacher says the first step in the box.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonId } from './advanced.ts';

/** The brief of each lesson. */
export const LESSON_BRIEFS: Record<LessonId, string[]> = {
  adv1: FIX.lessonpath ? ['1. Drive down the road flat out: 35 MPH at the white line.',
    '2. Brake only once your front wheels are over the line, then ease off to steer.',
    '3. Steer round the cluster of cones, either side. Stay between the rows of cones.',
    'END UP: through the cone path, no cone touched.']
    : ['1. Drive down the road flat out: 40 MPH at the white line.',
    '2. Brake AFTER the white line, not before, and within a second of it. Hard and straight.',
    '3. Steer round the cone without touching it. If the front wheels lock, ease off the brake.',
    '4. Stop before the barrier. Then, on the wet pan: turn in, stab the throttle to get the '
      + 'back out, steer into the slide and catch it. Twice.',
    'END UP: stopped, straight, short of the barrier; then under control after two slides.'],
  adv2: FIX.lessonpath ? ['1. Drive in through the gate at 20 MPH or more.',
    '2. In the painted zone: steer LEFT and pull the handbrake. Let go when the car is round.',
    '3. Counter steer, then gas out through the same gate, nose first.',
    '4. Round the outside, in again, and the same to the RIGHT. 2 turns in all, within '
      + NUM.L2_TIME_S + ' seconds, at most ' + NUM.L2_CONES_MAX + ' cones down.',
    'END UP: facing out of the gate, driving out of it, twice.']
    : ['1. Drive in through the gate at about 25 MPH.',
    '2. At the white line: steer LEFT and pull the handbrake. Let go when the car is round.',
    '3. Counter steer, then power out through the same gate, nose first.',
    '4. Turn round outside and come in again. This time the RIGHT. Both within '
      + NUM.L2_TIME_S + ' seconds, at most ' + NUM.L2_CONES_MAX + ' cones down.',
    'END UP: facing out of the gate, driving out of it, twice.'],
  adv3: [FIX.lessontips ? '1. Roll round at about 20 mph, island on your right.'
    : '1. Build speed round the ring, island on your right. Feather the throttle.',
    '2. Turn in and power to get the back out. Steer into the slide.',
    '3. Hold it: keep the throttle on and steer with it. Counter steer if it is too much.',
    '4. Go right round the island, no spin, no stopping. At most ' + NUM.L3_CONES_MAX
      + ' cones down.',
    'END UP: sideways round the island, nose in and tail out, for '
      + NUM.DRIFT_CHAIN_S + ' seconds in a row.'],
  adv4: ['1. Lights on first. It is dark and the road is wet.',
    '2. Follow the teacher: every turn is called early (left, right, straight on).',
    '3. Weave the cones, at most ' + NUM.L4_CONES_MAX + ' down, and keep to the route. Smooth: the '
      + 'road is slippery.',
    '4. One lap in ' + NUM.L4_TIME_S + ' seconds, then stop in the box at the end, not past it.',
    'END UP: stopped square in the box, lights on, inside the time.'],
};
