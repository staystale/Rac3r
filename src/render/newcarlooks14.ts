// render/newcarlooks14.ts - CAR BATCH 11's bodies from above (newcars14.ts), each its own painter,
// built from the earlier batches' helpers (render/newcarlooks.ts planBody and inside;
// render/rxcarlooks.ts hatchCabin and folkPlan; render/beginnerlooks.ts roundPlan): four estates
// (a rounded 306, a sleek Passat, an angular Mondeo, a flared RS4), the two open lightweights, the
// two mid-engined supercars, the muscle car and the SUV.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, STEEL, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundPlan } from "./beginnerlooks.ts";

/**
 * The roof rails of an estate, a line each side of the roof.
 * @param spr the painting context
 * @param from the rails' back, a share of the length
 * @param until the rails' front, a share of the length
 * @param off px from the middle
 */
function roofRails(spr: SpriteCtx, from: number, until: number, off: number): void {
  const { mid, block, along } = spr;
  for (const y of [mid - off, mid + off]) block(along(from), y, along(until - from), 1, SHINE);
}

/**
 * PUGOAT 306 BREAK (Peugeot 306 estate): the rounded little estate, the long roof with its rails,
 * the soft nose and its small oval lamps, a body line along the flanks.
 * @param spr the painting context
 */
function paintBreak306(spr: SpriteCtx): void {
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
}

/**
 * FOLKSVAGON PASSATT VARIANT (VW Passat B5.5 estate): the sleek, restrained estate, a long smooth
 * roof, the wide chrome grille bar and the wide swept lamps, the full-width tail lamps.
 * @param spr the painting context
 */
export function paintPassatt(spr: SpriteCtx): void {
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
}

/**
 * FJORD MONDAYO ESTATE (Ford Mondeo estate, 2007-10): the longer, angular estate - the trapezium
 * grille with its bars, sharp wide lamps, the roof rails, the tall tailgate with its tail lamps up
 * the pillars.
 * @param spr the painting context
 */
function paintMondayoest(spr: SpriteCtx): void {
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
}

/**
 * ORDI ARR-ESS4 AVANT (Audi RS 4 Avant): the wide, flared estate - arches swollen over both axles,
 * the big honeycomb grille, a lip spoiler over the tailgate, two big exhausts, the roof rails.
 * @param spr the painting context
 */
function paintRs4(spr: SpriteCtx): void {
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
}

/**
 * LOTUSS TOO-ELEVEN (Lotus 2-Eleven): the little open track-day car - the swollen front and rear
 * wings over bare wheels, the narrow cockpit with its two seats and roll hoop, the small screen,
 * the big rear wing and the nose's splitter.
 * @param spr the painting context
 */
function paintEleven(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, paint, outline, light, third, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const wing = Math.max(inside(share, 0.04, 0.26, 0.04), inside(share, 0.66, 0.94, 0.04));
    const nose = share > 0.9 ? 0.7 + 0.3 * ((1 - share) / 0.1) : 1;
    return mid * (0.5 + 0.38 * wing) * nose;
  });
  block(along(0.3), mid - 5, along(0.34), 11, '#1c1e24');
  for (const y of [mid - 4, mid + 1]) block(along(0.36), y, along(0.14), 4, INK);
  block(along(0.33), mid - 6, 2, 13, STEEL);
  block(along(0.33), mid - 6, 1, 13, light);
  block(along(0.6), mid - 5, 2, 11, GLASS_HI);
  block(0, 1, 5, wid - 2, outline);
  block(1, 2, 3, wid - 4, third);
  block(len - 2, 3, 2, wid - 6, outline);
  for (const y of [mid - 5, mid + 4]) block(len - 4, y, 2, 2, HEAD);
  block(along(0.14), mid - 3, along(0.12), 7, paint);
}

/**
 * BAK MONNO (BAC Mono): the single-seater road car - a central pod with the seat and the driver's
 * helmet on its centre line, the side pods with their radiators, the open engine and exhaust
 * behind, the small wings.
 * @param spr the painting context
 */
function paintMonno(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, paint, outline, light, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const pod = inside(share, 0.3, 0.62, 0.05);
    const nose = share > 0.86 ? 0.45 + 0.55 * ((1 - share) / 0.14) : 1;
    return mid * (0.34 + 0.34 * pod) * nose;
  });
  block(along(0.08), mid - 4, along(0.22), 9, STEEL);
  block(along(0.1), mid - 3, along(0.14), 3, MESH);
  block(0, mid + 2, along(0.24), 2, CHR);
  block(along(0.38), mid - 3, along(0.16), 7, INK);
  block(along(0.44), mid - 1, 3, 3, '#e4c23a');
  block(along(0.33), mid - 4, 2, 9, STEEL);
  for (const y of [mid - 9, mid + 8]) block(along(0.34), y, along(0.26), 2, MESH);
  block(along(0.6), mid - 3, 2, 7, GLASS_HI);
  block(0, 2, 4, wid - 4, outline);
  block(1, 3, 2, wid - 6, paint);
  block(len - 2, 2, 2, wid - 4, outline);
  block(len - 2, 3, 1, wid - 6, light);
}

/**
 * LAMBURGHINI DIABOLO VT (Lamborghini Diablo): the extreme low wedge - widest over the rear
 * wheels, a tiny cabin well forward, the flat engine cover with its louvres, the big side
 * intakes, slit lamps, a full-width tail panel.
 * @param spr the painting context
 */
function paintDiabolo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    return mid * (0.82 + 0.18 * (1 - share) ** 0.7) * (share > 0.94 ? 0.9 : 1);
  });
  hatchCabin(spr, { rear: 0.32, roofFrom: 0.4, roofTo: 0.52, screenTo: 0.68, half: 0.5 },
    spr.roofShade);
  for (let x = along(0.06); x < along(0.3); x += 2) block(x, mid - 7, 1, 15, INK);
  for (const y of [1, wid - 4]) block(along(0.32), y, along(0.14), 3, INK);
  for (const y of [1, wid - 4]) block(len - 5, y, 4, 2, HEAD);
  block(len - 2, mid - 4, 2, 9, INK);
  block(0, 1, 2, wid - 2, INK);
  for (const y of [2, wid - 5]) block(0, y, 1, 3, TAIL);
}

/**
 * FREEARI F355 BERLINETTA (Ferrari F355): the rounded wedge - the glass engine cover with its
 * slats behind a small cabin, the side strakes, the pop-up lamp pods and the egg-crate grille.
 * @param spr the painting context
 */
function paintF355(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const taper = share > 0.6 ? 0.2 * ((share - 0.6) / 0.4) ** 1.4 : 0;
    return mid * (0.97 - taper) * (share < 0.03 ? 0.9 : 1);
  });
  hatchCabin(spr, { rear: 0.3, roofFrom: 0.4, roofTo: 0.5, screenTo: 0.66, half: 0.58 },
    spr.roofShade);
  block(along(0.06), mid - 6, along(0.22), 13, GLASS_HI);
  for (let x = along(0.07); x < along(0.27); x += 2) block(x, mid - 6, 1, 13, INK);
  for (const y of [2, wid - 4]) block(along(0.36), y, along(0.12), 2, INK);
  for (const y of [3, wid - 7]) block(len - 6, y, 4, 4, HEAD);
  block(len - 2, mid - 3, 2, 7, MESH);
  for (const y of [1, wid - 5]) {
    block(0, y, 2, 4, TAIL);
    block(0, y + (y < mid ? 1 : 0), 1, 2, SHADE_SOFT);
  }
}

/**
 * DOGE CHALLENGA R/T 383 (Dodge Challenger): the long, wide coupe - a very long bonnet with its
 * two black stripes and scoop, the small cabin set back, the flat tail with its full-width lamp, a
 * grille with four round lamps.
 * @param spr the painting context
 */
function paintChallenga(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.2, roofTo: 0.44, screenTo: 0.58, half: 0.62 },
    spr.roofShade);
  for (const y of [mid - 6, mid + 5]) block(along(0.6), y, along(0.38), 2, INK);
  block(along(0.78), mid - 1, along(0.06), 3, INK);
  for (const y of [mid - 8, mid - 3, mid + 2, mid + 7]) block(len - 4, y, 3, 3, HEAD);
  block(len - 1, 3, 1, wid - 6, CHR);
  block(0, 2, 2, wid - 4, TAIL);
  block(0, 2, 2, 1, INK);
  block(0, wid - 3, 2, 1, INK);
}

/**
 * BMV EKS5 3.0d (BMW X5): the tall, boxy SUV - a high flat roof with its rails, the twin kidney
 * grille, the headlamps with their angel-eye rings, black lower bumper, tall tail lamps.
 * @param spr the painting context
 */
function paintEks5(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.06, 0.1));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.1, roofTo: 0.62, screenTo: 0.74, half: 0.8 },
    spr.roofShade);
  roofRails(spr, 0.12, 0.6, 7);
  for (const y of [mid - 6, mid + 1]) {
    block(len - 3, y, 3, 5, INK);
    block(len - 3, y, 1, 5, CHR);
  }
  for (const y of [1, wid - 6]) {
    block(len - 7, y, 6, 5, HEAD);
    block(len - 7, y, 6, 1, SHADE_SOFT);
  }
  block(len - 1, 3, 1, wid - 6, INK);
  block(0, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 5, 1, 11, GLASS);
}

/** Batch 11's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH11_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['pugoat-306est', { paint: paintBreak306, bare: true }],
  ['folks-passatt20', { paint: paintPassatt, bare: true }],
  ['fjord-mondayoest', { paint: paintMondayoest, bare: true }],
  ['ordi-arrs4avant', { paint: paintRs4, bare: true }],
  ['lotuss-eleven', { paint: paintEleven, bare: true }],
  ['bak-monno', { paint: paintMonno, bare: true }],
  ['lamburghini-diabolo', { paint: paintDiabolo, bare: true }],
  ['freeari-f355', { paint: paintF355, bare: true }],
  ['doge-challenga383', { paint: paintChallenga, bare: true }],
  ['bmv-eks5d', { paint: paintEks5, bare: true }],
];
