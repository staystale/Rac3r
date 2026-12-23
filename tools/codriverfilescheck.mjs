// codriverfilescheck.mjs - THE CO-DRIVER'S FILES AGREE (no browser, no sim): for every stage in
// CODRIVER_STAGES, docs/specs/pacenotes-<id>.txt (the calls), docs/specs/pacenotes-partclips.txt
// (the part clips) and assets/codriver/<id>/ (notes.json and the clips) say the same thing:
//   - the same calls in the same order, each at the same distance and with the same words;
//   - every call has its clip (a non-empty mp3), a length, and no clip lies in the folder unused;
//   - every call that the part-clip list names has the same parts (start, words) in notes.json,
//     each with its clip; a call with no parts in the list has none in notes.json.
// node tools/codriverfilescheck.mjs        prints one line a stage and the totals; exit 1 on a problem
import fs from 'node:fs';
import { CODRIVER_STAGES } from '../src/core/codriver.ts';

const read = (path) => fs.readFileSync(path, 'utf8').split('\n');
const partRows = read('docs/specs/pacenotes-partclips.txt').filter((row) => row.trim() && row[0] !== '#')
  .map((row) => {
    const [stage, clip, part, start, ...words] = row.split(' ');
    return { stage, clip, part: Number(part.slice(1)), start: Number(start), text: words.join(' ').trim() };
  });
let problems = 0, calls = 0, parts = 0;
const fail = (stage, message) => { problems++; console.log(`  ${stage}: ${message}`); };

/**
 * Checks one clip file.
 * @param {string} stage the stage
 * @param {string} clip the clip's name
 * @param {number} durS its length in the notes
 * @param {Set<string>} used the clips the notes name (added to)
 */
function checkClip(stage, clip, durS, used) {
  const path = `assets/codriver/${stage}/${clip}.mp3`;
  used.add(`${clip}.mp3`);
  if (!fs.existsSync(path) || fs.statSync(path).size < 200) fail(stage, `clip ${clip} missing or empty`);
  if (!(durS > 0.2 && durS < 12)) fail(stage, `clip ${clip} length ${durS}`);
}

for (const stage of [...CODRIVER_STAGES].sort()) {
  const before = problems;
  const listed = read(`docs/specs/pacenotes-${stage}.txt`).filter((row) => /^\d{4} m /.test(row))
    .map((row) => ({ s: Number(row.slice(0, 4)), text: row.slice(7).trim() }));
  const notes = JSON.parse(fs.readFileSync(`assets/codriver/${stage}/notes.json`, 'utf8')).notes;
  const used = new Set(['notes.json']);
  if (listed.length !== notes.length) fail(stage, `${listed.length} calls listed, ${notes.length} in notes.json`);
  notes.forEach((note, index) => {
    calls++;
    const want = listed[index];
    if (want && (want.s !== note.s || want.text !== note.text)) {
      fail(stage, `call ${index}: list "${want.s} ${want.text}" notes "${note.s} ${note.text}"`);
    }
    if (note.clip !== `n${String(index).padStart(2, '0')}`) fail(stage, `call ${index} is named ${note.clip}`);
    checkClip(stage, note.clip, note.durS, used);
    const wanted = partRows.filter((row) => row.stage === stage && row.clip === note.clip);
    const got = note.parts || [];
    if (wanted.length !== got.length) fail(stage, `${note.clip}: ${wanted.length} parts listed, ${got.length} in notes`);
    got.forEach((part, k) => {
      parts++;
      const row = wanted[k];
      if (row && (row.start !== part.s || row.text !== part.text || part.clip !== `${note.clip}p${k}`)) {
        fail(stage, `${note.clip}p${k}: list "${row.start} ${row.text}" notes "${part.s} ${part.text}"`);
      }
      checkClip(stage, part.clip, part.durS, used);
    });
  });
  for (const file of fs.readdirSync(`assets/codriver/${stage}`)) {
    if (!used.has(file)) fail(stage, `${file} is in the folder but no note names it`);
  }
  console.log(`${stage.padEnd(30)} ${String(notes.length).padStart(3)} calls ${problems === before ? 'ok' : 'PROBLEMS'}`);
}
console.log(`codriverfilescheck: ${calls} calls, ${parts} part clips, ${problems} problems`);
process.exit(problems ? 1 : 0);
