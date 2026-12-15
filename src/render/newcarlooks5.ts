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

/**
 * The Em3 E46's plan, a half width at a share of its length (0 tail, 1 nose): the flared rear
 * arches, the wide flat flanks, the front arches, the tapered nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function em3Plan(share: number): number {
  const arch = Math.max(inside(share, 0.07, 0.27, 0.05), inside(share, 0.7, 0.88, 0.05));
  const tail = share < 0.03 ? 0.86 + 0.14 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.55 * ((share - 0.9) / 0.1) ** 2) : 1;
  return (0.93 + 0.07 * arch) * tail * nose;
}

/**
 * The Em3's glasshouse: the rear screen sloping to the short boot, the roof (the second colour is
 * the paint's), the side glass, the raked screen, the body-coloured M mirrors.
 * @param spr the painting context
 */
function em3Cabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.16), roofFrom = along(0.26), roofTo = along(0.5),
    screenTo = along(0.64), cabinHalf = Math.round(mid * 0.68);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 3 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.3);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * BMV EM3 (BMW M3 E46 coupe, 2000-06): the flared arches, the long bonnet with its power dome, the
 * side gills behind the front wheels (the third colour), the twin kidneys in their chrome, the
 * twin round lamps under glass at the corners, the boot lid's lip, the wide tail lamps; shaded the
 * TS010's way.
 * @param spr the painting context
 */
export function paintEm3(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * em3Plan(x / (len - 1)));
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  em3Cabin(spr);
  // the power dome down the bonnet
  block(along(0.68), mid - 3, along(0.24), 1, SHINE);
  block(along(0.68), mid + 3, along(0.24), 1, SHADE_SOFT);
  block(along(0.7), mid - 2, along(0.2), 5, SHINE);
  // the side gills
  for (const y of [1, wid - 2]) block(along(0.66), y, 2, 1, third);
  // the twin round lamps at the corners, the kidneys in their chrome
  for (const y of [2, wid - 6]) {
    block(len - 4, y, 2, 2, HEAD);
    block(len - 4, y + 2, 2, 2, HEAD);
  }
  for (const y of [mid - 4, mid + 1]) {
    block(len - 2, y, 2, 4, CHR);
    block(len - 1, y + 1, 1, 2, MESH);
  }
  // the boot lid's lip, the wide tail lamps
  block(along(0.06), 4, 1, wid - 8, INK);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * The Lanced Evo VI's plan, a half width at a share of its length (0 tail, 1 nose): the boxy
 * saloon's square tail, the box-flared arches, the wide nose of its big bumper.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function lancedPlan(share: number): number {
  const arch = Math.max(inside(share, 0.08, 0.27, 0.04), inside(share, 0.7, 0.88, 0.04));
  const tail = share < 0.02 ? 0.9 + 0.1 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.93 ? Math.sqrt(1 - 0.45 * ((share - 0.93) / 0.07) ** 2) : 1;
  return (0.93 + 0.07 * arch) * tail * nose;
}

/**
 * The Lanced's glasshouse: the rear screen, the roof (the second colour is the paint's), the side
 * glass, the screen, the black mirrors (the third colour).
 * @param spr the painting context
 */
function lancedCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, block, along } = spr;
  const rearFrom = along(0.18), roofFrom = along(0.26), roofTo = along(0.52),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.7);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 2 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.28);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, third);
}

/**
 * MITSUBUSHY LANCED EVO VI (Mitsubishi Lancer Evolution VI GSR, 1999-2001): the box-flared saloon,
 * the tall twin-plane wing across the boot (the second colour's pillars), the bonnet's vents, the
 * big bumper's offset intakes, the headlamps, the tail lamps; shaded the TS010's way.
 * @param spr the painting context
 */
function paintLanced(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * lancedPlan(x / (len - 1)));
  block(along(0.03), 3, along(0.92), 1, SHINE);
  block(along(0.03), wid - 4, along(0.92), 1, SHADE);
  lancedCabin(spr);
  // the bonnet's vents, its crease
  for (const y of [mid - 4, mid + 2]) block(along(0.76), y, along(0.06), 2, INK);
  block(along(0.7), mid, along(0.2), 1, SHINE);
  // the headlamps, the big bumper's intakes (offset: the plate to one side)
  for (const y of [2, wid - 5]) block(len - 5, y, 3, 3, HEAD);
  block(len - 2, mid - 5, 2, 6, INK);
  block(len - 1, mid - 4, 1, 4, MESH);
  block(len - 2, mid + 3, 2, 3, INK);
  // the twin-plane wing across the boot on its pillars, the tail lamps
  block(along(0.05), 2, 2, wid - 4, trim);
  block(along(0.05), 2, 2, wid - 4, SHADE_SOFT);
  for (const y of [3, wid - 5]) block(along(0.03), y, along(0.06), 2, trim);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  block(-1, wid - 7, 1, 2, CHR);
}

/**
 * The Civvic Type Arr FK8's plan, a half width at a share of its length (0 tail, 1 nose): the wide
 * hips over the rear arches, the side skirts' flat flanks, the flared front wings, the splitter's
 * wide nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function civvicrPlan(share: number): number {
  const arch = Math.max(inside(share, 0.07, 0.25, 0.05), inside(share, 0.72, 0.88, 0.05));
  const tail = share < 0.03 ? 0.86 + 0.14 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.92 ? Math.sqrt(1 - 0.45 * ((share - 0.92) / 0.08) ** 2) : 1;
  return (0.92 + 0.08 * arch) * tail * nose;
}

/**
 * The Civvic Type Arr's glasshouse: the fastback's long rear screen, the roof (the paint's), its
 * black roof-edge spoiler (the second colour), the side glass, the raked screen, the black mirrors.
 * @param spr the painting context
 */
function civvicrCabin(spr: SpriteCtx): void {
  const { mid, roof2, trim, block, along } = spr;
  const rearFrom = along(0.1), roofFrom = along(0.28), roofTo = along(0.52),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.68);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 3 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, 1, cabinHalf * 2 + 1, trim);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.3);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, trim);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, trim);
}

/**
 * HONDER CIVVIC TYPE ARR (Honda Civic Type R FK8, 2017-20): the wide hatch, the big black wing on
 * its pillars across the tail (the second colour), the bonnet's scoop, the vents behind the front
 * wheels, the slim swept headlamps, the black mesh nose with the red H (the third colour), the
 * triple centre pipes, the boomerang tail lamps; shaded the TS010's way.
 * @param spr the painting context
 */
function paintCivvicr(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * civvicrPlan(x / (len - 1)));
  block(along(0.03), 3, along(0.92), 1, SHINE);
  block(along(0.03), wid - 4, along(0.92), 1, SHADE);
  civvicrCabin(spr);
  // the bonnet's scoop, its creases; the vents behind the front wheels
  block(along(0.74), mid - 2, along(0.06), 5, INK);
  for (const y of [mid - 6, mid + 5]) block(along(0.7), y, along(0.2), 1, SHINE);
  for (const y of [1, wid - 2]) block(along(0.7), y, 2, 1, INK);
  // the slim swept headlamps, the mesh nose, the red H
  for (const y of [2, wid - 4]) {
    block(len - 6, y, 4, 2, HEAD);
    block(len - 3, y + (y < mid ? 1 : -1), 1, 2, HEAD);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, mid - 4, 1, 9, MESH);
  block(len - 3, mid, 1, 1, third);
  // the big wing across the tail on its pillars, the tail lamps, the triple pipes
  block(along(0.04), 1, 2, wid - 2, trim);
  for (const y of [5, wid - 7]) block(along(0.02), y, along(0.06), 2, trim);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  for (const y of [mid - 2, mid, mid + 2]) block(-1, y, 1, 1, CHR);
}

/**
 * The Truenoh AE86's plan, a half width at a share of its length (0 tail, 1 nose): the boxy
 * liftback's square tail, the slim arches, the wedge nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function truenohPlan(share: number): number {
  const arch = Math.max(inside(share, 0.08, 0.26, 0.05), inside(share, 0.72, 0.88, 0.05));
  const tail = share < 0.02 ? 0.9 + 0.1 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.92 ? 1 - 0.12 * ((share - 0.92) / 0.08) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Truenoh's glasshouse: the long liftback glass to its small spoiler, the roof, the side
 * glass, the screen, the black mirrors (the third colour).
 * @param spr the painting context
 */
function truenohCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, trim, block, along } = spr;
  const rearFrom = along(0.06), roofFrom = along(0.3), roofTo = along(0.5),
    screenTo = along(0.62), cabinHalf = Math.round(mid * 0.7);
  block(rearFrom - 2, mid - cabinHalf, 2, cabinHalf * 2 + 1, trim);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 2 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(rearFrom + 2, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.3);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, third);
}

/**
 * TOYOTER TRUENOH AE86 (Toyota Sprinter Trueno GT-Apex, 1983-87): the boxy liftback, the long
 * low bonnet with its two pop-up lids down, the slim grille slot, the panda's black lower body
 * (the second colour: the bumpers and the sills), the long liftback glass and its small spoiler,
 * the wide tail lamps across the black panel; shaded the TS010's way.
 * @param spr the painting context
 */
function paintTruenoh(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * truenohPlan(x / (len - 1)));
  // the panda's black sills
  block(along(0.08), 0, along(0.8), 1, trim);
  block(along(0.08), wid - 1, along(0.8), 1, trim);
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  truenohCabin(spr);
  // the pop-up lids down, their shut lines; the bonnet's crease
  for (const y of [3, wid - 7]) {
    block(along(0.82), y, along(0.1), 1, INK);
    block(along(0.82), y + 4, along(0.1), 1, INK);
  }
  block(along(0.66), mid, along(0.24), 1, SHINE);
  // the slim grille slot, the black bumper, the corner lamps
  block(len - 2, mid - 5, 1, 11, INK);
  block(len - 1, 2, 1, wid - 4, trim);
  for (const y of [2, wid - 3]) block(len - 3, y, 2, 1, HEAD);
  // the black tail panel with its wide lamps
  block(0, 2, 2, wid - 4, trim);
  for (const y of [2, wid - 7]) block(0, y, 2, 5, TAIL);
  block(-1, wid - 6, 1, 2, CHR);
}

/** Batch 2's bodies by id (render/carlooks.ts LOOKS takes them). */
/**
 * The Vaxhaul Novice's plan, a half width at a share of its length (0 tail, 1 nose): the square
 * tail, the GTE's flared arch extensions, the blunt nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function novicePlan(share: number): number {
  const arch = Math.max(inside(share, 0.1, 0.3, 0.04), inside(share, 0.7, 0.88, 0.04));
  const tail = share < 0.02 ? 0.92 + 0.08 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.95 ? 1 - 0.1 * ((share - 0.95) / 0.05) : 1;
  return (0.93 + 0.07 * arch) * tail * nose;
}

/**
 * The Novice's glasshouse: the short upright tailgate glass, the long flat roof, the side glass,
 * the upright screen, the black mirrors (the third colour).
 * @param spr the painting context
 */
function noviceCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, trim, block, along } = spr;
  const rearFrom = along(0.04), roofFrom = along(0.13), roofTo = along(0.55),
    screenTo = along(0.64), cabinHalf = Math.round(mid * 0.72);
  block(rearFrom - 1, mid - cabinHalf, 1, cabinHalf * 2 + 1, trim);
  block(rearFrom, mid - cabinHalf + 1, roofFrom - rearFrom, cabinHalf * 2 - 1, GLASS);
  block(rearFrom + 1, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - roofTo) / (screenTo - roofTo));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 3, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 2, 2, 2, third);
}

/**
 * VAXHAUL NOVICE (Vauxhall Nova GSi / GTE 1.6, 1988-92): the small boxy three-door, the GTE's
 * black bumpers, sills and arch extensions (the second colour), the short flat bonnet with the
 * square lamps and the slotted grille between them, the upright tailgate, the wide tail lamps;
 * shaded the TS010's way.
 * @param spr the painting context
 */
function paintNovice(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * novicePlan(x / (len - 1)));
  // the black sills and arch extensions
  block(along(0.08), 0, along(0.82), 1, trim);
  block(along(0.08), wid - 1, along(0.82), 1, trim);
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  noviceCabin(spr);
  // the bonnet's shut line and its centre crease
  block(along(0.66), 3, 1, wid - 6, INK);
  block(along(0.7), mid, along(0.24), 1, SHINE);
  // the square lamps, the slotted grille between them, the black bumper
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, 7, 1, wid - 14, MESH);
  block(len - 1, 1, 1, wid - 2, trim);
  // the black tail bumper, the wide tail lamps
  block(0, 1, 1, wid - 2, trim);
  for (const y of [2, wid - 6]) block(1, y, 2, 4, TAIL);
  block(0, 5, 1, 2, CHR);
}

/**
 * The Gulf GTEye Mk2's glasshouse: the near-upright tailgate glass, the long flat roof, the side
 * glass ending at the wide C-pillar, the upright screen, the black mirrors.
 * @param spr the painting context
 */
function gulfMk2Cabin(spr: SpriteCtx): void {
  const { mid, roof2, trim, block, along } = spr;
  const rearFrom = along(0.05), roofFrom = along(0.14), roofTo = along(0.55),
    screenTo = along(0.64), cabinHalf = Math.round(mid * 0.72);
  block(rearFrom - 1, mid - cabinHalf, 1, cabinHalf * 2 + 1, trim);
  block(rearFrom, mid - cabinHalf + 1, roofFrom - rearFrom, cabinHalf * 2 - 1, GLASS);
  block(rearFrom + 1, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  // the side glass from the wide C-pillar forward
  const sideFrom = along(0.24);
  block(sideFrom, mid - cabinHalf - 1, roofTo - sideFrom - 1, 1, GLASS);
  block(sideFrom, mid + cabinHalf + 1, roofTo - sideFrom - 1, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - roofTo) / (screenTo - roofTo));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 3, 2, 2, trim);
  block(screenTo - 2, mid + cabinHalf + 2, 2, 2, trim);
}

/**
 * FOLKSVAGON GULF GTEYE MK2 (Volkswagen Golf GTI Mk2 8v, 1984-87): the boxy three-door, the
 * big black bumpers, arches and sills (the second colour), the GTI's twin round lamps each side
 * and the grille's red stripe (the third colour), the near-upright tailgate, the wide tail lamps;
 * shaded the TS010's way.
 * @param spr the painting context
 */
function paintGulfMk2(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * novicePlan(x / (len - 1)));
  block(along(0.08), 0, along(0.82), 1, trim);
  block(along(0.08), wid - 1, along(0.82), 1, trim);
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  gulfMk2Cabin(spr);
  // the bonnet's shut line, its two creases
  block(along(0.66), 3, 1, wid - 6, INK);
  for (const y of [mid - 4, mid + 4]) block(along(0.68), y, along(0.26), 1, SHINE);
  // the twin round lamps each side, the grille between with its red stripe, the black bumper
  for (const y of [2, 5, wid - 5, wid - 8]) block(len - 3, y, 2, 2, HEAD);
  block(len - 2, 8, 1, wid - 16, MESH);
  block(len - 3, 8, 1, wid - 16, third);
  block(len - 1, 1, 1, wid - 2, trim);
  // the black tail bumper, the wide tail lamps
  block(0, 1, 1, wid - 2, trim);
  for (const y of [2, wid - 7]) block(1, y, 2, 5, TAIL);
  block(0, wid - 9, 1, 2, CHR);
}

/**
 * The Escourt RS2000's plan, a half width at a share of its length (0 tail, 1 nose): the square
 * tail, the Coke-bottle hips, the droop snoot narrowing to its nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function escourtPlan(share: number): number {
  const arch = Math.max(inside(share, 0.1, 0.3, 0.05), inside(share, 0.68, 0.84, 0.05));
  const tail = share < 0.02 ? 0.9 + 0.1 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.9 ? 1 - 0.14 * ((share - 0.9) / 0.1) : 1;
  return (0.94 + 0.06 * arch) * tail * nose;
}

/**
 * The Escourt's glasshouse: the upright rear screen over the short boot, the flat roof, the side
 * glass, the screen, the small black mirrors.
 * @param spr the painting context
 */
function escourtCabin(spr: SpriteCtx): void {
  const { mid, roof2, trim, block, along } = spr;
  const rearFrom = along(0.2), roofFrom = along(0.27), roofTo = along(0.52),
    screenTo = along(0.6), cabinHalf = Math.round(mid * 0.72);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - roofTo) / (screenTo - roofTo));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 3, 2, 2, trim);
  block(screenTo - 2, mid + cabinHalf + 2, 2, 2, trim);
}

/**
 * FJORD ESCOURT RS2000 (Ford Escort Mk2 RS2000, 1975-80): the boxy two-door saloon, the short boot,
 * the long bonnet to the slanted polyurethane droop snoot with its four round lamps, the black
 * bumpers and trim (the second colour), the blue stripes along the flanks and over the bonnet
 * (the third colour), the square tail lamps; shaded the TS010's way.
 * @param spr the painting context
 */
function paintEscourt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * escourtPlan(x / (len - 1)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  // the blue stripes along the flanks
  block(along(0.06), 1, along(0.84), 1, third);
  block(along(0.06), wid - 2, along(0.84), 1, third);
  escourtCabin(spr);
  // the boot lid's shut line, the bonnet's, the bonnet's blue stripe
  block(along(0.18), 3, 1, wid - 6, INK);
  block(along(0.62), 3, 1, wid - 6, INK);
  block(along(0.63), mid - 1, along(0.3), 3, third);
  // the droop snoot's four round lamps, its slot, the black bumper
  for (const y of [2, 5, wid - 5, wid - 8]) block(len - 3, y, 2, 2, HEAD);
  block(len - 2, 8, 1, wid - 16, INK);
  block(len - 1, 2, 1, wid - 4, trim);
  // the black tail bumper, the square tail lamps
  block(0, 1, 1, wid - 2, trim);
  for (const y of [2, wid - 6]) block(1, y, 2, 4, TAIL);
  block(0, 4, 1, 2, CHR);
}

/**
 * The Silica GT-Fore's plan, a half width at a share of its length (0 tail, 1 nose): the rounded
 * tail, the swelling arches, the round nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function silicaPlan(share: number): number {
  const arch = Math.max(inside(share, 0.08, 0.28, 0.06), inside(share, 0.7, 0.88, 0.06));
  const tail = share < 0.04 ? 0.84 + 0.16 * Math.sqrt(share / 0.04) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.6 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.92 + 0.08 * arch) * tail * nose;
}

/**
 * The Silica's glasshouse: the long sloping liftback glass, the low round roof, the side glass,
 * the raked screen, the mirrors in the paint.
 * @param spr the painting context
 */
function silicaCabin(spr: SpriteCtx): void {
  const { mid, roof2, block, along } = spr;
  const rearFrom = along(0.12), roofFrom = along(0.32), roofTo = along(0.5),
    screenTo = along(0.62), cabinHalf = Math.round(mid * 0.68);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 2 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.25);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
}

/**
 * TOYOTER SILICA GT-FORE (Toyota Celica GT-Four ST205, 1994-99): the low round liftback, the high
 * rear wing across the tail on its black pillars (the second colour), the bonnet's vents, the
 * four round lamps in the round nose, the long sloping glass; shaded the TS010's way.
 * @param spr the painting context
 */
function paintSilica(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * silicaPlan(x / (len - 1)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  silicaCabin(spr);
  // the high rear wing across the tail, its pillars
  block(along(0.02), 2, 2, wid - 4, trim);
  block(along(0.02), 3, 2, wid - 6, SHADE_SOFT);
  for (const y of [5, wid - 6]) block(along(0.05), y, 2, 1, trim);
  // the bonnet's vents, its shut line
  block(along(0.64), 3, 1, wid - 6, INK);
  for (const y of [mid - 4, mid + 2]) block(along(0.74), y, along(0.08), 2, MESH);
  // the four round lamps in the round nose, the intake under them
  for (const y of [3, 6, wid - 6, wid - 9]) block(len - 4, y, 2, 2, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  // the slim tail lamps across the back
  for (const y of [3, wid - 7]) block(0, y, 1, 4, TAIL);
  block(0, wid - 9, 1, 2, CHR);
}

/**
 * FJORD SIERRAH RS COSSIE (Ford Sierra RS Cosworth, 1986-87): the round "jelly mould" three-door
 * on the Silica's plan, the whale-tail wing across the tailgate (the paint, its black edge - the
 * second colour), the sloping hatch glass, the bonnet's twin vents, the flush lamps and the deep
 * air dam; shaded the TS010's way.
 * @param spr the painting context
 */
function paintSierrah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * silicaPlan(x / (len - 1)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  silicaCabin(spr);
  // the whale tail across the tailgate, its black edge, its shadow
  block(along(0.04), 2, along(0.06), wid - 4, SHINE);
  block(along(0.04), 2, 1, wid - 4, trim);
  block(along(0.1), 3, 1, wid - 6, SHADE_SOFT);
  // the bonnet's shut line and its twin vents
  block(along(0.63), 3, 1, wid - 6, INK);
  for (const y of [mid - 5, mid + 3]) block(along(0.76), y, along(0.1), 2, MESH);
  // the flush lamps, the air dam's black slot
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, mid - 5, 1, 11, MESH);
  block(len - 1, 3, 1, wid - 6, trim);
  // the wide tail lamps across the back
  for (const y of [2, wid - 7]) block(0, y, 1, 5, TAIL);
  block(0, 7, 1, 2, CHR);
}

/**
 * PUGOAT 205 GTEYE (Peugeot 205 GTI 1.9, 1986-92): the small three-door on the Novice's plan, the
 * Gulf Mk2's glasshouse, the black bumpers, arch extensions and sills (the second colour) with
 * their red pinstripe (the third colour), the slim grille between the wide lamps, the black
 * tailgate panel with its lamps; shaded the TS010's way.
 * @param spr the painting context
 */
function paintPugoat205(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * novicePlan(x / (len - 1)));
  block(along(0.08), 0, along(0.82), 1, trim);
  block(along(0.08), wid - 1, along(0.82), 1, trim);
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  gulfMk2Cabin(spr);
  // the bonnet's shut line
  block(along(0.66), 3, 1, wid - 6, INK);
  // the wide lamps, the slim grille between, the black bumper and its red pinstripe
  for (const y of [2, wid - 7]) block(len - 3, y, 2, 5, HEAD);
  block(len - 2, 8, 1, wid - 16, MESH);
  block(len - 1, 1, 1, wid - 2, trim);
  block(len - 1, 3, 1, wid - 6, third);
  // the black tailgate panel with its lamps, the black bumper and its pinstripe
  block(0, 1, 1, wid - 2, trim);
  block(1, 3, 1, wid - 6, third);
  for (const y of [2, wid - 6]) block(1, y, 2, 4, TAIL);
}

/**
 * RENOLT CINQ GT TURBO (Renault Super 5 GT Turbo, 1985-87): the small boxy three-door on the
 * Novice's plan and glasshouse, the GT Turbo's black kit - the bumpers, the flared arches and the
 * sills (the second colour) with their red pinstripe (the third colour), the bonnet's intake,
 * the wide flat lamps with the slot between, the tall tail lamps in the black panel; shaded the
 * TS010's way.
 * @param spr the painting context
 */
function paintCinq(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * novicePlan(x / (len - 1)));
  block(along(0.06), 0, along(0.86), 1, trim);
  block(along(0.06), wid - 1, along(0.86), 1, trim);
  block(along(0.06), 1, along(0.86), 1, third);
  block(along(0.06), wid - 2, along(0.86), 1, third);
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  noviceCabin(spr);
  // the bonnet's shut line and its intake
  block(along(0.66), 3, 1, wid - 6, INK);
  block(along(0.8), mid - 2, along(0.08), 5, MESH);
  // the wide flat lamps, the slot between, the black bumper
  for (const y of [2, wid - 7]) block(len - 3, y, 2, 5, HEAD);
  block(len - 2, 8, 1, wid - 16, INK);
  block(len - 1, 1, 1, wid - 2, trim);
  // the black panel with its tall tail lamps
  block(0, 1, 2, wid - 2, trim);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
}

export const NEW_LOOKS_5: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['mxfiver-na', { paint: paintMxfiver, bare: true }],
  ['em3-e46', { paint: paintEm3, bare: true }],
  ['lanced-evo6', { paint: paintLanced, bare: true }],
  ['civvic-fk8', { paint: paintCivvicr, bare: true }],
  ['truenoh-ae86', { paint: paintTruenoh, bare: true }],
  ['novice-gte', { paint: paintNovice, bare: true }],
  ['gulf-mk2', { paint: paintGulfMk2, bare: true }],
  ['escourt-rs2000', { paint: paintEscourt, bare: true }],
  ['silica-st205', { paint: paintSilica, bare: true }],
  ['sierrah-cossie', { paint: paintSierrah, bare: true }],
  ['pugoat-205', { paint: paintPugoat205, bare: true }],
  ['cinq-gtturbo', { paint: paintCinq, bare: true }],
];
