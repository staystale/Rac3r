// render/newcarlooks21.ts - CAR BATCH 17's bodies from above (newcars24.ts, newcars25.ts), in the
// house style: the Twingo RS 133, the S800 roadster, the Tundrah trophy truck and El Torro Locko
// each their own painter; the four prototypes and the Jon Dear tractor from the batch-12 helpers
// (newcarlooks16.ts paintProto, paintTractorLook) with styles of their own; the Fiester's Rally4
// and R2-kit and the Passatt's folkrace cage drawn over the roster bodies by the car's levels
// (a road version shows its race parts only when its levels bring them: roadversions.ts).
import { FIX } from '../core/fixes.ts';
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { GLASS_HI, INK, MESH, planBody, trophyBed, trophyPlan } from './newcarlooks.ts';
import { SHADE_SOFT, SHINE } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { keiCockpit, roundLamps, roundPlan } from './beginnerlooks.ts';
import { raceKit } from './newcarlooks18.ts';
import { paintFiester } from './newcarlooks4.ts';
import { paintPassatt } from './newcarlooks14.ts';
import { paintProto, paintTractorLook, type ProtoStyle,
  type TractorStyle } from './newcarlooks16.ts';
import { showsRacePart } from '../roadversions.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * RENOLT TWINGO (RS 133 and its R2 build): the short, tall three-door - the round shoulders, the
 * big lamps either side of the small grille, the near-upright tailgate with its tall lamps; the
 * R2 kit's flares, wing and flaps over it by level.
 * @param spr the painting context
 */
function paintTwingo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.12, 0.16));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.12, roofTo: 0.55, screenTo: 0.7, half: 0.7 },
    spr.roofShade);
  block(along(0.04), mid - 4, 1, 9, INK);
  block(along(0.14), 1, along(0.7), 1, third);
  block(along(0.14), wid - 2, along(0.7), 1, third);
  for (const y of [1, wid - 6]) {
    block(len - 7, y, 6, 5, HEAD);
    block(len - 7, y, 6, 1, SHADE_SOFT);
  }
  block(len - 3, mid - 3, 3, 7, INK);
  block(len - 3, mid - 3, 3, 1, CHR);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  raceKit(spr, false);
  // the R2's race look by level: the livery's flank stripes (red), a bonnet vent and the roof's
  // number plate
  if (showsRacePart(spr.spec, ',flares,', ',scoop,', ',vents,')) {
    for (const inset of [1, 2]) {
      block(along(0.12), inset, along(0.74), 1, '#c8102e');
      block(along(0.12), wid - 1 - inset, along(0.74), 1, '#c8102e');
    }
    block(along(0.7), mid - 3, 4, 7, INK);
    block(along(0.3), mid - 3, 8, 7, '#f0f0ea');
    block(along(0.3), mid - 3, 8, 1, '#c8102e');
  }
}

/**
 * HONDER S800 (Honda S800): the tiny open two-seater - the folded hood behind the seats, the
 * bulge on the bonnet over the carburettors, the round lamps and the short blunt tail.
 * @param spr the painting context
 */
function paintS800(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.14, 0.16));
  keiCockpit(spr, 0.26, 0.56, '');
  block(along(0.12), mid - 5, along(0.12), 11, spr.roofShade);
  block(along(0.62), mid - 3, along(0.3), 7, third);
  block(along(0.62), mid - 3, along(0.3), 1, SHINE);
  roundLamps(spr, 2, 3);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 1, 2, 1, wid - 4, CHR);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
}

/**
 * TOYOTER TUNDRAH TROPHY TRUCK: big fenders over the long-travel wheels, the open bed with its
 * spares, the cab with the roof's light bar, the long bonnet with a centre scoop between the
 * vents, the wide grille with its two bars (the third colour) between slim lamps.
 * @param spr the painting context
 */
function paintTundra(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, light, trim, third, roof2, block,
    along } = spr;
  planBody(spr, (x) => mid * trophyPlan(x / (len - 1)));
  trophyBed(spr);
  const cabHalf = Math.round(mid * 0.66);
  block(along(0.36), mid - cabHalf, along(0.02), cabHalf * 2 + 1, GLASS);
  block(along(0.38), mid - cabHalf, along(0.19), cabHalf * 2 + 1, roof2);
  block(along(0.38), mid - cabHalf, along(0.19), 1, light);
  block(along(0.5), mid - cabHalf + 1, 2, cabHalf * 2 - 1, third);
  for (let x = along(0.57); x < along(0.62); x++) {
    const rake = Math.round((x - along(0.57)) * 0.3);
    block(x, mid - cabHalf - 1 + rake, 1, (cabHalf + 1 - rake) * 2 + 1, GLASS);
  }
  block(along(0.58), mid - cabHalf + 1, 1, cabHalf * 2 - 1, GLASS_HI);
  block(along(0.63), mid - 5, along(0.31), 11, trim);
  block(along(0.7), mid - 2, along(0.14), 5, INK);
  for (const y of [mid - 7, mid + 6]) block(along(0.7), y, along(0.12), 1, INK);
  block(len - 3, mid - 8, 3, 17, INK);
  for (const y of [mid - 4, mid + 2]) block(len - 3, y, 3, 2, third);
  for (const y of [2, wid - 4]) block(len - 5, y, 4, 2, HEAD);
}

/**
 * EL TORRO LOCKO: the narrow pickup shell between the huge tyres - the open bed, the tall cab
 * (roof in the second colour) with its raked screen, the short bonnet with the supercharger's
 * scoop, and the bull's HORNS (the third colour): two curved tines sweeping out and forward from
 * the nose either side, with a stripe along each flank.
 * @param spr the painting context
 */
function paintLocko(spr: SpriteCtx): void {
  const { lengthPx: len, mid, trim, third, roof2, light, block, along } = spr;
  planBody(spr, (x) => mid * 0.6 * (x / (len - 1) > 0.94 ? 0.9 : 1));
  const half = Math.round(mid * 0.44);
  block(along(0.04), mid - half, along(0.3), half * 2 + 1, '#1c1e24');
  block(along(0.04), mid - half, along(0.3), 1, CHR);
  block(along(0.04), mid + half, along(0.3), 1, CHR);
  block(along(0.34), mid - half, along(0.02), half * 2 + 1, GLASS);
  block(along(0.36), mid - half, along(0.2), half * 2 + 1, roof2);
  block(along(0.36), mid - half, along(0.2), 1, light);
  for (let x = along(0.56); x < along(0.62); x++) {
    const rake = Math.round((x - along(0.56)) * 0.3);
    block(x, mid - half - 1 + rake, 1, (half + 1 - rake) * 2 + 1, GLASS);
  }
  block(along(0.57), mid - half + 1, 1, half * 2 - 1, GLASS_HI);
  block(along(0.64), mid - 4, along(0.3), 9, trim);
  block(along(0.76), mid - 2, along(0.08), 5, INK);
  // the flank stripes
  for (const y of [mid - half + 1, mid + half - 2]) block(along(0.5), y, along(0.44), 1, third);
  // the horns: from each side of the nose an arm out across the tyre's inside, then a tine
  // sweeping forward and tapering to a point (cream, inked), bigger than the body's width shows
  const horn = '#efe3c0', root = along(0.82);
  for (const side of [-1, 1]) {
    const edge = mid + side * (mid - 3), from = mid + side * (half + 1);
    const lowY = Math.min(edge, from), span = Math.abs(edge - from) + 3;
    block(root - 1, lowY - 1, 5, span + 2, INK);
    block(root, lowY, 3, span, horn);
    for (let step = 0; step < 4; step++) {
      const tineFrom = root + 3 + step * 3, thick = 3 - Math.min(step, 2);
      const edgeY = side < 0 ? edge - 1 : edge - thick + 3;
      block(tineFrom, edgeY - 1, 3, thick + 2, INK);
      block(tineFrom, edgeY, 3, thick, horn);
    }
    block(root, from - 1, 3, 1, third);
  }
  for (const y of [mid - half + 1, mid + half - 4]) block(len - 3, y, 2, 3, HEAD);
  block(len - 2, mid - 2, 2, 5, MESH);
  block(0, mid - half + 1, 1, 3, TAIL);
  block(0, mid + half - 3, 1, 3, TAIL);
}

// the prototypes' styles: the 962's wide pods and low canopy; the 787B's slim pods and long
// bubble; the R10's tall pods and fin; the I.D. R's short canopy under its fin and roof intake
const P962_STYLE: ProtoStyle = { pods: [[0.07, 0.36], [0.62, 0.97]], podGain: 0.15,
  canopy: [0.42, 0.68], half: 0.33, hasFin: false, hasIntake: false, hasStripe: true };
const M787_STYLE: ProtoStyle = { pods: [[0.08, 0.34], [0.66, 0.97]], podGain: 0.13,
  canopy: [0.44, 0.7], half: 0.3, hasFin: false, hasIntake: false, hasStripe: true };
const R10_STYLE: ProtoStyle = { pods: [[0.08, 0.35], [0.68, 0.97]], podGain: 0.15,
  canopy: [0.45, 0.69], half: 0.32, hasFin: true, hasIntake: false, hasStripe: false };
const IDR_STYLE: ProtoStyle = { pods: [[0.1, 0.38], [0.7, 0.97]], podGain: 0.1,
  canopy: [0.4, 0.66], half: 0.28, hasFin: true, hasIntake: true, hasStripe: true };
// the Jon Dear's long cab, wide louvred bonnet and the stack well forward
const DEERE_STYLE: TractorStyle = { cab: [0.09, 0.48], bonnetHalf: 0.5, hasLouvres: true,
  stackAt: 0.6 };

/**
 * FJORD FIESTER with its Rally4 build: the roster's body, the kit's flares, wing and flaps by
 * level.
 * @param spr the painting context
 */
function paintFiesterR4(spr: SpriteCtx): void {
  paintFiester(spr);
  raceKit(spr, false);
}

/**
 * FOLKSVAGON PASSATT with its folkrace build: the roster's estate, the side windows' cage and nets
 * and the roof's number board by level (the road car: its bumpers on).
 * @param spr the painting context
 */
function paintPassattFolk(spr: SpriteCtx): void {
  paintPassatt(spr);
  const { lengthPx: len, mid, third, block, along } = spr;
  if (!showsRacePart(spr.spec, ',cage,')) return;
  const from = along(0.1), until = along(0.6), cabinHalf = Math.round(mid * 0.7);
  for (const y of [mid - cabinHalf - 1, mid + cabinHalf + 1]) {
    for (let x = from + 1; x < until - 1; x += 2) block(x, y, 1, 1, INK);
  }
  block(Math.round((from + until) / 2) - 4, mid - 4, 8, 9, third);
  block(Math.round((from + until) / 2) - 4, mid - 4, 8, 1, SHINE);
  block(len - 1, 1, 1, spr.widthPx - 2, INK);
}

/** Batch 17's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH17_LOOKS: Look[] = [
  ...(FIX.twingo ? [['renolt-twingo', { paint: paintTwingo, bare: true }] as Look] : []),
  ...(FIX.fiestar4 ? [['fiester-mk7', { paint: paintFiesterR4, bare: true }] as Look] : []),
  ...(FIX.passattfr ? [['folks-passatt20', { paint: paintPassattFolk, bare: true }] as Look]
    : []),
  ...(FIX.porch962 ? [['porch-962c',
    { paint: (spr: SpriteCtx) => paintProto(spr, P962_STYLE), bare: true }] as Look] : []),
  ...(FIX.madza787 ? [['madza-787b',
    { paint: (spr: SpriteCtx) => paintProto(spr, M787_STYLE), bare: true }] as Look] : []),
  ...(FIX.ordir10 ? [['ordi-r10',
    { paint: (spr: SpriteCtx) => paintProto(spr, R10_STYLE), bare: true }] as Look] : []),
  ...(FIX.idr ? [['folks-idr',
    { paint: (spr: SpriteCtx) => paintProto(spr, IDR_STYLE), bare: true }] as Look] : []),
  ...(FIX.tundratt ? [['toyoter-tundratt', { paint: paintTundra, bare: true }] as Look] : []),
  ...(FIX.torolocko ? [['torro-locko', { paint: paintLocko, bare: true }] as Look] : []),
  ...(FIX.jondear ? [['jondear-8r410',
    { paint: (spr: SpriteCtx) => paintTractorLook(spr, DEERE_STYLE), bare: true }] as Look]
    : []),
  ...(FIX.s800 ? [['honder-s800', { paint: paintS800, bare: true }] as Look] : []),
];
