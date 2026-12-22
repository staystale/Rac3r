// render/rxcarlooks.ts - CAR BATCH 4 (RALLYCROSS)'s bodies from above (newcars5.ts), each its own
// painter, shaded the TS010's way (the planBody plan, SHINE / SHADE along the flanks), as
// newcarlooks5.ts: the RX Supercars' flared arches, roof scoops and tall wings, the Super 1600s'
// flares and roof spoilers, the folkrace cars' battered road bodies.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { isRoadVersion, showsRacePart } from '../roadversions.ts';
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";

/**
 * How far in a road version's body sits between its arches - the flares out only
 * from BODY 5 (a straight-sided road car before).
 * @param spr the painting context
 * @param flare the share with the flares
 * @returns the share
 */
export const flareOf = (spr: SpriteCtx, flare: number): number =>
  (showsRacePart(spr.spec, ',flares,') ? flare : 0);

/**
 * A rallycross hatch's plan, a half width at a share of its length (0 tail, 1 nose), as a share
 * of the sprite's half: the arches flared out over the wheels (an RX car's wide track), the body
 * pulled in between them, a squared tail and a rounded nose.
 * @param share along the car, 0..1
 * @param flare how far in the body sits between the arches, 0..1 of the half
 * @param noseRound how much of the nose rounds off, 0..1
 * @returns the half width, 0..1
 */
export function rxPlan(share: number, flare: number, noseRound: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.05), inside(share, 0.7, 0.9, 0.05));
  const tail = share < 0.03 ? 0.9 + 0.1 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.92 ? Math.sqrt(1 - noseRound * ((share - 0.92) / 0.08) ** 2) : 1;
  return (1 - flare + flare * arch) * tail * nose;
}

/** Where a hatch's glasshouse runs, as shares of the car's length, and its half width. */
export interface Glasshouse { rear: number; roofFrom: number; roofTo: number; screenTo: number;
  half: number }

/**
 * A hatch's glasshouse: the rear glass, the roof (its colour given), the side glass and the
 * windscreen widening to the scuttle; the mirrors (the third colour) at the screen's foot.
 * @param spr the painting context
 * @param house where it runs
 * @param roofCol the roof's colour
 */
export function hatchCabin(spr: SpriteCtx, house: Glasshouse, roofCol: string): void {
  const { mid, third, block, along } = spr;
  const rearFrom = along(house.rear), roofFrom = along(house.roofFrom),
    roofTo = along(house.roofTo), screenTo = along(house.screenTo),
    cabinHalf = Math.round(mid * house.half);
  block(rearFrom, mid - cabinHalf + 1, roofFrom - rearFrom, cabinHalf * 2 - 1, GLASS);
  block(rearFrom + 1, mid - cabinHalf + 3, 1, cabinHalf * 2 - 5, GLASS_HI);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, cabinHalf * 2 + 1, roofCol);
  block(roofFrom, mid - cabinHalf, roofTo - roofFrom, 1, SHINE);
  block(roofFrom, mid + cabinHalf, roofTo - roofFrom, 1, SHADE_SOFT);
  block(roofFrom + 1, mid - cabinHalf - 1, roofTo - roofFrom - 2, 1, GLASS);
  block(roofFrom + 1, mid + cabinHalf + 1, roofTo - roofFrom - 2, 1, GLASS);
  for (let x = roofTo; x < screenTo; x++) {
    const half = Math.round(cabinHalf + (x - roofTo) / Math.max(1, screenTo - roofTo));
    block(x, mid - half, 1, half * 2 + 1, GLASS);
  }
  block(roofTo + 1, mid - cabinHalf + 1, 1, cabinHalf * 2 - 1, GLASS_HI);
  block(screenTo - 2, mid - cabinHalf - 3, 2, 2, third);
  block(screenTo - 2, mid + cabinHalf + 2, 2, 2, third);
}

/**
 * An RX Supercar's rear wing: a deep plane across nearly the whole width at the tailgate's top,
 * its endplates (the third colour on the plane); not once knocked off (spec.noWing).
 * @param spr the painting context
 * @param edgeAt where its leading edge sits, a share of the length
 */
export function rxWing(spr: SpriteCtx, edgeAt: number): void {
  const { spec, widthPx: wid, outline, third, light, block, along } = spr;
  if (spec.noWing || !showsRacePart(spec, ',wing,')) return;
  const from = Math.max(-1, along(edgeAt) - 2);
  block(from + 4, 1, 2, wid - 2, 'rgba(0,0,0,0.25)');
  block(from, -1, 4, wid + 2, outline);
  block(from + 1, 0, 2, wid, third);
  block(from, -1, 1, wid + 2, light);
  for (const y of [-2, wid]) block(from - 1, y, 6, 2, INK);
}

/**
 * The roof's air scoop, centred, just behind the windscreen.
 * @param spr the painting context
 * @param frontAt its front, a share of the length
 * @param halfPx its half width, px
 */
export function roofScoop(spr: SpriteCtx, frontAt: number, halfPx: number): void {
  if (!showsRacePart(spr.spec, ',scoop,', ',vents,')) return;
  const { mid, outline, block, along } = spr;
  const front = along(frontAt);
  block(front - 6, mid - halfPx, 6, halfPx * 2 + 1, outline);
  block(front - 5, mid - halfPx + 1, 4, halfPx * 2 - 1, INK);
  block(front - 1, mid - halfPx + 1, 1, halfPx * 2 - 1, MESH);
}

/**
 * The flared arches' edges along both sides (the second colour: bolted-on composite flares) and
 * the side skirts between them.
 * @param spr the painting context
 */
export function rxFlares(spr: SpriteCtx): void {
  if (!showsRacePart(spr.spec, ',flares,')) return;
  const { widthPx: wid, trim, block, along } = spr;
  for (const [from, until] of [[0.09, 0.29], [0.71, 0.89]]) {
    block(along(from), 0, along(until - from), 1, trim);
    block(along(from), wid - 1, along(until - from), 1, trim);
  }
  block(along(0.3), 2, along(0.4), 1, trim);
  block(along(0.3), wid - 3, along(0.4), 1, trim);
}

/**
 * ORDI ESS1 RX KWATTRO (Audi S1 EKS RX quattro, World RX 2014-17): the A1 three-door on huge
 * flared arches, the single-frame grille wide across the nose with the four rings, the A1's roof
 * arch in the third colour over the rear pillars, the roof scoop, the tall wing at the tailgate.
 * @param spr the painting context
 */
function paintS1rx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.35));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.16, roofTo: 0.55, screenTo: 0.66, half: 0.7 },
    spr.roof2);
  // the A1's roof arch over the rear pillars
  block(along(0.14), 2, along(0.08), wid - 4, third);
  roofScoop(spr, 0.53, 3);
  // the bonnet's vents, the single-frame grille, the slim lamps swept back
  for (const y of [mid - 6, mid + 4]) block(along(0.74), y, along(0.08), 2, INK);
  block(len - 3, mid - 7, 3, 15, MESH);
  for (let i = -3; i <= 3; i += 2) block(len - 2, mid + i * 1.5, 1, 1, CHR);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  rxWing(spr, 0.05);
}

/**
 * CITRONE DEEESS3 RX (Citroen DS3 RX Supercar): the DS3's floating roof (the second colour from
 * the rear glass to the screen), its shark-fin B-pillars in chrome, the vertical LED strips at the
 * nose's corners, the deep splitter, the roof scoop and the wing.
 * @param spr the painting context
 */
function paintDs3rx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.11), 0.5));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.15, roofTo: 0.56, screenTo: 0.67, half: 0.72 },
    trim);
  const cabinHalf = Math.round(mid * 0.72);
  // the shark fins rising from the sills to the roof
  for (const y of [mid - cabinHalf - 2, mid + cabinHalf + 1]) block(along(0.4), y, 3, 2, CHR);
  roofScoop(spr, 0.54, 3);
  // the double chevron, the LED strips, the splitter
  block(len - 3, mid - 6, 2, 13, MESH);
  block(len - 2, mid - 3, 1, 7, CHR);
  for (const y of [1, wid - 2]) block(len - 6, y, 4, 1, HEAD);
  block(len - 1, 0, 1, wid, INK);
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
  rxWing(spr, 0.04);
}

/**
 * VOLVOH SEE30 RX (Volvo C30 RX, Frode Holte's Supercar): the C30's frameless glass tailgate
 * running down to the tail between its tall shoulder lamps, the long roof, the grille's diagonal
 * bar, the wing riding high over the glass, the second colour's stripes over the bonnet.
 * @param spr the painting context
 */
function paintC30rx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.09), 0.4));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.01, roofFrom: 0.17, roofTo: 0.55, screenTo: 0.66, half: 0.72 },
    spr.roof2);
  // the glass tailgate framed in black, the tall lamps either side of it
  block(0, mid - Math.round(mid * 0.72), 1, Math.round(mid * 0.72) * 2 + 1, INK);
  for (const y of [1, wid - 4]) block(0, y, along(0.07), 3, TAIL);
  // the stripes over the bonnet and roof
  if (!isRoadVersion(spr.spec.id)) {
    for (const y of [mid - 3, mid + 2]) block(along(0.67), y, along(0.3), 2, trim);
  }
  // the grille with its diagonal bar, the lamps
  block(len - 3, mid - 6, 2, 13, MESH);
  for (let i = 0; i < 5; i++) block(len - 3 + (i % 2), mid - 2 + i, 1, 1, CHR);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  rxWing(spr, 0.07);
}

/**
 * OLSBUGS RX LITE (the Olsbergs MSE RX Lites / RX2 car): a spaceframe under a composite
 * three-door body - the long low bonnet, the big roof scoop, the bolted flares, the tall wing,
 * the bare black splitter and diffuser.
 * @param spr the painting context
 */
function paintRxlite(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), 0.12, 0.45));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.15, roofTo: 0.52, screenTo: 0.63, half: 0.68 },
    spr.roof2);
  roofScoop(spr, 0.5, 4);
  // the number board on the bonnet, its louvres
  block(along(0.7), mid - 5, along(0.12), 11, third);
  for (const y of [3, wid - 5]) block(along(0.7), y, along(0.16), 2, INK);
  block(len - 2, mid - 5, 2, 11, MESH);
  for (const y of [2, wid - 5]) block(len - 3, y, 2, 3, HEAD);
  block(len - 1, -1, 1, wid + 2, INK);
  block(0, 1, 1, wid - 2, INK);
  for (const y of [2, wid - 5]) block(1, y, 2, 3, TAIL);
  rxWing(spr, 0.06);
}

/**
 * CITRONE SEE2 S1600 (Citroen C2 Super 1600): the short three-door on its S1600 flares, the C2's
 * split tailgate (its shut line across the rear glass), the roof spoiler over it, the double
 * chevron in the grille, the big round lamps of the C2's face.
 * @param spr the painting context
 */
function paintC2s16(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, outline, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.55));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.15, roofTo: 0.58, screenTo: 0.7, half: 0.72 },
    spr.roof2);
  // the split tailgate's shut line, the roof spoiler (not once knocked off)
  block(along(0.09), mid - Math.round(mid * 0.72), 1, Math.round(mid * 0.72) * 2 + 1, INK);
  if (!spr.spec.noWing && showsRacePart(spr.spec, ',lip,')) {
    block(along(0.13), 1, 3, wid - 2, outline);
    block(along(0.13) + 1, 2, 1, wid - 4, third);
  }
  // the chevrons, the lamps, the black bumpers' corners
  block(len - 3, mid - 5, 2, 11, MESH);
  for (let i = -2; i <= 2; i++) block(len - 2 - Math.abs(i) * 0.5, mid + i, 1, 1, CHR);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * LARDER KALINA S1600 (Lada Kalina Super 1600): the Kalina hatch's rounded body on its S1600
 * flares, the chrome "boat" badge on the grille bar between the swept lamps, the short tailgate
 * with its roof spoiler, the round tail lamps.
 * @param spr the painting context
 */
function paintKalina(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, outline, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.6));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.14, roofTo: 0.56, screenTo: 0.68, half: 0.72 },
    spr.roof2);
  if (!spr.spec.noWing && showsRacePart(spr.spec, ',lip,')) {
    block(along(0.12), 1, 3, wid - 2, outline);
    block(along(0.12) + 1, 2, 1, wid - 4, third);
  }
  // the grille bar with the boat badge, the swept lamps, the round tail lamps
  block(len - 2, mid - 5, 1, 11, MESH);
  block(len - 3, mid - 1, 2, 3, CHR);
  for (const y of [2, wid - 7]) block(len - 4, y, 3, 5, HEAD);
  for (const y of [2, wid - 5]) block(0, y, 2, 3, TAIL);
}

/**
 * FYAT PUNTOH S1600 (Fiat Punto Super 1600, the second Punto): the three-door on its S1600
 * flares, the tall lamps either side of the slim grille and the round badge, the tail lamps
 * standing up the rear pillars, the roof spoiler, the stripe over the bonnet (the third colour).
 * @param spr the painting context
 */
function paintPuntos16(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, outline, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.5));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.15, roofTo: 0.57, screenTo: 0.69, half: 0.7 },
    spr.roof2);
  if (!spr.spec.noWing && showsRacePart(spr.spec, ',lip,')) {
    block(along(0.13), 1, 3, wid - 2, outline);
    block(along(0.13) + 1, 2, 1, wid - 4, third);
  }
  if (!isRoadVersion(spr.spec.id)) block(along(0.7), mid - 2, along(0.28), 5, third);
  // the slim grille and its badge, the tall lamps, the pillar tail lamps
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 2, mid, 1, 1, CHR);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  for (const y of [0, wid - 2]) block(1, y, along(0.12), 2, TAIL);
}

/**
 * A folkrace saloon or hatch's plan, a half width at a share of its length (0 tail, 1 nose): the
 * road car's slab sides, its square corners softened by the given share, no flares (a folkrace
 * car runs its road body).
 * @param share along the car, 0..1
 * @param corner how far the corners round off, 0..1 of the length at each end
 * @returns the half width, 0..1
 */
export function folkPlan(share: number, corner: number): number {
  const tail = share < corner ? 0.9 + 0.1 * Math.sqrt(share / corner) : 1;
  const nose = share > 1 - corner ? 0.9 + 0.1 * Math.sqrt((1 - share) / corner) : 1;
  return 0.97 * tail * nose;
}

/**
 * A folkrace car's cage and nets seen through the glass, and its roof number board (the third
 * colour): the side windows out (the nets in their place), the roof plate.
 * @param spr the painting context
 * @param roofFrom the roof's back, a share of the length
 * @param roofTo the roof's front, a share of the length
 */
function folkRoof(spr: SpriteCtx, roofFrom: number, roofTo: number): void {
  const { mid, third, block, along } = spr;
  if (!showsRacePart(spr.spec, ',cage,')) {
    // (the road car: its bumpers on, no cage or board)
    block(spr.lengthPx - 1, 1, 1, spr.widthPx - 2, INK);
    block(0, 1, 1, spr.widthPx - 2, INK);
    return;
  }
  const from = along(roofFrom), until = along(roofTo), cabinHalf = Math.round(mid * 0.74);
  for (const y of [mid - cabinHalf - 1, mid + cabinHalf + 1]) {
    for (let x = from + 1; x < until - 1; x += 2) block(x, y, 1, 1, INK);
  }
  block(Math.round((from + until) / 2) - 4, mid - 4, 8, 9, third);
  block(Math.round((from + until) / 2) - 4, mid - 4, 8, 1, SHINE);
}

/**
 * VOLVOH 240 FOLKRACE (a Volvo 240 saloon run as a Swedish folkrace car): the long slab-sided
 * saloon, the flat bonnet with its big upright grille and square lamps, the long boot, its
 * bumpers off (the rules), one door in another colour (a scrapyard spare), the roof number board.
 * @param spr the painting context
 */
function paintFolk240(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.02));
  // (the roof in the body's colour: the second colour is the spare panel's)
  hatchCabin(spr, { rear: 0.22, roofFrom: 0.3, roofTo: 0.6, screenTo: 0.67, half: 0.74 },
    spr.roofShade);
  folkRoof(spr, 0.3, 0.6);
  // the spare door, the boot's shut line, the bonnet's
  block(along(0.48), wid - 2, along(0.14), 2, trim);
  block(along(0.2), 3, 1, wid - 6, INK);
  block(along(0.68), 3, 1, wid - 6, INK);
  // the upright grille between the square lamps, the tall tail lamps
  block(len - 2, mid - 6, 1, 13, MESH);
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * SARB 900 FOLKRACE (a classic Saab 900 three-door run as a folkrace car): the long sloping nose,
 * the deep wraparound windscreen, the fastback hatch sloping to the short tail, the bumpers
 * off, the bonnet hinged at the front (its shut line low on the wings), the roof board.
 * @param spr the painting context
 */
function paintFolk900(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.05));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.24, roofTo: 0.55, screenTo: 0.68, half: 0.72 },
    spr.roofShade);
  folkRoof(spr, 0.24, 0.55);
  // the clamshell bonnet's shut lines low on the wings, the second colour's tape on its edges
  for (const y of [1, wid - 2]) block(along(0.68), y, along(0.3), 1, INK);
  block(along(0.8), mid - 1, along(0.17), 3, trim);
  // the slim grille, the lamps, the tail
  block(len - 2, mid - 5, 1, 11, MESH);
  for (const y of [2, wid - 6]) block(len - 3, y, 2, 4, HEAD);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * VOLVOH 740 FOLKRACE (a Volvo 740 saloon run as a folkrace car): the 740's flatter, wedge-edged
 * saloon - the short sloping nose with its wide flat lamps, the high square boot, the bumpers
 * off, the bonnet in the second colour (a spare), the roof board.
 * @param spr the painting context
 */
function paintFolk740(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.015));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.28, roofTo: 0.6, screenTo: 0.68, half: 0.76 },
    spr.roofShade);
  folkRoof(spr, 0.28, 0.6);
  // the spare bonnet, the boot's shut line
  block(along(0.7), 3, along(0.26), wid - 6, trim);
  block(along(0.18), 3, 1, wid - 6, INK);
  // the wide flat lamps either side of the grille, the full-width tail lamps
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 7]) block(len - 2, y, 2, 6, HEAD);
  block(0, 1, 2, wid - 2, TAIL);
  block(0, mid - 3, 2, 7, INK);
}

/** Batch 4's bodies by id (render/carlooks.ts LOOKS takes them). */
export const RX_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['ordi-s1rx', { paint: paintS1rx, bare: true }],
  ['citrone-ds3rx', { paint: paintDs3rx, bare: true }],
  ['volvoh-c30rx', { paint: paintC30rx, bare: true }],
  ['olsbugs-rxlite', { paint: paintRxlite, bare: true }],
  ['citrone-c2s16', { paint: paintC2s16, bare: true }],
  ['larder-kalina', { paint: paintKalina, bare: true }],
  ['fyat-puntos16', { paint: paintPuntos16, bare: true }],
  ['volvoh-240folk', { paint: paintFolk240, bare: true }],
  ['sarb-900folk', { paint: paintFolk900, bare: true }],
  ['volvoh-740folk', { paint: paintFolk740, bare: true }],
];
