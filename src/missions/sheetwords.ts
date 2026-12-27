// missions/sheetwords.ts - WHAT A MISSED ATTEMPT SAYS (?licflow): the ONE reason in plain words and
// the ONE tip for the end sheet. A lesson brings its own (its data's reason, and the instructor's
// tip line the engine already put on the sheet as ADVICE); every other mission has a tip for the
// rule that ended it, here.
import type { MissionSheet, MissionWhy } from './types.ts';

// the tip for each way a mission can end badly (plain words, one sentence)
const TIPS: Record<MissionWhy, string> = {
  done: '',
  contact: 'LOOK WELL AHEAD AND GIVE EVERYTHING MORE ROOM.',
  cones: 'GO SLOWER AND AIM THE MIDDLE OF THE CAR AT THE GAP.',
  reset: 'THIS TEST COUNTS A RESET AS A MISS. TAKE YOUR TIME.',
  overrun: 'BRAKE EARLIER, THEN EASE OFF THE PEDAL TO STOP IN THE BOX.',
  speed: 'WATCH THE LIMIT. LIFT EARLY FOR BENDS AND JUNCTIONS.',
  road: 'KEEP ALL FOUR WHEELS ON THE ROAD. STEER SOONER.',
  lines: 'LINE THE CAR UP STRAIGHT BEFORE YOU PULL INTO THE BAY.',
  gate: 'AIM FOR THE MIDDLE OF THE GAP AND GO STRAIGHT THROUGH.',
  botched: 'STRAIGHTEN UP BEFORE YOU STOP, THEN CREEP IN.',
  weave: 'PASS EACH CONE ON THE OTHER SIDE FROM THE LAST ONE.',
  minors: 'DRIVE SMOOTHLY AND SIGNAL EARLY. THE SHEET LISTS EVERY FAULT.',
  wrongside: 'KEEP LEFT OF THE CENTRE LINE.',
  cut: 'KEEP ALL FOUR WHEELS INSIDE THE TRACK LIMITS.',
  slow: 'CARRY MORE SPEED THROUGH THE CORNERS AND BRAKE LATER.',
  rolled: 'EASE OFF WHEN IT LIFTS. SLOW DOWN FIRST, THEN STEER.',
  lesson: 'LISTEN TO THE INSTRUCTOR, AND TRY AGAIN.',
};

/**
 * The reason and the tip of an attempt that did not pass.
 * @param sheet the sheet, made
 * @returns its reason (the headline without FAILED or NOT YET) and its tip
 */
export function failWords(sheet: MissionSheet): { reason: string; tip: string } {
  const advice = sheet.lines.find((line) => line.label === 'ADVICE');
  return { reason: sheet.headline.replace(/^(FAILED|NOT YET): ?/, '') || 'NOT YET',
    tip: advice ? advice.value : TIPS[sheet.why] };
}
