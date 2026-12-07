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
 * FYAT UNO 1.1 (Fiat Uno): the square, tall greenhouse, slab sides, black plastic bumpers, the
 * rectangular lamps and the vertical tail lamps.
 * @param spr the painting context
 */
function paintUno(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.035));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.1, roofTo: 0.56, screenTo: 0.69, half: 0.74 },
    spr.roofShade);
  block(len - 2, 3, 2, wid - 6, INK);
  block(0, 3, 2, wid - 6, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 4, 3, HEAD);
  block(len - 4, mid - 4, 2, 9, MESH);
  for (const y of [1, wid - 3]) block(1, y, 2, 4, TAIL);
  for (const y of [mid - 5, mid + 4]) block(along(0.7), y, along(0.22), 1, SHINE);
}

/**
 * RENOLT CLEO 1.2 RN (Renault Clio I): the rounded, soft body, the wrap-round lamps, the slot
 * grille, a moulding along each flank (the second colour), the big tail lamps.
 * @param spr the painting context
 */
function paintCleo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.12, 0.16));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.16, roofTo: 0.52, screenTo: 0.66, half: 0.7 },
    spr.roofShade);
  for (const y of [2, wid - 3]) block(along(0.18), y, along(0.4), 1, trim);
  for (const y of [1, wid - 5]) {
    block(len - 5, y, 4, 4, HEAD);
    block(len - 3, y + (y < mid ? 4 : -1), 3, 1, HEAD);
  }
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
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
  block(along(0.8), mid - 3, along(0.1), 7, INK);
}

/**
 * FJORD FOKUSS 1.6 ZETEC (Ford Focus Mk1): the longer, sharper "new edge" hatch - angular swept
 * lamps, the trapezium grille, wide sharp tail lamps, the door shut lines of its four doors.
 * @param spr the painting context
 */
function paintFokuss(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.09));
  hatchCabin(spr, { rear: 0.09, roofFrom: 0.22, roofTo: 0.52, screenTo: 0.66, half: 0.7 },
    spr.roofShade);
  for (const y of [1, wid - 5]) {
    block(len - 7, y, 6, 3, HEAD);
    block(len - 3, y + (y < mid ? 3 : -1), 3, 2, HEAD);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 3, mid - 3, 1, 7, MESH);
  for (const y of [0, wid - 4]) {
    block(0, y, 2, 4, TAIL);
    block(2, y + (y < mid ? 0 : 1), 3, 3, TAIL);
  }
  for (const x of [along(0.34), along(0.5)]) {
    block(x, 1, 1, 2, INK);
    block(x, wid - 3, 1, 2, INK);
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
  block(along(0.74), mid - 4, along(0.12), 9, INK);
  block(along(0.74), mid - 4, along(0.12), 1, SHINE);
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
  ['folks-beetel1200', { paint: paintBeetel, bare: true }],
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
