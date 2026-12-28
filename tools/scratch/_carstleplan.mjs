// _carstleplan.mjs - PLAN PICTURES of the Carstle's private track round the castle: the grounds from
// above (castle, moat, apron, bailey, lorry bay, lake) and one layout's line over them, its corners
// named and numbered, the start line, the length. Nothing is built from it: the owner picks one.
// node tools/scratch/_carstleplan.mjs <out dir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { encodePng } from '../lib/png.mjs';
import { writeText } from '../lib/pixfont.mjs';

const OUT = resolve(process.argv[2] || 'carstleplan');
mkdirSync(OUT, { recursive: true });
// px a metre, the grounds shown (m): x from -230 to 230, y from -200 to 160
const PPM = 2, X0 = -230, Y0 = -200, WIDE = 460, HIGH = 360;
const canvas = () => ({ width: WIDE * PPM, height: HIGH * PPM + 150,
  rgba: Buffer.alloc(WIDE * PPM * (HIGH * PPM + 150) * 4) });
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

/** A closed Catmull-Rom curve through points (m), sampled every metre or so. */
function spline(points) {
  const out = [], count = points.length;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [points[(i + count - 1) % count], points[i], points[(i + 1) % count],
      points[(i + 2) % count]];
    const steps = Math.max(4, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
    for (let step = 0; step < steps; step++) {
      const t = step / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((axis) => 0.5 * ((2 * p1[axis]) + (-p0[axis] + p2[axis]) * t
        + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t2
        + (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * t3)));
    }
  }
  return out;
}

/** The grounds: parkland, castle, moat, apron, bailey, lorry bay, lake, trees. */
function grounds(pic) {
  for (let i = 0; i < pic.rgba.length; i += 4) pic.rgba.set([92, 132, 70, 255], i);
  rect(pic, 0, -27, 100, 76, [74, 122, 158, 255]);
  rect(pic, 0, -27, 70, 54, [168, 166, 158, 255]);
  rect(pic, 0, -27, 30, 30, [120, 126, 120, 255]);
  for (const [x, y] of [[-35, -54], [35, -54], [-35, 0], [35, 0]]) disc(pic, x, y, 5, [128, 136, 150, 255]);
  rect(pic, 0, 26, 72, 38, [180, 160, 120, 255]);
  rect(pic, -56, 26, 24, 16, [180, 160, 120, 255]);
  rect(pic, 50.5, 14.5, 23, 4.2, [150, 150, 150, 255]);
  rect(pic, 62, -38, 20, 12, [74, 122, 158, 255]);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 97) % 440) - 220, y = ((i * 61) % 340) - 190;
    if (Math.abs(x) < 85 && y > -80 && y < 60) continue;
    disc(pic, x, y, 3, [50, 96, 56, 255]);
  }
}

/** One layout: the line, the corners and the start. */
function layout(name, points, corners, start, notes) {
  const pic = canvas();
  grounds(pic);
  const line = spline(points);
  for (const [x, y] of line) disc(pic, x, y, 4.5, [196, 40, 44, 255]);
  for (const [x, y] of line) disc(pic, x, y, 3.6, [58, 60, 68, 255]);
  // (the keep stands x -15 to 15, y -42 to -12: the line, 9 m wide, must clear it)
  const edge = Math.min(...line.map(([x, y]) => Math.hypot(Math.max(Math.abs(x) - 15, 0),
    Math.max(-42 - y, y + 12, 0))));
  console.log(name, 'closest the line comes to the keep (m, to its middle line):', edge.toFixed(1));
  let length = 0;
  line.forEach(([x, y], i) => { length += Math.hypot(line[(i + 1) % line.length][0] - x,
    line[(i + 1) % line.length][1] - y); });
  rect(pic, start[0], start[1], 3, 12, [245, 245, 240, 255]);
  corners.forEach(([x, y, label], index) => {
    disc(pic, x, y, 6, [255, 210, 58, 255]);
    writeText(pic, String(index + 1), px(x) - 4, py(y) - 6, 2, [20, 22, 28, 255]);
  });
  writeText(pic, name, 12, 10, 3, [255, 255, 255, 255]);
  writeText(pic, 'ABOUT ' + Math.round(length / 10) * 10 + ' M - 9 M WIDE - CLOCKWISE', 12, 40, 2,
    [255, 255, 255, 255]);
  writeText(pic, 'CHEQUERED LINE = START AND FINISH (WHITE BAR)', 12, 62, 2, [230, 230, 220, 255]);
  corners.forEach(([x, y, label], index) => writeText(pic, (index + 1) + ' ' + label, 12 + (index % 2) * 440,
    HIGH * PPM + 12 + Math.floor(index / 2) * 22, 2, [255, 220, 120, 255]));
  notes.forEach((note, index) => writeText(pic, note, 12, HIGH * PPM + 12 + 22 * Math.ceil(corners.length / 2)
    + index * 20, 2, [220, 220, 210, 255]));
  writeFileSync(resolve(OUT, 'carstle-' + name.toLowerCase().replace(/[^a-z]+/g, '-') + '.png'),
    encodePng(pic.width, pic.height, pic.rgba));
  console.log(name, Math.round(length), 'm');
}

// LAYOUT A: all of it outside the moat. The start straight runs along the south, past the apron;
// a fast right sweep up the east side, a hairpin at the north east, an esse along the north, a
// right-hander round the lake side and a tight chicane by the gatehouse's approach on the way home
layout('A THE LONG WAY ROUND', [[-150, 100], [-70, 100], [-40, 100], [-22, 83], [8, 83], [26, 100],
  [60, 100], [120, 96], [172, 62], [196, 0], [192, -66], [168, -118], [128, -150], [92, -176],
  [56, -172], [48, -146], [78, -126], [118, -112], [104, -92], [50, -86], [-40, -92], [-96, -104],
  [-130, -126], [-160, -104], [-150, -60], [-176, -20], [-190, 38], [-186, 78]],
[[172, 62, 'FAST SWEEP RIGHT'], [92, -176, 'HAIRPIN'], [118, -112, 'ESSE ONE'],
  [-130, -126, 'ESSE TWO'], [-176, -20, 'LONG LEFT'], [-7, 83, 'TIGHT CHICANE BY THE GATE']],
[-100, 100], ['PARKING AND THE LORRY BAY STAY CLEAR: THE APRON IS INSIDE THE LINE', 'THE LINE NEVER CROSSES THE MOAT']);

// LAYOUT B: it goes THROUGH the castle: in by a north gate over a second bridge, round the west of
// the keep in the courtyard, out by a west gate over a third bridge, then a hairpin in the parkland
layout('B THROUGH THE CASTLE', [[-110, 100], [-30, 100], [60, 100], [128, 90], [172, 46],
  [182, -26], [158, -96], [104, -132], [44, -138], [2, -120], [-6, -94], [-16, -68], [-27, -50],
  [-29, -30], [-34, -10], [-64, -6], [-110, -12], [-160, -8], [-192, 22], [-180, 58], [-146, 70]],
[[172, 46, 'FAST SWEEP'], [104, -132, 'BEND OVER THE HILL'], [-6, -94, 'NORTH BRIDGE OVER THE MOAT'],
  [-29, -30, 'ROUND THE KEEP'], [-64, -6, 'WEST BRIDGE'], [-192, 22, 'HAIRPIN']],
[0, 100], ['THE DRAWBRIDGE AND GATEHOUSE STAY FOR CARS ONLY: THE TRACK USES THE NORTH AND WEST GATES',
  'PARKING, THE BAILEY AND THE LORRY BAY STAY CLEAR']);
