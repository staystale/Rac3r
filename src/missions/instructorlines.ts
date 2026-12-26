// missions/instructorlines.ts - THE INSTRUCTOR'S WORDS AS DATA (?instructor=1, the ARDS test), and
// the stable clip id of every teacher, examiner and instructor line (the voice clips are named by
// it: assets/instructor/<role>/<id>.mp3, see missions/instructorvoice.ts). Its one import is data
// with no imports of its own, so the node tools read this file too.
import { LESSON_LINES } from './lessonlines.ts';
import type { LessonIdea } from './lessonlines.ts';

/** The ideas the instructor has a line for; each has 2 or 3 wordings, one picked at random. */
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
  | 'advRetry' | 'advReset';

/** The advanced licence's lines (short, friendly; a tip follows from what went wrong). */
const ADVANCED_LINES: Record<AdvancedIdea, string[]> = {
  advIntro1: [
    'DOWN THE ROAD ONTO THE PAN. THROUGH THE LINE AT ABOUT THIRTY MILES AN HOUR.',
    'ONTO THE PAN, THROUGH THE LINE. ABOUT THIRTY MILES AN HOUR.'],
  advSlideNow: [
    'NOW THE SLIDE. ROUND THE PAN, TURN IN, THEN STAB THE GAS.',
    'SLIDE TIME. ROUND THE PAN, STEER IN, AND STAB THE GAS MID-CORNER.'],
  advIntro2: [
    'BRING IT UP TO ABOUT TWENTY FIVE MILES AN HOUR. LOCK OVER AND PULL THE HANDBRAKE.',
    'GET UP TO ABOUT TWENTY FIVE MILES AN HOUR. STEER HARD, THEN HANDBRAKE.'],
  advIntro3: [
    'STEADY ROUND THE CONES, THEN GAS TO LET THE BACK STEP OUT, AND HOLD IT.',
    'GO ROUND THE CONES STEADILY. THEN MORE GAS, LET THE BACK OUT, AND HOLD IT.'],
  advIntro4: [
    'DARK AND WET. LIGHTS ON FIRST, THEN FOLLOW THE ROAD TO PARK STREET.',
    'IT IS DARK AND WET. LIGHTS FIRST, THEN THE ROAD TO PARK STREET.'],
  advCaught: [
    'CAUGHT IT. YOU STEERED WITH THE SLIDE AND EASED THE GAS.',
    'GOOD CATCH. LESS GAS, STEER WITH THE SLIDE. THAT IS ALL IT IS.'],
  advLine: [
    'NOW THE STOP. UP THE ROAD, TURN ROUND, THEN DOWN THROUGH THE LINE AT ABOUT THIRTY.',
    'THE STOP NEXT. UP THE ROAD, TURN ROUND, THEN BACK THROUGH THE LINE AT ABOUT THIRTY.'],
  advFaster: [
    'TOO SLOW THROUGH THE LINE. GO ROUND, AND KEEP THE GAS DOWN TO THE LINE. ABOUT THIRTY.',
    'ROUND AGAIN. GAS DOWN ALL THE WAY TO THE LINE, ABOUT THIRTY.'],
  brakeNow: [
    'BRAKE NOW. FIRM, AND STEER ROUND THE CONE.',
    'BRAKE NOW. FIRMLY, THEN STEER ROUND IT.'],
  advStopOk: [
    'STOPPED AND STEERED. IF THE WHEELS LOCK, LET THE BRAKE UP TO STEER.',
    'GOOD STOP. WHEELS LOCKED? BRAKE UP A LITTLE, AND IT STEERS AGAIN.'],
  advStopShort: [
    'STOPPED. NEXT TIME LET THE BRAKE UP A LITTLE AND STEER ROUND THE CONE TOO.',
    'YOU STOPPED. NOW TRY IT WITH LESS BRAKE BY THE CONE, SO IT STEERS ROUND.'],
  advSpun: [
    'YOU LOST IT. OFF THE GAS SOONER, AND STEER WHERE YOU WANT TO GO. AGAIN.',
    'ROUND IT WENT. AS THE BACK STEPS OUT, EASE THE GAS AND STEER WITH IT. AGAIN.'],
  advNotCaught: [
    'STEER THE WAY THE BACK SLIDES AND EASE THE GAS UNTIL IT IS STRAIGHT. AGAIN.',
    'THAT ONE GOT AWAY. LESS GAS, STEER WITH THE SLIDE, UNTIL IT STRAIGHTENS. AGAIN.'],
  advLate: [
    'BRAKE THE MOMENT YOU CROSS THE LINE. IN THE WET, LEAVE DOUBLE THE GAP. AGAIN.',
    'GET YOUR THUMB OVER THE BRAKE BEFORE THE LINE. WET ROADS NEED DOUBLE THE GAP. AGAIN.'],
  advHitCone: [
    'YOU HIT A CONE. BRAKE FIRMLY, THEN LET IT UP A LITTLE TO STEER. AGAIN.',
    'THAT WAS THE CONE. BRAKE FIRST, EASE IT, THEN STEER ROUND. AGAIN.'],
  advHbSlow: ['MORE GAS FIRST, THEN PULL THE HANDBRAKE.', 'TOO SLOW TO TURN. GAS, THEN PULL.'],
  advHbSpun: [
    'TOO FAR. STRAIGHTEN THE WHEEL WHEN YOU FACE BACK, THEN GAS. AGAIN.',
    'PAST IT. AS THE NOSE POINTS BACK, STEER THE OTHER WAY AND GAS. AGAIN.'],
  advHbShort: [
    'NOT ROUND. MORE SPEED, STEER HARD, AND KEEP STEERING UNTIL YOU FACE BACK. AGAIN.',
    'HOLD THE STEERING OVER UNTIL YOU FACE BACK, THEN GAS. GO IN QUICKER. AGAIN.'],
  advHbDone: [
    'THERE IT IS. THE HANDBRAKE LOCKS THE REAR. ON A REAL ROAD THAT IS A SKID.',
    'THAT IS THE TURN. THE HANDBRAKE LOCKS THE REAR. ON A ROAD, IT IS A SKID.'],
  advDriftMore: [
    'TURN IN AND STAB THE GAS. LET IT SLIDE.',
    'STEER IN, THEN MORE GAS UNTIL THE BACK SLIDES.'],
  advDriftHold: ["THAT'S IT. KEEP THE GAS JUST THERE.", 'LOVELY. SAME GAS, SAME STEERING.'],
  advDriftFar: [
    'TOO FAR. LESS GAS, STEER THE WAY THE BACK SLIDES.',
    'EASE THE GAS. STEER WITH THE SLIDE.'],
  advDriftShort: [
    'HOLD IT LONGER. GAS BACK ON BEFORE IT STRAIGHTENS. AGAIN.',
    'WHEN THE SLIDE FADES, GIVE IT MORE GAS. AGAIN.'],
  advDriftCones: [
    'TOO MANY CONES. LESS GAS WHEN YOU RUN WIDE. AGAIN.',
    'STAY IN THE LANE. EASE THE GAS WHEN IT DRIFTS WIDE. AGAIN.'],
  advDriftDone: ["THAT'S A DRIFT. YOU HELD IT.", 'YOU HELD IT. THAT IS A DRIFT.'],
  advLights: ['LIGHTS. TAP LIGHTS.', 'LIGHTS ON. TAP LIGHTS.', 'YOUR LIGHTS. TAP LIGHTS.'],
  advSlowDark: [
    'YOU CAN ONLY STOP INSIDE YOUR LIGHTS. OFF THE GAS.',
    'OFF THE GAS NOW. YOU MUST STOP INSIDE YOUR LIGHTS.'],
  advDarkCar: [
    'DARK PARKED CAR AHEAD ON THE LEFT. BRAKE, AND STOP BEHIND IT.',
    'BRAKE. PARKED CAR ON THE LEFT, NO LIGHTS. STOP BEHIND IT.'],
  advNightDone: [
    "STOPPED IN YOUR LIGHTS. THAT'S THE RULE.",
    'YOU STOPPED IN YOUR LIGHTS. SPOT ON.'],
  advNoLights: [
    'YOU NEED YOUR LIGHTS ON. BEFORE YOU TOUCH THE GAS. AGAIN.',
    'LIGHTS ON FIRST, THEN THE GAS. AGAIN.'],
  advTooFast: [
    'TOO FAST FOR YOUR LIGHTS. OFF THE GAS EARLIER ALONG PARK STREET. AGAIN.',
    'EASE OFF SOONER. AT NIGHT, ONLY AS FAST AS YOU CAN SEE TO STOP. AGAIN.'],
  advPassed: [
    'YOU DROVE PAST IT. BRAKE AS SOON AS YOU SEE IT. AGAIN.',
    'STOP BEHIND IT, NOT BESIDE IT. BRAKE EARLIER. AGAIN.'],
  advHit: [
    'YOU HIT SOMETHING. OFF THE GAS SOONER, SO YOU CAN STOP IN YOUR LIGHTS. AGAIN.',
    'THAT WAS A HIT. SLOW DOWN BEFORE THE TURN, NOT IN IT. AGAIN.'],
  advHitSkid: [
    'YOU HIT SOMETHING. STAY ON THE PAN, AND BRAKE IF THE SLIDE RUNS WIDE. AGAIN.',
    'THAT WAS A HIT. SMALLER STABS OF GAS, AND STAY ON THE PAN. AGAIN.'],
  advHitHb: [
    'YOU HIT SOMETHING. LEAVE MORE ROOM BEFORE YOU PULL. AGAIN.',
    'THAT WAS A HIT. PULL EARLIER, WHERE THERE IS ROOM. AGAIN.'],
  advHitDrift: [
    'YOU HIT SOMETHING. LESS GAS WHEN IT RUNS WIDE OF THE ISLAND. AGAIN.',
    'THAT WAS A HIT. EASE THE GAS AND STAY ROUND THE ISLAND. AGAIN.'],
  advRetry: ['THIS TAKES A FEW GOES. TAKE A BREATH.', 'IT TAKES PRACTICE. TAKE A BREATH.'],
  advReset: ['NO RESET. TAKE YOUR TIME. AGAIN.', 'TRY IT WITHOUT THE RESET. AGAIN.'],
};

/** The wordings of each idea: 2 or 3, all with the same facts (tools/voicelinescheck.mjs). */
export const INSTRUCTOR_LINES: Record<CueIdea, string[]> = {
  ...ADVANCED_LINES,
  ...LESSON_LINES,
  start: [
    "WHEN YOU'RE READY, PULL OUT OF THE PITS. MIND THE TRAFFIC.",
    'PULL OUT OF THE PITS WHEN YOU ARE READY. WATCH THE TRAFFIC.'],
  outLap: [
    "THIS LAP DOESN'T COUNT. LEARN THE TRACK.",
    'THIS LAP DOES NOT COUNT. FIND YOUR BRAKING POINTS.'],
  timedLap: [
    'THIS ONE COUNTS. KEEP IT CLEAN.',
    'CLOCK IS RUNNING. KEEP IT CLEAN.',
    'THIS LAP COUNTS. KEEP IT TIDY.'],
  whoa: [
    'WHOA, EASY. OFF THE GAS AND BRAKE.',
    'TOO QUICK FOR THIS ONE. BRAKE NOW.',
    'LIFT. BRAKE BEFORE YOU TURN.'],
  brakeEarlier: [
    'BRAKE A BIT EARLIER, THEN TURN IN.',
    'BRAKE SOONER, WHILE YOU ARE STILL STRAIGHT.',
    'BRAKE EARLIER. OFF THE BRAKE AS YOU TURN.'],
  brakeLater: [
    'STAY ON THE GAS A BIT LONGER, THEN BRAKE.',
    'YOU CAN BRAKE LATER THERE, AND FIRMER.',
    'LESS BRAKE THERE. CARRY MORE SPEED IN.'],
  pace: [
    'COME ON. GAS RIGHT DOWN ON THE STRAIGHTS.',
    'BACK ON THE GAS SOONER OUT OF THE CORNERS.',
    'KEEP THE PACE. FULL GAS WHEN IT IS STRAIGHT.'],
  throttle: [
    'DO NOT COAST. BACK ON THE GAS.',
    'GAS NOW. STAY ON IT UNTIL YOU BRAKE.',
    'BACK ON THE GAS. THE ROAD IS CLEAR.'],
  gentle: [
    'SQUEEZE THE GAS. DO NOT STAMP ON IT.',
    'LESS GAS UNTIL YOU ARE STRAIGHT.',
    'EASY ON THE GAS. MORE AS IT STRAIGHTENS.'],
  offTrack: [
    'OFF THE GAS. STEER BACK ON GENTLY.',
    'EASE IT BACK ON. SMALL STEERING, NO RUSH.',
    'LIFT, AND STEER BACK ONTO THE TRACK.'],
  room: [
    'GIVE THEM ROOM. LIFT A LITTLE.',
    'TOO CLOSE. BRAKE A BIT BEFORE THEY DO.',
    'LIFT, AND LEAVE A GAP.'],
  praise: [
    "THAT'S IT. NICE AND SMOOTH.",
    'GOOD. SMOOTH AND QUICK.',
    'LOVELY. BRAKE, TURN, GAS. JUST LIKE THAT.'],
  failContact: [
    "NO CONTACT. THAT LAP'S GONE. BRAKE EARLIER BEHIND THEM.",
    'CONTACT ENDS THE LAP. LEAVE A GAP INTO THE CORNERS.',
    'YOU TOUCHED. PASS ON THE STRAIGHTS, NOT IN THE CORNERS.'],
  failCut: [
    'YOU CUT THE TRACK. BRAKE EARLIER AND TURN IN LATER.',
    'THAT WAS A CUT. SLOWER IN, AND STAY INSIDE THE LINES.'],
  failSlow: [
    'CLEAN, BUT A BIT SLOW. BRAKE LATER, AND GAS SOONER.',
    'TIDY, NOT QUICK ENOUGH. FULL GAS ON EVERY STRAIGHT.'],
  failCones: [
    'TOO MANY CONES. BRAKE EARLIER, AND AIM BETWEEN THEM.',
    'CONES DOWN. SLOWER INTO THE CORNERS, THEN GAS.'],
  failRoad: [
    'OFF TOO LONG. LIFT, AND STEER STRAIGHT BACK ON.',
    'OFF THE TRACK TOO LONG. BRAKE EARLIER TO STAY ON.'],
  failReset: ['NO RESET ON THE TEST. GO AGAIN.', 'YOU USED RESET. GO AGAIN.'],
  cone: [
    'THAT WAS A CONE. A BIT SLOWER INTO THE CORNERS.',
    'CONE DOWN. TURN IN A TOUCH LATER.',
    'MIND THE CONES. AIM FOR THE GAP.'],
  passed: ['NICE MOVE. CLEAN.', 'GOOD OVERTAKE. PUSH ON.', 'CLEANLY DONE. CARRY ON.'],
  holdUp: [
    "THEY'RE HOLDING YOU UP. PASS WHEN IT'S SAFE.",
    'GO ROUND THEM ON THE STRAIGHT. LEAVE ROOM.',
    'PULL OUT AND PASS. FULL GAS.'],
};

/** The voice roles; a clip lives in assets/instructor/<role>/. */
export type VoiceRole = 'teacher' | 'examiner' | 'instructor';

/** The clips that are loaded together: a role's own, and for the instructor one set per test. */
export type VoiceSet = 'teacher' | 'examiner' | 'ards' | 'advanced' | 'lessons';

/** @returns the set an instructor's idea belongs to */
export const setOfIdea = (idea: string): VoiceSet => (idea.startsWith('les') ? 'lessons'
  : idea.startsWith('adv') || idea === 'brakeNow' ? 'advanced' : 'ards');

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
  // (a button's name taken out can leave two full stops: a stray sound in the clip)
  [/\.\.+/g, '.'],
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
