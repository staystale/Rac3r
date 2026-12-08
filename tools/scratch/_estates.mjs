// replaces the four estate painters of render/newcarlooks14.ts (scratch, one-shot)
import { readFileSync, writeFileSync } from 'node:fs';

const NEW = {
  paintBreak306: `function paintBreak306(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the short, round little estate: soft corners, a long sloping rear glass, thin rails, slim lamps
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.16, 0.2));
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.14, roofTo: 0.5, screenTo: 0.7, half: 0.64 },
    spr.roofShade);
  roofRails(spr, 0.16, 0.5, 4);
  for (const y of [1, wid - 4]) {
    block(len - 6, y, 5, 2, HEAD);
    block(len - 3, y + (y < mid ? 2 : -1), 3, 1, HEAD);
  }
  block(len - 2, mid - 3, 1, 7, MESH);
  block(along(0.8), mid - 1, along(0.1), 1, SHINE);
  for (const y of [0, wid - 2]) block(0, y, 1, 2, TAIL);
  for (const y of [0, wid - 2]) block(1, y, 2, 1, TAIL);
}`,
  paintPassatt: `function paintPassatt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the restrained estate: a chrome line along each flank, thick silver rails, the wide chrome
  // grille with its round badge, wide low lamps, small tail lamps at the top corners
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.14));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.08, roofTo: 0.62, screenTo: 0.74, half: 0.72 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 5]) block(along(0.1), y, along(0.52), 2, CHR);
  for (const y of [1, wid - 2]) block(along(0.1), y, along(0.55), 1, CHR);
  block(len - 2, mid - 8, 2, 17, CHR);
  block(len - 3, mid - 1, 2, 3, INK);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 5, HEAD);
    block(len - 6, y, 5, 1, SHADE_SOFT);
  }
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, CHR);
}`,
  paintMondayoest: `function paintMondayoest(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the longest, sharpest estate: square corners, two creases down the bonnet, the trapezium
  // grille, long swept lamps, big wrap-round tail lamps and a spoiler on the tailgate
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.02));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.1, roofTo: 0.64, screenTo: 0.76, half: 0.72 },
    spr.roofShade);
  roofRails(spr, 0.12, 0.62, 5);
  for (const y of [mid - 5, mid + 5]) {
    block(along(0.77), y, along(0.2), 1, SHINE);
    block(along(0.77), y + 1, along(0.2), 1, SHADE_SOFT);
  }
  block(len - 3, mid - 7, 3, 15, INK);
  for (const y of [mid - 5, mid - 2, mid + 1, mid + 4]) block(len - 3, y, 3, 1, CHR);
  for (const y of [1, wid - 5]) {
    block(len - 9, y, 8, 3, HEAD);
    block(len - 3, y + (y < mid ? 2 : -1), 3, 2, HEAD);
  }
  for (const y of [0, wid - 5]) {
    block(0, y, 3, 5, TAIL);
    block(3, y + (y < mid ? 0 : 3), 3, 2, TAIL);
  }
  block(along(0.045), 3, 2, wid - 6, INK);
}`,
  paintRs4: `function paintRs4(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, paint, outline, block, along } = spr;
  // the wide estate: arches swollen far out over both axles with a narrow waist between, the
  // honeycomb grille, vents in the bonnet, dark sills, a lip spoiler and two big oval exhausts
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const arch = Math.max(inside(share, 0.05, 0.3, 0.02), inside(share, 0.66, 0.95, 0.02));
    return mid * (0.76 + 0.24 * arch) * (share < 0.02 ? 0.92 : 1);
  });
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.1, roofTo: 0.6, screenTo: 0.72, half: 0.56 },
    spr.roofShade);
  roofRails(spr, 0.12, 0.58, 4);
  for (const y of [2, wid - 3]) block(along(0.3), y, along(0.36), 1, INK);
  block(len - 3, mid - 8, 3, 17, MESH);
  block(len - 3, mid - 8, 3, 1, CHR);
  for (const y of [mid - 5, mid + 4]) block(along(0.8), y, along(0.08), 1, INK);
  for (const y of [1, wid - 5]) block(len - 7, y, 6, 3, HEAD);
  block(0, 2, 2, wid - 4, outline);
  block(1, 3, 1, wid - 6, paint);
  for (const y of [mid - 8, mid + 5]) {
    block(0, y, 2, 4, STEEL);
    block(0, y, 1, 4, CHR);
  }
  for (const y of [0, wid - 3]) block(2, y, 2, 3, TAIL);
}`,
};

const file = 'src/render/newcarlooks14.ts';
let text = readFileSync(file, 'utf8');
for (const [name, body] of Object.entries(NEW)) {
  const start = text.indexOf(`function ${name}(`);
  if (start < 0) throw new Error('missing ' + name);
  const end = text.indexOf('\n}\n', start) + 3;
  text = text.slice(0, start) + body + '\n' + text.slice(end);
}
writeFileSync(file, text);
console.log('ok');
