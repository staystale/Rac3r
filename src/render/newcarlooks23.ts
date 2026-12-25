// render/newcarlooks23.ts - CAR BATCH 19's BODIES from above (newcars32.ts, roadrows32.ts): the
// four new drift cars' road bodies (GT86, S14, RX-8, Mustang S550), each its own painter under
// the DRIFT KIT by the car's levels (newcarlooks20.ts withDriftKit), the Suzooki Escoodo under
// the track kit (flares and wing by level, newcarlooks19.ts trackKit), and the Normal M20 and
// Oh-Sella PA30 hill climb prototypes (newcarlooks16.ts paintProto). The hill climb versions of
// the roster cars are those cars' own painters: their wing and flares come by level.
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, planBody } from './newcarlooks.ts';
import { SHADE_SOFT } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { roundPlan } from './beginnerlooks.ts';
import { paintProto, type ProtoStyle } from './newcarlooks16.ts';
import { trackKit } from './newcarlooks19.ts';
import { withDriftKit } from './newcarlooks20.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * TOYOTER GT86: the low, short two-door coupe - the slim lamps over a small grille, the swept
 * roof to a short boot with its small lip, the thin tail lamps.
 * @param spr the painting context
 */
function paintGt86(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.09, 0.12));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.68, half: 0.62 },
    spr.roofShade);
  for (const y of [1, wid - 5]) {
    block(len - 6, y, 5, 3, HEAD);
    block(len - 6, y, 5, 1, SHADE_SOFT);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(along(0.05), mid - 4, 1, 9, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
}

/**
 * NISSUN SYLVYA S14: the long-nosed coupe - the narrow lamps either side of the slim grille, the
 * cabin set back, the full-width thin tail-lamp strip.
 * @param spr the painting context
 */
function paintSylvya14(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.11));
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.19, roofTo: 0.5, screenTo: 0.68, half: 0.6 },
    spr.roofShade);
  for (const y of [1, wid - 5]) {
    block(len - 7, y, 6, 3, HEAD);
    block(len - 7, y, 6, 1, SHADE_SOFT);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(0, 2, 1, wid - 4, TAIL);
  block(along(0.04), mid - 5, 1, 11, INK);
}

/**
 * MADZA RX-EIGHT: the rounded four-door coupe - the big swept lamps, the bonnet's centre bulge,
 * the rear-hinged half doors' split behind the front door, the round tail lamps, the paired
 * pipes.
 * @param spr the painting context
 */
function paintRx8(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.1, 0.14));
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.2, roofTo: 0.52, screenTo: 0.68, half: 0.64 },
    spr.roofShade);
  block(along(0.74), mid - 3, along(0.14), 7, SHADE_SOFT);
  for (const y of [1, wid - 6]) block(len - 7, y, 6, 4, HEAD);
  block(len - 2, mid - 5, 2, 11, INK);
  block(along(0.43), 1, 1, 3, INK);
  block(along(0.43), wid - 4, 1, 3, INK);
  for (const y of [1, wid - 4]) {
    block(0, y, 2, 3, TAIL);
    block(0, y + (y < mid ? 3 : -3), 1, 2, TAIL);
  }
  for (const y of [mid - 4, mid + 3]) block(0, y, 1, 1, CHR);
}

/**
 * FJORD MUSTUNG GT 5.0 (Mustang S550): the wide long-bonnet coupe - the wide grille and slim
 * lamps, the power bulge, the cabin set back, the short fastback, the three-bar tail lamps.
 * @param spr the painting context
 */
function paintMustangS550(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.23, roofTo: 0.5, screenTo: 0.66, half: 0.62 },
    spr.roofShade);
  block(along(0.7), mid - 3, along(0.16), 7, SHADE_SOFT);
  block(len - 2, 3, 2, wid - 6, INK);
  block(len - 2, mid - 4, 2, 9, MESH);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  for (const y of [1, wid - 5]) {
    block(0, y, 2, 4, TAIL);
    block(0, y + 1, 2, 1, INK);
    block(0, y + 3, 1, 1, INK);
  }
  block(along(0.08), 3, 1, wid - 6, third);
}

/**
 * SUZOOKI ESCOODO (Suzuki Escudo, three-door): the short, tall wagon - the upright nose with its
 * round lamps and bar grille, the spare wheel on the tailgate, the flat roof with rails; the
 * track kit's flares and wing over it by level.
 * @param spr the painting context
 */
function paintEscoodo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.1, 0.16));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.2, roofTo: 0.6, screenTo: 0.72, half: 0.72 },
    spr.roofShade);
  for (const y of [2, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(0, mid - 3, 2, 7, INK);
  block(along(0.04), mid - 3, 1, 7, MESH);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  trackKit(spr);
}

// the prototypes' styles: the Normal's short canopy under its roof intake, the Oh-Sella's open
// cockpit
const NORMAL_STYLE: ProtoStyle = { pods: [[0.1, 0.38], [0.7, 0.97]], podGain: 0.1,
  canopy: [0.42, 0.66], half: 0.28, hasFin: false, hasIntake: true, hasStripe: true };
const OHSELLA_STYLE: ProtoStyle = { pods: [[0.1, 0.4], [0.68, 0.97]], podGain: 0.12,
  canopy: [0.44, 0.68], half: 0.3, hasFin: false, hasIntake: false, hasStripe: true };

/** Batch 19 chunk 11 and drift: bodies by id (render/carlooks.ts LOOKS takes them). */
export const LOOKS32: Look[] = [
  ['toyoter-gt86', { paint: withDriftKit(paintGt86), bare: true }] as Look,
  ['sylvya-s14', { paint: withDriftKit(paintSylvya14), bare: true }] as Look,
  ['madza-rx8', { paint: withDriftKit(paintRx8), bare: true }] as Look,
  ['mustung-s550', { paint: withDriftKit(paintMustangS550), bare: true }] as Look,
  ['suzooki-escoodo', { paint: paintEscoodo, bare: true }] as Look,
  ['normal-m20',
    { paint: (spr: SpriteCtx) => paintProto(spr, NORMAL_STYLE), bare: true }] as Look,
  ['ohsella-pa30',
    { paint: (spr: SpriteCtx) => paintProto(spr, OHSELLA_STYLE), bare: true }] as Look,
];
