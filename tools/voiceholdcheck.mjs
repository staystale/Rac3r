// voiceholdcheck.mjs - WORDS WAIT FOR THE VOICE, node only: the teacher's, the examiner's and the
// instructor's own logic run with the lengths of the real clips. A new direction waits for the
// clip on air (missions/voicehold.ts), at most HOLD_MAX_S, and is dropped when it no longer holds;
// a wheel off the road, the speed and a wrong turn cut in at once; the ordinary cues of the
// instructor never cut a clip, his urgent ones do at once.
//   node tools/voiceholdcheck.mjs [--nohold]     (--nohold: as if nothing waited; it must fail)
import { readFileSync } from 'node:fs';
// (read as the game with the teacher's and the examiner's words on)
process.env.TCEXAMINER = '1';
process.env.TCMISSIONS2 = '1';
const { newExaminerState, stepExaminer } = await import('../src/missions/examinerwatch.ts');
const { TEACHER_NEAR } = await import('../src/missions/teachernear.ts');
const { createInstructor, LESSON_GAP_S } = await import('../src/missions/instructor.ts');
const { INSTRUCTOR_LINES, clipIdOf } = await import('../src/missions/instructorlines.ts');
const { HOLD_MAX_S } = await import('../src/missions/voicehold.ts');
const { readingMs } = await import('../src/guideexaminer.ts');
const { TEST_CENTRE_MISSIONS } = await import('../src/missions/testcentre.ts');

const DT = 1 / 120, IS_OFF = process.argv.includes('--nohold');
const lengths = new Map(JSON.parse(readFileSync(new URL('../assets/instructor/manifest.json',
  import.meta.url), 'utf8')).clips.map((clip) => [clip.role + '/' + clip.id, clip.durS]));
const lengthOf = (role, text) => lengths.get(role + '/' + clipIdOf(text)) ?? 0;
let failCount = 0;
const check = (name, isOk, note) => {
  if (!isOk) failCount++;
  console.log((isOk ? 'ok   ' : 'FAIL ') + name + ': ' + note);
};

/** The voice as missions/instructorvoice.ts plays it: each clip with its start and what it lost. */
function newVoice(role) {
  const clips = [];
  let text = null, endS = 0;
  return { clips, leftS: (nowS) => Math.max(0, endS - nowS),
    hear: (next, nowS) => {
      const leftS = Math.max(0, endS - nowS);
      if (next === text || (!next && leftS > 0 && leftS <= HOLD_MAX_S && !IS_OFF)) return;
      if (text) clips.at(-1).lostS = leftS;
      text = next;
      endS = next ? nowS + lengthOf(role, next) : 0;
      if (next) clips.push({ text: next, atS: nowS, lostS: 0 });
    } };
}

const linesOf = (id) => TEST_CENTRE_MISSIONS.find((one) => one.id === id).examiner;
const noRoute = { legs: [], spots: [], offM: 9, offS: 9, lost: ['L', 'M'] };

/**
 * Runs the box and the voice for some seconds.
 * @param role teacher or examiner
 * @param lines the direction lines
 * @param carAt the car (and what is wanted of the box) at a time
 * @param untilS s
 * @param route the way
 */
function runBox(role, lines, carAt, untilS, route = noRoute) {
  const state = newExaminerState(), voice = newVoice(role);
  for (let i = 0; i * DT < untilS; i++) {
    const nowS = i * DT, { near = null, over = false, ...car } = carAt(nowS);
    stepExaminer(state, lines, route, { spots: [], advice: [] },
      { t: nowS, indicator: 1, x: 0, y: 0, speedMps: 0, stepIndex: 0, ...car },
      { over, dt: DT, near, airS: IS_OFF ? 0 : voice.leftS(nowS) });
    voice.hear(state.say, nowS);
  }
  return voice.clips;
}
const list = (clips) => clips.map(({ text, atS, lostS }) => `${atS.toFixed(2)} ${text.slice(0, 22)}`
  + (lostS ? ` (cut ${lostS.toFixed(2)})` : '')).join(' | ');

const A_LINE = { say: ['BRAKE GENTLY. STOP BEFORE THE THICK LINE, WITH THE WHOLE CAR IN THE BOX.'],
  fromStep: 0, toStep: 1 };
const B_LINE = { say: ['GOOD. STAY STILL FOR A SECOND.'], fromStep: 1, toStep: 2 };
const EXAM_A = { say: ['AT THE END OF THE ROAD, TURN LEFT.'], fromStep: 0, toStep: 1 };
const EXAM_B = { say: ['AT THE ROUNDABOUT, TAKE THE SECOND EXIT.'], fromStep: 1, toStep: 2 };
for (const [role, one, two] of [['teacher', A_LINE, B_LINE], ['examiner', EXAM_A, EXAM_B]]) {
  const longS = lengthOf(role, one.say[0]), lines = [one, two];
  check(role + ' has both clips', longS > 0 && lengthOf(role, two.say[0]) > 0, longS + ' s');
  const turnAt = (atS) => (nowS) => ({ stepIndex: nowS >= atS ? 1 : 0 });
  let clips = runBox(role, lines, turnAt(longS - 1), longS + 4);
  check(role + ', 1 s left: waits', clips.length === 2 && !clips[0].lostS
    && clips[1].atS - longS < 0.05, list(clips));
  clips = runBox(role, lines, turnAt(0.05), longS + 4);
  check(role + ', much left: waits no longer than the most', clips.length === 2
    && Math.abs(clips[1].atS - 0.05 - HOLD_MAX_S) < 0.05, list(clips));
  clips = runBox(role, lines, (nowS) => ({ stepIndex: nowS >= longS - 1 && nowS < longS - 0.4
    ? 1 : 0 }), longS + 4);
  check(role + ', gone before the clip ends: dropped', clips.length === 1, list(clips));
  clips = runBox(role, lines, (nowS) => ({ over: nowS > 2.1 }), 3);
  check(role + ', over the limit: at once', clips.length === 2 && clips[1].atS < 2.15, list(clips));
  clips = runBox(role, lines, (nowS) => ({ x: nowS > 0.5 ? 50 : 0 }), 2,
    { ...noRoute, legs: [[[0, 0], [1, 0]]], offS: 0.5, lost: ['LOST ONE', 'LOST TWO'] });
  check(role + ', a wrong turn: at once', clips.length === 2 && clips[1].atS < 1.1, list(clips));
}
const offRoad = runBox('teacher', [A_LINE], (nowS) => ({ near: nowS > 1 ? TEACHER_NEAR.road
  : null }), 2);
check('teacher, a wheel off the road: at once', offRoad.length === 2 && offRoad[1].atS < 1.05,
  list(offRoad));

// the first lesson's own lines, driven into the box at each speed and braked at 2 to 4 m/s2
const stopLine = linesOf('tc1').find((line) => line.at);
let worst = 0, ways = 0;
for (let mps = 2; mps <= 9; mps += 0.5) {
  for (const brake of [2, 3, 4]) {
    let gone = -45;
    const clips = runBox('teacher', linesOf('tc1'), () => {
      const speedMps = Math.min(mps, Math.sqrt(Math.max(0, 2 * brake * -gone)));
      gone += speedMps * DT;
      return { x: stopLine.at[0] + gone, y: stopLine.at[1], speedMps };
    }, 40);
    // (a clip with more than the wait still to come is cut after it: that is the agreed most)
    for (const clip of clips) worst = Math.max(worst, clip.lostS);
    ways++;
  }
}
console.log(`     lesson 1 at ${ways} speeds and brakings: the most a clip lost `
  + `${worst.toFixed(2)} s`);

// the instructor: every idea after every kind of gap; urgent ones cut in at once
for (const [name, gapS] of [['race licence', undefined], ['lessons', LESSON_GAP_S]]) {
  const cues = Object.keys(INSTRUCTOR_LINES), voice = newVoice('instructor');
  let seed = 7;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const instructor = createInstructor(random, (text) => readingMs(text) / 1000);
  instructor.begin({ fromPits: false, gapS });
  for (let i = 0; i * DT < 6000; i++) {
    if (i % 60 === 0) instructor.cue(cues[Math.floor(random() * cues.length)]);
    instructor.advance(DT);
    voice.hear(instructor.line(), i * DT);
  }
  const cut = voice.clips.filter((clip) => clip.lostS > 0.02);
  check(`instructor, ${name}: no ordinary cue cuts a clip`, voice.clips.length > 60 && !cut.length,
    `${voice.clips.length} clips, ${cut.length} cut` + (cut[0] ? ', ' + cut[0].text : ''));
}
{
  const voice = newVoice('instructor');
  const instructor = createInstructor(() => 0.1, (text) => readingMs(text) / 1000);
  instructor.begin({ fromPits: false, gapS: LESSON_GAP_S });
  for (let i = 0; i < 240; i++) {
    if (i === 0) instructor.cue('timedLap');
    if (i === 120) instructor.cue('lesDriftCounter', true);
    instructor.advance(DT);
    voice.hear(instructor.line(), i * DT);
  }
  check('instructor, an urgent call: at once', voice.clips.length === 2
    && voice.clips[1].atS < 1.05, list(voice.clips));
}
console.log(failCount ? failCount + ' FAILED' : 'voiceholdcheck: OK');
process.exit(failCount ? 1 : 0);
