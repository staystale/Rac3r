// render/newcarlooks17.ts - CAR BATCH 13's bodies from above (newcars18.ts, newcars19.ts), each
// its own painter, built from the earlier batches' helpers (render/newcarlooks.ts planBody and
// inside; render/rxcarlooks.ts hatchCabin and folkPlan; render/beginnerlooks.ts roundPlan): two
// hot hatches, the front-engined and the mid-engined supercars, the saloon with its wing, the
// mid-engined hatch with its wide haunches, and the two road / Rally2 pairs (the i20 N, the C3).
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundPlan } from "./beginnerlooks.ts";
import { flankStripes, mudFlaps, rallyCabin, rearWing } from "./newcarlooks6.ts";
import { showsRacePart } from '../roadversions.ts';

/**
 * SEAT LEEON 2.0 TSI (Seat Leon Cupra): the sharp-edged hatch - a crisp crease down each flank
 * (the copper trim), the triangular lamps, the copper grille bar, a small spoiler on the roof's
 * tail and the twin pipes under the bumper.
 * @param spr the painting context
 */
function paintLeeon(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.07));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.11, roofTo: 0.5, screenTo: 0.67, half: 0.68 },
    spr.roofShade);
  block(along(0.06), mid - 1, 1, 3, INK);
  block(along(0.1), mid - 6, 1, 13, INK);
  for (const y of [2, wid - 3]) block(along(0.1), y, along(0.78), 1, third);
  for (const y of [1, wid - 7]) {
    block(len - 6, y, 5, 3, HEAD);
    block(len - 4, y + (y < mid ? 3 : -1), 3, 2, HEAD);
  }
  block(len - 3, mid - 6, 2, 13, INK);
  block(len - 3, mid - 6, 2, 1, third);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  block(0, mid - 5, 1, 3, INK);
  block(0, mid + 3, 1, 3, INK);
}

/**
 * HIYUNDAI i30 N FASTBACK (Hyundai i30 Fastback N): the long fastback - one sloping glass from the
 * roof to the tail, the wide black cascade grille with the red N line under it, the slim lamps
 * and a lip spoiler on the tailgate.
 * @param spr the painting context
 */
export function paintI30n(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.06, 0.09));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.2, roofTo: 0.46, screenTo: 0.64, half: 0.66 },
    spr.roofShade);
  block(along(0.02), mid - 6, 1, 13, INK);
  block(along(0.1), 1, along(0.84), 1, third);
  block(along(0.1), wid - 2, along(0.84), 1, third);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 2, HEAD);
    block(len - 4, y + (y < mid ? 2 : 0), 3, 3, HEAD);
  }
  block(len - 3, mid - 8, 3, 17, INK);
  block(len - 3, mid - 8, 3, 1, CHR);
  block(len - 1, 2, 1, wid - 4, third);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, TAIL);
}

/**
 * MERSHADY-AMG GT S (Mercedes-AMG GT): the long-nosed coupe with its cabin set far back - two
 * ridges down the long bonnet, the upright Panamericana grille, the slim lamps, the wide rear
 * haunches and the small rear lamps with the lid spoiler.
 * @param spr the painting context
 */
function paintAmggt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const haunch = inside(share, 0.04, 0.3, 0.1);
    const nose = share > 0.88 ? 1 - 0.25 * ((share - 0.88) / 0.12) ** 1.5 : 1;
    const tail = share < 0.04 ? 0.88 + 0.12 * Math.sqrt(share / 0.04) : 1;
    return mid * (0.88 + 0.12 * haunch) * nose * tail;
  });
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.3, roofTo: 0.42, screenTo: 0.54, half: 0.52 },
    spr.roofShade);
  for (const y of [mid - 4, mid + 4]) block(along(0.6), y, along(0.3), 1, INK);
  for (const y of [2, wid - 5]) block(along(0.58), y, along(0.1), 3, INK);
  block(len - 3, mid - 6, 3, 13, INK);
  for (let y = mid - 5; y <= mid + 5; y += 2) block(len - 3, y, 3, 1, CHR);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 2, HEAD);
  block(along(0.12), mid - 7, 1, 15, INK);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * ASTON MARTYR VANTAGE (Aston Martin Vantage): the wedge - the huge open grille in its chrome
 * surround, the clamshell bonnet with its two vents, the wide shoulders running to a narrow tail,
 * the ducktail and the thin full-width lamp.
 * @param spr the painting context
 */
export function paintVantage(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const shoulders = inside(share, 0.22, 0.7, 0.18);
    const tail = share < 0.1 ? 0.78 + 0.22 * (share / 0.1) : 1;
    const nose = share > 0.94 ? 1 - 0.2 * ((share - 0.94) / 0.06) : 1;
    return mid * (0.9 + 0.1 * shoulders) * tail * nose;
  });
  hatchCabin(spr, { rear: 0.16, roofFrom: 0.28, roofTo: 0.43, screenTo: 0.56, half: 0.56 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 3]) block(along(0.66), y, 4, 3, INK);
  block(len - 4, mid - 8, 4, 17, INK);
  block(len - 4, mid - 8, 4, 1, CHR);
  block(len - 4, mid + 8, 4, 1, CHR);
  block(len - 1, mid - 8, 1, 17, CHR);
  for (const y of [1, wid - 5]) block(len - 7, y, 3, 4, HEAD);
  block(0, 1, 2, wid - 2, INK);
  block(0, 2, 1, wid - 4, TAIL);
}

/**
 * MACLAREN 720S (McLaren 720S): the mid-engined teardrop - the narrow nose with its C-shaped
 * lamps, the cabin well forward under a glass dome, the deep side intakes in the doors, the engine
 * cover with its slats and the wide tail with the thin lamps and the diffuser.
 * @param spr the painting context
 */
function paintS720(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const haunch = inside(share, 0.05, 0.4, 0.1);
    const nose = share > 0.7 ? 1 - 0.3 * ((share - 0.7) / 0.3) ** 1.3 : 1;
    const tail = share < 0.05 ? 0.8 + 0.2 * Math.sqrt(share / 0.05) : 1;
    return mid * (0.8 + 0.2 * haunch) * nose * tail;
  });
  hatchCabin(spr, { rear: 0.34, roofFrom: 0.42, roofTo: 0.52, screenTo: 0.66, half: 0.44 },
    spr.roofShade);
  block(along(0.08), mid - 5, along(0.24), 11, GLASS_HI);
  for (let x = along(0.1); x < along(0.3); x += 2) block(x, mid - 5, 1, 11, INK);
  for (const y of [2, wid - 6]) block(along(0.36), y, along(0.14), 4, INK);
  for (const y of [2, wid - 5]) {
    block(len - 6, y, 4, 1, HEAD);
    block(len - 5, y + (y < mid ? 1 : -1), 2, 2, HEAD);
  }
  block(len - 2, mid - 5, 2, 11, MESH);
  block(0, 3, 1, wid - 6, INK);
  for (const y of [2, wid - 6]) block(0, y, 1, 4, TAIL);
  block(1, mid - 4, 1, 9, SHADE_SOFT);
}

/**
 * MERSHADY 190E 2.5-16 EVO II (Mercedes 190 E): the square three-box saloon with the Evo II's
 * tall adjustable wing across the boot, the front lip, the square lamps over the small grille and
 * the wrap-round tail lamps.
 * @param spr the painting context
 */
function paint190e(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.025));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.3, roofTo: 0.52, screenTo: 0.64, half: 0.64 },
    spr.roofShade);
  block(along(0.04), 1, 3, wid - 2, INK);
  block(along(0.04) + 3, 1, 1, wid - 2, SHINE);
  for (const y of [1, wid - 2]) block(along(0.02), y, 5, 1, INK);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 5, HEAD);
    block(len - 6, y, 5, 1, SHADE_SOFT);
  }
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 4, 3, 1, CHR);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  block(0, mid - 4, 1, 9, INK);
}

/**
 * RENOLT CINQ TURBO 2 (Renault 5 Turbo 2): the little mid-engined hatch with the widest hips - a
 * narrow nose with its round lamps swelling to the wide rear arches, the air scoop in each rear
 * quarter, the louvred engine lid and the red flank line.
 * @param spr the painting context
 */
export function paintCinqt2(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const hips = 1 - 0.14 * Math.min(1, Math.max(0, (share - 0.3) / 0.35));
    const tail = share < 0.04 ? 0.85 + 0.15 * Math.sqrt(share / 0.04) : 1;
    const nose = share > 0.94 ? 1 - 0.1 * ((share - 0.94) / 0.06) : 1;
    return mid * hips * tail * nose;
  });
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.13, roofTo: 0.5, screenTo: 0.66, half: 0.6 },
    spr.roofShade);
  for (const y of [1, wid - 4]) block(along(0.3), y, along(0.12), 3, INK);
  for (let x = along(0.02); x < along(0.12); x += 2) block(x, mid - 6, 1, 13, INK);
  for (const y of [3, wid - 4]) block(along(0.1), y, along(0.76), 1, third);
  for (const y of [2, wid - 6]) {
    block(len - 4, y, 3, 3, HEAD);
    block(len - 4, y, 1, 1, SHADE_SOFT);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 2, 1, 5, INK);
  block(1, mid - 6, 1, 13, GLASS);
}

/**
 * The i20 N's plan, a half width at a share of its length (0 tail, 1 nose): the angular five-door,
 * its nose the pointed one, the Rally2's flares out over the arches.
 * @param share along the car, 0..1
 * @param flared whether the rally flares show
 * @returns the half width, 0..1
 */
function i20Plan(share: number, flared: boolean): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.04), inside(share, 0.7, 0.9, 0.04));
  const tail = share < 0.03 ? 0.88 + 0.12 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.9 ? 1 - 0.22 * ((share - 0.9) / 0.1) : 1;
  return (flared ? 0.85 + 0.15 * arch : 0.97) * tail * nose;
}

/**
 * HIYUNDAI i20 N (Hyundai i20 N and its i20 N Rally2): the angular five-door - the road car in its
 * performance blue, the Rally2 in white with the blue flanks (the second colour), the red lip
 * (the third colour), the big hexagon grille, the swept lamps, the roof's tail wing and the
 * bonnet's vents by level.
 * @param spr the painting context
 */
function paintI20n(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * i20Plan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  flankStripes(spr, 0.04, 0.92, 1, spr.trim);
  flankStripes(spr, 0.04, 0.92, 2, spr.trim);
  rallyCabin(spr, { rear: 0.04, roof: 0.12, roofEnd: 0.52, screen: 0.63, half: 0.7,
    roofTrim: true });
  rearWing(spr, along(0.09), 2, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.5), mid - 2, 3, 5, INK);
  block(along(0.68), 3, 1, wid - 6, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 6, mid + 4]) block(along(0.78), y, 3, 2, MESH);
  }
  for (const y of [2, wid - 6]) {
    block(len - 5, y, 4, 2, HEAD);
    block(len - 3, y + (y < mid ? 2 : 0), 2, 2, HEAD);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 1, 2, 1, wid - 4, third);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  block(0, mid - 2, 1, 5, INK);
  mudFlaps(spr);
}

/**
 * CITRONE SEE3 (Citroen C3 and its C3 Rally2): the round, tall little five-door - the Airbump
 * strips low on the doors (the third colour), the slim lamp strip over the main lamps, the
 * chevron grille, the Rally2's white with the red flanks (the second colour), the roof's tail
 * wing and the flares by level.
 * @param spr the painting context
 */
function paintSee3(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  const flared = showsRacePart(spr.spec, ',flares,');
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), flared ? 0.14 : 0.05, 0.14, 0.16));
  flankStripes(spr, 0.06, 0.9, 1, spr.trim);
  flankStripes(spr, 0.06, 0.9, 2, spr.trim);
  rallyCabin(spr, { rear: 0.05, roof: 0.1, roofEnd: 0.52, screen: 0.66, half: 0.76,
    roofTrim: true });
  rearWing(spr, along(0.08), 2, INK);
  for (const y of [1, wid - 3]) block(along(0.3), y, along(0.32), 2, third);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.8), y, 3, 2, MESH);
  }
  block(len - 2, 3, 1, wid - 6, HEAD);
  for (const y of [2, wid - 6]) block(len - 5, y, 3, 3, HEAD);
  block(len - 3, mid - 3, 2, 7, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  mudFlaps(spr);
}

/** Batch 13's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH13_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['seat-leeon', { paint: paintLeeon, bare: true }],
  ['hiyundai-i30n', { paint: paintI30n, bare: true }],
  ['mershady-amggt', { paint: paintAmggt, bare: true }],
  ['aston-vantage', { paint: paintVantage, bare: true }],
  ['maclaren-720s', { paint: paintS720, bare: true }],
  ['mershady-190e', { paint: paint190e, bare: true }],
  ['renolt-cinqt2', { paint: paintCinqt2, bare: true }],
  ['hiyundai-i20n', { paint: paintI20n, bare: true }],
  ['citrone-see3', { paint: paintSee3, bare: true }],
];
