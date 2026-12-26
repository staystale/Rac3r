// instructorlines.mjs - every line the teacher, the examiner and the instructor say, one per
// line, tab separated: role, clip id, written text, spoken text (the words to record: a unit or
// symbol that reads badly aloud has its own). The voice clips are made from it and saved as
// assets/instructor/<role>/<id>.mp3, listed in assets/instructor/manifest.json.
//   node tools/instructorlines.mjs            (the three roles)
//   node tools/instructorlines.mjs examiner   (one role)
import { voiceCues } from './lib/voicecues.mjs';
import { clipIdOf, spokenOf } from '../src/missions/instructorlines.ts';
const only = process.argv[2];
const rows = new Set();
for (const { role, texts } of voiceCues()) {
  if (only && only !== role) continue;
  for (const text of texts) rows.add([role, clipIdOf(text), text, spokenOf(text)].join('\t'));
}
for (const row of rows) console.log(row);
