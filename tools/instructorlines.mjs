// instructorlines.mjs - every line the teacher, the examiner and the instructor say, one per
// line, tab separated: role, clip id, written text, spoken text (the words to record: a unit or
// symbol that reads badly aloud has its own). The voice clips are made from it and saved as
// assets/instructor/<role>/<id>.mp3, listed in assets/instructor/manifest.json.
//   node tools/instructorlines.mjs            (the three roles)
//   node tools/instructorlines.mjs examiner   (one role)
process.env.TCEXAMINER = '1';
process.env.TCMISSIONS2 = '1';
const { TEST_CENTRE_MISSIONS } = await import('../src/missions/testcentre.ts');
const { INSTRUCTOR_LINES, clipIdOf, spokenOf } = await import('../src/missions/instructorlines.ts');
const { SIGNAL_SAY, SPEED_SAY } = await import('../src/missions/examinerwatch.ts');
const { PARK_HELP } = await import('../src/missions/steps.ts');
const only = process.argv[2];
const rows = new Map();
const add = (role, text) => { if (text && !rows.has(role + '\t' + text)) rows.set(role + '\t' + text, [role, text]); };
for (const mission of TEST_CENTRE_MISSIONS) {
  const role = mission.teacher ? 'teacher' : 'examiner';
  for (const line of mission.examiner ?? []) add(role, line.say);
  if (mission.watch?.lost) add(role, mission.watch.lost);
  if (mission.examiner) {
    add(role, SIGNAL_SAY);
    add(role, SPEED_SAY);
    for (const help of PARK_HELP) add(role, help);
  }
}
for (const text of Object.values(INSTRUCTOR_LINES).flat()) add('instructor', text);
for (const [role, text] of rows.values()) {
  if (only && only !== role) continue;
  console.log([role, clipIdOf(text), text, spokenOf(text)].join('\t'));
}
