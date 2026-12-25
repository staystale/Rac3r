// missions/instructorlines.ts - THE INSTRUCTOR'S WORDS AS DATA (?instructor=1, the ARDS test), and
// the stable clip id of every teacher, examiner and instructor line (the voice clips are named by
// it: assets/instructor/<role>/<id>.mp3, see missions/instructorvoice.ts). No imports: the node
// tools read this file too.

/** The ideas the instructor has a line for; each has 1 to 3 wordings, one picked at random. */
export type CueIdea = 'start' | 'outLap' | 'timedLap' | 'whoa' | 'brakeEarlier' | 'brakeLater'
  | 'pace' | 'throttle' | 'gentle' | 'offTrack' | 'room' | 'praise' | 'failContact' | 'failCut'
  | 'failSlow' | 'failCones' | 'failRoad' | 'cone' | 'passed' | 'holdUp';

/** The wordings of each idea (the owner approves them; 2-3 for the ones that repeat). */
export const INSTRUCTOR_LINES: Record<CueIdea, string[]> = {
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
