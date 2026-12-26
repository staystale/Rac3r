// missions/lessonlines.ts - THE WORDS OF THE REBUILT ADVANCED LESSONS (?advlessons2): the teacher's
// opening of each lesson (what to do, step by step, and how the car should END UP), the calls that
// come in time to act on, the coaching that follows what the car does, and the tips after a miss.
// Short, plain, in capitals as the other lines. No imports: the node tools read this file too.

/** The ideas of the rebuilt lessons (all start with les: the instructor's own manners apply). */
export type LessonIdea =
  // 1 SKID CONTROL
  | 'lesSkidOpen' | 'lesSkidFoot' | 'lesSkidEarly' | 'lesSkidBrake' | 'lesSkidLocked'
  | 'lesSkidCone' | 'lesSkidStopped' | 'lesSkidSlide' | 'lesSkidPower' | 'lesSkidInto'
  | 'lesSkidCounter' | 'lesSkidCaught1' | 'lesSkidCaught2' | 'lesSkidDone'
  // 2 HANDBRAKE TURNS
  | 'lesHbOpen' | 'lesHbFaster' | 'lesHbLeft' | 'lesHbRight' | 'lesHbCounter' | 'lesHbOut'
  | 'lesHbBack' | 'lesHbTime' | 'lesHbDone'
  // 3 DRIFT CONTROL
  | 'lesDriftOpen' | 'lesDriftFeather' | 'lesDriftPower' | 'lesDriftInto' | 'lesDriftTurn'
  | 'lesDriftCounter' | 'lesDriftHold' | 'lesDriftHalf' | 'lesDriftDone'
  // 4 NIGHT AND WET
  | 'lesNightOpen' | 'lesNightLights' | 'lesNightLeft1' | 'lesNightStreet' | 'lesNightLeft2'
  | 'lesNightRound1' | 'lesNightAlong' | 'lesNightRound2' | 'lesNightBox' | 'lesNightTime'
  | 'lesNightDone'
  // after a miss: the tip the next try opens with
  | 'lesTipEarly' | 'lesTipSlow' | 'lesTipLate' | 'lesTipCone' | 'lesTipBarrier' | 'lesTipSpun'
  | 'lesTipCaught' | 'lesTipWay' | 'lesTipOut' | 'lesTipTime' | 'lesTipShort' | 'lesTipLost'
  | 'lesTipLights' | 'lesTipBox' | 'lesTipHit' | 'lesTipReset';

/** The lines of the rebuilt lessons. */
export const LESSON_LINES: Record<LessonIdea, string[]> = {
  lesSkidOpen: ['FLAT OUT DOWN THE ROAD: 40 MPH AT THE WHITE LINE. BRAKE AFTER THE LINE, '
    + 'NOT BEFORE.'],
  lesSkidFoot: ['KEEP YOUR FOOT DOWN. YOU NEED 40 MPH AT THE LINE.'],
  lesSkidEarly: ['NOT YET. THE BRAKE GOES ON AFTER THE WHITE LINE.'],
  lesSkidBrake: ['BRAKE NOW. HARD AND STRAIGHT, THEN STEER ROUND THE CONE.'],
  lesSkidLocked: ['THE FRONT WHEELS ARE LOCKED. EASE OFF THE BRAKE A LITTLE, THEN STEER.'],
  lesSkidCone: ['STEER ROUND THE CONE. EASE THE BRAKE TO STEER.'],
  lesSkidStopped: ['STOPPED, STRAIGHT AND SHORT OF THE BARRIER. NOW THE SLIDE.'],
  lesSkidSlide: ['SPEED UP ROUND THE PAN. TURN IN AND STAB THE THROTTLE TO GET THE BACK OUT.'],
  lesSkidPower: ['POWER, POWER. TURN IN AND GET THE BACK OUT.'],
  lesSkidInto: ['STEER INTO IT. FEATHER THE THROTTLE.', 'STEER INTO IT MORE.'],
  lesSkidCounter: ['COUNTER STEER. EASE OFF THE THROTTLE.'],
  lesSkidCaught1: ['CAUGHT IT. ONE MORE.'],
  lesSkidCaught2: ['THAT IS TWO. WELL CAUGHT.'],
  lesSkidDone: ['A WET STOP AND TWO CATCHES. THAT IS SKID CONTROL.'],
  lesHbOpen: ['TWO TURNS, AGAINST THE CLOCK. IN THROUGH THE GATE, SPIN ROUND, AND OUT THE SAME '
    + 'GATE. LEFT FIRST, THEN RIGHT.'],
  lesHbFaster: ['MORE SPEED THROUGH THE GATE. ABOUT 25 MPH.'],
  lesHbLeft: ['NOW. STEER LEFT AND PULL THE HANDBRAKE.'],
  lesHbRight: ['NOW. STEER RIGHT AND PULL THE HANDBRAKE.'],
  lesHbCounter: ['LET THE HANDBRAKE GO. COUNTER STEER.'],
  lesHbOut: ['POWER, POWER. OUT OF THE GATE.'],
  lesHbBack: ['THAT IS ONE. TURN ROUND AND BACK IN FOR THE RIGHT.'],
  lesHbTime: ['TEN SECONDS LEFT.'],
  lesHbDone: ['LEFT AND RIGHT, OUT THE SAME GATE. THAT IS A HANDBRAKE TURN.'],
  lesDriftOpen: ['SLIDE ROUND THE ISLAND. BUILD SPEED, THEN POWER INTO A SLIDE. END UP SIDEWAYS '
    + 'ROUND THE CONES, NOSE IN AND TAIL OUT.'],
  lesDriftFeather: ['FEATHER THE THROTTLE. BUILD THE SPEED SMOOTHLY.'],
  lesDriftPower: ['NOW TURN IN AND POWER, POWER. GET THE BACK OUT.'],
  lesDriftInto: ['STEER INTO IT. KEEP THE THROTTLE ON.', 'STEER INTO IT MORE.'],
  lesDriftTurn: ['TURN MORE. STEER IN TO THE ISLAND.'],
  lesDriftCounter: ['COUNTER STEER. EASE OFF A LITTLE.'],
  lesDriftHold: ['HOLD IT. POWER, POWER, KEEP IT SLIDING.'],
  lesDriftHalf: ['HALF WAY ROUND. KEEP IT SIDEWAYS.'],
  lesDriftDone: ['SIDEWAYS ROUND THE ISLAND. THAT IS DRIFT CONTROL.'],
  lesNightOpen: ['A TIMED LAP IN THE DARK AND WET. LIGHTS ON, THEN FOLLOW MY CALLS, AND STOP '
    + 'IN THE BOX AT THE END.'],
  lesNightLights: ['LIGHTS FIRST. TAP LIGHTS.'],
  lesNightLeft1: ['AT THE END OF THE ROAD, TURN LEFT ONTO PARK STREET. EASE OFF FOR IT.'],
  lesNightStreet: ['STRAIGHT ON ALONG PARK STREET. WEAVE THE CONES, SMOOTH.'],
  lesNightLeft2: ['LEFT AT THE END, THEN ON TO THE ROUNDABOUT.'],
  lesNightRound1: ['AT THE ROUNDABOUT, TAKE THE FIRST EXIT.'],
  lesNightAlong: ['STRAIGHT ON ALONG THE ROAD, UP THE HILL.'],
  lesNightRound2: ['AT THE ROUNDABOUT, TAKE THE FIRST EXIT, DOWN THE ROAD.'],
  lesNightBox: ['STOP IN THE BOX ON THE LEFT.'],
  lesNightTime: ['TWENTY SECONDS LEFT. KEEP IT MOVING.'],
  lesNightDone: ['IN THE BOX, IN TIME, IN THE DARK AND WET. THAT IS NIGHT DRIVING.'],
  lesTipEarly: ['YOU BRAKED TOO SOON. BRAKE AFTER THE LINE. AGAIN.'],
  lesTipSlow: ['TOO SLOW AT THE LINE. FLAT OUT, 40 MPH. AGAIN.'],
  lesTipLate: ['BRAKE WITHIN A SECOND OF THE LINE. AGAIN.'],
  lesTipCone: ['YOU HIT A CONE. BRAKE, THEN EASE OFF TO STEER. AGAIN.'],
  lesTipBarrier: ['YOU WENT PAST THE BARRIER. BRAKE HARDER, STRAIGHT AFTER THE LINE. AGAIN.'],
  lesTipSpun: ['YOU SPUN. COUNTER STEER EARLIER AND EASE OFF THE THROTTLE. AGAIN.'],
  lesTipCaught: ['THE SLIDE WENT ON. STEER INTO IT AND EASE THE THROTTLE. AGAIN.'],
  lesTipWay: ['THAT WAS THE WRONG WAY ROUND. LEFT FIRST, THEN RIGHT. AGAIN.'],
  lesTipOut: ['OUT THROUGH THE SAME GATE, NOSE FIRST. AGAIN.'],
  lesTipTime: ['OUT OF TIME. CARRY MORE SPEED IN AND GO AT ONCE. AGAIN.'],
  lesTipShort: ['NOT LONG ENOUGH. POWER AND KEEP IT SLIDING ROUND THE ISLAND. AGAIN.'],
  lesTipLost: ['YOU LOST IT. FEATHER THE THROTTLE, STEER INTO THE SLIDE. AGAIN.'],
  lesTipLights: ['YOUR LIGHTS GO ON FIRST. AGAIN.'],
  lesTipBox: ['STOP IN THE BOX, ALL OF THE CAR. AGAIN.'],
  lesTipHit: ['YOU HIT SOMETHING. SMOOTHER, AND EARLIER ON THE BRAKE. AGAIN.'],
  lesTipReset: ['NO RESET. TAKE YOUR TIME. AGAIN.'],
};
