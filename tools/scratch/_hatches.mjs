// replaces the Uno's, the Clio's and the Focus's painters of render/newcarlooks13.ts (one-shot)
import { readFileSync, writeFileSync } from 'node:fs';

const NEW = {
  paintUno: `function paintUno(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the squarest of the small hatches: dead-square corners, a huge flat greenhouse, black plastic
  // bumpers wrapping a little way down each flank, slatted grille, rectangular lamps, tall tail lamps
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.012));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.08, roofTo: 0.58, screenTo: 0.7, half: 0.8 },
    spr.roofShade);
  block(len - 2, 2, 2, wid - 4, INK);
  block(0, 2, 2, wid - 4, INK);
  for (const y of [1, wid - 2]) {
    block(len - 6, y, 5, 1, INK);
    block(0, y, 5, 1, INK);
  }
  for (const y of [2, wid - 6]) block(len - 7, y, 5, 3, HEAD);
  for (let y = mid - 5; y <= mid + 5; y += 2) block(len - 4, y, 2, 1, MESH);
  for (const y of [1, wid - 3]) block(1, y, 2, 6, TAIL);
  for (const y of [mid - 6, mid + 5]) block(along(0.7), y, along(0.22), 1, SHINE);
}`,
  paintCleo: `function paintCleo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  // the soft, rounded little hatch: both ends well rounded, a narrow domed roof, big wrap lamps
  // with their amber corners, a moulding down each flank, big round tail lamps
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.2, 0.24));
  hatchCabin(spr, { rear: 0.08, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.66, half: 0.58 },
    spr.roofShade);
  block(along(0.24), mid - 1, along(0.22), 3, SHINE);
  for (const y of [3, wid - 4]) block(along(0.16), y, along(0.44), 1, trim);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 5, HEAD);
    block(len - 2, y + (y < mid ? 4 : 0), 2, 1, TAIL);
  }
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
}`,
  paintFokuss: `function paintFokuss(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the longer, sharper five-door: squared corners, the door shut lines of four doors, two creases
  // down the bonnet, big angular swept lamps with a spur, a spoiler across the roof's rear edge,
  // a trapezium tail glass, sharp wide tail lamps
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.22, roofTo: 0.54, screenTo: 0.68, half: 0.7 },
    spr.roofShade);
  for (const x of [along(0.3), along(0.4), along(0.5), along(0.58)]) {
    block(x, 1, 1, 2, INK);
    block(x, wid - 3, 1, 2, INK);
  }
  block(along(0.21), 4, 2, wid - 8, INK);
  for (const y of [mid - 4, mid + 3]) block(along(0.74), y, along(0.22), 1, SHINE);
  for (const y of [1, wid - 5]) {
    block(len - 8, y, 7, 3, HEAD);
    block(len - 4, y + (y < mid ? 3 : -2), 3, 2, HEAD);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  for (const y of [0, wid - 4]) {
    block(0, y, 2, 4, TAIL);
    block(2, y + (y < mid ? 0 : 1), 4, 3, TAIL);
  }
}`,
};

const file = 'src/render/newcarlooks13.ts';
let text = readFileSync(file, 'utf8');
for (const [name, body] of Object.entries(NEW)) {
  const start = text.indexOf(`function ${name}(`);
  if (start < 0) throw new Error('missing ' + name);
  const end = text.indexOf('\n}\n', start) + 3;
  text = text.slice(0, start) + body + '\n' + text.slice(end);
}
writeFileSync(file, text);
console.log('ok');
