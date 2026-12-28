// voicecues.mjs - every cue of the teacher, the examiner and the instructor with its wordings, as
// the game holds them: the one list the clip maker (tools/instructorlines.mjs) and the check
// (tools/voicelinescheck.mjs) read.
process.env.TCEXAMINER = '1';
process.env.TCMISSIONS2 = '1';
const { allWordings } = await import('../../src/missions/wording.ts');
const { INSTRUCTOR_LINES, setOfIdea } = await import('../../src/missions/instructorlines.ts');
const { SIGNAL_SAY, SPEED_SAY } = await import('../../src/missions/examinerwatch.ts');
const { EXAMINER_FAILS, TEACHER_FAILS } = await import('../../src/missions/failsay.ts');
const { ROAD_PRAISE, TEACHER_NEAR } = await import('../../src/missions/teachernear.ts');
const { PARK_HELP } = await import('../../src/missions/steps.ts');
// (some lines have other words with ?advlessons2: the missions are read without it and with it)
const { FIX } = await import('../../src/core/fixes.ts');
FIX.advlessons2 = false;
const before = (await import('../../src/missions/testcentre.ts')).TEST_CENTRE_MISSIONS;
FIX.advlessons2 = true;
const rebuilt = (await import('../../src/missions/testcentre.ts?rebuilt')).TEST_CENTRE_MISSIONS;
// (and one line with ?praise)
const isPraising = FIX.praise;
FIX.praise = true;
const praising = (await import('../../src/missions/testcentre.ts?praise')).TEST_CENTRE_MISSIONS;
FIX.praise = isPraising;

/**
 * Every cue once (a cue that several steps share is one cue).
 * @returns {{role: string, set: string, cue: string, texts: string[]}[]} the cues, in the order of
 * the missions, then the instructor's ideas
 */
export function voiceCues() {
  const found = new Map();
  const add = (role, set, cue, words) => {
    const texts = [...allWordings(words)], key = role + '\t' + texts.join('\t');
    if (texts[0] && (role === 'instructor' || !found.has(key))) {
      found.set(role === 'instructor' ? cue : key, { role, set, cue, texts });
    }
  };
  for (const mission of [...before, ...rebuilt, ...praising]) {
    if (!mission.examiner) continue;
    const role = mission.teacher ? 'teacher' : 'examiner';
    mission.examiner.forEach((line, i) => add(role, role,
      `${mission.title}, step ${line.fromStep + 1} (line ${i + 1})`, line.say));
    if (mission.watch?.lost) add(role, role, 'off the route', mission.watch.lost);
    add(role, role, 'no signal', SIGNAL_SAY);
    add(role, role, 'over the limit', SPEED_SAY);
    PARK_HELP.forEach((help, i) => add(role, role, `parking help ${i + 1}`, help));
  }
  for (const { id, words } of Object.values(TEACHER_NEAR)) add('teacher', 'teacher', id, words);
  for (const [role, words] of Object.entries(ROAD_PRAISE)) add(role, role, 'the road, well driven', words);
  for (const [role, fails] of [['teacher', TEACHER_FAILS], ['examiner', EXAMINER_FAILS]]) {
    for (const [why, words] of Object.entries(fails)) add(role, role, `failed: ${why}`, words);
  }
  for (const [idea, texts] of Object.entries(INSTRUCTOR_LINES)) {
    add('instructor', setOfIdea(idea), idea, texts);
  }
  return [...found.values()];
}
