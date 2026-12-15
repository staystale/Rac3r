// render/newcarlooks16.ts - CAR BATCH 12's bodies from above (newcars17.ts), each its own painter
// in the house style (render/newcarlooks.ts planBody, inside; render/rxcarlooks.ts hatchCabin,
// folkPlan; render/beginnerlooks.ts roundPlan and roundLamps): four prototypes (two Group C
// open-tail cars, two closed LMP1 cars with a fin), a trophy truck and a monster truck, two
// tractors, two city cars and a single-decker bus.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import {
  GLASS_HI, INK, MESH, STEEL, inside, planBody, trophyBed, trophyPlan,
} from "./newcarlooks.ts";
import { SHADE, SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundLamps, roundPlan } from "./beginnerlooks.ts";

/** What differs between the prototypes: their pods, canopy, fin, intake and flank stripe. */
export interface ProtoStyle {
  pods: [number, number][];   // the fender pods' spans, shares of the length
  podGain: number;   // how far the pods bulge past the waist, 0..1 of the half
  canopy: [number, number];   // the canopy's span, a share of the length
  half: number;   // the canopy's half width, 0..1 of the sprite's half
  hasFin: boolean;   // the shark fin from the roof to the wing
  hasIntake: boolean;   // the roof's air intake
  hasStripe: boolean;   // the livery's flank stripe (the third colour)
}

/**
 * A prototype's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the fender pods over the wheels, the waist between them, the tail narrowing under
 * the wing, the low rounded nose.
 * @param share along the car, 0..1
 * @param style the prototype's style
 * @returns the half width, 0..1
 */
function protoPlan(share: number, style: ProtoStyle): number {
  const pods = Math.max(...style.pods.map(([from, until]) => inside(share, from, until, 0.05)));
  const tail = share < 0.06 ? 0.74 + 0.26 * Math.sqrt(share / 0.06) : 1;
  const nose = share > 0.94 ? Math.sqrt(1 - 0.5 * ((share - 0.94) / 0.06) ** 2) : 1;
  return (1 - style.podGain + style.podGain * pods) * tail * nose;
}

/**
 * A prototype's body in shading: each pod lit along its crest and soft down its slope, the
 * valleys between them in shadow with the sidepods' inlets, the nose's spine, the splitter's lip,
 * the lamps and, where it has one, the livery's stripe.
 * @param spr the painting context
 * @param style the prototype's style
 */
function protoBody(spr: SpriteCtx, style: ProtoStyle): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  const pod = Math.round(mid * 0.4);
  for (const [from, until] of style.pods) {
    const startX = along(from), wide = along(until - from);
    block(startX + 2, 2, wide - 4, 1, SHINE);
    block(startX + 1, pod - 1, wide - 2, 1, SHADE_SOFT);
    block(startX + 2, wid - 3, wide - 4, 1, SHADE);
    block(startX + 1, wid - pod, wide - 2, 1, SHADE_SOFT);
  }
  const gapFrom = style.pods[0][1], gapUntil = style.pods[1][0];
  for (const y of [pod, wid - pod - 2]) {
    block(along(gapFrom), y, along(gapUntil - gapFrom), 2, SHADE);
    block(along((gapFrom + gapUntil) / 2), y, along(0.08), 2, INK);
  }
  block(along(0.72), mid - 1, along(0.25), 1, SHINE);
  for (const y of [mid - 4, mid + 4]) block(along(0.72), y, along(0.25), 1, SHADE_SOFT);
  block(len, pod - 1, 1, wid - pod * 2 + 2, third);
  for (const y of [2, wid - 5]) block(len - 6, y, 5, 2, HEAD);
  if (!style.hasStripe) return;
  for (const y of [pod + 2, wid - pod - 3]) block(along(0.1), y, along(0.8), 1, third);
}

/**
 * A prototype's canopy and engine cover: the teardrop canopy (its roof the second colour) with the
 * screen ahead, the cover's louvres, and the fin and intake where it has them.
 * @param spr the painting context
 * @param style the prototype's style
 */
function protoCockpit(spr: SpriteCtx, style: ProtoStyle): void {
  const { mid, roof2, block, along } = spr;
  const half = Math.round(mid * style.half);
  const canopyFrom = along(style.canopy[0]), canopyTo = along(style.canopy[1]);
  for (let x = canopyFrom; x < canopyTo; x++) {
    const share = (x - canopyFrom) / (canopyTo - canopyFrom);
    const across = Math.max(1, Math.round(half * Math.sin(Math.PI * Math.min(1, 0.15 + share))));
    block(x, mid - across, 1, across * 2 + 1, share > 0.6 ? GLASS : roof2);
  }
  block(canopyFrom + 2, mid - half + 2, along(0.1), 1, SHINE);
  block(canopyTo - 4, mid - 2, 1, 4, GLASS_HI);
  block(canopyFrom, mid + half - 1, along(0.12), 1, SHADE);
  if (style.hasFin) {
    block(along(0.06), mid - 1, canopyFrom - along(0.06), 2, roof2);
    block(along(0.06), mid + 1, canopyFrom - along(0.06), 1, SHADE);
  }
  if (style.hasIntake) {
    block(canopyFrom - 2, mid - 2, 4, 5, INK);
    block(canopyFrom - 1, mid - 1, 2, 3, MESH);
  }
  for (let x = along(0.18); x < along(0.34); x += 2) {
    block(x, mid - 5, 1, 3, INK);
    block(x, mid + 3, 1, 3, INK);
  }
}

/**
 * A prototype from above: the body, the canopy, the tail lamps and the wing on its pylon
 * overhanging the tail with its shadow on the deck (not once knocked off, spec.noWing).
 * @param spr the painting context
 * @param style the prototype's style
 */
export function paintProto(spr: SpriteCtx, style: ProtoStyle): void {
  const { spec, lengthPx: len, widthPx: wid, mid, outline, light, third, block } = spr;
  planBody(spr, (x) => mid * protoPlan(x / (len - 1), style));
  protoBody(spr, style);
  protoCockpit(spr, style);
  for (const y of [3, wid - 5]) block(0, y, 1, 2, TAIL);
  block(-1, mid - 2, 1, 4, CHR);
  if (spec.noWing) return;
  block(1, 1, 5, wid - 2, SHADE);
  block(-2, 0, 5, wid, outline);
  block(-1, 1, 3, wid - 2, third);
  block(1, 1, 1, wid - 2, light);
  block(-2, 0, 6, 1, INK);
  block(-2, wid - 1, 6, 1, INK);
  block(2, mid - 1, 4, 2, STEEL);
}

// the four prototypes' styles: the XJR-9's wide pods and big low canopy; the C9's slim pods and
// long bubble; the R18's tall pods and fin; the 908's long fin with its roof intake
const XJR9_STYLE: ProtoStyle = { pods: [[0.07, 0.36], [0.62, 0.97]], podGain: 0.16,
  canopy: [0.42, 0.68], half: 0.34, hasFin: false, hasIntake: false, hasStripe: true };
const C9_STYLE: ProtoStyle = { pods: [[0.08, 0.34], [0.66, 0.97]], podGain: 0.12,
  canopy: [0.44, 0.7], half: 0.3, hasFin: false, hasIntake: false, hasStripe: true };
const R18_STYLE: ProtoStyle = { pods: [[0.08, 0.35], [0.68, 0.97]], podGain: 0.15,
  canopy: [0.46, 0.68], half: 0.32, hasFin: true, hasIntake: false, hasStripe: false };
const P908_STYLE: ProtoStyle = { pods: [[0.08, 0.36], [0.66, 0.97]], podGain: 0.14,
  canopy: [0.45, 0.7], half: 0.3, hasFin: true, hasIntake: true, hasStripe: true };

/**
 * The Silverado trophy truck: big fenders over the long-travel wheels, the open bed with its
 * spares and the fans, the cab with its roof light bar (the third colour), the long bonnet with
 * its vents, the wide grille with the bowtie (the third colour) between slim lamps.
 * @param spr the painting context
 */
function paintSilverardo(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, light, trim, third, roof2, block, along } = spr;
  planBody(spr, (x) => mid * trophyPlan(x / (len - 1)));
  trophyBed(spr);
  const cabHalf = Math.round(mid * 0.68);
  block(along(0.37), mid - cabHalf, along(0.02), cabHalf * 2 + 1, GLASS);
  block(along(0.39), mid - cabHalf, along(0.17), cabHalf * 2 + 1, roof2);
  block(along(0.39), mid - cabHalf, along(0.17), 1, light);
  block(along(0.5), mid - cabHalf + 1, 2, cabHalf * 2 - 1, third);
  for (let x = along(0.56); x < along(0.61); x++) {
    const rake = Math.round((x - along(0.56)) * 0.3);
    block(x, mid - cabHalf - 1 + rake, 1, (cabHalf + 1 - rake) * 2 + 1, GLASS);
  }
  block(along(0.57), mid - cabHalf + 1, 1, cabHalf * 2 - 1, GLASS_HI);
  block(along(0.62), mid - 5, along(0.32), 11, trim);
  for (const y of [mid - 8, mid + 6]) block(along(0.7), y, along(0.12), 2, INK);
  block(len - 3, mid - 8, 3, 17, INK);
  block(len - 3, mid - 2, 3, 5, third);
  for (const y of [2, wid - 4]) block(len - 5, y, 4, 2, HEAD);
}

/**
 * The Bigfut monster truck: a narrow pickup shell between the huge tyres - the open bed, the tall
 * cab (roof in the second colour) with its raked screen, the short bonnet with the supercharger's
 * scoop, a flame (the third colour) along each flank.
 * @param spr the painting context
 */
function paintBigfut(spr: SpriteCtx): void {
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
  // the flames: tapering tongues from the nose back along each flank
  for (const y of [mid - half + 1, mid + half - 2]) {
    for (let tongue = 0; tongue < 4; tongue++) {
      block(along(0.94) - tongue * 5, y, 5 - tongue, 2, third);
    }
  }
  for (const y of [mid - half + 1, mid + half - 4]) block(len - 3, y, 2, 3, HEAD);
  block(len - 2, mid - 2, 2, 5, MESH);
  block(0, mid - half + 1, 1, 3, TAIL);
  block(0, mid + half - 3, 1, 3, TAIL);
}

/** What differs between the tractors: the cab's span, the bonnet's width, louvres, stack. */
export interface TractorStyle {
  cab: [number, number];   // the cab's span, shares of the length
  bonnetHalf: number;   // the bonnet's half width, 0..1 of the sprite's half
  hasLouvres: boolean;   // the bonnet's side louvres
  stackAt: number;   // the exhaust stack's place, a share of the length
}

/**
 * A tractor's plan: the wide rear fenders over the big wheels, the cab on them, the narrower
 * bonnet ahead, the rounded nose.
 * @param share along the tractor, 0..1
 * @param style the tractor's style
 * @returns the half width, 0..1
 */
function tractorPlan(share: number, style: TractorStyle): number {
  const fenders = inside(share, 0, style.cab[1], 0.04);
  const nose = share > 0.95 ? Math.sqrt(1 - 0.4 * ((share - 0.95) / 0.05) ** 2) : 1;
  return (style.bonnetHalf + (0.86 - style.bonnetHalf) * fenders) * nose;
}

/**
 * A tractor from above: the fenders and the cab (glass round its roof, the roof the second
 * colour), the bonnet with its louvres and stack, the front weight and the lamps.
 * @param spr the painting context
 * @param style the tractor's style
 */
export function paintTractorLook(spr: SpriteCtx, style: TractorStyle): void {
  const { lengthPx: len, widthPx: wid, mid, trim, third, roof2, light, block, along } = spr;
  planBody(spr, (x) => mid * tractorPlan(x / (len - 1), style));
  const cabFrom = along(style.cab[0]), cabLen = along(style.cab[1] - style.cab[0]);
  const cabHalf = Math.round(mid * 0.5);
  block(cabFrom, mid - cabHalf, cabLen, cabHalf * 2 + 1, GLASS);
  block(cabFrom + 2, mid - cabHalf + 2, cabLen - 4, cabHalf * 2 - 3, roof2);
  block(cabFrom + 2, mid - cabHalf + 2, cabLen - 4, 1, SHINE);
  block(cabFrom + 2, mid + cabHalf - 2, cabLen - 4, 1, SHADE);
  block(cabFrom + cabLen - 3, mid - cabHalf + 1, 2, cabHalf * 2 - 1, GLASS_HI);
  const bonnetFrom = along(style.cab[1] + 0.02), bonnetHalf = Math.round(mid * style.bonnetHalf);
  block(bonnetFrom, mid - bonnetHalf + 2, len - bonnetFrom - 4, bonnetHalf * 2 - 3, trim);
  block(bonnetFrom, mid - bonnetHalf + 2, len - bonnetFrom - 4, 1, light);
  if (style.hasLouvres) {
    for (let x = bonnetFrom + 3; x < len - 8; x += 3) block(x, mid - bonnetHalf + 4, 1, 3, INK);
    for (let x = bonnetFrom + 3; x < len - 8; x += 3) block(x, mid + bonnetHalf - 6, 1, 3, INK);
  }
  block(along(style.stackAt), mid - bonnetHalf + 2, 3, 3, STEEL);
  block(len - 4, mid - bonnetHalf + 1, 3, bonnetHalf * 2 - 1, third);
  for (const y of [mid - bonnetHalf + 1, mid + bonnetHalf - 3]) block(len - 2, y, 1, 3, HEAD);
  for (const y of [2, wid - 4]) block(0, y, 1, 2, TAIL);
}

// the two tractors' styles: the Fendt's long cab and sloping, narrow bonnet; the Massey's shorter
// cab and the louvred bonnet
const FENT_STYLE: TractorStyle = { cab: [0.1, 0.5], bonnetHalf: 0.5, hasLouvres: false,
  stackAt: 0.55 };
const MASSEY_STYLE: TractorStyle = { cab: [0.08, 0.44], bonnetHalf: 0.56, hasLouvres: true,
  stackAt: 0.5 };

/**
 * FYAT NOVA 500 F (Fiat 500 F): the tiny rounded two-door with its engine in the tail - the
 * louvred engine lid behind the small rear glass, the short front lid, the round lamps, chrome
 * bumpers.
 * @param spr the painting context
 */
function paintNova500(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.16, 0.16));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.27, roofTo: 0.62, screenTo: 0.7, half: 0.72 },
    spr.roofShade);
  for (let x = 2; x < along(0.17); x += 2) block(x, mid - 4, 1, 9, INK);
  block(along(0.72), 3, 1, wid - 6, INK);
  roundLamps(spr, 2, 3);
  block(len - 1, 2, 1, wid - 4, CHR);
  block(0, 2, 1, wid - 4, CHR);
  for (const y of [2, wid - 4]) block(1, y, 2, 2, TAIL);
}

/**
 * RENOLT FOUR GTL (Renault 4): the tall boxy five-door hatch - the upright tailgate with its
 * shut line, the long flat roof with its ribs, the plain nose with the slotted grille and round
 * lamps, the flat sides.
 * @param spr the painting context
 */
function paintRenolt4(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.05));
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.06, roofTo: 0.56, screenTo: 0.68, half: 0.74 },
    spr.roofShade);
  for (let x = along(0.12); x < along(0.52); x += 4) block(x, mid - 7, 1, 15, SHADE_SOFT);
  block(along(0.03), 3, 1, wid - 6, INK);
  block(len - 2, mid - 5, 2, 11, MESH);
  for (let y = mid - 4; y <= mid + 4; y += 2) block(len - 2, y, 1, 1, INK);
  roundLamps(spr, 2, 3);
  block(len - 1, 2, 1, wid - 4, CHR);
  for (const y of [1, wid - 4]) block(0, y, 1, 3, TAIL);
}

/**
 * MERSHADY CITARRO (Mercedes Citaro): the 12 m single-decker from above - the white roof (the
 * second colour for the band down each flank), the air-conditioning pods and hatches, the big
 * raked screen across the front, the mirror arms, the rear engine cover and the lamp clusters.
 * @param spr the painting context
 */
function paintCitarro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, outline, light, dark, trim, third, roof2, block,
    along } = spr;
  planBody(spr, (x) => mid * (x < 2 || x > len - 3 ? 0.9 : 1));
  block(along(0.03), 1, along(0.94), 2, trim);
  block(along(0.03), wid - 3, along(0.94), 2, trim);
  block(along(0.03), 3, along(0.94), 1, third);
  block(along(0.03), wid - 4, along(0.94), 1, third);
  const half = mid - 5;
  block(along(0.04), mid - half, along(0.86), half * 2 + 1, roof2);
  block(along(0.04), mid - half, along(0.86), 1, light);
  block(along(0.04), mid + half, along(0.86), 1, dark);
  for (let x = along(0.14); x < along(0.88); x += Math.max(5, along(0.1))) {
    block(x, mid - half + 1, 1, half * 2 - 1, outline);
  }
  for (const share of [0.25, 0.5, 0.7]) block(along(share), mid - 4, 6, 9, STEEL);
  block(along(0.1), mid - 3, 4, 7, MESH);
  block(along(0.9), 2, along(0.1) - 1, wid - 4, GLASS);
  block(along(0.92), 4, 1, wid - 8, GLASS_HI);
  for (const y of [-1, wid]) block(along(0.9), y, along(0.04), 1, STEEL);
  for (const y of [-2, wid]) block(along(0.94), y, 3, 2, INK);
  for (const y of [1, wid - 3]) block(len - 2, y, 2, 2, HEAD);
  for (const y of [1, wid - 3]) block(0, y, 1, 3, TAIL);
  block(1, mid - 4, 2, 9, MESH);
}

/** Batch 12's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH12_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['jagwar-xjr9', { paint: (spr) => paintProto(spr, XJR9_STYLE), bare: true }],
  ['sowber-c9', { paint: (spr) => paintProto(spr, C9_STYLE), bare: true }],
  ['ordi-r18', { paint: (spr) => paintProto(spr, R18_STYLE), bare: true }],
  ['pugoat-908', { paint: (spr) => paintProto(spr, P908_STYLE), bare: true }],
  ['chevvy-silverardo', { paint: paintSilverardo, bare: true }],
  ['bigfut-monsta', { paint: paintBigfut, bare: true }],
  ['fent-942', { paint: (spr) => paintTractorLook(spr, FENT_STYLE), bare: true }],
  ['massie-8s265', { paint: (spr) => paintTractorLook(spr, MASSEY_STYLE), bare: true }],
  ['fyat-500f', { paint: paintNova500, bare: true }],
  ['renolt-four', { paint: paintRenolt4, bare: true }],
  ['mershady-citarro', { paint: paintCitarro, bare: true }],
];
