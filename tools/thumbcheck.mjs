// thumbcheck.mjs - EVERY LEVEL (every switch on) HAS A SHIPPED THUMBNAIL (src/menu/thumbfiles.ts): each level in the
// menu listed in assets/thumbs/index.json with its PNG and its WebP there (the menu reads the
// WebP; a level without one is painted by the
// menu when its list opens - the freeze the shipped ones are for). Fails naming them: run
// node tools/thumbs.mjs <id,id...>. node tools/thumbcheck.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// EVERY switch under test on (src/core/fixes.ts atLoad names, as NAME=1): a level behind its switch
// is in the menu's lists on a test link, and a missing thumbnail there froze and crashed the phone's
// menu (12-12: 13 such levels, each light-built to paint it)
const FIXES = fs.readFileSync(new URL('../src/core/fixes.ts', import.meta.url), 'utf8');
for (const [, name] of FIXES.matchAll(/^\s+([a-z0-9]+): atLoad\('/gm)) {
  process.env[name.toUpperCase()] = '1';
}
const { LEVELS } = await import('../src/world/levels/index.ts');
const { addStageLevels } = await import('../src/stagegen.ts');

// the rally stages too, as the game adds them (main.ts): they are in the menu's lists
addStageLevels();

const { sharedPictures } = await import('./thumbart/onepicture.mjs');

const DIR = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'assets',
  'thumbs');
let listed = [];
try {
  listed = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8')).ids;
} catch (err) {
  console.log('thumbcheck: no assets/thumbs/index.json -', err.message);
}
const missing = LEVELS.map((level) => level.id).filter((levelId) => !listed.includes(levelId)
  || !fs.existsSync(path.join(DIR, levelId + '.png'))
  || !fs.existsSync(path.join(DIR, levelId + '.webp')));
console.log(missing.length ? `thumbcheck FAILED: no shipped thumbnail for ${missing.join(', ')} - `
  + `run node tools/thumbs.mjs ${missing.join(',')}` : `thumbcheck: all ${LEVELS.length} levels`
  + ' have one');
if (missing.length) process.exitCode = 1;

// ONE PICTURE PER TRACK (owner 12-16): a picture covers one venue, one rally or a declared same-road
// group (thumbart/onepicture.mjs); art/index.json says which level shows which
const art = JSON.parse(fs.readFileSync(path.join(DIR, 'art', 'index.json'), 'utf8')).of;
const shared = sharedPictures(art, LEVELS);
console.log(shared.length ? 'thumbcheck FAILED: ' + shared.join('; ')
  : 'thumbcheck: one picture per track');
if (shared.length) process.exitCode = 1;
