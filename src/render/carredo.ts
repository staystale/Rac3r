// render/carredo.ts - THE EARLY CARS' OWN BODIES (?carredo1; owner 12-08 on the audit: "redo
// them the same way"): eleven cars were still drawn by the generic shell of their body kind.
// Each now has a painter from its real car's top view (nose +x), as batch 7, the Next Gen cars
// and the Super Trucks do, keeping the car's size and its colours (paint, trim = the second
// colour, third):
//  - the Mini Cooper S Mk1: a tiny box with a contrast roof, twin bonnet stripes, round lamps;
//  - the Chevelle SS 454: a long hood with the cowl-induction bulge and the SS stripes, a short
//    deck, a wide tail-lamp band, chrome bumpers;
//  - the BMW 330i (E46): the powerdome bonnet, the kidney grille, the short boot;
//  - the Volvo V70 R: the long estate roof with its rails, the tall tail lamps;
//  - the Impreza WRX STI: the offset bonnet scoop, the roof vent, the big STI wing;
//  - the Huracan: the wedge nose with its Y, the cabin forward, the engine cover and its slats;
//  - the Fiesta RX supercar: wide arches, a roof intake, bonnet vents, the huge rear wing;
//  - the 306 Maxi kit car: wide flared arches, the deep rear wing on its endplates;
//  - the Silvia S13 drift car: the closed pop-ups, the fastback, canards, the high GT wing;
//  - the BriSCA F2 stock car: an open cockpit with its cage, nerf rails, wide bumpers, the roof
//    board behind the driver;
//  - the JCB Fastrac: the narrow bonnet, the wide glass cab, the mudguards over four wheels.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, STEEL, inside, planBody } from "./newcarlooks.ts";
import { SHINE, SHADE_SOFT } from "./newcarlooks2.ts";
import { hatchCabin } from "./rxcarlooks.ts";
import { roundPlan } from "./beginnerlooks.ts";

/**
 * Round headlamps in the nose's corners.
 * @param spr the painting context
 * @param inset px in from each side
 * @param size the lamp's size, px
 */
function roundLamps(spr: SpriteCtx, inset: number, size: number): void {
  const { lengthPx: len, widthPx: wid, block } = spr;
  for (const side of [inset, wid - inset - size]) {
    block(len - size - 1, side, size, size, HEAD);
    block(len - size - 1, side, size, 1, CHR);
  }
}

/**
 * Tail lamps at the back's corners: a block each side of the given height.
 * @param spr the painting context
 * @param inset px in from each side
 * @param height the lamp's width across, px
 * @param depth the lamp's length along, px
 */
function tailLamps(spr: SpriteCtx, inset: number, height: number, depth: number): void {
  const { widthPx: wid, block } = spr;
  for (const side of [inset, wid - inset - height]) block(0, side, depth, height, TAIL);
}

/**
 * The wing mirrors, a small block beside each A-pillar.
 * @param spr the painting context
 * @param front where along, px
 * @param half the cabin's half width, px
 */
function mirrors(spr: SpriteCtx, front: number, half: number): void {
  const { mid, paint, outline, block } = spr;
  for (const side of [mid - half - 3, mid + half + 2]) {
    block(front, side, 2, 2, paint);
    block(front, side, 2, 1, outline);
  }
}

/**
 * A wing across the back: the plane, its lit edge, its two endplates.
 * @param spr the painting context
 * @param from the plane's rear edge, px
 * @param depth the plane's depth along the car, px
 * @param span the plane's half width, px
 * @param col the plane's colour
 * @param plate the endplates' colour
 */
function rearWing(spr: SpriteCtx, from: number, depth: number, span: number, col: string,
  plate: string): void {
  const { mid, block } = spr;
  block(from, mid - span, depth, span * 2 + 1, col);
  block(from + depth - 1, mid - span, 1, span * 2 + 1, SHINE);
  block(from, mid - span, 1, span * 2 + 1, SHADE_SOFT);
  for (const side of [mid - span - 1, mid + span]) block(from - 1, side, depth + 2, 1, plate);
}

/**
 * MINNIE COOPED S (Mini Cooper S Mk1): the tiny box, a contrast roof (the trim colour), the twin
 * stripes down the bonnet, big round lamps and the small chrome grille, the short boot.
 * @param spr the painting context
 */
function paintMini(spr: SpriteCtx): void {
  const { lengthPx: len, mid, third, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.06, 0.12, 0.14));
  hatchCabin(spr, { rear: 0.13, roofFrom: 0.2, roofTo: 0.56, screenTo: 0.68, half: 0.66 },
    third);
  for (const side of [mid - 3, mid + 2]) block(along(0.7), side, along(0.25), 1, third);
  roundLamps(spr, 2, 3);
  block(len - 3, mid - 3, 2, 7, CHR);
  block(len - 3, mid - 1, 2, 3, MESH);
  tailLamps(spr, 1, 3, 2);
}

/**
 * CHEVVY SHOVELLE SS 454 (Chevelle SS 454, 1970): the long hood with its cowl-induction bulge and
 * the black SS stripes, the short deck, the coupe's small glasshouse, chrome bumpers, quad
 * lamps and the band of tail lamps.
 * @param spr the painting context
 */
function paintChevelle(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.06, 0.05, 0.1));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.27, roofTo: 0.5, screenTo: 0.6, half: 0.6 },
    spr.roofShade);
  for (const side of [mid - 4, mid + 3]) {
    block(along(0.62), side, along(0.36), 2, INK);
    block(0, side, along(0.2), 2, INK);
  }
  block(along(0.7), mid - 3, along(0.14), 6, '#22252c');
  block(along(0.7), mid - 3, along(0.14), 1, SHINE);
  block(len - 2, 1, 2, wid - 2, CHR);
  block(0, 1, 2, wid - 2, CHR);
  for (const side of [2, wid - 6]) {
    block(len - 5, side, 2, 2, HEAD);
    block(len - 5, side + 2, 2, 2, HEAD);
  }
  block(len - 4, mid - 5, 1, 11, MESH);
  block(2, 3, 2, wid - 6, TAIL);
  mirrors(spr, along(0.54), Math.round(mid * 0.6));
}

/**
 * BMV 3 SERIOUS (BMW 330i, E46): the saloon's short boot, the glasshouse, the bonnet's central
 * powerdome lines, the twin kidney grille between slim lamps.
 * @param spr the painting context
 */
function paintE46(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.04, 0.1, 0.14));
  hatchCabin(spr, { rear: 0.13, roofFrom: 0.26, roofTo: 0.5, screenTo: 0.64, half: 0.6 },
    spr.roofShade);
  for (const side of [mid - 3, mid + 3]) block(along(0.66), side, along(0.28), 1, SHINE);
  for (const side of [mid - 4, mid + 1]) {
    block(len - 3, side, 2, 3, INK);
    block(len - 3, side, 2, 1, CHR);
  }
  for (const side of [1, wid - 5]) block(len - 4, side, 3, 4, HEAD);
  tailLamps(spr, 1, 4, 2);
  block(along(0.04), mid - 6, 1, 13, SHADE_SOFT);
  mirrors(spr, along(0.62), Math.round(mid * 0.6));
}

/**
 * VOLVOH V70 ARR (Volvo V70 R estate, 2004): the long roof with its rails over the whole back,
 * the tall tail lamps standing in the corners, the central ridge on the bonnet.
 * @param spr the painting context
 */
function paintV70(spr: SpriteCtx): void {
  const { lengthPx: len, mid, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.03, 0.06, 0.12));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.07, roofTo: 0.55, screenTo: 0.68, half: 0.62 },
    spr.roofShade);
  for (const side of [mid - 5, mid + 5]) block(along(0.1), side, along(0.42), 1, SHINE);
  block(along(0.7), mid - 1, along(0.26), 1, SHINE);
  for (const side of [1, spr.widthPx - 3]) block(0, side, 3, 2, TAIL);
  for (const side of [1, spr.widthPx - 5]) block(len - 4, side, 3, 4, HEAD);
  block(len - 3, mid - 4, 2, 9, INK);
  block(len - 3, mid - 4, 2, 1, CHR);
  block(len - 3, mid - 4, 2, 1, MESH);
  mirrors(spr, along(0.66), Math.round(mid * 0.62));
}

/**
 * SUBAROO WRZ (Subaru Impreza WRX STI, GD, 2005): the offset bonnet scoop, the roof vent, the big
 * STI wing high on the boot, the round fog lamps in the bumper.
 * @param spr the painting context
 */
function paintImpreza(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.1, 0.1, 0.16));
  hatchCabin(spr, { rear: 0.12, roofFrom: 0.26, roofTo: 0.5, screenTo: 0.65, half: 0.6 },
    spr.roofShade);
  block(along(0.34), mid - 2, along(0.08), 5, INK);
  block(along(0.7), mid - 5, along(0.12), 9, INK);
  for (let col = along(0.71); col < along(0.82); col += 2) block(col, mid - 4, 1, 7, MESH);
  rearWing(spr, 1, 6, Math.round(mid * 0.86), third, INK);
  for (const side of [1, wid - 6]) block(len - 5, side, 4, 4, HEAD);
  block(len - 3, mid - 5, 2, 11, INK);
  for (const side of [3, wid - 5]) block(len - 2, side, 2, 2, HEAD);
  tailLamps(spr, 1, 4, 1);
  mirrors(spr, along(0.62), Math.round(mid * 0.6));
}

/**
 * LAMBURGHINI HURRIKAN (Huracan LP 610-4): the wedge, the nose with its Y-shaped dark intake
 * between slim lamps, the cabin well forward, the mid-engine cover with its cross slats behind
 * it, the side intakes.
 * @param spr the painting context
 */
function paintHuracan(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, light, block, along } = spr;
  planBody(spr, (col) => {
    const share = col / (len - 1);
    return mid * (share > 0.78 ? 0.78 + 0.22 * (1 - share) / 0.22 : 1) * (share < 0.04 ? 0.9 : 1);
  });
  block(along(0.4), mid - 5, along(0.13), 11, spr.roofShade);
  block(along(0.4), mid - 5, along(0.13), 1, SHINE);
  for (let col = along(0.06); col < along(0.36); col += 3) block(col, mid - 6, 1, 13, INK);
  block(along(0.06), mid - 7, along(0.3), 1, STEEL);
  block(along(0.06), mid + 7, along(0.3), 1, STEEL);
  hatchCabin(spr, { rear: 0.37, roofFrom: 0.4, roofTo: 0.53, screenTo: 0.7, half: 0.5 },
    spr.roofShade);
  for (const side of [1, wid - 4]) block(along(0.38), side, along(0.1), 3, INK);
  for (let row = 0; row < 4; row++) {
    block(along(0.74) + row * 2, mid - 2 - row, 1, 1 + row * 2 + 1, INK);
    block(along(0.74) + row * 2, mid + 1, 1, 1, light);
  }
  block(along(0.88), mid - 5, along(0.1), 1, INK);
  block(along(0.88), mid + 5, along(0.1), 1, INK);
  for (const side of [2, wid - 4]) block(len - 4, side, 3, 2, HEAD);
  tailLamps(spr, 2, 4, 1);
  mirrors(spr, along(0.6), Math.round(mid * 0.55));
}

/**
 * FJORD FIESTER RX (Ford Fiesta RX supercar): the wide flared arches, the roof intake, the
 * bonnet's heat extractors, the deep rear wing across nearly the whole width on its endplates,
 * a hooked tow strap on the nose, the big front splitter.
 * @param spr the painting context
 */
function paintFiestaRx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.14, 0.04, 0.12));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.2, roofTo: 0.52, screenTo: 0.66, half: 0.56 },
    spr.roofShade);
  block(along(0.34), mid - 2, along(0.08), 5, INK);
  rearWing(spr, 0, 6, Math.round(mid * 0.92), third, INK);
  for (const side of [mid - 6, mid + 4]) {
    for (let col = along(0.72); col < along(0.86); col += 3) block(col, side, 2, 3, INK);
  }
  block(len - 3, 2, 3, wid - 4, INK);
  block(len - 2, mid - 5, 1, 11, MESH);
  for (const side of [2, wid - 6]) block(len - 6, side, 3, 4, HEAD);
  block(len - 1, 3, 1, 2, '#c0392b');
  tailLamps(spr, 2, 3, 1);
  mirrors(spr, along(0.6), Math.round(mid * 0.56));
}

/**
 * PUGOAT 306 MAXXI (Peugeot 306 Maxi kit car): the widened hatch, its huge flared arches, the
 * deep rear wing on tall endplates, bonnet louvres, round lamps.
 * @param spr the painting context
 */
function paintMaxi(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.16, 0.06, 0.16));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.66, half: 0.58 },
    spr.roofShade);
  rearWing(spr, 0, 5, Math.round(mid * 0.9), trim, INK);
  for (let col = along(0.7); col < along(0.86); col += 2) block(col, mid - 4, 1, 9, INK);
  for (const side of [2, wid - 6]) block(len - 5, side, 3, 3, HEAD);
  block(len - 3, mid - 4, 2, 9, MESH);
  tailLamps(spr, 1, 3, 1);
  mirrors(spr, along(0.62), Math.round(mid * 0.58));
}

/**
 * NISSUN SYLVYA S13 D (Nissan Silvia S13 drift build): the closed pop-up lamps, the fastback
 * glasshouse, bonnet extractors, front canards, the high GT wing on its uprights.
 * @param spr the painting context
 */
function paintSilvia(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (col) => mid * roundPlan(col / (len - 1), 0.08, 0.06, 0.18));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.25, roofTo: 0.46, screenTo: 0.63, half: 0.58 },
    spr.roofShade);
  rearWing(spr, 0, 5, Math.round(mid * 0.88), third, INK);
  for (const side of [mid - Math.round(mid * 0.5), mid + Math.round(mid * 0.5) - 1]) {
    block(along(0.04), side, 2, 2, STEEL);
  }
  for (const side of [mid - 6, mid + 3]) {
    for (let col = along(0.7); col < along(0.86); col += 3) block(col, side, 2, 3, INK);
  }
  for (const side of [2, wid - 8]) block(len - 5, side, 5, 3, '#1b1d22');
  for (const side of [0, wid - 3]) block(len - 4, side, 3, 3, INK);
  block(len - 3, mid - 4, 2, 9, MESH);
  tailLamps(spr, 1, 4, 1);
  mirrors(spr, along(0.64), Math.round(mid * 0.58));
}

/**
 * BRISKA F2 STOCKER (a BriSCA F2 stock car): an open cockpit with the driver's helmet and the
 * roll cage, the nerf rails down both sides, the wide bumpers at both ends, the bonnet's louvres,
 * the roof board over the tail.
 * @param spr the painting context
 */
function paintF2Stock(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, trim, block, along } = spr;
  planBody(spr, (col) => mid * (0.9 + 0.1 * inside(col / (len - 1), 0.05, 0.95, 0.05)));
  block(along(0.28), mid - 6, along(0.3), 13, '#1a1c22');
  block(along(0.4), mid - 3, 6, 7, '#e8e6df');
  block(along(0.4) + 1, mid - 2, 4, 5, '#2a2f38');
  for (const side of [mid - 7, mid + 7]) block(along(0.26), side, along(0.34), 1, STEEL);
  block(along(0.26), mid - 7, 1, 15, STEEL);
  block(along(0.6), mid - 7, 1, 15, STEEL);
  for (const side of [1, wid - 2]) block(along(0.1), side, along(0.78), 1, INK);
  for (const side of [2, wid - 3]) block(along(0.1), side, along(0.78), 1, CHR);
  for (let col = along(0.66); col < along(0.9); col += 3) block(col, mid - 5, 1, 11, INK);
  block(len - 3, 0, 3, wid, CHR);
  block(len - 3, 0, 3, wid, SHADE_SOFT);
  block(len - 3, 1, 1, wid - 2, SHINE);
  block(0, 0, 3, wid, CHR);
  block(0, 0, 3, wid, SHADE_SOFT);
  block(along(0.06), mid - 7, along(0.16), 15, trim);
  block(along(0.06), mid - 7, along(0.16), 1, SHINE);
  block(along(0.09), mid - 4, 2, 9, third);
}

/**
 * JCBEE FASTRACK 8330 (JCB Fastrac): the narrow bonnet with its grille and the exhaust stack,
 * the wide glass cab with its roof light bar, the mudguards over all four wheels, the hitch.
 * @param spr the painting context
 */
function paintFastrac(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (col) => {
    const share = col / (len - 1);
    const guard = Math.max(inside(share, 0.08, 0.36, 0.04), inside(share, 0.7, 0.94, 0.04));
    return mid * (0.62 + 0.36 * guard) * (share > 0.96 ? 0.9 : 1);
  });
  block(along(0.24), mid - 10, along(0.34), 21, GLASS);
  block(along(0.24), mid - 10, along(0.34), 1, GLASS_HI);
  block(along(0.3), mid - 8, along(0.2), 17, trim);
  block(along(0.3), mid - 8, along(0.2), 1, SHINE);
  block(along(0.56), mid - 9, 2, 19, '#f6f1d0');
  block(along(0.6), mid - 5, along(0.34), 11, spr.light);
  block(along(0.6), mid - 5, along(0.34), 1, SHINE);
  for (let col = along(0.84); col < along(0.95); col += 2) block(col, mid - 3, 1, 7, INK);
  block(len - 3, mid - 4, 2, 9, MESH);
  block(along(0.72), mid + 7, 3, 3, STEEL);
  block(0, mid - 4, along(0.07), 9, STEEL);
  block(1, mid - 2, along(0.05), 5, INK);
  for (const side of [1, wid - 5]) block(len - 5, side, 3, 4, HEAD);
  tailLamps(spr, 1, 3, 1);
}

/** The eleven early cars' own bodies by id (render/carlooks.ts LOOKS takes them with ?carredo1). */
export const CARREDO_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['mini-fwd', { paint: paintMini, bare: true }],
  ['muscle-rwd', { paint: paintChevelle, bare: true }],
  ['saloon-rwd', { paint: paintE46, bare: true }],
  ['estate-4x4', { paint: paintV70, bare: true }],
  ['wrz-awd', { paint: paintImpreza, bare: true }],
  ['lambo-awd', { paint: paintHuracan, bare: true }],
  ['rx-super', { paint: paintFiestaRx, bare: true }],
  ['kit-2l', { paint: paintMaxi, bare: true }],
  ['drift-s13', { paint: paintSilvia, bare: true }],
  ['banger-f2', { paint: paintF2Stock, bare: true }],
  ['tractor', { paint: paintFastrac, bare: true }],
];
