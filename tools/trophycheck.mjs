// trophycheck.mjs - node test of the trophy set (?trophyset; src/menu/trophyart.ts, trophyset.ts):
// every Story event that can be won has a trophy of its OWN in 3rd, 2nd and 1st (so a new event
// with none fails here), each drawing carries its place's number (drawn dark on the metal or a
// plate, the digit's own pixels), the three places of an event differ, no two events share an
// outline, a big and a small diamond of its own, and the fallbacks (one per event kind) and the small cup exist.
// node tools/trophycheck.mjs
import { EVENTS } from '../src/story/events.ts';
import { TROPHY_ART } from '../src/menu/trophyart.ts';
import { artRows } from '../src/menu/trophyset.ts';

const KINDS = ['grass', 'hill', 'rally', 'rx', 'folk', 'circuit'];
const DIGITS = {
  1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '###', '..#', '###'] };
const problems = [];
const fail = (text) => problems.push(text);

// the digit drawn as dark pixels at this scale somewhere in the drawing, its gaps not dark
function hasDigit(rows, place, scale) {
  const pattern = DIGITS[place];
  const high = pattern.length * scale, wide = pattern[0].length * scale;
  for (let y0 = 0; y0 + high <= rows.length; y0++) {
    for (let x0 = 0; x0 + wide <= rows[y0].length; x0++) {
      let isMatch = true;
      for (let y = 0; y < high && isMatch; y++) {
        for (let x = 0; x < wide; x++) {
          const isInk = pattern[Math.floor(y / scale)][Math.floor(x / scale)] === '#';
          if ((rows[y0 + y][x0 + x] === 'k') !== isInk) { isMatch = false; break; }
        }
      }
      if (isMatch) return true;
    }
  }
  return false;
}

const own = EVENTS.filter((event) => !event.coming && KINDS.includes(event.kind));
const shapes = new Map();
const check = (key, place, scale, label) => {
  const rows = artRows(key);
  if (!rows.length) { fail(label + ': no drawing "' + key + '"'); return; }
  if (new Set(rows.map((row) => row.length)).size !== 1) fail(label + ': uneven rows in ' + key);
  if (!hasDigit(rows, place, scale)) fail(label + ': the number ' + place + ' is not drawn in ' + key);
};
for (const event of own) {
  const rowsByPlace = [];
  for (const place of [3, 2, 1]) {
    const key = event.id + '.' + place;
    if (!TROPHY_ART[key]) { fail('event ' + event.id + ' has no trophy of its own (' + key + ')'); continue; }
    check(key, place, 2, 'event ' + event.id);
    rowsByPlace.push(artRows(key).join('|'));
  }
  if (new Set(rowsByPlace).size !== rowsByPlace.length) fail(event.id + ': two places look the same');
  const outline = artRows(event.id + '.3').map((row) => row.replace(/[^ ]/g, '#')).join('|');
  if (shapes.has(outline)) fail(event.id + ' has the same outline as ' + shapes.get(outline));
  shapes.set(outline, event.id);
}
// every event has its own big and small diamond, every layer of one size
const size = (rows) => rows.length + 'x' + (rows[0]?.length ?? 0);
for (const event of own) {
  for (const [prefix, base] of [['dia', 'dia.base'], ['dis', 'dis.base']]) {
    const sizes = [base, prefix + '.' + event.id + '*', prefix + '.' + event.id + '+'].map((key) => {
      const rows = artRows(key);
      if (!rows.length) fail('event ' + event.id + ' has no ' + key);
      return size(rows);
    });
    if (new Set(sizes).size !== 1) fail(event.id + ': the ' + prefix + ' layers differ in size ' + sizes);
  }
}
for (const kind of KINDS) for (const place of [3, 2, 1]) check(kind + '.' + place, place, 2, 'kind ' + kind);
for (const place of [3, 2, 1]) check('cup.' + place, place, 1, 'cup');
console.log(own.length + ' events, ' + Object.keys(TROPHY_ART).length + ' drawings');
if (problems.length) {
  console.log('FAIL\n' + problems.join('\n'));
  process.exit(1);
}
console.log('trophycheck OK');
