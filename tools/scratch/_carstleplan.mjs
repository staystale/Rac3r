// _carstleplan.mjs - PLAN PICTURES of the Carstle's private track round the castle: the grounds from
// above (castle, moat, apron, bailey, lorry bay, lake) and one layout's line over them, its corners
// named and numbered, the start line, the length. Nothing is built from it: the owner picks one.
// node tools/scratch/_carstleplan.mjs <out dir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { encodePng } from '../lib/png.mjs';
import { writeText } from '../lib/pixfont.mjs';
import { LAYOUTS, measure, spline, directionOf } from './_carstlelayouts.mjs';

const OUT = resolve(process.argv[2] || 'carstleplan');
mkdirSync(OUT, { recursive: true });
// px a metre, the grounds shown (m): x from -230 to 230, y from -200 to 160
const PPM = 2, X0 = -230, Y0 = -200, WIDE = 460, HIGH = 360;
const canvas = () => ({ width: WIDE * PPM, height: HIGH * PPM + 190,
  rgba: Buffer.alloc(WIDE * PPM * (HIGH * PPM + 190) * 4) });
const px = (xm) => Math.round((xm - X0) * PPM), py = (ym) => Math.round((ym - Y0) * PPM);

/** Fills a rectangle given in metres (x, y its middle). */
function rect(pic, x, y, w, h, colour) {
  for (let row = py(y - h / 2); row < py(y + h / 2); row++) for (let col = px(x - w / 2);
    col < px(x + w / 2); col++) {
    if (col >= 0 && row >= 0 && col < pic.width && row < HIGH * PPM) {
      pic.rgba.set(colour, (row * pic.width + col) * 4);
    }
  }
}

/** Fills a disc given in metres. */
function disc(pic, x, y, radius, colour) {
  for (let row = py(y - radius); row <= py(y + radius); row++) {
    for (let col = px(x - radius); col <= px(x + radius); col++) {
      if (col < 0 || row < 0 || col >= pic.width || row >= HIGH * PPM) continue;
      if (Math.hypot((col - px(x)) / PPM, (row - py(y)) / PPM) <= radius) {
        pic.rgba.set(colour, (row * pic.width + col) * 4);
      }
    }
  }
}

/** The grounds: parkland, castle, moat, apron, bailey, lorry bay, lake, trees. */
function grounds(pic) {
  for (let i = 0; i < pic.rgba.length; i += 4) pic.rgba.set([92, 132, 70, 255], i);
  rect(pic, 0, -30.5, 100, 75, [74, 122, 158, 255]);
  rect(pic, 0, -27, 70, 54, [168, 166, 158, 255]);
  rect(pic, 0, -27, 30, 30, [120, 126, 120, 255]);
  for (const [x, y] of [[-35, -54], [35, -54], [-35, 0], [35, 0]]) disc(pic, x, y, 5, [128, 136, 150, 255]);
  rect(pic, 0, 31.5, 69.6, 35, [180, 160, 120, 255]);
  rect(pic, -55.9, 26.2, 28, 20, [180, 160, 120, 255]);
  rect(pic, 53, 14.5, 33, 6.2, [150, 150, 150, 255]);
  rect(pic, 162, 22, 152, 5.5, [150, 150, 150, 255]);
  rect(pic, 60, -38, 17, 11, [74, 122, 158, 255]);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 97) % 440) - 220, y = ((i * 61) % 340) - 190;
    if (Math.abs(x) < 85 && y > -80 && y < 60) continue;
    disc(pic, x, y, 3, [50, 96, 56, 255]);
  }
}

/** Words wrapped to lines of at most `limit` letters. */
function wrap(text, limit) {
  const lines = [];
  let row = '';
  for (const word of text.split(' ')) {
    if ((row + ' ' + word).trim().length > limit) {
      lines.push(row);
      row = word;
    } else row = (row + ' ' + word).trim();
  }
  return [...lines, row];
}

/** One layout: the line, the corners and the start, with what was measured on it. */
function drawLayout(layoutRow) {
  const { name, points, names, start, notes } = layoutRow, pic = canvas();
  grounds(pic);
  const figures = measure(points), line = spline(points);
  for (const [x, y] of line) disc(pic, x, y, 4.5, [196, 40, 44, 255]);
  for (const [x, y] of line) disc(pic, x, y, 3.6, [58, 60, 68, 255]);
  rect(pic, start[0], start[1], 3, 12, [245, 245, 240, 255]);
  names.forEach(([x, y], index) => {
    disc(pic, x, y, 6, [255, 210, 58, 255]);
    writeText(pic, String(index + 1), px(x) - 4, py(y) - 6, 2, [20, 22, 28, 255]);
  });
  const lap = Math.floor(figures.lapS / 60) + ':' + String(Math.round(figures.lapS % 60)).padStart(2, '0');
  writeText(pic, name, 12, 10, 3, [255, 255, 255, 255]);
  writeText(pic, 'ABOUT ' + Math.round(figures.lengthM / 10) * 10 + ' M - ' + figures.corners
    + ' CORNERS - LAP ABOUT ' + lap, 12, 40, 2, [255, 255, 255, 255]);
  writeText(pic, '9 M WIDE - ' + directionOf(figures.line) + ' - START AND FINISH: WHITE BAR', 12, 62, 2, [230, 230, 220, 255]);
  names.forEach(([x, y, label], index) => writeText(pic, (index + 1) + ' ' + label,
    12 + (index % 2) * 440, HIGH * PPM + 12 + Math.floor(index / 2) * 22, 2, [255, 220, 120, 255]));
  let at = HIGH * PPM + 12 + 22 * Math.ceil(names.length / 2) + 6;
  for (const note of [...notes, 'PARKING AND THE LORRY BAY STAY CLEAR']) {
    for (const row of wrap(note, 68)) {
      writeText(pic, row, 12, at, 2, [220, 220, 210, 255]);
      at += 20;
    }
  }
  writeFileSync(resolve(OUT, 'carstle-' + name.toLowerCase().replace(/[^a-z]+/g, '-') + '.png'),
    encodePng(pic.width, pic.height, pic.rgba));
  console.log(name, Math.round(figures.lengthM), 'm', figures.corners, 'corners, lap',
    figures.lapS.toFixed(1), 's; room to', figures.room.map(([what, room]) => what + ' '
      + room.toFixed(1)).join(', '));
}

for (const row of LAYOUTS) drawLayout(row);
