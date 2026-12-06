// render/newcarlooks7.ts - CAR BATCH 6's bodies from above (newcars7.ts), each its own painter,
// shaded the TS010's way (the planBody plan) as render/beginnerlooks.ts: the saloons' and the
// estates' glasshouses, the sports cars, the Atom's bare frame, the lorry's cab and the bus.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, STEEL, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { scanyahCab, scanyahChassis, scanyahPlan } from "./newcarlooks3.ts";
import { hatchCabin } from "./rxcarlooks.ts";
import { SPRITE_PPM } from "./shared.ts";

/**
 * A saloon's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the tail rounding off, the body full between the arches, the nose narrowing to
 * its corners by `nose` (0 square .. 1 pointed).
 * @param share along the car, 0..1
 * @param nose how much the nose narrows over its last tenth, 0..1
 * @param tail the share of the length the tail rounds over
 * @returns the half width, 0..1
 */
function saloonPlan(share: number, nose: number, tail: number): number {
  const tailed = share < tail ? 0.78 + 0.22 * Math.sqrt(share / tail) : 1;
  const noseAt = (share - 0.88) / 0.12;
  const nosed = noseAt > 0 ? 1 - nose * noseAt * noseAt : 1;
  const arch = Math.max(inside(share, 0.08, 0.3, 0.06), inside(share, 0.66, 0.9, 0.06));
  const waist = 0.97 + 0.03 * arch;
  return tailed * nosed * waist;
}

/**
 * VAXHAUL CAVALEER GSi (Vauxhall Cavalier Mk3): the wedge saloon - the long boot, the glasshouse
 * set back, the long flat bonnet to the narrow nose with its slim black grille (the second
 * colour) and flush lamps, the GSi's small boot-lid lip, the wide tail lamps with the black
 * panel between.
 * @param spr the painting context
 */
function paintCavaleer(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.2, 0.05));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.28, roofTo: 0.55, screenTo: 0.67, half: 0.72 },
    spr.roofShade);
  // the boot lid's shut line and its lip, the bonnet's centre crease
  block(along(0.19), 3, 1, wid - 6, INK);
  block(1, 3, 2, wid - 6, SHINE);
  block(along(0.68), mid, along(0.2), 1, SHADE_SOFT);
  // the slim grille, the flush lamps, the sills
  block(len - 2, mid - 5, 2, 11, trim);
  block(len - 1, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  block(along(0.3), 0, along(0.34), 1, trim);
  block(along(0.3), wid - 1, along(0.34), 1, trim);
  // the tail lamps and the black panel between them
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
  block(0, 6, 1, wid - 12, INK);
}


/**
 * FJORD MONDAYO 2.0 (Ford Mondeo Mk1): the rounded four-door saloon - the soft sloping bonnet
 * with the oval grille between the swept-back lamps, the grey bumper strips at both ends (the
 * second colour), the high short boot with its black lamp panel.
 * @param spr the painting context
 */
function paintMondayo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.3, 0.09));
  hatchCabin(spr, { rear: 0.18, roofFrom: 0.26, roofTo: 0.54, screenTo: 0.66, half: 0.72 },
    spr.roofShade);
  block(along(0.17), 3, 1, wid - 6, INK);
  // the bonnet's creases over the wings, the oval grille, the swept lamps
  for (const y of [5, wid - 6]) block(along(0.68), y, along(0.2), 1, SHINE);
  block(len - 2, mid - 4, 2, 9, INK);
  block(len - 2, mid - 2, 1, 5, CHR);
  for (const y of [1, wid - 6]) block(len - 5, y, 5, 5, HEAD);
  // the bumper strips, the tail lamps wrapping the corners
  block(len - 1, 3, 1, wid - 6, trim);
  block(0, 3, 1, wid - 6, trim);
  for (const y of [1, wid - 5]) block(1, y, 3, 4, TAIL);
  block(1, 6, 1, wid - 12, INK);
}


/**
 * TOYOTER EM-ARR-TOO 1.6 (Toyota MR2 Mk1): the little mid-engined wedge - the low pointed nose
 * with its two pop-up lamps (shown lit and raised), the cabin forward, the long engine cover
 * behind the seats with its louvres and the rear glass over it, the sharp tail with the thin
 * lamp bar; the black sill band (the second colour).
 * @param spr the painting context
 */
function paintEmarrtoo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.34, 0.05));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.3, roofTo: 0.52, screenTo: 0.66, half: 0.7 },
    spr.roofShade);
  // the engine cover's louvres behind the glass, the sills
  for (let x = 2; x < along(0.17); x += 2) block(x, mid - 5, 1, 11, SHADE_SOFT);
  for (const y of [0, wid - 1]) block(along(0.3), y, along(0.34), 1, trim);
  // the pop-up lamps up, the slim grille, the bonnet's centre crease
  for (const y of [2, wid - 6]) {
    block(len - 6, y, 3, 4, INK);
    block(len - 5, y + 1, 1, 2, HEAD);
  }
  block(len - 1, mid - 4, 1, 9, MESH);
  block(along(0.68), mid, along(0.2), 1, SHADE_SOFT);
  // the tail's lamp bar
  block(0, 2, 2, wid - 4, TAIL);
  block(0, mid - 4, 2, 9, INK);
}


/**
 * AERIAL ATOMM 3 (Ariel Atom 3): no body at all - the red steel tube spaceframe seen from above:
 * the two side rails and the cross tubes, the flat floor between them, the two bucket seats and
 * the driver, the roll hoop over them, the K20A engine bare behind them with its intake and the
 * exhaust running back, the radiator ducts and the bare lamps on the nose; the wishbones reach out
 * to the wheels.
 * @param spr the painting context
 */
function paintAtomm(spr: SpriteCtx): void {
  const { spec, lengthPx: len, mid, paint, outline, light, third, block,
    along } = spr;
  const axF = Math.round(len / 2 + spec.lf * SPRITE_PPM),
    axR = Math.round(len / 2 - spec.lr * SPRITE_PPM);
  const rail = Math.round(mid * 0.5), nose = Math.round(mid * 0.3);
  // the floor between the rails, the side rails (tapering to the nose), the cross tubes
  block(2, mid - rail, along(0.78), rail * 2 + 1, '#1c1e24');
  for (let x = 1; x < len - 2; x++) {
    const share = x / (len - 1);
    const half = share < 0.72 ? rail : Math.round(rail - (rail - nose) * (share - 0.72) / 0.28);
    for (const y of [mid - half, mid + half]) {
      block(x, y, 1, 2, outline);
      block(x, y, 1, 1, paint);
    }
  }
  for (const share of [0.04, 0.3, 0.52, 0.72]) {
    const half = share < 0.72 ? rail : nose;
    block(along(share), mid - half, 1, half * 2 + 2, paint);
  }
  // the wishbones out to the wheels
  for (const axle of [axF, axR]) {
    block(axle - 3, 1, 1, mid - rail - 1, STEEL);
    block(axle + 3, 1, 1, mid - rail - 1, STEEL);
    block(axle - 3, mid + rail + 1, 1, mid - rail - 1, STEEL);
    block(axle + 3, mid + rail + 1, 1, mid - rail - 1, STEEL);
  }
  // the engine and its intake bare behind the seats, the exhaust down the right to the tail
  block(along(0.1), mid - 5, along(0.2), 11, STEEL);
  block(along(0.12), mid - 4, along(0.12), 4, MESH);
  block(along(0.13), mid + 1, along(0.1), 4, third);
  block(0, mid + 4, along(0.3), 2, CHR);
  // the seats and the driver's helmet, the roll hoop behind them
  for (const y of [mid - rail + 1, mid + 1]) block(along(0.36), y, along(0.16), rail - 1, INK);
  block(along(0.42), mid + 2, 3, 3, '#e4c23a');
  block(along(0.31), mid - rail - 1, 2, rail * 2 + 3, STEEL);
  block(along(0.31), mid - rail - 1, 1, rail * 2 + 3, light);
  // the little screen and wheel, the radiator ducts and the bare lamps on the nose
  block(along(0.58), mid - rail, 2, rail * 2 + 1, GLASS_HI);
  block(along(0.8), mid - nose + 1, along(0.12), nose * 2 - 1, MESH);
  for (const y of [mid - nose - 2, mid + nose + 1]) block(len - 3, y, 3, 3, HEAD);
  block(0, mid - 2, 1, 5, TAIL);
}


/**
 * VOLVOH FH 460 (a Volvo FH 4x2 tractor unit): the Globetrotter cab-over cab with its roof
 * spoiler and sun visor, the chassis behind with the fifth wheel waiting for a trailer, the twin
 * rear wheels' mudguards, the tanks - the Scanyah's chassis and cab drawing in Volvo's blue with
 * the FH's own broad lamp clusters and the lit iron-mark grille.
 * @param spr the painting context
 */
function paintFh(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block } = spr;
  planBody(spr, (x) => mid * scanyahPlan(x / (len - 1)));
  scanyahChassis(spr);
  scanyahCab(spr);
  // the FH's lamp clusters at the cab's corners, the grille's bar
  for (const y of [1, wid - 5]) block(len - 2, y, 2, 4, HEAD);
  block(len - 1, mid - 3, 1, 7, CHR);
  for (const y of [mid - 5, mid + 3]) block(0, y, 1, 2, TAIL);
  block(-1, 2, 1, wid - 4, INK);
}


/**
 * VOLVOH 850 T-5 ARR ESTATE (Volvo 850 T-5R wagon): the square estate - the roof running on to
 * the upright tailgate, the glass wrapping the tail's corners, the flat bonnet to the wide
 * grille with its diagonal bar, the broad tail lamps down the pillars, the roof rails (the
 * second colour).
 * @param spr the painting context
 */
function paintV850(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.12, 0.03));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.1, roofTo: 0.6, screenTo: 0.7, half: 0.74 },
    spr.roofShade);
  // the roof rails, the tailgate's shut line, the bonnet's centre crease
  for (const y of [mid - 6, mid + 6]) block(along(0.12), y, along(0.46), 1, trim);
  block(along(0.07), 3, 1, wid - 6, INK);
  block(along(0.72), mid, along(0.18), 1, SHADE_SOFT);
  // the grille with its diagonal bar, the lamps
  block(len - 2, mid - 5, 2, 11, MESH);
  block(len - 1, mid - 3, 1, 7, CHR);
  for (const y of [1, wid - 6]) block(len - 5, y, 4, 5, HEAD);
  // the tail lamps down the pillars
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
}


/**
 * PUGOAT 406 ESTATE 2.0 (Peugeot 406 Break): the long smooth estate - the nose's swept-back
 * lamps running into the wings with the slim grille and its badge between, the long roof with
 * its rails (the second colour) down to the near-upright tailgate, the rear glass wrapping into
 * the tall tail lamps.
 * @param spr the painting context
 */
function paintP406(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.28, 0.04));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.11, roofTo: 0.58, screenTo: 0.69, half: 0.72 },
    spr.roofShade);
  for (const y of [mid - 6, mid + 6]) block(along(0.13), y, along(0.43), 1, trim);
  block(along(0.08), 3, 1, wid - 6, INK);
  // the swept lamps into the wings, the slim grille and its badge
  for (const y of [1, wid - 6]) block(len - 6, y, 6, 5, HEAD);
  block(len - 2, mid - 4, 2, 9, trim);
  block(len - 1, mid, 1, 1, CHR);
  block(along(0.7), mid, along(0.2), 1, SHADE_SOFT);
  // the tall tail lamps
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
}


/**
 * DARCIA LOGGAN MCV 1.6 (Dacia Logan MCV): the plain tall estate - the long, flat roof (with its
 * rails, the second colour) running back over the near-vertical tailgate, the two-bar grille and
 * the squarish lamps, the plain flat bonnet, the small tail lamps in the corners.
 * @param spr the painting context
 */
function paintLoggan(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.1, 0.03));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.1, roofTo: 0.6, screenTo: 0.7, half: 0.76 },
    spr.roofShade);
  for (const y of [mid - 6, mid + 6]) block(along(0.12), y, along(0.46), 1, trim);
  block(along(0.07), 3, 1, wid - 6, INK);
  block(len - 2, mid - 5, 2, 11, trim);
  block(len - 1, mid - 3, 1, 7, CHR);
  for (const y of [1, wid - 6]) block(len - 4, y, 4, 5, HEAD);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
}


/**
 * NISSUN JOOK 1.6 (Nissan Juke F15): the bulbous crossover - the fat wings humped over the
 * wheels with their black arch cladding (the second colour), the small coupe-like glasshouse
 * pulled in tight, the bonnet's round driving lamps on the wings' crowns beside the slim
 * headlamps, the short tail with the boomerang lamps.
 * @param spr the painting context
 */
function paintJook(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * saloonPlan(x / (len - 1), 0.1, 0.07));
  for (const [from, until] of [[0.07, 0.3], [0.68, 0.92]]) {
    block(along(from), 0, along(until - from), 2, trim);
    block(along(from), wid - 2, along(until - from), 2, trim);
  }
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.16, roofTo: 0.5, screenTo: 0.64, half: 0.62 },
    spr.roofShade);
  // the wings' crowns with the round lamps, the bonnet's centre crease
  for (const y of [3, wid - 6]) {
    block(along(0.72), y, 3, 3, SHINE);
    block(len - 5, y, 3, 3, HEAD);
  }
  block(along(0.66), mid, along(0.22), 1, SHADE_SOFT);
  block(len - 2, mid - 4, 2, 9, MESH);
  block(len - 1, mid - 1, 1, 3, CHR);
  // the boomerang tail lamps, the hatch's shut line
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
  block(along(0.08), 3, 1, wid - 6, INK);
}


/**
 * ALEXANDAR DENNYS ENVYRO 400 (Alexander Dennis Enviro400): the modern double-decker's upper
 * deck from above - the blue body, the pale roof panel (the second colour) with its
 * air-conditioning pods and hatches, the gold band (the third colour) along both flanks, the
 * big raked screen across the front, the mirror arms, the rear engine's cover and the lamp
 * clusters.
 * @param spr the painting context
 */
function paintEnvyro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, outline, light, dark, third, roof2, block,
    along } = spr;
  planBody(spr, (x) => mid * (x < 2 || x > len - 3 ? 0.9 : 1));
  block(along(0.03), 1, along(0.94), 1, third);
  block(along(0.03), wid - 2, along(0.94), 1, third);
  // the roof panel, its seams, the air-conditioning pods and the hatches
  const half = mid - 3;
  block(along(0.04), mid - half, along(0.86), half * 2 + 1, roof2);
  block(along(0.04), mid - half, along(0.86), 1, light);
  block(along(0.04), mid + half, along(0.86), 1, dark);
  for (let x = along(0.14); x < along(0.88); x += Math.max(5, along(0.12))) {
    block(x, mid - half + 1, 1, half * 2 - 1, outline);
  }
  for (const share of [0.3, 0.55]) block(along(share), mid - 4, 5, 9, STEEL);
  block(along(0.1), mid - 3, 4, 7, MESH);
  // the raked screen across the front, the mirror arms and heads
  block(along(0.9), 2, along(0.1) - 1, wid - 4, GLASS);
  block(along(0.92), 4, 1, wid - 8, GLASS_HI);
  for (const y of [-1, wid]) block(along(0.9), y, along(0.04), 1, STEEL);
  for (const y of [-2, wid]) block(along(0.94), y, 3, 2, INK);
  // the lamp clusters, the tail lamps and the engine cover's grille
  for (const y of [1, wid - 3]) block(len - 2, y, 2, 2, HEAD);
  for (const y of [1, wid - 3]) block(0, y, 1, 3, TAIL);
  block(1, mid - 4, 2, 9, MESH);
}


/** Batch 6's bodies by id (render/carlooks.ts LOOKS takes them). */
export const NEW_LOOKS_7: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['vaxhaul-cavaleer', { paint: paintCavaleer, bare: true }],
  ['fjord-mondayo', { paint: paintMondayo, bare: true }],
  ['toyoter-emarrtoo', { paint: paintEmarrtoo, bare: true }],
  ['aerial-atomm', { paint: paintAtomm, bare: true }],
  ['volvoh-fh460', { paint: paintFh, bare: true }],
  ['volvoh-850t5r', { paint: paintV850, bare: true }],
  ['pugoat-406est', { paint: paintP406, bare: true }],
  ['darcia-loggan', { paint: paintLoggan, bare: true }],
  ['nissun-jook', { paint: paintJook, bare: true }],
  ['adl-enviro400', { paint: paintEnvyro, bare: true }],
];
