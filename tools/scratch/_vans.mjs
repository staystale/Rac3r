// gives the four batch 8 vans their own painters in render/newcarlooks12.ts (scratch, one-shot)
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/render/newcarlooks12.ts';
let text = readFileSync(file, 'utf8');
const swap = (from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from.slice(0, 60));
  text = text.replace(from, to);
};
swap('import { GLASS_HI, INK, MESH, planBody } from "./newcarlooks.ts";',
  'import { GLASS_HI, INK, MESH, planBody } from "./newcarlooks.ts";\nimport { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";');
swap('interface VanShape { screenFrom: number; screenTo: number; nose: number }',
  `interface VanShape { screenFrom: number; screenTo: number; nose: number;
  // how much the tail's corners round off (a share of the length) and how far the nose narrows
  tail?: number; drop?: number }`);
const planStart = text.indexOf('function vanPlan(');
const planEnd = text.indexOf('\n}\n', planStart) + 3;
text = text.slice(0, planStart) + `function vanPlan(share: number, shape: VanShape): number {
  const drop = shape.drop ?? 0.05;
  const tail = shape.tail ?? 0.01;
  if (share < tail) return 0.78 + 0.22 * Math.sqrt(share / tail);
  if (share < shape.screenTo) return 1;
  if (share < shape.nose) {
    return 1 - drop * (share - shape.screenTo) / (shape.nose - shape.screenTo);
  }
  const round = (share - shape.nose) / (1 - shape.nose);
  return (1 - drop) * Math.sqrt(1 - 0.4 * round * round);
}
` + text.slice(planEnd);
const moreStart = text.indexOf('/**\n * The Monster truck');
const vans = `/**
 * VOLKSWAGON TRANSPORTA T5: the squared-off box, a short blunt nose with the big square lamps,
 * the wide black bumpers, the round badge (the third colour) on a dark grille, the big black
 * mirrors, a spoiler lip at the roof's rear and the two tall rear lamps.
 * @param spr the painting context
 */
function paintTransporta(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  vanBody(spr, { screenFrom: 0.74, screenTo: 0.8, nose: 0.96, tail: 0.01, drop: 0.03 });
  block(along(0.03), 3, 2, wid - 6, INK);
  block(len - 3, 2, 3, wid - 4, INK);
  block(len - 2, mid - 2, 2, 5, third);
  for (const y of [1, wid - 6]) block(len - 7, y, 5, 5, HEAD);
  block(len, 2, 1, wid - 4, trim);
  block(-1, 2, 1, wid - 4, trim);
  for (const y of [0, wid - 3]) block(0, y, 1, 3, TAIL);
  block(along(0.02), mid, 1, 1, INK);
}

/**
 * CITRONE BERLINGOH: the tall bubble of a roof, the tail's corners well rounded, a roof seen as
 * one domed panel (light and shade along it), the short snub nose with the tall oval lamps and the
 * red chevron (the third colour).
 * @param spr the painting context
 */
function paintBerlingoh(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  vanBody(spr, { screenFrom: 0.63, screenTo: 0.73, nose: 0.9, tail: 0.2, drop: 0.08 });
  block(along(0.1), 4, along(0.5), 1, SHINE);
  block(along(0.1), wid - 5, along(0.5), 1, SHADE_SOFT);
  block(along(0.3), mid - 1, along(0.3), 3, SHINE);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  block(len - 3, mid - 3, 2, 7, INK);
  block(len - 2, mid - 2, 1, 5, third);
  for (const y of [1, wid - 3]) block(0, y, 2, 2, TAIL);
}

/**
 * VAXHAUL VIVARRO: the long sloped nose - the windscreen set well back, the bonnet narrowing a
 * long way to the front - with the wide black grille and its red bar (the third colour), wide
 * wraparound lamps, and a plain square tail.
 * @param spr the painting context
 */
function paintVivarro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  vanBody(spr, { screenFrom: 0.6, screenTo: 0.72, nose: 0.78, tail: 0.01, drop: 0.14 });
  for (const y of [mid - 6, mid + 5]) block(along(0.74), y, along(0.22), 1, SHINE);
  block(len - 3, mid - 7, 3, 15, INK);
  block(len - 3, mid - 1, 3, 3, third);
  for (const y of [2, wid - 6]) {
    block(len - 7, y, 5, 3, HEAD);
    block(len - 3, y + (y < mid ? 2 : 0), 3, 2, HEAD);
  }
  block(len, 3, 1, wid - 6, trim);
  for (const y of [0, wid - 3]) block(0, y, 1, 3, TAIL);
  block(along(0.03), 3, 2, wid - 6, SHADE_SOFT);
}

/**
 * FJORD TRANSFIT CONNECTT: the small car-like van - a longer bonnet than the rest and a short box,
 * the roof's rear edge rounded, the blue oval (the third colour) on a slim grille, tall tail
 * lamps up the rear pillars, grey bumpers.
 * @param spr the painting context
 */
function paintConnectt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  vanBody(spr, { screenFrom: 0.62, screenTo: 0.74, nose: 0.88, tail: 0.1, drop: 0.07 });
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 1, 3, 3, third);
  for (const y of [1, wid - 4]) block(len - 8, y, 7, 3, HEAD);
  block(len, 3, 1, wid - 6, trim);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  block(along(0.4), 1, along(0.18), 1, INK);
}

`;
text = text.slice(0, moreStart) + vans + text.slice(moreStart);
// the registered painters
const listStart = text.indexOf("  ['vee-dub-transporta'");
const listEnd = text.indexOf("  ['gravedigga-monsta'");
text = text.slice(0, listStart)
  + "  ['vee-dub-transporta', { paint: paintTransporta, bare: true }],\n"
  + "  ['citrone-berlingoh', { paint: paintBerlingoh, bare: true }],\n"
  + "  ['vaxhaul-vivarro', { paint: paintVivarro, bare: true }],\n"
  + "  ['fjord-connectt', { paint: paintConnectt, bare: true }],\n" + text.slice(listEnd);
writeFileSync(file, text);
console.log('ok');
