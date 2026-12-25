// render/newcarlooks34.ts - CAR BATCH 19 CHUNK 7's bodies from above (newcars34.ts, roadrows34.ts):
// the road twins of the new 2.0 kit cars and Group B cars, each its own painter in the original
// pixel style, built from the earlier batches' helpers (render/newcarlooks.ts planBody;
// render/rxcarlooks.ts rxPlan, hatchCabin and the RX kit; render/rxcarlooks.ts flares). The
// two kit-car hatches differ by their lamps and tails (the Ibiza's slim angular lamps and strip
// tail lamp, the Escort's long wrapped lamps and big roof spoiler); the Group B cars are wide
// by design, so their arches are flared at every level and the wing, scoop and louvres come by
// level: the Delta S4's wedge with two big square lamps and the engine cover's louvres, the 205
// T16's small hatch with the fat rear hips and the bonnet stripes, the 6R4's boxy Metro with the
// rear intakes on its flanks and the louvred bonnet, the BX 4TC's long nose and tall tail lamps.
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, inside, planBody } from './newcarlooks.ts';
import { SHADE_SOFT, SHINE } from './newcarlooks2.ts';
import { flareOf, hatchCabin, roofScoop, rxFlares, rxPlan, rxWing } from './rxcarlooks.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * A Group B car's plan, a half width at a share of its length (0 tail, 1 nose): flared over the
 * arches at every level (a homologation special is wide as built), the hips wider than the
 * front wings by `hips`, the nose rounded off.
 * @param share along the car, 0..1
 * @param flare how far in the body sits between the arches, 0..1 of the half
 * @param hips how much wider the rear arches stand than the front ones, 0..1
 * @returns the half width, 0..1
 */
function wedgePlan(share: number, flare: number, hips: number): number {
  const rear = inside(share, 0.05, 0.34, 0.04), front = inside(share, 0.7, 0.92, 0.04);
  const arch = Math.max(rear, front * (1 - hips));
  const tail = share < 0.03 ? 0.9 + 0.1 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.93 ? Math.sqrt(1 - 0.4 * ((share - 0.93) / 0.07) ** 2) : 1;
  return (1 - flare + flare * arch) * tail * nose;
}

/**
 * The Escort's egg-shaped plan, a half width at a share of its length (0 tail, 1 nose): the
 * nose and the tail both round off over a long run, the arches flared out by `flare`.
 * @param share along the car, 0..1
 * @param flare how far in the body sits between the arches, 0..1 of the half
 * @returns the half width, 0..1
 */
function eggPlan(share: number, flare: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.05), inside(share, 0.68, 0.9, 0.05));
  const tail = share < 0.16 ? 0.78 + 0.22 * Math.sqrt(share / 0.16) : 1;
  const nose = share > 0.7 ? 0.62 + 0.38 * Math.sqrt((1 - share) / 0.3) : 1;
  return (1 - flare + flare * arch) * tail * nose;
}

/**
 * SEAT IBEEFA CUPRA (Seat Ibiza 6K, and its Kit Car): the angular three-door with the slim wide
 * headlamps swept into the corners, the thin grille bar between them, the crease down the bonnet,
 * the roof's lip spoiler and one long strip of tail lamp across the tailgate; the wide-arched
 * kit (flares, scoop, wing) by level.
 * @param spr the painting context
 */
function paintIbiza6k(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.12));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.15, roofTo: 0.53, screenTo: 0.67, half: 0.68 },
    spr.roofShade);
  for (const y of [1, wid - 3]) block(len - 8, y, 7, 2, HEAD);
  block(len - 3, mid - 6, 2, 13, INK);
  block(len - 3, mid - 1, 2, 3, CHR);
  block(len - 1, 3, 1, wid - 6, MESH);
  block(along(0.74), mid, along(0.2), 1, SHADE_SOFT);
  block(along(0.04), 2, 1, wid - 4, INK);
  block(0, 2, 2, wid - 4, TAIL);
  roofScoop(spr, 0.54, 3);
  rxWing(spr, 0.05);
}

/**
 * FJORD ESCOURT RS2000 16V (Ford Escort V / VI RS2000, and its Kit Car): the smooth rounded
 * hatch, the long wrapped headlamps running back round the corners, the thin black grille slot
 * with its blue oval, the big roof spoiler at the tail, the wrapped tail lamps.
 * @param spr the painting context
 */
function paintEscortZ(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * eggPlan(x / (len - 1), Math.max(0.04, flareOf(spr, 0.1))));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.19, roofTo: 0.52, screenTo: 0.68, half: 0.66 },
    spr.roofShade);
  for (const y of [1, wid - 4]) {
    block(len - 9, y, 8, 3, HEAD);
    block(len - 5, y + (y < mid ? 3 : -1), 4, 1, HEAD);
  }
  block(len - 3, mid - 4, 2, 9, INK);
  block(len - 3, mid - 1, 2, 3, trim);
  block(len - 1, 4, 1, wid - 8, MESH);
  block(along(0.04), 1, 3, wid - 2, INK);
  block(along(0.04), 1, 1, wid - 2, SHINE);
  for (const y of [0, wid - 4]) {
    block(0, y, 2, 4, TAIL);
    block(2, y + (y < mid ? 0 : 3), 3, 1, TAIL);
  }
  roofScoop(spr, 0.54, 3);
  rxWing(spr, 0.06);
}

/**
 * LUNCHIA DELTA S4 STRADALE (Lancia Delta S4): the low wedge with huge flared arches, the two big
 * square headlamps either side of a wide mesh grille, the cabin pushed forward, the louvred
 * engine cover behind it with its centre duct in the second colour, the slots in the flanks and
 * the tall twin-plane wing on end plates.
 * @param spr the painting context
 */
function paintDeltaS4(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, outline, paint, block, along } = spr;
  planBody(spr, (x) => mid * wedgePlan(x / (len - 1), 0.12, 0.2));
  hatchCabin(spr, { rear: 0.27, roofFrom: 0.36, roofTo: 0.5, screenTo: 0.66, half: 0.62 },
    spr.roofShade);
  for (let x = along(0.07); x < along(0.25); x += 2) block(x, mid - 6, 1, 13, INK);
  block(along(0.07), mid - 1, along(0.18), 3, trim);
  for (const y of [3, wid - 4]) block(along(0.3), y, along(0.12), 1, INK);
  for (const y of [1, wid - 6]) block(len - 7, y, 6, 5, HEAD);
  block(len - 3, 8, 2, wid - 16, MESH);
  block(len - 1, 4, 1, wid - 8, INK);
  block(0, 1, 6, wid - 2, outline);
  block(1, 2, 4, wid - 4, paint);
  block(1, 2, 4, 1, SHINE);
  block(3, 2, 1, wid - 4, trim);
  for (const y of [0, wid - 2]) block(0, y, 7, 2, INK);
  rxFlares(spr);
  roofScoop(spr, 0.4, 3);
  rxWing(spr, 0.1);
}

/**
 * PUGOAT 205 TURBO 16 (Peugeot 205 T16): the 205's small hatch on fat flared hips, the cabin
 * forward and the rear clamshell with its vented louvres, the two stripes (the second colour)
 * down the bonnet, the narrow wrapped lamps, the wing on its stands.
 * @param spr the painting context
 */
function paintT16(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * wedgePlan(x / (len - 1), 0.11, 0.45));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.3, roofTo: 0.52, screenTo: 0.66, half: 0.64 },
    spr.roofShade);
  for (let x = along(0.04); x < along(0.18); x += 2) block(x, 4, 1, wid - 8, INK);
  for (const y of [mid - 4, mid + 3]) block(along(0.7), y, along(0.26), 1, trim);
  for (const y of [1, wid - 4]) {
    block(len - 6, y, 5, 3, HEAD);
    block(len - 3, y + (y < mid ? 2 : -1), 3, 1, HEAD);
  }
  block(len - 3, mid - 5, 2, 11, INK);
  block(len - 1, 3, 1, wid - 6, MESH);
  for (const y of [1, wid - 3]) block(0, y, 2, 2, TAIL);
  block(along(0.2), mid - 2, 1, 5, SHADE_SOFT);
  rxFlares(spr);
  roofScoop(spr, 0.4, 2);
  rxWing(spr, 0.07);
}

/**
 * EM-GEE METROW 6R4 (MG Metro 6R4): the Metro's boxy hatch on huge arches, the louvred bonnet,
 * the two round lamps, the big intakes either side behind the doors (the rear-mounted V6's
 * breathing), the short cabin, the broad wing.
 * @param spr the painting context
 */
function paint6r4(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * wedgePlan(x / (len - 1), 0.12, 0.1));
  hatchCabin(spr, { rear: 0.18, roofFrom: 0.26, roofTo: 0.54, screenTo: 0.68, half: 0.6 },
    spr.roofShade);
  for (const y of [1, wid - 5]) block(along(0.2), y, along(0.12), 4, INK);
  for (const y of [1, wid - 3]) block(along(0.2), y, 1, 2, SHINE);
  for (let x = along(0.72); x < along(0.9); x += 2) block(x, mid - 5, 1, 11, INK);
  for (const y of [2, wid - 6]) block(len - 5, y, 4, 4, HEAD);
  block(len - 2, mid - 4, 2, 9, MESH);
  block(along(0.06), 2, 1, wid - 4, trim);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  rxFlares(spr);
  roofScoop(spr, 0.56, 3);
  rxWing(spr, 0.08);
}

/**
 * CITRONE BEE-EX 4TC (Citroen BX 4TC): the long-nosed wedge hatch, the bonnet's raised vent
 * over the turbo four set ahead of the axle, the wide low grille with its cooler and the small
 * rectangular lamps, the tall wrapped tail lamps either side of the sloping tailgate, the
 * plastic flares in the second colour.
 * @param spr the painting context
 */
function paintBx4tc(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * wedgePlan(x / (len - 1), 0.08, 0));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.13, roofTo: 0.44, screenTo: 0.58, half: 0.66 },
    spr.roofShade);
  block(along(0.7), mid - 3, along(0.1), 7, INK);
  block(along(0.7), mid - 3, along(0.1), 1, SHINE);
  for (const y of [mid - 6, mid + 6]) block(along(0.62), y, along(0.3), 1, SHADE_SOFT);
  for (const y of [1, wid - 4]) block(len - 7, y, 6, 3, HEAD);
  block(len - 3, 5, 3, wid - 10, MESH);
  block(len - 3, mid - 1, 3, 3, CHR);
  for (const y of [0, wid - 4]) block(0, y, 3, 4, TAIL);
  block(along(0.04), 2, 1, wid - 4, INK);
  for (const y of [1, wid - 2]) block(along(0.06), y, along(0.22), 1, trim);
  rxFlares(spr);
  roofScoop(spr, 0.46, 3);
  rxWing(spr, 0.04);
}

/** Batch 19 chunk 7's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH19C_LOOKS: Look[] = [
  ['seat-ibiza6k', { paint: paintIbiza6k, bare: true }],
  ['escourt-rs2000z', { paint: paintEscortZ, bare: true }],
  ['delta-s4', { paint: paintDeltaS4, bare: true }],
  ['pugoat-205t16', { paint: paintT16, bare: true }],
  ['emgee-6r4', { paint: paint6r4, bare: true }],
  ['citrone-bx4tc', { paint: paintBx4tc, bare: true }],
];
