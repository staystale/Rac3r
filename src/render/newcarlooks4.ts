// render/newcarlooks4.ts - CAR BATCH 1's bodies from above (newcars2.ts), each its own painter,
// shaded the TS010's way (the planBody plan, SHINE / SHADE along the flanks), as newcarlooks3.ts.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE, SHADE_SOFT, SHINE } from "./newcarlooks2.ts";

/**
 * The Fiester Mk7's plan, a half width at a share of its length (0 tail, 1 nose), as a share of
 * the sprite's half: the rounded tail, the hips over the rear wheels and the wings over the
 * front, the waist at the doors, the short nose tapering to its corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function fiesterPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.28, 0.06), inside(share, 0.66, 0.87, 0.06));
  const tail = share < 0.04 ? 0.8 + 0.2 * Math.sqrt(share / 0.04) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.66 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.93 + 0.07 * arch) * tail * nose;
}

/**
 * The Fiester Mk7's glasshouse: the short tailgate glass under its spoiler lip, the roof (the
 * second colour) lit along its edge, the side glass, the long raked windscreen running well
 * forward (the "kinetic" nose), the body-coloured mirrors at its foot.
 * @param spr the painting context
 */
function fiesterCabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.05), roofFrom = along(0.12), roofTo = along(0.5),
    screenTo = along(0.69), cabinHalf = Math.round(mid * 0.72);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 3 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(rearFrom - 1, mid - cabinHalf, 1, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.22);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * FJORD FIESTER (Ford Fiesta Mk7, 2008-17, the 1.25 five-door): the hatch's plan, its shoulder
 * line rising to the tail lit along the flanks, the short tailgate glass, the roof, the long raked
 * screen over a short bonnet, the headlamps swept far back along the wings, the slim upper grille
 * over the big trapezoid lower one, the doors' shut lines, the tall tail lamps climbing the rear
 * corners; shaded the TS010's way.
 * @param spr the painting context
 */
export function paintFiester(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * fiesterPlan(x / (len - 1)));
  // the shoulder line and the slope under it, the arches' crests
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  for (const [from, until] of [[0.06, 0.28], [0.66, 0.87]])
    block(along(from) + 1, wid - 3, along(until - from) - 2, 1, SHADE_SOFT);
  fiesterCabin(spr);
  // the short bonnet's two creases
  for (const y of [mid - 5, mid + 4]) {
    block(along(0.72), y, along(0.2), 1, SHINE);
    block(along(0.72), y + 1, along(0.2), 1, SHADE_SOFT);
  }
  // the headlamps swept back along the wings
  for (const y of [2, wid - 4]) {
    block(len - 9, y, 7, 2, HEAD);
    block(len - 4, y + (y < mid ? 1 : -1), 2, 2, HEAD);
  }
  // the slim upper grille, the big trapezoid lower one, its badge
  block(len - 2, mid - 3, 1, 7, INK);
  block(len - 1, mid - 6, 1, 13, INK);
  block(len - 1, mid - 5, 1, 11, MESH);
  block(len - 2, mid, 1, 1, CHR);
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  // the tall tail lamps climbing the rear corners
  for (const y of [1, wid - 4]) block(0, y, 4, 3, TAIL);
  block(-1, 5, 1, 2, CHR);
}

/**
 * The Coarsa C's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the very round tail and nose, the soft hips and wings, no real waist.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function coarsaPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.27, 0.07), inside(share, 0.67, 0.86, 0.07));
  const tail = share < 0.06 ? 0.76 + 0.24 * Math.sqrt(share / 0.06) : 1;
  const nose = share > 0.86 ? Math.sqrt(1 - 0.7 * ((share - 0.86) / 0.14) ** 2) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Coarsa C's glasshouse: the short near upright tailgate glass, the tall round roof (the
 * second colour) lit along its edge, the side glass, the steep screen, the body-coloured mirrors.
 * @param spr the painting context
 */
function coarsaCabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.04), roofFrom = along(0.1), roofTo = along(0.53),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.74);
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
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * VAXHAUL COARSA (Vauxhall Corsa C, 2000-06, the 1.2 16V five-door): the round hatch's plan, the
 * black rubbing strips along its doors, the tall round roof, the steep screen, the short round
 * bonnet's crease, the big teardrop headlamps reaching back up the wings, the slim grille with
 * its badge over the bumper's intake, the tail lamps tall at the corners; shaded the TS010's way.
 * @param spr the painting context
 */
export function paintCoarsa(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * coarsaPlan(x / (len - 1)));
  block(along(0.05), 3, along(0.88), 1, SHINE);
  block(along(0.05), wid - 4, along(0.88), 1, SHADE);
  // the black rubbing strips along the doors
  for (const y of [2, wid - 3]) block(along(0.3), y, along(0.34), 1, INK);
  coarsaCabin(spr);
  block(along(0.7), mid, along(0.2), 1, SHINE);
  // the big teardrop headlamps
  for (const y of [2, wid - 5]) {
    block(len - 8, y, 6, 3, HEAD);
    block(len - 3, y + (y < mid ? 1 : 0), 2, 2, HEAD);
  }
  block(len - 2, mid - 3, 1, 7, INK);
  block(len - 2, mid, 1, 1, CHR);
  block(len - 1, mid - 5, 1, 11, MESH);
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 4]) block(0, y, 3, 3, TAIL);
  block(-1, 5, 1, 2, CHR);
}

/**
 * The Pollo 6R's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the squarer tail and nose than the Coarsa's, the crisp hips and wings.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function polloPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.28, 0.05), inside(share, 0.66, 0.87, 0.05));
  const tail = share < 0.03 ? 0.84 + 0.16 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.55 * ((share - 0.9) / 0.1) ** 2) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Pollo 6R's glasshouse: the steep tailgate glass, the flat roof (the second colour) lit along
 * its edge, the side glass, the raked screen, the black mirrors (the third colour).
 * @param spr the painting context
 */
function polloCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, block, along } = spr;
  const rearFrom = along(0.05), roofFrom = along(0.11), roofTo = along(0.55),
    screenTo = along(0.67), cabinHalf = Math.round(mid * 0.73);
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
    const rake = Math.round((x - roofTo) * 0.3);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, third);
}

/**
 * FOLKSVAGON POLLO (Volkswagen Polo Mk5, 6R, 2009-14, the 1.2 five-door): the crisp hatch's plan,
 * its sharp shoulder line lit along the flanks, the steep tailgate glass, the flat roof, the raked
 * screen, the bonnet's two creases, the family face - the slim grille and the headlamps one black
 * band across the nose - the doors' shut lines, the tail lamps wrapping the corners; shaded the
 * TS010's way.
 * @param spr the painting context
 */
export function paintPollo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * polloPlan(x / (len - 1)));
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  polloCabin(spr);
  for (const y of [mid - 5, mid + 4]) {
    block(along(0.71), y, along(0.21), 1, SHINE);
    block(along(0.71), y + 1, along(0.21), 1, SHADE_SOFT);
  }
  // the family face: the band across the nose, the lamps at its ends, the badge
  block(len - 2, 3, 2, wid - 6, INK);
  for (const y of [3, wid - 6]) block(len - 2, y, 2, 3, HEAD);
  block(len - 1, mid, 1, 1, CHR);
  block(len - 1, mid - 4, 1, 9, MESH);
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 4]) block(0, y, 3, 3, TAIL);
  block(-1, 5, 1, 2, CHR);
}

/**
 * The Ashtray J's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the rounded tail, the strong hips over the rear wheels, the long nose tapering
 * to its corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function ashtrayPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.26, 0.06), inside(share, 0.67, 0.86, 0.06));
  const tail = share < 0.04 ? 0.8 + 0.2 * Math.sqrt(share / 0.04) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.62 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.93 + 0.07 * arch) * tail * nose;
}

/**
 * The Ashtray J's glasshouse: the sloping tailgate glass, the long roof (the second colour) lit
 * along its edge, the side glass, the raked screen, the body-coloured mirrors.
 * @param spr the painting context
 */
function ashtrayCabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.07), roofFrom = along(0.16), roofTo = along(0.52),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.72);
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
    const rake = Math.round((x - roofTo) * 0.28);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * VAXHAUL ASHTRAY (Vauxhall Astra J, 2009-15, the 1.6 five-door): the family hatch's plan, its
 * shoulder line sweeping up to the tail, the sloping tailgate glass, the long roof, the raked
 * screen, the long bonnet's central crease, the wing-shaped headlamps sweeping back along the
 * wings, the chrome bar across the grille with the badge in its middle, the doors' shut lines,
 * the wing-shaped tail lamps wrapping onto the tailgate; shaded the TS010's way.
 * @param spr the painting context
 */
export function paintAshtray(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * ashtrayPlan(x / (len - 1)));
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  for (const [from, until] of [[0.06, 0.26], [0.67, 0.86]])
    block(along(from) + 1, wid - 3, along(until - from) - 2, 1, SHADE_SOFT);
  ashtrayCabin(spr);
  block(along(0.7), mid, along(0.22), 1, SHINE);
  // the wing-shaped headlamps
  for (const y of [2, wid - 4]) {
    block(len - 10, y, 8, 2, HEAD);
    block(len - 3, y + (y < mid ? 1 : -1), 2, 2, HEAD);
  }
  // the grille, its chrome bar, the badge
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, mid - 5, 1, 11, MESH);
  block(len - 2, mid - 5, 1, 11, CHR);
  block(len - 2, mid, 1, 1, '#ffffff');
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  // the wing-shaped tail lamps onto the tailgate
  for (const y of [1, wid - 4]) block(0, y, 3, 3, TAIL);
  for (const y of [4, wid - 6]) block(0, y, 1, 2, TAIL);
  block(-1, 6, 1, 2, CHR);
}

/**
 * The Cashcow J11's plan, a half width at a share of its length (0 tail, 1 nose), as a share of
 * the sprite's half: the rounded tail, the arches standing out (their black cladding), the blunt
 * nose rounding to its corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function cashcowPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.26, 0.05), inside(share, 0.67, 0.87, 0.05));
  const tail = share < 0.04 ? 0.82 + 0.18 * Math.sqrt(share / 0.04) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.55 * ((share - 0.9) / 0.1) ** 2) : 1;
  return (0.92 + 0.08 * arch) * tail * nose;
}

/**
 * The Cashcow J11's glasshouse: the raked tailgate glass, the tall roof (the second colour) with
 * its silver rails, the side glass, the screen, the body-coloured mirrors.
 * @param spr the painting context
 */
function cashcowCabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.06), roofFrom = along(0.15), roofTo = along(0.54),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.72);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 3 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  // the roof rails
  for (const y of [mid - cabinHalf + 1, mid + cabinHalf - 1])
    block(roofFrom + 1, y, roofTo - roofFrom - 2, 1, CHR);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.25);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * NISSUN CASHCOW (Nissan Qashqai J11, 2014-21, the 1.5 dCi): the crossover's plan, the black arch
 * cladding at both axles, its shoulder line lit along the flanks, the raked tailgate glass, the
 * tall roof with its rails, the screen, the bonnet's creases running to the V-motion grille's
 * chrome V, the boomerang headlamps, the doors' shut lines, the tail lamps wrapping the corners;
 * shaded the TS010's way.
 * @param spr the painting context
 */
function paintCashcow(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * cashcowPlan(x / (len - 1)));
  // the arches' black cladding
  for (const [from, until] of [[0.06, 0.26], [0.67, 0.87]]) {
    block(along(from), 0, along(until - from), 1, INK);
    block(along(from), wid - 1, along(until - from), 1, INK);
  }
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  cashcowCabin(spr);
  for (const y of [mid - 5, mid + 4]) {
    block(along(0.7), y, along(0.22), 1, SHINE);
    block(along(0.7), y + 1, along(0.22), 1, SHADE_SOFT);
  }
  // the boomerang headlamps
  for (const y of [2, wid - 4]) {
    block(len - 8, y, 6, 2, HEAD);
    block(len - 4, y + (y < mid ? 2 : -2), 2, 2, HEAD);
  }
  // the V-motion grille: the dark grille, its chrome V, the badge
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, mid - 4, 1, 9, MESH);
  for (let step = 0; step <= 4; step++) {
    block(len - 2 - Math.floor(step / 2), mid - 5 + step, 1, 1, CHR);
    block(len - 2 - Math.floor(step / 2), mid + 5 - step, 1, 1, CHR);
  }
  block(len - 1, mid, 1, 1, '#ffffff');
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 4]) block(0, y, 3, 3, TAIL);
  block(-1, 6, 1, 2, CHR);
}

/**
 * The Yawris XP90's plan, a half width at a share of its length (0 tail, 1 nose), as a share of
 * the sprite's half: the round tail, the soft arches, the stubby round nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function yawrisPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.27, 0.07), inside(share, 0.68, 0.88, 0.07));
  const tail = share < 0.05 ? 0.8 + 0.2 * Math.sqrt(share / 0.05) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.68 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Yawris XP90's glasshouse: the near upright tailgate glass, the tall roof (the second
 * colour), the side glass, the long steep screen reaching well forward, the black mirrors (the
 * third colour).
 * @param spr the painting context
 */
function yawrisCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, block, along } = spr;
  const rearFrom = along(0.03), roofFrom = along(0.09), roofTo = along(0.5),
    screenTo = along(0.7), cabinHalf = Math.round(mid * 0.75);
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
    const rake = Math.round((x - roofTo) * 0.2);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, third);
}

/**
 * TOYOTER YAWRIS (Toyota Yaris Mk2, XP90, 2005-11, the 1.0 five-door): the tall round hatch's
 * plan, the soft shoulder lit along the flanks, the upright tailgate glass, the tall roof, the
 * long steep screen over the stubby nose, the big swept-back headlamps, the small grille with its
 * badge over the wide lower intake, the doors' shut lines, the tall tail lamps standing up the
 * rear corners; shaded the TS010's way.
 * @param spr the painting context
 */
function paintYawris(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * yawrisPlan(x / (len - 1)));
  block(along(0.05), 3, along(0.88), 1, SHINE);
  block(along(0.05), wid - 4, along(0.88), 1, SHADE);
  yawrisCabin(spr);
  block(along(0.74), mid, along(0.18), 1, SHINE);
  for (const y of [2, wid - 5]) {
    block(len - 8, y, 6, 3, HEAD);
    block(len - 3, y + (y < mid ? 1 : 0), 2, 2, HEAD);
  }
  block(len - 2, mid - 2, 1, 5, INK);
  block(len - 2, mid, 1, 1, CHR);
  block(len - 1, mid - 6, 1, 13, MESH);
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 4]) block(0, y, 4, 3, TAIL);
  block(-1, 5, 1, 2, CHR);
}

/**
 * The Pugoat 106's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the squarish tail, the small arches, the short nose rounding to its corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function pugoat106Plan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.25, 0.05), inside(share, 0.68, 0.87, 0.05));
  const tail = share < 0.03 ? 0.84 + 0.16 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.6 * ((share - 0.9) / 0.1) ** 2) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Pugoat 106's glasshouse: the steep tailgate glass, the low flat roof (the second colour),
 * the side glass, the raked screen, the black mirrors (the third colour).
 * @param spr the painting context
 */
function pugoat106Cabin(spr: SpriteCtx): void {
  const { mid, roof2, third, block, along } = spr;
  const rearFrom = along(0.07), roofFrom = along(0.14), roofTo = along(0.52),
    screenTo = along(0.64), cabinHalf = Math.round(mid * 0.72);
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
    const rake = Math.round((x - roofTo) * 0.3);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, third);
}

/**
 * PUGOAT 106 (Peugeot 106 phase 2, 1996-2003, the 1.1 three-door): the small boxy hatch's plan,
 * the black rubbing strips along its long doors, the steep tailgate glass, the low flat roof, the
 * raked screen, the short bonnet's crease, the swept headlamps either side of the slim grille with
 * its lion badge, the big upright tail lamps at the corners; shaded the TS010's way.
 * @param spr the painting context
 */
function paintPugoat106(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * pugoat106Plan(x / (len - 1)));
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  // the black rubbing strips along the long doors
  for (const y of [2, wid - 3]) block(along(0.28), y, along(0.38), 1, INK);
  pugoat106Cabin(spr);
  block(along(0.68), mid, along(0.22), 1, SHINE);
  for (const y of [2, wid - 5]) {
    block(len - 6, y, 4, 3, HEAD);
    block(len - 2, y + (y < mid ? 1 : 0), 1, 2, HEAD);
  }
  block(len - 2, mid - 3, 2, 7, INK);
  block(len - 1, mid - 2, 1, 5, MESH);
  block(len - 2, mid, 1, 1, CHR);
  block(along(0.48), 2, 1, 2, INK);
  block(along(0.48), wid - 4, 1, 2, INK);
  for (const y of [1, wid - 4]) block(0, y, 3, 3, TAIL);
  block(-1, 5, 1, 2, CHR);
}

/**
 * The Sportsage QL's glasshouse: the raked tailgate glass, the tall roof (the second colour) with
 * its rails, the side glass, the screen, the body-coloured mirrors.
 * @param spr the painting context
 */
function sportsageCabin(spr: SpriteCtx): void {
  const { mid, roof2, light, block, along } = spr;
  const rearFrom = along(0.06), roofFrom = along(0.15), roofTo = along(0.53),
    screenTo = along(0.66), cabinHalf = Math.round(mid * 0.72);
  for (let x = rearFrom; x < roofFrom; x++) {
    const half = Math.round(cabinHalf - 3 * (roofFrom - x) / (roofFrom - rearFrom));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  for (const y of [mid - cabinHalf + 1, mid + cabinHalf - 1])
    block(roofFrom + 1, y, roofTo - roofFrom - 2, 1, INK);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + 1 + 2 * (x - roofTo) / (screenTo - roofTo));
    const rake = Math.round((x - roofTo) * 0.25);
    block(x, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 4, 2, 2, light);
  block(screenTo - 2, mid + cabinHalf + 3, 2, 2, light);
}

/**
 * KIYA SPORTSAGE (Kia Sportage QL, 2016-21, the 1.6 GDi 2WD): the SUV's plan (the Cashcow's
 * crossover shape), the black arch cladding, its shoulder line lit along the flanks, the raked
 * tailgate glass, the tall roof with its black rails, the screen, the bonnet's creases, the
 * headlamps set far back up the wings (to the screen's foot: the QL's own look), the tiger-nose
 * grille at the nose, the four "ice cube" fog lamps in each front corner, the thin tail lamps;
 * shaded the TS010's way.
 * @param spr the painting context
 */
function paintSportsage(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * cashcowPlan(x / (len - 1)));
  for (const [from, until] of [[0.06, 0.26], [0.67, 0.87]]) {
    block(along(from), 0, along(until - from), 1, INK);
    block(along(from), wid - 1, along(until - from), 1, INK);
  }
  block(along(0.04), 3, along(0.9), 1, SHINE);
  block(along(0.04), wid - 4, along(0.9), 1, SHADE);
  sportsageCabin(spr);
  for (const y of [mid - 5, mid + 4]) {
    block(along(0.7), y, along(0.2), 1, SHINE);
    block(along(0.7), y + 1, along(0.2), 1, SHADE_SOFT);
  }
  // the headlamps far back up the wings
  for (const y of [2, wid - 4]) block(along(0.8), y, along(0.08), 2, HEAD);
  // the tiger-nose grille, its badge, the ice-cube fog lamps
  block(len - 2, mid - 4, 2, 9, INK);
  block(len - 1, mid - 3, 1, 7, MESH);
  block(len - 2, mid, 1, 1, CHR);
  for (const y of [2, wid - 4]) {
    block(len - 2, y, 1, 1, '#ffffff');
    block(len - 2, y + 2, 1, 1, '#ffffff');
  }
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  block(0, 4, 1, wid - 8, TAIL);
  block(-1, 6, 1, 2, CHR);
}

/**
 * The Octayevia Mk3 Estate's plan, a half width at a share of its length (0 tail, 1 nose), as a
 * share of the sprite's half: the square estate tail, the gentle hips and wings, the nose's crisp
 * corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function octayeviaPlan(share: number): number {
  const arch = Math.max(inside(share, 0.06, 0.27, 0.05), inside(share, 0.67, 0.87, 0.05));
  const tail = share < 0.025 ? 0.87 + 0.13 * Math.sqrt(share / 0.025) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.55 * ((share - 0.9) / 0.1) ** 2) : 1;
  return (0.95 + 0.05 * arch) * tail * nose;
}

/**
 * The Octayevia Mk3 Estate's glasshouse: the near upright tailgate glass, the long roof (the
 * second colour) to the back with its silver rails (the third colour), the side glass, the raked
 * screen, the body-coloured mirrors.
 * @param spr the painting context
 */
function octayeviaCabin(spr: SpriteCtx): void {
  const { mid, roof2, third, light, block, along } = spr;
  const rearFrom = along(0.03), roofFrom = along(0.08), roofTo = along(0.56),
    screenTo = along(0.68), cabinHalf = Math.round(mid * 0.75);
  block(rearFrom, mid - cabinHalf + 1, roofFrom - rearFrom, cabinHalf * 2 - 1, GLASS);
  block(rearFrom + 1, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roof2);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  for (const y of [mid - cabinHalf + 2, mid + cabinHalf - 2])
    block(roofFrom + 1, y, roofTo - roofFrom - 2, 1, third);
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
 * SKODE OCTAYEVIA (Skoda Octavia Mk3 Estate, 2013-17, the 1.6 TDI): the estate's square tail and
 * long roof with its silver rails, the sharp shoulder line lit along the flanks, the bonnet's two
 * creases running to the wide grille with its chrome surround and badge, the sharp angular
 * headlamps, the doors' shut lines, the C-shaped tail lamps; shaded the TS010's way.
 * @param spr the painting context
 */
function paintOctayevia(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * octayeviaPlan(x / (len - 1)));
  block(along(0.03), 3, along(0.92), 1, SHINE);
  block(along(0.03), wid - 4, along(0.92), 1, SHADE);
  octayeviaCabin(spr);
  for (const y of [mid - 6, mid + 5]) {
    block(along(0.71), y, along(0.22), 1, SHINE);
    block(along(0.71), y + 1, along(0.22), 1, SHADE_SOFT);
  }
  for (const y of [2, wid - 4]) {
    block(len - 7, y, 5, 2, HEAD);
    block(len - 3, y + (y < mid ? 2 : -1), 2, 1, HEAD);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, mid - 4, 1, 9, MESH);
  for (const y of [mid - 5, mid + 5]) block(len - 2, y, 2, 1, CHR);
  block(len - 2, mid, 1, 1, '#ffffff');
  for (const share of [0.44, 0.6]) {
    block(along(share), 2, 1, 2, INK);
    block(along(share), wid - 4, 1, 2, INK);
  }
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
  block(-1, 6, 1, 2, CHR);
}

/**
 * The Sprintah W906's plan, a half width at a share of its length (0 tail, 1 nose): the square box
 * to the cab, the wings narrowing a little to the longer bonnet, its rounded nose corners.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function sprintahPlan(share: number): number {
  if (share < 0.01) return 0.95;
  if (share < 0.78) return 1;
  if (share < 0.94) return 1 - 0.06 * (share - 0.78) / 0.16;
  const round = (share - 0.94) / 0.06;
  return 0.94 * Math.sqrt(1 - 0.4 * round * round);
}

/**
 * The Sprintah's cab from above: the raked screen, the side glass, the big black mirrors on their
 * arms (the second colour), the sloping bonnet's two creases.
 * @param spr the painting context
 */
function sprintahCab(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  const screenFrom = along(0.765), screenTo = along(0.835);
  for (let x = screenFrom; x < screenTo; x++) {
    const inset = 3 + Math.round((screenTo - x) * 0.25);
    block(x, inset, 1, wid - inset * 2, GLASS);
  }
  block(screenFrom + 1, 5, 1, wid - 10, GLASS_HI);
  block(along(0.66), 1, screenFrom - along(0.66), 1, GLASS);
  block(along(0.66), wid - 2, screenFrom - along(0.66), 1, GLASS);
  for (const y of [-3, wid]) block(screenFrom + 1, y, 3, 3, trim);
  for (const y of [mid - 8, mid + 7]) {
    block(screenTo + 1, y, len - screenTo - 4, 1, SHINE);
    block(screenTo + 1, y + 1, len - screenTo - 4, 1, SHADE_SOFT);
  }
}

/**
 * MERSHADY SPRINTAH (Mercedes Sprinter W906, 2006-18, the MWB high roof): the long tall box, its
 * high roof's lengthways ribs and rear header, the sliding door's rail, the cab's raked screen and
 * big mirrors, the longer sloping bonnet, the three-bar grille with the silver star (the third
 * colour), the swept lamps, black bumpers (the second colour), the tall rear lamps in the back
 * pillars and the high brake light; shaded the TS010's way.
 * @param spr the painting context
 */
function paintSprintah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * sprintahPlan(x / (len - 1)));
  const roofTo = along(0.765);
  for (const y of [mid - 6, mid, mid + 6]) {
    block(along(0.05), y, roofTo - along(0.08), 1, SHINE);
    block(along(0.05), y + 1, roofTo - along(0.08), 1, SHADE_SOFT);
  }
  block(2, 3, 1, wid - 6, SHADE_SOFT);
  block(along(0.02), 2, along(0.95), 1, SHINE);
  block(along(0.02), wid - 3, along(0.95), 1, SHADE);
  block(along(0.39), 1, along(0.2), 1, INK);
  sprintahCab(spr);
  block(len - 2, mid - 7, 2, 15, INK);
  for (const y of [mid - 5, mid, mid + 5]) block(len - 1, y - 1, 1, 3, MESH);
  block(len - 3, mid - 1, 2, 3, third);
  for (const y of [2, wid - 6]) {
    block(len - 6, y, 4, 4, HEAD);
    block(len - 8, y + (y < mid ? 0 : 2), 2, 2, HEAD);
  }
  block(len, 3, 1, wid - 6, trim);
  block(-1, 2, 1, wid - 4, trim);
  block(0, 1, 1, 5, TAIL);
  block(0, wid - 6, 1, 5, TAIL);
  block(1, mid - 2, 1, 5, TAIL);
  block(-1, 4, 1, 2, CHR);
}

/** Batch 1's bodies by id (render/carlooks.ts LOOKS takes them). */
export const NEW_LOOKS_4: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['fiester-mk7', { paint: paintFiester, bare: true }],
  ['coarsa-c', { paint: paintCoarsa, bare: true }],
  ['pollo-6r', { paint: paintPollo, bare: true }],
  ['ashtray-j', { paint: paintAshtray, bare: true }],
  ['cashcow-j11', { paint: paintCashcow, bare: true }],
  ['yawris-xp90', { paint: paintYawris, bare: true }],
  ['pugoat-106', { paint: paintPugoat106, bare: true }],
  ['sportsage-ql', { paint: paintSportsage, bare: true }],
  ['octayevia-mk3', { paint: paintOctayevia, bare: true }],
  ['sprintah-w906', { paint: paintSprintah, bare: true }],
];
