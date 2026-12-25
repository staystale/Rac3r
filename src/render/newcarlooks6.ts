// render/newcarlooks6.ts - CAR BATCH 3's rally bodies from above (newcars4.ts), each its own
// painter, shaded the TS010's way (the planBody plan, SHINE / SHADE along the flanks), as
// newcarlooks5.ts; the rally kit shared here (the cabin, the mud flaps, the rear wing).
import { SPRITE_PPM } from "./shared.ts";
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { isRoadVersion, showsRacePart } from '../roadversions.ts';
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE, SHADE_SOFT, SHINE } from "./newcarlooks2.ts";

/** Where a rally body's glasshouse sits, shares of its length (0 tail), and its half width. */
interface CabinPlan {
  rear: number; roof: number; roofEnd: number; screen: number; half: number;
  // the roof in the second colour (else the paint: a Martini car's white roof)
  roofTrim: boolean;
}

/**
 * A rally body's glasshouse: the rear glass, the roof, the side glass, the windscreen widening to
 * its foot, the mirrors in the paint there (carbits.ts CAR_DOORS).
 * @param spr the painting context
 * @param plan where it sits
 */
export function rallyCabin(spr: SpriteCtx, plan: CabinPlan): void {
  const { mid, roof2, paint, block, along } = spr;
  const rearFrom = along(plan.rear), roofFrom = along(plan.roof), roofTo = along(plan.roofEnd),
    screenTo = along(plan.screen), cabinHalf = Math.round(mid * plan.half);
  block(rearFrom - 1, mid - cabinHalf, 1, cabinHalf * 2 + 1, INK);
  block(rearFrom, mid - cabinHalf + 1, roofFrom - rearFrom, cabinHalf * 2 - 1, GLASS);
  block(rearFrom + 1, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1,
    plan.roofTrim ? roof2 : paint);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - roofTo) / Math.max(1, screenTo - roofTo));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  for (const y of [mid - cabinHalf - 3, mid + cabinHalf + 2]) {
    block(screenTo - 2, y, 2, 2, paint);
    block(screenTo - 2, y, 1, 2, INK);
  }
}

/**
 * The mud flaps behind each wheel (a rally car's), black at the body's edges.
 * @param spr the painting context
 */
export function mudFlaps(spr: SpriteCtx): void {
  if (!showsRacePart(spr.spec, ',flaps,')) return;
  const { lengthPx: len, widthPx: wid, block } = spr;
  const rearX = Math.round(len / 2 - spr.spec.lr * SPRITE_PPM) - 4;
  const frontX = Math.round(len / 2 + spr.spec.lf * SPRITE_PPM) - 4;
  for (const x of [rearX, frontX]) {
    block(x, 0, 1, 2, INK);
    block(x, wid - 2, 1, 2, INK);
  }
}

/**
 * A rear wing across the tail on its two stands: the blade (its colour), its lit leading edge and
 * the end plates.
 * @param spr the painting context
 * @param x its trailing edge, px from the tail
 * @param depth the blade's depth, px
 * @param col its colour
 */
export function rearWing(spr: SpriteCtx, x: number, depth: number, col: string): void {
  // (a road version's by its BODY level - a small one with the lip, a big one 8)
  if (spr.spec.noWing) return;   // (knocked off)
  if (!showsRacePart(spr.spec, depth >= 3 ? ',wing,' : ',lip,')) return;
  const { widthPx: wid, block } = spr;
  block(x, 2, depth, wid - 4, col);
  block(x + depth - 1, 2, 1, wid - 4, SHINE);
  block(x, 1, depth, 1, INK);
  block(x, wid - 2, depth, 1, INK);
}

/**
 * Lines along both flanks just inside the edge (a livery's stripe).
 * @param spr the painting context
 * @param from along, share
 * @param until along, share
 * @param inset px in from the edge
 * @param col its colour
 */
export function flankStripes(spr: SpriteCtx, from: number, until: number, inset: number,
  col: string): void {
  // (a rally livery's: a road version has none)
  if (isRoadVersion(spr.spec.id)) return;
  const { widthPx: wid, block, along } = spr;
  block(along(from), inset, along(until) - along(from), 1, col);
  block(along(from), wid - 1 - inset, along(until) - along(from), 1, col);
}

/**
 * A kit car's body share between its arches - the flares out only from BODY 5 on
 * a road version (a straight-sided road car before).
 * @param spr the painting context
 * @param body the share with the flares
 * @returns the share
 */
const archBody = (spr: SpriteCtx, body: number): number =>
  (showsRacePart(spr.spec, ',flares,') ? body : 1);

/**
 * A kit car's plan, a half width at a share of its length (0 tail, 1 nose): the small car's body
 * on its bolt-on arches front and rear, the rounded tail and nose.
 * @param share along the car, 0..1
 * @param body the body's half width between the arches, share of the widest
 * @returns the half width, 0..1
 */
function kitPlan(share: number, body: number): number {
  const arch = Math.max(inside(share, 0.08, 0.32, 0.05), inside(share, 0.68, 0.9, 0.05));
  const tail = share < 0.04 ? 0.85 + 0.15 * Math.sqrt(share / 0.04) : 1;
  const nose = share > 0.92 ? Math.sqrt(1 - 0.6 * ((share - 0.92) / 0.08) ** 2) : 1;
  return (body + (1 - body) * arch) * tail * nose;
}

/**
 * FJORD PUMAH S1600 (Ford Puma S1600, 2000-02): the small round coupe on its wide arches, the
 * blue roof (the second colour) with its air scoop, the Ford blue stripes along the flanks, the
 * bonnet's vents, the oval lamps either side of the small grille, the tail's spoiler, mud flaps.
 * @param spr the painting context
 */
function paintPumah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * kitPlan(x / (len - 1), archBody(spr, 0.86)));
  flankStripes(spr, 0.06, 0.9, 2, trim);
  rallyCabin(spr, { rear: 0.06, roof: 0.2, roofEnd: 0.54, screen: 0.63, half: 0.7,
    roofTrim: true });
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.44), mid - 2, 3, 5, INK);
  // the bonnet's two vents, its shut line, the oval lamps, the small grille, the black lip
  block(along(0.66), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.76), y, 3, 3, MESH);
  }
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  block(len - 1, 2, 1, wid - 4, third);
  // the tail's spoiler over the hatch, the tail lamps, the pipe on the right
  rearWing(spr, along(0.05), 2, trim);
  for (const y of [2, wid - 5]) block(0, y, 2, 3, TAIL);
  block(0, wid - 8, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * RENOLT MEGGARN MAXI (Renault Megane Maxi, 1996-99): the Megane coupe's round body on the kit
 * car's wide arches, Diac yellow with the blue roof (the second colour), the white flank stripes
 * (the third), the bonnet's louvres, the big rear wing on the boot lid, the long oval lamps, mud
 * flaps.
 * @param spr the painting context
 */
function paintMeggarn(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * kitPlan(x / (len - 1), archBody(spr, 0.84)));
  flankStripes(spr, 0.05, 0.92, 2, third);
  rallyCabin(spr, { rear: 0.1, roof: 0.22, roofEnd: 0.52, screen: 0.61, half: 0.68,
    roofTrim: true });
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.42), mid - 2, 3, 5, INK);
  // the bonnet's louvres, its shut line, the long lamps and the grille between, the lip
  block(along(0.64), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (let i = 0; i < 3; i++) block(along(0.72) + i * 2, mid - 4, 1, 9, MESH);
  }
  for (const y of [2, wid - 7]) block(len - 3, y, 2, 5, HEAD);
  block(len - 2, mid - 2, 1, 5, MESH);
  block(len - 1, 2, 1, wid - 4, trim);
  // the boot lid's big wing, the tail lamps, the pipe
  rearWing(spr, along(0.02), 3, trim);
  for (const y of [2, wid - 6]) block(0, y, 2, 4, TAIL);
  block(0, wid - 9, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * The Coupe's plan, a half width at a share of its length (0 tail, 1 nose): the long fastback,
 * the hips over the rear arches, the waist at the doors, the front arches, the long rounded nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function coupayPlan(share: number, flared: boolean): number {
  const arch = Math.max(inside(share, 0.1, 0.3, 0.06), inside(share, 0.68, 0.86, 0.06));
  const tail = share < 0.05 ? 0.82 + 0.18 * Math.sqrt(share / 0.05) : 1;
  const nose = share > 0.88 ? Math.sqrt(1 - 0.7 * ((share - 0.88) / 0.12) ** 2) : 1;
  return (flared ? 0.88 + 0.12 * arch : 1) * tail * nose;
}

/**
 * HIYUNDAI COUPAY KIT (Hyundai Coupe Kit Evo 2, 1998-2000): the long low fastback on its arches,
 * white with the Hyundai blue roof and stripes (the second colour) and a Castrol green stripe
 * (the third), the long rear glass, the bonnet's vents, the twin round lamps each side, the boot
 * lid's wing, mud flaps.
 * @param spr the painting context
 */
function paintCoupay(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * coupayPlan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  flankStripes(spr, 0.05, 0.9, 2, trim);
  flankStripes(spr, 0.2, 0.62, 3, third);
  rallyCabin(spr, { rear: 0.14, roof: 0.3, roofEnd: 0.53, screen: 0.62, half: 0.66,
    roofTrim: true });
  // the bonnet's shut line and its two vents, the round lamps, the grille, the lip
  block(along(0.65), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.74), y, 4, 3, MESH);
  }
  for (const y of [2, 5, wid - 5, wid - 8]) block(len - 3, y, 2, 2, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  block(len - 1, 3, 1, wid - 6, trim);
  // the boot lid's wing, the wide tail lamps, the pipe
  rearWing(spr, along(0.03), 2, trim);
  for (const y of [2, wid - 7]) block(0, y, 2, 5, TAIL);
  block(0, wid - 10, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * The Fabia's plan, a half width at a share of its length (0 tail, 1 nose): the square five-door
 * on the R5's wide flared arches, the short square tail, the blunt nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function flabiaPlan(share: number, flared: boolean): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.04), inside(share, 0.7, 0.9, 0.04));
  const tail = share < 0.02 ? 0.9 + 0.1 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.94 ? 1 - 0.14 * ((share - 0.94) / 0.06) : 1;
  return (flared ? 0.86 + 0.14 * arch : 1) * tail * nose;
}

/**
 * SKODE FLABIA R5 (Skoda Fabia R5, 2015-19): the square five-door on the R5's flared arches,
 * white with the green roof and flanks (the second colour), the roof's scoop, the wing on the
 * roof's tail edge over the tailgate, the big black intakes and the angular lamps, the black
 * bonnet vents (the third colour), mud flaps.
 * @param spr the painting context
 */
function paintFlabia(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * flabiaPlan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  flankStripes(spr, 0.04, 0.92, 1, trim);
  flankStripes(spr, 0.04, 0.92, 2, trim);
  rallyCabin(spr, { rear: 0.05, roof: 0.13, roofEnd: 0.55, screen: 0.64, half: 0.72,
    roofTrim: true });
  // the roof's tail-edge wing over the tailgate glass, the roof's scoop
  rearWing(spr, along(0.1), 2, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.48), mid - 2, 3, 5, INK);
  // the bonnet's shut line and its vents, the angular lamps, the big intakes, the splitter
  block(along(0.66), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 6, mid + 3]) block(along(0.8), y, 3, 4, third);
  }
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, 6, 1, wid - 12, MESH);
  block(len - 1, 1, 1, wid - 2, INK);
  for (const y of [2, wid - 6]) block(0, y, 2, 4, TAIL);
  block(0, wid - 9, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * Martini stripes along a body, beside the middle, on the paint between its glass: the dark blue
 * band (the second colour), a light blue line and the red (the third colour) outboard of it.
 * @param spr the painting context
 * @param spans [from, until] shares along it (the bonnet, the roof, the tail: never the glass)
 */
function martiniStripes(spr: SpriteCtx, spans: [number, number][]): void {
  if (isRoadVersion(spr.spec.id)) return;
  const { mid, trim, third, block, along } = spr;
  for (const [from, until] of spans) {
    const x = along(from), span = along(until) - x;
    for (const side of [-1, 1]) {
      const y = mid + side * 4;
      block(x, y - 1, span, 2, trim);
      block(x, y + side * 2, span, 1, '#5aa0d8');
      block(x, y + side * 3, span, 1, third);
    }
  }
}

/**
 * The Delta's plan, a half width at a share of its length (0 tail, 1 nose): the boxy five-door,
 * the Evoluzione's bulged arches, the square tail and nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function deltaPlan(share: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.03), inside(share, 0.7, 0.9, 0.03));
  const tail = share < 0.015 ? 0.92 + 0.08 * Math.sqrt(share / 0.015) : 1;
  const nose = share > 0.97 ? 1 - 0.08 * ((share - 0.97) / 0.03) : 1;
  return (0.9 + 0.1 * arch) * tail * nose;
}

/**
 * LUNCHIA DELTA INTERGRILL (Lancia Delta HF Integrale Evoluzione, Group A, 1992): the boxy
 * five-door on its bulged arches, Martini white with the stripes over the bonnet, roof and
 * tailgate, the roof's spoiler, the louvred bonnet, the square twin lamps each side, mud flaps.
 * @param spr the painting context
 */
function paintDelta(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * deltaPlan(x / (len - 1)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  rallyCabin(spr, { rear: 0.06, roof: 0.15, roofEnd: 0.55, screen: 0.64, half: 0.72,
    roofTrim: false });
  martiniStripes(spr, [[0.02, 0.05], [0.15, 0.55], [0.65, 0.98]]);
  rearWing(spr, along(0.12), 2, spr.paint);
  // the louvred bonnet (two rows of slats), its shut line
  block(along(0.66), 3, 1, wid - 6, INK);
  for (let i = 0; i < 3; i++) {
    for (const y of [3, wid - 7]) block(along(0.72) + i * 2, y, 1, 4, INK);
  }
  // the square twin lamps each side, the grille between, the black bumpers
  for (const y of [2, 5, wid - 5, wid - 8]) block(len - 3, y, 2, 2, HEAD);
  block(len - 2, 8, 1, wid - 16, MESH);
  block(len - 1, 1, 1, wid - 2, INK);
  block(0, 1, 1, wid - 2, INK);
  for (const y of [2, wid - 6]) block(1, y, 2, 4, TAIL);
  block(0, wid - 9, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * The 037's plan, a half width at a share of its length (0 tail, 1 nose): the wide flat rear deck
 * over the engine, the hips over the big rear wheels, the waist at the doors, the slim front
 * wings and the low pointed nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function l037Plan(share: number): number {
  const hips = inside(share, 0.05, 0.38, 0.06), front = inside(share, 0.68, 0.88, 0.05);
  const tail = share < 0.03 ? 0.9 + 0.1 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.86 ? Math.sqrt(1 - 0.75 * ((share - 0.86) / 0.14) ** 2) : 1;
  return Math.max(0.84 + 0.16 * hips, 0.84 + 0.1 * front) * tail * nose;
}

/**
 * LUNCHIA 037 (Lancia 037 Rally Evo 2, 1984): the low wide mid-engined coupe, Martini white with
 * the stripes from nose to tail, the cabin well forward with its double-bubble roof, the long
 * louvred rear clamshell over the engine, the big rear wing across the tail, the round twin tail
 * lamps, the small front lamps in the low nose, mud flaps.
 * @param spr the painting context
 */
function paintL037(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * l037Plan(x / (len - 1)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  rallyCabin(spr, { rear: 0.36, roof: 0.4, roofEnd: 0.6, screen: 0.7, half: 0.66,
    roofTrim: false });
  martiniStripes(spr, [[0.02, 0.35], [0.4, 0.6], [0.71, 0.96]]);
  // the double bubble: the roof's dip down its middle
  block(along(0.41), mid, along(0.18), 1, SHADE_SOFT);
  // the rear clamshell's louvres over the engine, its shut line
  for (let i = 0; i < 4; i++) block(along(0.14) + i * 3, mid - 6, 1, 13, INK);
  block(along(0.34), 3, 1, wid - 6, INK);
  // the big wing across the tail, the round twin tail lamps, the two pipes
  rearWing(spr, along(0.01), 3, spr.paint);
  for (const y of [2, 5, wid - 5, wid - 8]) block(0, y, 1, 2, TAIL);
  block(0, mid - 2, 1, 2, CHR);
  block(0, mid + 1, 1, 2, CHR);
  // the front lid's shut line, the small lamps, the low nose's intake
  block(along(0.74), 3, 1, wid - 6, INK);
  for (const y of [3, wid - 6]) block(len - 3, y, 2, 3, HEAD);
  block(len - 1, mid - 4, 1, 9, MESH);
  mudFlaps(spr);
}

/**
 * The Seicento's plan, a half width at a share of its length (0 tail, 1 nose): the tall narrow
 * box on the kit's flares over all four wheels, the square tail and the short blunt nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function sixcentoPlan(share: number, flared: boolean): number {
  const flare = Math.max(inside(share, 0.06, 0.3, 0.04), inside(share, 0.72, 0.94, 0.04));
  const tail = share < 0.02 ? 0.9 + 0.1 * Math.sqrt(share / 0.02) : 1;
  const nose = share > 0.95 ? 1 - 0.12 * ((share - 0.95) / 0.05) : 1;
  return (flared ? 0.82 + 0.18 * flare : 1) * tail * nose;
}

/**
 * FYAT SIXCENTO KIT (Fiat Seicento Sporting / Abarth Kit Car, 1998-2001): the tall little box on
 * its flares, Abarth yellow (its roof too: a black one read as one big glass at game zoom) and
 * its small spoiler, the short bonnet, the small round-cornered lamps, the red details (the third
 * colour), mud flaps.
 * @param spr the painting context
 */
function paintSixcento(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * sixcentoPlan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  flankStripes(spr, 0.3, 0.7, 2, third);
  rallyCabin(spr, { rear: 0.05, roof: 0.12, roofEnd: 0.58, screen: 0.68, half: 0.74,
    roofTrim: false });
  rearWing(spr, along(0.1), 1, INK);
  // the short bonnet's shut line, the lamps, the small grille, the black bumpers
  block(along(0.7), 3, 1, wid - 6, INK);
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  block(len - 1, 1, 1, wid - 2, INK);
  block(0, 1, 1, wid - 2, INK);
  for (const y of [2, wid - 5]) block(1, y, 2, 3, TAIL);
  block(0, wid - 8, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * The Charade's plan, a half width at a share of its length (0 tail, 1 nose): the rounded "egg"
 * three-door, its sides bowed, the round tail and nose.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function sharadePlan(share: number): number {
  const bow = 1 - 0.06 * ((share - 0.5) / 0.5) ** 2;
  const tail = share < 0.06 ? 0.8 + 0.2 * Math.sqrt(share / 0.06) : 1;
  const nose = share > 0.9 ? Math.sqrt(1 - 0.65 * ((share - 0.9) / 0.1) ** 2) : 1;
  return bow * tail * nose;
}

/**
 * DYEHATSU SHARADE GTTI (Daihatsu Charade GTti G100, Group A): the round egg-shaped three-door,
 * white with the works red (the second colour) on its roof and a blue stripe (the third colour),
 * the small roof spoiler, the bonnet's intercooler scoop, the long lamps, the wide tail-lamp
 * strip, the pipe under the valance left of centre, mud flaps.
 * @param spr the painting context
 */
function paintSharade(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * sharadePlan(x / (len - 1)));
  flankStripes(spr, 0.06, 0.9, 2, third);
  rallyCabin(spr, { rear: 0.07, roof: 0.18, roofEnd: 0.55, screen: 0.65, half: 0.7,
    roofTrim: true });
  rearWing(spr, along(0.16), 1, INK);
  // the bonnet's shut line and its scoop, the long lamps, the grille's slot
  block(along(0.68), 3, 1, wid - 6, INK);
  block(along(0.78), mid - 2, 3, 5, INK);
  for (const y of [2, wid - 7]) block(len - 3, y, 2, 5, HEAD);
  block(len - 2, mid - 2, 1, 5, MESH);
  // the wide tail-lamp strip across the hatch, the pipe left of centre
  block(1, 3, 1, wid - 6, TAIL);
  block(0, mid - 4, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * VAXHAUL ADUMB R2 (Opel / Vauxhall Adam R2): the small three-door on its road bumpers and
 * flared arches, ADAC yellow with the floating black roof (the second colour), the roof's spoiler,
 * the road car's lamps kept, the black details (the third colour), the centre pipe, mud flaps.
 * @param spr the painting context
 */
function paintAdumb(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * kitPlan(x / (len - 1), archBody(spr, 0.9)));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  rallyCabin(spr, { rear: 0.06, roof: 0.14, roofEnd: 0.55, screen: 0.65, half: 0.72,
    roofTrim: true });
  rearWing(spr, along(0.12), 2, third);
  // the bonnet's shut line, the swept lamps, the wide lower grille, the black lip
  block(along(0.68), 3, 1, wid - 6, INK);
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, 6, 1, wid - 12, MESH);
  block(len - 1, 2, 1, wid - 4, third);
  for (const y of [2, wid - 6]) block(0, y, 2, 4, TAIL);
  block(0, mid - 1, 1, 3, CHR);
  mudFlaps(spr);
}

/**
 * PUGOAT 208 RALLY4 (Peugeot 208 Rally4): the five-door on its flared arches, Peugeot Sport black
 * with the grey roof (the second colour) and the green-yellow flashes (the third colour), the
 * roof's tail-edge wing, the bonnet's vents, the three-claw lamps, the wide grille, mud flaps.
 * @param spr the painting context
 */
function paintPugoat208(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * flabiaPlan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  block(along(0.04), 2, along(0.9), 1, SHINE);
  block(along(0.04), wid - 3, along(0.9), 1, SHADE);
  flankStripes(spr, 0.08, 0.3, 2, third);
  flankStripes(spr, 0.7, 0.9, 2, third);
  rallyCabin(spr, { rear: 0.05, roof: 0.13, roofEnd: 0.56, screen: 0.65, half: 0.72,
    roofTrim: true });
  rearWing(spr, along(0.1), 2, INK);
  // the bonnet's shut line and its two vents, the three-claw lamps, the wide grille
  block(along(0.67), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.78), y, 3, 3, MESH);
  }
  for (const y of [2, wid - 6]) {
    for (let i = 0; i < 3; i++) block(len - 4 + i, y + i, 1, 2, HEAD);
  }
  block(len - 2, 7, 1, wid - 14, MESH);
  block(len - 1, 1, 1, wid - 2, INK);
  for (const y of [2, wid - 6]) block(0, y, 2, 4, TAIL);
  block(0, wid - 9, 1, 2, CHR);
  mudFlaps(spr);
}

/**
 * SUZOOKI SWIFF S1600 (Suzuki Swift S1600, JWRC): the small three-door on its big flares (1.8 m
 * against the road car's 1.69), Suzuki Sport white with the blue roof and flanks (the second
 * colour) and a yellow stripe (the third colour), the roof's scoop and spoiler, the bonnet's
 * vents, the swept lamps, mud flaps.
 * @param spr the painting context
 */
function paintSwiff(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, block, along } = spr;
  planBody(spr, (x) => mid * kitPlan(x / (len - 1), archBody(spr, 0.82)));
  flankStripes(spr, 0.06, 0.9, 2, trim);
  flankStripes(spr, 0.3, 0.7, 3, third);
  rallyCabin(spr, { rear: 0.06, roof: 0.15, roofEnd: 0.55, screen: 0.64, half: 0.68,
    roofTrim: true });
  rearWing(spr, along(0.13), 2, trim);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.45), mid - 2, 3, 5, INK);
  // the bonnet's shut line and its vents, the swept lamps, the grille, the lip
  block(along(0.67), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.77), y, 3, 3, MESH);
  }
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  block(len - 1, 2, 1, wid - 4, trim);
  for (const y of [2, wid - 5]) block(0, y, 2, 3, TAIL);
  block(0, wid - 8, 1, 2, CHR);
  mudFlaps(spr);
}

/** Batch 3's bodies by id (render/carlooks.ts LOOKS takes them). */
export const NEW_LOOKS_6: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['sixcento-kit', { paint: paintSixcento, bare: true }],
  ['sharade-gtti', { paint: paintSharade, bare: true }],
  ['adumb-r2', { paint: paintAdumb, bare: true }],
  ['pugoat-208r4', { paint: paintPugoat208, bare: true }],
  ['swiff-s1600', { paint: paintSwiff, bare: true }],
  ['pumah-s1600', { paint: paintPumah, bare: true }],
  ['meggarn-maxi', { paint: paintMeggarn, bare: true }],
  ['coupay-kit', { paint: paintCoupay, bare: true }],
  ['flabia-r5', { paint: paintFlabia, bare: true }],
  ['delta-integrale', { paint: paintDelta, bare: true }],
  ['lunchia-037', { paint: paintL037, bare: true }],
];
