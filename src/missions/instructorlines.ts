// missions/instructorlines.ts - THE INSTRUCTOR'S WORDS AS DATA (?instructor=1, the ARDS test), and
// the stable clip id of every teacher, examiner and instructor line (the voice clips are named by
// it: assets/instructor/<role>/<id>.mp3, see missions/instructorvoice.ts). Its one import is data
// with no imports of its own, so the node tools read this file too.
import { LESSON_LINES } from './lessonlines.ts';
import type { LessonIdea } from './lessonlines.ts';

/** The ideas the instructor has a line for; each has 1 to 3 wordings, one picked at random. */
export type CueIdea = 'start' | 'outLap' | 'timedLap' | 'whoa' | 'brakeEarlier' | 'brakeLater'
  | 'pace' | 'throttle' | 'gentle' | 'offTrack' | 'room' | 'praise' | 'failContact' | 'failCut'
  | 'failSlow' | 'failCones' | 'failRoad' | 'failReset' | 'cone' | 'passed' | 'holdUp'
  | AdvancedIdea | LessonIdea;

/** The ideas of the advanced licence's four lessons (?advlicence; missions/advanced.ts). */
export type AdvancedIdea = 'advIntro1' | 'advIntro2' | 'advIntro3' | 'advIntro4' | 'advSlideNow'
  | 'advCaught'
  | 'advLine' | 'advFaster' | 'brakeNow' | 'advStopOk' | 'advSpun' | 'advNotCaught' | 'advLate'
  | 'advHitCone' | 'advHbSlow' | 'advHbSpun' | 'advHbShort' | 'advHbDone' | 'advDriftMore'
  | 'advDriftHold' | 'advDriftFar' | 'advDriftShort' | 'advDriftCones' | 'advDriftDone'
  | 'advLights' | 'advSlowDark' | 'advDarkCar' | 'advNightDone' | 'advNoLights' | 'advTooFast'
  | 'advPassed' | 'advHit' | 'advHitSkid' | 'advHitHb' | 'advHitDrift' | 'advStopShort'
  | 'advRetry' | 'advAll' | 'advReset';

/** The advanced licence's lines (short, friendly; a tip follows from what went wrong). */
const ADVANCED_LINES: Record<AdvancedIdea, string[]> = {
  advIntro1: ['DOWN THE ROAD ONTO THE PAN. THROUGH THE LINE AT ABOUT THIRTY MILES AN HOUR.'],
  advSlideNow: ['NOW THE SLIDE. ROUND THE PAN, THEN STAB THE THROTTLE MID-CORNER.'],
  advIntro2: ['BRING IT UP TO ABOUT TWENTY FIVE MILES AN HOUR. LOCK OVER AND PULL THE HANDBRAKE.'],
  advIntro3: ['STEADY ROUND THE CONES, THEN LET THE BACK STEP OUT AND HOLD IT.'],
  advIntro4: ['DARK AND WET. LIGHTS ON FIRST, THEN FOLLOW THE ROAD TO PARK STREET.'],
  advCaught: ['CAUGHT IT. STEER INTO THE SLIDE AND EASE THE THROTTLE.'],
  advLine: ['NOW THE STOP. UP THE ROAD, TURN ROUND, THEN DOWN THROUGH THE LINE AT ABOUT THIRTY.'],
  advFaster: ['TOO SLOW THROUGH THE LINE. GO ROUND AND DOWN THE ROAD AGAIN, ABOUT THIRTY.'],
  brakeNow: ['BRAKE NOW. FIRM, AND STEER ROUND THE CONE.'],
  advStopOk: ['STOPPED AND STEERED. IF THE WHEELS LOCK, LET GO TO STEER.'],
  advStopShort: ['STOPPED. NEXT TIME STEER ROUND THE CONE TOO. IF THE WHEELS LOCK, LET GO.'],
  advSpun: ['YOU LOST IT. EASE OFF THE THROTTLE, LOOK WHERE YOU WANT TO GO, AND AGAIN.'],
  advNotCaught: ['STEER INTO THE SLIDE AND EASE THE THROTTLE. AGAIN.'],
  advLate: ['TOO SLOW ON THE BRAKE. ON WET ROAD LEAVE AT LEAST DOUBLE THE GAP. AGAIN.'],
  advHitCone: ['YOU HIT A CONE. BRAKE FIRMLY, THEN STEER. IF THE WHEELS LOCK, LET GO TO STEER.'],
  advHbSlow: ['MORE SPEED AND A LONGER PULL.'],
  advHbSpun: ['TOO FAR. COUNTER-STEER AND GET BACK ON THE THROTTLE. AGAIN.'],
  advHbShort: ['NOT ROUND. MORE SPEED AND A LONGER PULL. AGAIN.'],
  advHbDone: ['THERE IT IS. THE HANDBRAKE LOCKS THE REAR. ON A REAL ROAD THAT IS A SKID.'],
  advDriftMore: ['MORE THROTTLE. LET IT SLIDE.'],
  advDriftHold: ["THAT'S IT. HOLD IT."],
  advDriftFar: ['TOO FAR. EASE OFF AND STEER WITH IT.'],
  advDriftShort: ['HOLD IT LONGER. LOOK WHERE YOU WANT TO GO. AGAIN.'],
  advDriftCones: ['TOO MANY CONES. KEEP IT IN THE LANE. AGAIN.'],
  advDriftDone: ["THAT'S A DRIFT. YOU HELD IT."],
  advLights: ['LIGHTS. TAP LIGHTS.'],
  advSlowDark: ['YOU CAN ONLY STOP INSIDE YOUR LIGHTS. EASE OFF.'],
  advDarkCar: ['DARK PARKED CAR AHEAD ON THE LEFT. STOP BEHIND IT.'],
  advNightDone: ["STOPPED IN YOUR LIGHTS. THAT'S THE RULE."],
  advNoLights: ['YOU NEED YOUR LIGHTS ON. AGAIN.'],
  advTooFast: ['TOO FAST FOR YOUR LIGHTS. AT NIGHT, STOP INSIDE WHAT YOU CAN SEE. AGAIN.'],
  advPassed: ['YOU DROVE PAST IT. STOP BEHIND IT. AGAIN.'],
  advHit: ['YOU HIT SOMETHING. SLOWER, SO YOU CAN STOP IN YOUR LIGHTS. AGAIN.'],
  advHitSkid: ['YOU HIT SOMETHING. KEEP IT ON THE PAN AND STEER INTO THE SLIDE. AGAIN.'],
  advHitHb: ['YOU HIT SOMETHING. GIVE YOURSELF MORE ROOM, THEN COUNTER-STEER. AGAIN.'],
  advHitDrift: ['YOU HIT SOMETHING. KEEP IT IN THE LANE, ROUND THE ISLAND. AGAIN.'],
  advRetry: ['THIS TAKES A FEW GOES. TAKE A BREATH.'],
  advAll: ["THAT'S THE LOT. DRIVE SAFELY OUT THERE."],
  advReset: ['NO RESET. TAKE YOUR TIME. AGAIN.'],
};

/** The wordings of each idea (the owner approves them; 2-3 for the ones that repeat). */
export const INSTRUCTOR_LINES: Record<CueIdea, string[]> = {
  ...ADVANCED_LINES,
  ...LESSON_LINES,
  start: ["WHEN YOU'RE READY, PULL OUT OF THE PITS. MIND THE TRAFFIC."],
  outLap: ["THIS LAP DOESN'T COUNT. LEARN THE TRACK."],
  timedLap: ['THIS ONE COUNTS. KEEP IT CLEAN.'],
  whoa: ['WHOA, EASY. SLOW DOWN.', 'EASY NOW. TOO QUICK FOR THIS ONE.', 'LIFT. SLOW DOWN.'],
  brakeEarlier: ['BRAKE A BIT EARLIER THERE.', 'BRAKE EARLIER INTO THAT ONE.'],
  brakeLater: ['YOU CAN BRAKE A BIT LATER THERE.', 'CARRY MORE SPEED INTO THAT ONE.'],
  pace: ['COME ON, KEEP THE PACE UP.', 'QUICKER. KEEP IT MOVING.', 'KEEP THE PACE.'],
  throttle: ['BACK ON THE THROTTLE.', 'GET ON THE THROTTLE.'],
  gentle: ['GENTLE ON THE THROTTLE.', 'EASY ON THE THROTTLE.'],
  offTrack: ['EASE IT BACK ON. NO RUSH.', 'BACK ON THE TRACK. TAKE YOUR TIME.'],
  room: ['GIVE THEM ROOM.', 'DO NOT CROWD THEM.'],
  praise: ["THAT'S IT. NICE AND SMOOTH.", 'GOOD. SMOOTH AND QUICK.'],
  failContact: ["NO CONTACT. THAT LAP'S GONE. GO AGAIN."],
  failCut: ['YOU CUT THE TRACK THERE. GO AGAIN.'],
  failSlow: ['CLEAN, BUT A BIT SLOW. GO AGAIN.'],
  failCones: ['TOO MANY CONES. TIDY IT UP AND GO AGAIN.'],
  failRoad: ['YOU WERE OFF TOO LONG. GO AGAIN.'],
  failReset: ['NO RESET ON THE TEST. GO AGAIN.'],
  cone: ['MIND THE CONES.', 'THAT WAS A CONE. BE PRECISE.'],
  passed: ['NICE MOVE. CLEAN.', 'GOOD OVERTAKE. PUSH ON.'],
  holdUp: ["THEY'RE HOLDING YOU UP. PASS WHEN IT'S SAFE.", 'GO ROUND THEM. LEAVE ROOM.'],
};

/** The voice roles; a clip lives in assets/instructor/<role>/. */
export type VoiceRole = 'teacher' | 'examiner' | 'instructor';

/**
 * What reads badly aloud, and how it is said: a unit, a number, a key name, a pointer to a button
 * (applied in order to a written line to give the words that are recorded).
 */
const SPOKEN_RULES: [RegExp, string][] = [
  [/ \(OR Q\)/g, ''],
  [/:? TAP (THE )?(LEFT ARROW|LIGHTS)\./g, '.'],
  [/ \(48 KM\/H\)/g, ''],
  [/30 MPH/g, 'THIRTY MILES AN HOUR'],
  [/40 MPH/g, 'FORTY MILES AN HOUR'],
  [/25 MPH/g, 'TWENTY FIVE MILES AN HOUR'],
  [/HOLD R AND/g, 'HOLD THE REVERSE BUTTON AND'],
  [/CONE 2/g, 'CONE TWO'], [/CONE 3/g, 'CONE THREE'], [/CONE 4/g, 'CONE FOUR'],
];

/**
 * The words said aloud for a written line.
 * @param text the written line
 * @returns the text with its units, numbers and button names made speakable
 */
export const spokenOf = (text: string): string => SPOKEN_RULES.reduce(
  (words, [pattern, said]) => words.replace(pattern, said), text);

/**
 * The stable clip id of a line, from its text alone: a lower-case slug of its first words and a
 * 32-bit hash of the whole text (so two lines with one start differ, and a changed line is a new
 * clip). The same on every machine.
 * @param text the written line
 * @returns the id, e.g. "whoa-easy-slow-down-1a2b3c4d"
 */
export function clipIdOf(text: string): string {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 40).replace(/-+$/g, '');
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return slug + '-' + hash.toString(16).padStart(8, '0');
}

/** Every instructor line, flat. */
export const allInstructorTexts = (): string[] => Object.values(INSTRUCTOR_LINES).flat();
