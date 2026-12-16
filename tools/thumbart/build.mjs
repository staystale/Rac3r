// tools/thumbart/build.mjs - draws the hand-made level thumbnails (96 x 60 art px, saved 3x as
// 288 x 180 PNG into assets/thumbs/art/<picture id>.png), and writes assets/thumbs/art/index.json
// ({ of: level id -> picture id }) from the pictures present: the menu reads it
// (menu/thumbfiles.ts). A picture is named after one level; the layouts of that level's venue
// share it (and no picture serves two tracks: onepicture.mjs, run here and by thumbcheck). The scenes are data: the three first ones here, every other in scenes/*.mjs, each
// exporting PICTURES = { picture id: draw } and, for a level that is not a layout of the
// picture level's venue, ALSO = { picture id: [level id, ...] }.
//   node tools/thumbart/build.mjs [sheet.png [id,id,...]]   (a contact sheet of those pictures)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from '../lib/png.mjs';
import { contactSheet } from './sheet.mjs';
import { drawCastleKum } from './castle.mjs';
import { drawColDeTurnip } from './turini.mjs';
import { drawSahelSunrise } from './dakar.mjs';
import { sharedPictures } from './onepicture.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', '..', 'assets', 'thumbs', 'art');
// each shipped picture is the art px x this (the menu scales the card canvas to its width)
const SAVE_SCALE = 3;
const PICTURES = { 'castle-cum': drawCastleKum, 'turini-2': drawColDeTurnip,
  'dakar-1': drawSahelSunrise };
const ALSO = {};
const [sheetFile, sheetIds] = process.argv.slice(2);

const SCENES = path.join(HERE, 'scenes');
const sceneFiles = fs.existsSync(SCENES) ? fs.readdirSync(SCENES).filter((f) => f.endsWith('.mjs'))
  .sort() : [];
for (const file of sceneFiles) {
  const scene = await import('./scenes/' + file);
  Object.assign(PICTURES, scene.PICTURES);
  Object.assign(ALSO, scene.ALSO);
}

// the levels (every switch on, as shapes.mjs and thumbcheck do): a venue's layouts share a picture
const FIXES = fs.readFileSync(new URL('../../src/core/fixes.ts', import.meta.url), 'utf8');
for (const [, name] of FIXES.matchAll(/^\s+([a-z0-9]+): atLoad\('/gm)) {
  process.env[name.toUpperCase()] = '1';
}
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();

fs.mkdirSync(OUT, { recursive: true });
const drawn = {}, of = {};
for (const [pictureId, draw] of Object.entries(PICTURES).sort()) {
  drawn[pictureId] = draw();
  const { width, height, rgba } = drawn[pictureId].toRgba(SAVE_SCALE);
  fs.writeFileSync(path.join(OUT, pictureId + '.png'), encodePng(width, height, rgba));
  const host = LEVELS.find((level) => level.id === pictureId);
  const layouts = host && host.venue ? LEVELS.filter((level) => level.venue === host.venue) : [];
  for (const levelId of [pictureId, ...layouts.map((level) => level.id),
    ...(ALSO[pictureId] || [])]) {
    if (of[levelId] && of[levelId] !== pictureId) {
      throw new Error(`${levelId} is claimed by ${of[levelId]} and ${pictureId}`);
    }
    of[levelId] = pictureId;
  }
}
const sorted = Object.fromEntries(Object.entries(of).sort(([one], [two]) => (one < two ? -1 : 1)));
// one picture per track: two unrelated levels never share one (onepicture.mjs)
const shared = sharedPictures(sorted, LEVELS);
if (shared.length) throw new Error('one picture per track: ' + shared.join('; '));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ of: sorted }, null, 1) + '\n');
if (sheetFile) {
  const nameOf = (pictureId) => {
    const host = LEVELS.find((level) => level.id === pictureId);
    return host ? host.venue || host.name : pictureId;
  };
  const wanted = sheetIds ? sheetIds.split(',') : Object.keys(drawn);
  const sheet = contactSheet(wanted.map((pictureId) => ({ name: nameOf(pictureId),
    pic: drawn[pictureId] })));
  fs.mkdirSync(path.dirname(sheetFile), { recursive: true });
  fs.writeFileSync(sheetFile, encodePng(sheet.width, sheet.height, sheet.rgba));
}
console.log('thumbart: drew', Object.keys(drawn).join(', '));
