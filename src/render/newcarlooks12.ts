// render/newcarlooks12.ts - CAR BATCH 8 PART A from above (newcars12.ts), nose +x: four vans, each
// its own plan of the same parts (the roof over the load area with its ribs, the cab's raked
// screen and mirrors, the bonnet, the grille, the tail) and the monster truck's narrow pickup
// body between its huge tyres. Built from render/newcarlooks.ts helpers.
import { shade } from "../render.ts";
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";

/** A van's proportions: where the screen starts and ends (shares of the length from the tail). */
interface VanShape { screenFrom: number; screenTo: number; nose: number;
  // how much the tail's corners round off (a share of the length) and how far the nose narrows
  tail?: number; drop?: number }

/**
 * A van's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the square box to the cab, the wings narrowing to the nose, rounded corners.
 * @param share along the van, 0..1
 * @param shape its proportions
 * @returns the half width, 0..1
 */
function vanPlan(share: number, shape: VanShape): number {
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
  ['vee-dub-transporta', { paint: paintTransporta, bare: true }],
  ['citrone-berlingoh', { paint: paintBerlingoh, bare: true }],
  ['vaxhaul-vivarro', { paint: paintVivarro, bare: true }],
  ['fjord-connectt', { paint: paintConnectt, bare: true }],
  ['gravedigga-monsta', { paint: paintMonsta, bare: true }],
];
