// voicelinescheck.mjs - THE VOICE LINES of the teacher, the examiner and the instructor: every cue
// has 2 or 3 wordings that agree in their numbers and in left / right, every wording has its clip
// and every clip its wording, and the pick never repeats. Exit 1 when any fails.
//   node tools/voicelinescheck.mjs            (the check)
//   node tools/voicelinescheck.mjs --audit    (and a row per cue)
//   node tools/voicelinescheck.mjs --page     (the wordings as docs/specs/voice-lines.md)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { voiceCues } from './lib/voicecues.mjs';
import { INSTRUCTOR_LINES, clipIdOf, spokenOf } from '../src/missions/instructorlines.ts';
import { LESSON_FAILS } from '../src/missions/lessoncore.ts';
import { newWordMemory, pickWording } from '../src/missions/wording.ts';
import { lcg } from '../src/core/random.ts';

const BASE = new URL('../assets/instructor/', import.meta.url);
const LEAST_CLIP_BYTES = 1500;   // half a second of speech at 24 kbit/s
const NUMBERS = { TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7, TEN: 10, TWELVE: 12,
  TWENTY: 20, THIRTY: 30, SEVENTY: 70, NINETY: 90, DOUBLE: 'x2', HALF: 'half' };
const fails = [];

/** The facts a wording states: its numbers, exits, and sides or compass points. */
function factsOf(text) {
  // (ten seconds LEFT is no side, and STRAIGHT / RIGHT DOWN are no turn; the cluster's
  // THREE OF THEM is an aside, not a limit)
  const words = text.replace(/SECONDS LEFT/g, 'SECONDS').replace(/RIGHT DOWN/g, 'DOWN')
    .replace(/THREE OF THEM/g, 'OF THEM').replace(/BOTH TURNS COUNT/g, 'TWO TURNS')
    .replace(/TWENTY FIVE/g, '25').replace(/FIFTY TWO/g, '52');
  const facts = [...words.matchAll(/\b(FIRST|SECOND|THIRD) EXIT\b/g)].map((hit) => hit[0]);
  for (const word of words.match(/[A-Z]+|\d+/g) ?? []) {
    if (/^\d+$/.test(word)) facts.push(word);
    else if (NUMBERS[word]) facts.push(String(NUMBERS[word]));
    else if (/^(LEFT|RIGHT|NORTH|SOUTH|EAST|WEST)$/.test(word)) facts.push(word);
  }
  return [...new Set(facts)].sort().join(' ');
}

const cues = voiceCues();
if (process.argv.includes('--page')) {
  const names = { teacher: 'Teacher (driving lessons)', examiner: 'Examiner (driving test)',
    ards: 'Instructor: ARDS test', advanced: 'Instructor: advanced lessons, first version',
    lessons: 'Instructor: advanced lessons, rebuilt' };
  console.log('# What the teacher, the examiner and the instructor say\n\nEvery cue and its '
    + 'wordings. One is picked at random, never the one used last time.\n'
    + 'Made by `node tools/voicelinescheck.mjs --page`.');
  for (const [set, name] of Object.entries(names)) {
    console.log(`\n## ${name}`);
    for (const one of cues.filter((cue) => cue.set === set)) {
      console.log(`\n${one.cue}\n` + one.texts.map((text) => `- ${text}`).join('\n'));
    }
  }
  process.exit(0);
}

const { clips } = JSON.parse(readFileSync(new URL('manifest.json', BASE), 'utf8'));
const listed = new Set(clips.map((clip) => clip.role + '/' + clip.id));
// (the next words wait for the clip on air: a length that is missing lets them cut it)
for (const { id, durS } of clips) if (!(durS > 0.5 && durS < 9)) fails.push(`${id}: length ${durS}`);
const files = new Set(['teacher', 'examiner', 'instructor'].flatMap((role) =>
  readdirSync(new URL(role + '/', BASE)).map((file) => role + '/' + file.replace(/\.mp3$/, ''))));
const wanted = new Set();
let bytes = 0;
for (const { role, cue, texts } of cues) {
  const name = `${role}, ${cue}`, unlike = new Set(texts.map(factsOf));
  if (texts.length < 2 || texts.length > 3) fails.push(`${name}: ${texts.length} wording(s)`);
  if (new Set(texts).size !== texts.length) fails.push(`${name}: the same wording twice`);
  if (unlike.size > 1) fails.push(`${name}: facts differ: ${[...unlike].join(' | ')}`);
  let clipCount = 0;
  for (const text of texts) {
    const clip = role + '/' + clipIdOf(text), isThere = files.has(clip) && listed.has(clip);
    wanted.add(clip);
    if (isThere) clipCount++;
    else fails.push(`${name}: no clip: ${text}`);
    if (/\d|\.\.|\bTAP\b|[()]/.test(spokenOf(text))) fails.push(`${name}: not speakable: ${text}`);
  }
  if (process.argv.includes('--audit')) {
    console.log([role, cue, texts.length + ' wordings', clipCount + ' clips', texts[0]].join(' | '));
  }
}
for (const clip of files) {
  const { size } = statSync(new URL(clip + '.mp3', BASE));
  bytes += size;
  if (size < LEAST_CLIP_BYTES) fails.push(`${clip}: only ${size} bytes`);
}
for (const clip of new Set([...files, ...listed])) {
  if (!wanted.has(clip)) fails.push(`${clip}: no wording uses it`);
  if (!files.has(clip) || !listed.has(clip)) fails.push(`${clip}: file and manifest disagree`);
}

// the rules: every way a rebuilt lesson fails has its own tip, and a limit the tip speaks is the
// number the reader judges by (40 mph is what is asked for, over the least that passes)
for (const [lessonId, ways] of Object.entries(LESSON_FAILS)) {
  for (const [key, way] of Object.entries(ways)) {
    const spoken = INSTRUCTOR_LINES[way.tip].map(factsOf).join(' ').match(/\d+/g) ?? [];
    const limits = way.limit?.match(/[\d.]+/g) ?? [];
    for (const number of spoken) {
      if (number !== '40' && !limits.includes(number)) {
        fails.push(`${lessonId} ${key}: the tip says ${number}, the rule ${way.limit ?? 'none'}`);
      }
    }
  }
}

// the pick: seeded alike it is alike, a cue never repeats itself, and every wording comes up
for (const { role, cue, texts } of cues) {
  const run = () => {
    const random = lcg(7), memory = newWordMemory();
    return Array.from({ length: 60 }, () => pickWording(texts, memory, random));
  };
  const said = run();
  if (said.join() !== run().join()) fails.push(`${role}, ${cue}: a seed does not replay`);
  if (texts.length > 1 && said.some((text, i) => text === said[i - 1])) {
    fails.push(`${role}, ${cue}: a wording twice running`);
  }
  if (new Set(said).size !== new Set(texts).size) fails.push(`${role}, ${cue}: one never comes up`);
}

for (const fail of fails) console.log('FAIL ' + fail);
console.log(`${cues.length} cues, ${wanted.size} wordings, ${files.size} clips, `
  + `${(bytes / 1048576).toFixed(2)} MB: ${fails.length ? fails.length + ' FAILED' : 'OK'}`);
process.exit(fails.length ? 1 : 0);
