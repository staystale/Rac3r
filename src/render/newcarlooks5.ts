// render/newcarlooks5.ts - CAR BATCH 2's bodies from above (newcars3.ts), each its own painter,
// shaded the TS010's way (the planBody plan, SHINE / SHADE along the flanks), as newcarlooks4.ts.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE, SHADE_SOFT, SHINE } from "./newcarlooks2.ts";

/**
 * The MX-Fiver NA's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the round tail, the hips over the rear arches, the waist at the doors, the front
 * arches, the rounded nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function mxfiverPlan(share: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.06), inside(share, 0.7, 0.9, 0.06));
  const tail = share < 0.05 ? 0.78 + 0.22 * Math.sqrt(share / 0.05) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.7 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.92 + 0.08 * arch) * tail * nose;
}

/**
 * The MX-Fiver's cabin: the soft top up (the second colour) with its small rear window, the
 * windscreen in its frame, the small black mirrors on the doors (the third colour).
 * @param spr the painting context
 */
function mxfiverCabin(spr: SpriteCtx): void {
  const { mid, trim, third, block, along } = spr;
  const topFrom = along(0.3), topTo = along(0.55), screenTo = along(0.62);
  const cabinHalf = Math.round(mid * 0.7);
  block(topFrom, mid - cabinHalf, topTo - topFrom, cabinHalf * 2 + 1, trim);
  // the hood's bows across it, the plastic rear window
  for (const share of [0.38, 0.46]) {
    block(along(share), mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, SHADE_SOFT);
  }
  block(topFrom + 1, mid - cabinHalf + 3, 2, cabinHalf * 2 - 5, GLASS);
  block(topFrom, mid - cabinHalf, topTo - topFrom, 1, SHINE);
  for (let x = topTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - topTo) * 0.5);
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(topTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo, mid - cabinHalf - 1, 1, cabinHalf * 2 + 3, INK);
  block(along(0.6), 1, 2, 2, third);
  block(along(0.6), spr.widthPx - 3, 2, 2, third);
}

/**
 * MADZA MX-FIVER (Mazda MX-5 NA, 1989-97, the 1.6): the small round roadster - its plan with the
 * hips, the soft top up, the windscreen, the long low bonnet with its two pop-up headlamp lids down
 * (their shut lines), the small oval mouth in the nose with the badge, the side markers, the wide
 * oval tail lamps across the short boot; shaded the TS010's way.
 * @param spr the painting context
 */
function paintMxfiver(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * mxfiverPlan(x / (len - 1)));
  block(along(0.05), 3, along(0.88), 1, SHINE);
  block(along(0.05), wid - 4, along(0.88), 1, SHADE);
  mxfiverCabin(spr);
  // the bonnet's crown, the pop-up lids down (their shut lines)
  block(along(0.65), mid, along(0.25), 1, SHINE);
  for (const y of [3, wid - 7]) {
    block(along(0.8), y, along(0.1), 1, INK);
    block(along(0.8), y + 4, along(0.1), 1, INK);
    block(along(0.8), y, 1, 5, INK);
  }
  // the oval mouth, the badge; the amber side markers at the nose's corners
  block(len - 2, mid - 3, 2, 7, INK);
  block(len - 1, mid - 2, 1, 5, MESH);
  block(len - 3, mid, 1, 1, CHR);
  for (const y of [2, wid - 3]) block(len - 4, y, 2, 1, HEAD);
  // the boot lid's shut line, the wide oval tail lamps
  block(along(0.18), 4, 1, wid - 8, INK);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  block(-1, wid - 7, 1, 2, CHR);
}

/** Batch 2's bodies by id (render/carlooks.ts LOOKS takes them). */
export const NEW_LOOKS_5: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['mxfiver-na', { paint: paintMxfiver, bare: true }],
];
