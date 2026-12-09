// render/newcarlooks13.ts - CAR BATCH 10's bodies from above (newcars13.ts), each its own painter,
// built from the earlier batches' helpers (render/newcarlooks.ts planBody; render/rxcarlooks.ts
// hatchCabin and folkPlan; render/beginnerlooks.ts roundPlan and roundLamps). Ten small hatches
// that must not look alike (owner), so each has its own outline and its own face: the Beetle's
// dome and running boards, the Uno's tall square glasshouse, the Clio's wrap lamps, the Panda's
// slab sides and roof rails, the Aygo's egg and big glass, the Micra's bubble, the Fiesta's oval
// grille, the Focus's sharp swept lamps, the CRX's wedge and cut-off tail, the Pulsar's wing.
import { CHR, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundLamps, roundPlan } from "./beginnerlooks.ts";
import { FIX } from "../core/fixes.ts";
import { inside } from "./newcarlooks.ts";

/**
 * VOLKSVAGON BEETEL 1200 (VW Beetle): the rounded dome of a cabin, the little rounded bonnet, the
 * running boards, the chrome bumpers at both ends, the big round lamps on the wings, the louvred
 * engine lid at the tail.
 * @param spr the painting context
 */
function paintBeetel(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.3, 0.28));
  hatchCabin(spr, { rear: 0.22, roofFrom: 0.32, roofTo: 0.5, screenTo: 0.62, half: 0.54 },
    spr.roofShade);
  for (const y of [1, wid - 2]) block(along(0.3), y, along(0.4), 1, INK);
  for (let x = along(0.04); x < along(0.2); x += 2) block(x, mid - 5, 1, 11, INK);
  block(len - 1, 2, 2, wid - 4, CHR);
  block(0, 2, 2, wid - 4, CHR);
  roundLamps(spr, 2, 4);
  block(1, mid - 1, 1, 3, TAIL);
}

/**
 * The Beetle's plan as the real car's egg (?beetlefix): a half width at a share of its length
 * (0 tail, 1 nose), as a share of the sprite's half - the back rounds up to the rear wings, the
 * body narrows to the doors and their running boards, the front wings bulge again, the nose
 * rounds off to a narrow lid.
 * @param share along the car, 0..1
 * @returns the half width, 0..1
 */
function beetlePlan(share: number): number {
  if (share < 0.2) return 0.6 + 0.4 * Math.sin((Math.PI / 2) * (share / 0.2));
  const wings = Math.max(inside(share, 0.18, 0.34, 0.04), inside(share, 0.64, 0.88, 0.05));
  const nose = share > 0.88 ? 0.55 + 0.45 * Math.sqrt(1 - ((share - 0.88) / 0.12) ** 2) : 1;
  return (0.88 + 0.12 * wings) * nose;
}

/**
 * VOLKSVAGON BEETEL 1200 as the real car (?beetlefix; a Beetle 1200, 1960s-70s, 4.07 x 1.54 m): the
 * egg of a body with its separate wings, the running boards between them, the round lamps on the
 * front wings, the narrow dome of a cabin, the short front lid with its crease, the louvred engine
 * lid at the tail, thin chrome bumpers with their overriders.
 * @param spr the painting context
 */
function paintBeetelFix(spr: SpriteCtx): void {
  const { lengthPx: len, mid, light, block, along } = spr;
  planBody(spr, (x) => mid * beetlePlan(x / (len - 1)));
  hatchCabin(spr, { rear: 0.27, roofFrom: 0.33, roofTo: 0.5, screenTo: 0.6, half: 0.5 },
    spr.roofShade);
  const edge = Math.round(mid * 0.88);
  for (const y of [mid - edge, mid + edge - 1]) {
    block(along(0.34), y, along(0.3), 2, INK);
    block(along(0.34), y, along(0.3), 1, SHADE_SOFT);
  }
  block(along(0.66), mid - 1, along(0.26), 1, SHINE);
  for (let x = along(0.05); x < along(0.22); x += 2) block(x, mid - 5, 1, 11, INK);
  block(along(0.04), mid - 6, 1, 13, SHADE_SOFT);
  for (const y of [mid - Math.round(mid * 0.8), mid + Math.round(mid * 0.8) - 2]) {
    block(along(0.8), y, 3, 3, HEAD);
    block(along(0.8), y, 3, 1, CHR);
  }
  block(len - 1, mid - 6, 1, 13, CHR);
  block(0, mid - 6, 1, 13, CHR);
  for (const y of [mid - 4, mid + 4]) {
    block(len - 1, y, 1, 2, SHINE);
    block(0, y, 1, 2, SHINE);
  }
  for (const y of [mid - Math.round(mid * 0.6), mid + Math.round(mid * 0.6) - 1]) {
    block(1, y, 2, 3, TAIL);
  }
  block(1, mid - 1, 1, 3, light);
}

/**
 * FYAT UNO 1.1 (Fiat Uno): the square, tall greenhouse, slab sides, black plastic bumpers, the
 * rectangular lamps and the vertical tail lamps.
 * @param spr the painting context
 */
function paintUno(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the squarest of the small hatches: dead-square corners, a huge flat greenhouse, black plastic
  // bumpers wrapping a little way down each flank, slatted grille, rectangular lamps, tall tail
  // lamps
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.012));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.08, roofTo: 0.58, screenTo: 0.7, half: 0.8 },
    spr.roofShade);
  block(len - 2, 2, 2, wid - 4, INK);
  block(0, 2, 2, wid - 4, INK);
  for (const y of [1, wid - 2]) {
    block(len - 6, y, 5, 1, INK);
    block(0, y, 5, 1, INK);
  }
  for (const y of [2, wid - 6]) block(len - 7, y, 5, 3, HEAD);
  for (let y = mid - 5; y <= mid + 5; y += 2) block(len - 4, y, 2, 1, MESH);
  for (const y of [1, wid - 3]) block(1, y, 2, 6, TAIL);
  for (const y of [mid - 6, mid + 5]) block(along(0.7), y, along(0.22), 1, SHINE);
}

/**
 * RENOLT CLEO 1.2 RN (Renault Clio I): the rounded, soft body, the wrap-round lamps, the slot
 * grille, a moulding along each flank (the second colour), the big tail lamps.
 * @param spr the painting context
 */
function paintCleo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  // the soft, rounded little hatch: both ends well rounded, a narrow domed roof, big wrap lamps
  // with their amber corners, a moulding down each flank, big round tail lamps
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.2, 0.24));
  hatchCabin(spr, { rear: 0.08, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.66, half: 0.58 },
    spr.roofShade);
  block(along(0.24), mid - 1, along(0.22), 3, SHINE);
  for (const y of [3, wid - 4]) block(along(0.16), y, along(0.44), 1, trim);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 5, HEAD);
    block(len - 2, y + (y < mid ? 4 : 0), 2, 1, TAIL);
  }
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
}

/**
 * FYAT PANDAH 4x4 (Fiat Panda 4x4): the boxiest of them all, slab sides and a flat roof with its
 * rails, the tall rectangular lamps, the wide plain grille, the plastic bumpers.
 * @param spr the painting context
 */
function paintPandah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.012));
  hatchCabin(spr, { rear: 0.015, roofFrom: 0.06, roofTo: 0.62, screenTo: 0.74, half: 0.8 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 5]) block(along(0.08), y, along(0.52), 1, SHINE);
  for (const y of [1, wid - 4]) block(len - 4, y, 3, 5, HEAD);
  block(len - 3, mid - 6, 2, 13, MESH);
  block(len - 1, 3, 1, wid - 6, INK);
  block(0, 3, 1, wid - 6, INK);
  for (const y of [1, wid - 3]) block(0, y, 2, 5, TAIL);
}

/**
 * TOYOTER AYGOH 1.0 (Toyota Aygo): the egg-shaped little body, the very large glass hatch, the big
 * round lamps and the black lower grille, the coloured bumper inserts (the second colour).
 * @param spr the painting context
 */
function paintAygoh(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.2, 0.22));
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.1, roofTo: 0.44, screenTo: 0.6, half: 0.76 },
    spr.roofShade);
  roundLamps(spr, 1, 4);
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 1, mid - 3, 1, 7, trim);
  block(along(0.0), 2, 1, wid - 4, trim);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
}

/**
 * NISSUN MIKRA 1.3 (Nissan Micra K11): the bubble, round all over with a high rounded roof, big
 * round headlamps, a slot grille, small round tail lamps.
 * @param spr the painting context
 */
function paintMikra(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.22, 0.25));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.14, roofTo: 0.5, screenTo: 0.65, half: 0.68 },
    spr.roofShade);
  roundLamps(spr, 2, 4);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  for (const y of [mid - 4, mid + 3]) block(along(0.72), y, along(0.2), 1, SHINE);
}

/**
 * FJORD FIESTAH 1.25 ZETEC (Ford Fiesta Mk4): the soft "jelly mould" body, the big oval chrome
 * grille, the large wedge lamps, the vertical tail lamps.
 * @param spr the painting context
 */
function paintFiestah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.1, 0.12));
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.18, roofTo: 0.5, screenTo: 0.64, half: 0.7 },
    spr.roofShade);
  block(len - 2, mid - 5, 2, 11, CHR);
  block(len - 2, mid - 4, 1, 9, INK);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 5, HEAD);
    block(len - 6, y, 1, 5, SHADE_SOFT);
  }
  for (const y of [0, wid - 3]) block(0, y, 2, 6, TAIL);
  block(along(0.8), mid, along(0.1), 1, SHINE);
}

/**
 * FJORD FOKUSS 1.6 ZETEC (Ford Focus Mk1): the longer, sharper "new edge" hatch - angular swept
 * lamps, the trapezium grille, wide sharp tail lamps, the door shut lines of its four doors.
 * @param spr the painting context
 */
function paintFokuss(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the longer, sharper five-door: squared corners, the door shut lines of four doors, two creases
  // down the bonnet, big angular swept lamps with a spur, a spoiler across the roof's rear edge,
  // a trapezium tail glass, sharp wide tail lamps
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.22, roofTo: 0.54, screenTo: 0.68, half: 0.7 },
    spr.roofShade);
  for (const x of [along(0.3), along(0.4), along(0.5), along(0.58)]) {
    block(x, 1, 1, 2, INK);
    block(x, wid - 3, 1, 2, INK);
  }
  block(along(0.21), 4, 2, wid - 8, INK);
  for (const y of [mid - 4, mid + 3]) block(along(0.74), y, along(0.22), 1, SHINE);
  for (const y of [1, wid - 5]) {
    block(len - 8, y, 7, 3, HEAD);
    block(len - 4, y + (y < mid ? 3 : -2), 3, 2, HEAD);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  for (const y of [0, wid - 4]) {
    block(0, y, 2, 4, TAIL);
    block(2, y + (y < mid ? 0 : 1), 4, 3, TAIL);
  }
}

/**
 * HONDER CRX 1.6 VTi (Honda CR-X): the low wedge - narrowing to the nose, a tiny cabin, the
 * cut-off Kammback tail with its black panel, slim lamps, a lip spoiler (the second colour).
 * @param spr the painting context
 */
function paintCrex(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const taper = share > 0.5 ? 0.16 * ((share - 0.5) / 0.5) ** 1.5 : 0;
    return mid * (0.97 - taper) * (share < 0.03 ? 0.9 : 1);
  });
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.08, roofTo: 0.42, screenTo: 0.6, half: 0.62 },
    spr.roofShade);
  block(0, 3, 3, wid - 6, INK);
  block(1, 2, 1, wid - 4, trim);
  for (const y of [1, wid - 3]) block(len - 6, y, 5, 2, HEAD);
  block(len - 2, mid - 5, 2, 11, INK);
  for (const y of [mid - 3, mid + 2]) block(along(0.62), y, along(0.3), 1, SHINE);
  for (const y of [1, wid - 3]) block(0, y, 2, 2, TAIL);
}

/**
 * NISSUN PULSAH GTi-ARR (Nissan Pulsar GTI-R): the road-going rally hatch - the big rear wing on
 * its end plates, the bonnet's intercooler vent, the side skirts, four lamps in the nose.
 * @param spr the painting context
 */
function paintPulsah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, outline, paint, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.1));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.64, half: 0.68 },
    spr.roofShade);
  block(0, 1, 4, wid - 2, outline);
  block(1, 2, 2, wid - 4, paint);
  for (const y of [1, wid - 2]) block(0, y, 5, 1, INK);
  for (const y of [mid - 5, mid + 3]) block(along(0.74), y, along(0.12), 2, INK);
  for (const y of [1, wid - 2]) block(along(0.3), y, along(0.36), 1, INK);
  for (const y of [1, wid - 5]) {
    block(len - 5, y, 4, 4, HEAD);
    block(len - 6, y + (y < mid ? 4 : -2), 3, 2, HEAD);
  }
  block(len - 2, mid - 4, 2, 9, MESH);
  for (const y of [5, wid - 7]) block(0, y, 1, 3, TAIL);
}

/** Batch 10's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH10_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['folks-beetel1200', { paint: FIX.beetlefix ? paintBeetelFix : paintBeetel, bare: true }],
  ['fyat-uno11', { paint: paintUno, bare: true }],
  ['renolt-cleo12', { paint: paintCleo, bare: true }],
  ['fyat-pandah4x4', { paint: paintPandah, bare: true }],
  ['toyoter-aygoh', { paint: paintAygoh, bare: true }],
  ['nissun-mikra13', { paint: paintMikra, bare: true }],
  ['fjord-fiestah', { paint: paintFiestah, bare: true }],
  ['fjord-fokuss', { paint: paintFokuss, bare: true }],
  ['honder-crex', { paint: paintCrex, bare: true }],
  ['nissun-pulsah', { paint: paintPulsah, bare: true }],
];
