// render/newcarlooks12.ts - CAR BATCH 8 PART A from above (newcars12.ts), nose +x: four vans, each
// its own plan of the same parts (the roof over the load area with its ribs, the cab's raked
// screen and mirrors, the bonnet, the grille, the tail) and the monster truck's narrow pickup
// body between its huge tyres. Built from render/newcarlooks.ts helpers.
import { shade } from "../render.ts";
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, planBody } from "./newcarlooks.ts";

/** A van's proportions: where the screen starts and ends (shares of the length from the tail). */
interface VanShape { screenFrom: number; screenTo: number; nose: number }

/**
 * A van's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the square box to the cab, the wings narrowing to the nose, rounded corners.
 * @param share along the van, 0..1
 * @param shape its proportions
 * @returns the half width, 0..1
 */
function vanPlan(share: number, shape: VanShape): number {
  if (share < 0.01) return 0.95;
  if (share < shape.screenTo) return 1;
  if (share < shape.nose) {
    return 1 - 0.05 * (share - shape.screenTo) / (shape.nose - shape.screenTo);
  }
  const round = (share - shape.nose) / (1 - shape.nose);
  return 0.95 * Math.sqrt(1 - 0.4 * round * round);
}

/**
 * A van's body: the plan, the roof over the load area (cross ribs, a rear header), the sliding
 * door's rail on the left, the cab's raked screen with the side glass and the mirrors on their
 * arms (the second colour), the bonnet's two creases.
 * @param spr the painting context
 * @param shape its proportions
 */
function vanBody(spr: SpriteCtx, shape: VanShape): void {
  const { lengthPx: len, widthPx: wid, mid, paint, trim, light, dark, block, along } = spr;
  planBody(spr, (x) => mid * vanPlan(x / (len - 1), shape));
  const screenFrom = along(shape.screenFrom), screenTo = along(shape.screenTo);
  const rib = shade(paint, 0.86);
  block(2, 3, screenFrom - 2, wid - 6, paint);
  for (let x = along(0.05); x < screenFrom - 3; x += 6) block(x, 4, 1, wid - 8, rib);
  block(2, 3, 1, wid - 6, rib);
  block(along(0.36), 1, along(0.2), 1, INK);
  for (let x = screenFrom; x < screenTo; x++) {
    const inset = 3 + Math.round((screenTo - x) * 0.25);
    block(x, inset, 1, wid - inset * 2, GLASS);
  }
  block(screenFrom + 1, 5, 1, wid - 10, GLASS_HI);
  block(screenFrom - along(0.08), 1, along(0.08), 1, GLASS);
  block(screenFrom - along(0.08), wid - 2, along(0.08), 1, GLASS);
  for (const y of [-3, wid]) block(screenFrom + 1, y, 3, 3, trim);
  block(screenTo + 1, mid - 9, len - screenTo - 5, 1, light);
  block(screenTo + 1, mid + 9, len - screenTo - 5, 1, dark);
}

/**
 * A van's nose and tail: the grille with its badge (the third colour), the lamps, the bumpers
 * (the second colour), the tall rear lamps and the high brake light.
 * @param spr the painting context
 * @param wide the grille's half width, px
 */
function vanEnds(spr: SpriteCtx, wide: number): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block } = spr;
  block(len - 2, mid - wide, 2, wide * 2 + 1, INK);
  for (let y = mid - wide + 1; y < mid + wide; y += 3) block(len - 2, y, 1, 1, CHR);
  block(len - 3, mid - 1, 2, 3, third);
  for (const y of [2, wid - 6]) {
    block(len - 5, y, 3, 4, HEAD);
    block(len - 7, y + (y < mid ? 1 : 0), 2, 3, HEAD);
  }
  block(len, 3, 1, wid - 6, trim);
  block(-1, 2, 1, wid - 4, trim);
  block(0, 1, 1, 4, TAIL);
  block(0, wid - 5, 1, 4, TAIL);
  block(1, mid - 2, 1, 5, TAIL);
}

/**
 * The Monster truck: a narrow pickup body (a fibreglass shell on its tube frame) between the huge
 * tyres drawn beside it - the open bed, the tall cab (roof in the second colour) with its raked
 * screen, the short bonnet with the supercharger's scoop, a stripe along each flank.
 * @param spr the painting context
 */
function paintMonsta(spr: SpriteCtx): void {
  const { lengthPx: len, mid, trim, third, roof2, light, block, along } = spr;
  planBody(spr, (x) => mid * 0.55 * (x / (len - 1) > 0.94 ? 0.9 : 1));
  const half = Math.round(mid * 0.4);
  block(along(0.04), mid - half, along(0.3), half * 2 + 1, '#1c1e24');
  block(along(0.04), mid - half, along(0.3), 1, CHR);
  block(along(0.04), mid + half, along(0.3), 1, CHR);
  block(along(0.34), mid - half, along(0.02), half * 2 + 1, GLASS);
  block(along(0.36), mid - half, along(0.2), half * 2 + 1, roof2);
  block(along(0.36), mid - half, along(0.2), 1, light);
  for (let x = along(0.56); x < along(0.62); x++) {
    const rake = Math.round((x - along(0.56)) * 0.3);
    block(x, mid - half - 1 + rake, 1, (half + 1 - rake) * 2 + 1, GLASS);
  }
  block(along(0.57), mid - half + 1, 1, half * 2 - 1, GLASS_HI);
  block(along(0.64), mid - 3, along(0.3), 7, trim);
  block(along(0.78), mid - 2, along(0.08), 5, INK);
  for (const y of [mid - half + 1, mid + half - 1]) block(along(0.04), y, along(0.9), 1, third);
  for (const y of [mid - half + 1, mid + half - 4]) block(len - 3, y, 2, 3, HEAD);
  block(len - 2, mid - 2, 2, 5, MESH);
  block(0, mid - half + 1, 1, 3, TAIL);
  block(0, mid + half - 3, 1, 3, TAIL);
}

/** Batch 8 part A's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH8_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['vee-dub-transporta', { paint: (spr) => {
    vanBody(spr, { screenFrom: 0.72, screenTo: 0.79, nose: 0.94 });
    vanEnds(spr, 6);
  }, bare: true }],
  ['citrone-berlingoh', { paint: (spr) => {
    vanBody(spr, { screenFrom: 0.63, screenTo: 0.73, nose: 0.9 });
    vanEnds(spr, 5);
  }, bare: true }],
  ['vaxhaul-vivarro', { paint: (spr) => {
    vanBody(spr, { screenFrom: 0.7, screenTo: 0.78, nose: 0.94 });
    vanEnds(spr, 7);
  }, bare: true }],
  ['fjord-connectt', { paint: (spr) => {
    vanBody(spr, { screenFrom: 0.64, screenTo: 0.74, nose: 0.91 });
    vanEnds(spr, 6);
  }, bare: true }],
  ['gravedigga-monsta', { paint: paintMonsta, bare: true }],
];
