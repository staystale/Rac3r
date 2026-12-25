// render/newcarlooks22.ts - CAR BATCH 18's bodies from above (newcars26.ts, roadrows18.ts), in the
// house style: the six road twins of the WRC cars, each its own painter from the earlier batches'
// helpers (render/newcarlooks.ts planBody, rxcarlooks.ts hatchCabin, newcarlooks6.ts rallyCabin,
// beginnerlooks.ts roundPlan), with the race kit (newcarlooks18.ts raceKit: flares, wing, scoop
// and flaps) over each by the car's levels (a road version shows its race parts only when its
// levels bring them: roadversions.ts).
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { GLASS_HI, INK, MESH, inside, planBody } from './newcarlooks.ts';
import { SHADE_SOFT, SHINE } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { roundPlan } from './beginnerlooks.ts';
import { rallyCabin } from './newcarlooks6.ts';
import { raceKit } from './newcarlooks18.ts';
import { trackKit } from './newcarlooks19.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * CITRONE SEE4 VTS (Citroen C4 Coupe): the low, rounded coupe - one long glasshouse sloping to the
 * short tail, the roof's small spoiler, the double chevron on the grille between the narrow
 * lamps, the wide tail lamps; the WRC kit over it by level.
 * @param spr the painting context
 */
function paintSee4(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.1, 0.13));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.14, roofTo: 0.52, screenTo: 0.7, half: 0.64 },
    spr.roofShade);
  block(along(0.1), mid - 5, 1, 11, INK);
  for (const y of [2, wid - 4]) block(len - 6, y, 5, 2, HEAD);
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 3, 2, 3, CHR);
  block(len - 3, mid + 1, 2, 3, CHR);
  block(len - 1, 3, 1, wid - 6, third);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  raceKit(spr, false);
}

/**
 * MITSUBUSHY LANCED EVO IX (Mitsubishi Lancer Evolution IX): the boxy four-door - the glasshouse
 * and its short roof, the big fixed wing on the boot lid (the road car's own), the two vents in
 * the aluminium bonnet, the wide lower intake and the slim lamps; the WRC kit's flares by level.
 * @param spr the painting context
 */
function paintEvo9(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.07));
  rallyCabin(spr, { rear: 0.12, roof: 0.22, roofEnd: 0.54, screen: 0.68, half: 0.66,
    roofTrim: false });
  if (!spr.spec.noWing) {   // (not once knocked off)
    block(along(0.03), 2, 3, wid - 4, third);
    block(along(0.03), 2, 3, 1, SHINE);
    block(along(0.03), wid - 3, 3, 1, SHADE_SOFT);
    for (const y of [1, wid - 2]) block(along(0.03), y, 3, 1, INK);
  }
  for (const y of [mid - 7, mid + 5]) block(along(0.8), y, 4, 3, MESH);
  for (const y of [2, wid - 6]) block(len - 5, y, 4, 4, HEAD);
  block(len - 3, 4, 3, wid - 8, INK);
  block(len - 3, 4, 3, 1, third);
  block(len - 1, 2, 1, wid - 4, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  raceKit(spr, false);
}

/**
 * SKODE FLABIA vRS (Skoda Fabia I vRS): the small, upright hatch - the tall tail with the black
 * roof spoiler, the big wraparound tail lamps, the grille's thin red line between the round lamps
 * and the two small intakes; the WRC kit over it by level.
 * @param spr the painting context
 */
function paintFlabia1(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.1, 0.14));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.13, roofTo: 0.54, screenTo: 0.7, half: 0.7 },
    spr.roofShade);
  block(along(0.12), mid - 6, 1, 13, INK);
  for (const y of [2, wid - 5]) block(len - 5, y, 4, 3, HEAD);
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 2, mid - 3, 1, 7, '#c8102e');
  for (const y of [mid - 7, mid + 6]) block(len - 2, y, 2, 2, MESH);
  for (const y of [0, wid - 6]) block(0, y, 2, 6, TAIL);
  block(0, mid - 3, 1, 7, INK);
  raceKit(spr, false);
}

/**
 * FJORD FOCUST RS (Ford Focus RS Mk2): the wide, low hatch - the flared arches, the big honeycomb
 * intake taking the whole lower bumper, the roof's spoiler, the single centre exhaust and the
 * slim lamps; the WRC kit over it by level.
 * @param spr the painting context
 */
function paintFocusRs(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.1));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.12, roofTo: 0.5, screenTo: 0.67, half: 0.66 },
    spr.roofShade);
  block(along(0.08), 3, 1, wid - 6, INK);
  block(along(0.08), 3, 1, 1, SHINE);
  for (const y of [1, wid - 6]) block(len - 7, y, 6, 4, HEAD);
  block(len - 4, 3, 4, wid - 6, MESH);
  block(len - 4, 3, 4, 1, third);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  block(0, mid - 1, 1, 3, CHR);
  raceKit(spr, false);
}

/**
 * TOYOTER GR YAWRIS (Toyota GR Yaris): the short three-door with the narrow, bulged roof - two
 * ridges down the roof, the wide-set arches, the tall mesh grille and the intakes at the corners,
 * the roof spoiler and the three-lamp tail; the WRC kit over it by level.
 * @param spr the painting context
 */
function paintGrYaris(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.09, 0.12));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.14, roofTo: 0.5, screenTo: 0.68, half: 0.6 },
    spr.roofShade);
  for (const y of [mid - 3, mid + 2]) block(along(0.16), y, along(0.32), 1, SHINE);
  block(along(0.08), mid - 5, 1, 11, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 4, mid - 5, 3, 11, MESH);
  block(len - 4, mid - 5, 3, 1, third);
  for (const y of [3, wid - 7]) block(len - 3, y, 2, 3, INK);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  raceKit(spr, false);
}

/**
 * HIYUNDAI i20 COUPAY (Hyundai i20 Coupe): the small three-door - the black C-pillar band
 * along the roof's tail, the wide cascade grille between the sweeping lamps, the black lower
 * intake and the tall tail lamps; the WRC kit over it by level.
 * @param spr the painting context
 */
function paintI20c(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.12));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.12, roofTo: 0.53, screenTo: 0.7, half: 0.7 },
    spr.roofShade);
  block(along(0.1), 1, 2, wid - 2, INK);
  block(along(0.1), 1, along(0.4), 1, third);
  for (const y of [2, wid - 6]) block(len - 6, y, 5, 2, HEAD);
  block(len - 4, mid - 5, 3, 11, INK);
  block(len - 4, mid - 5, 3, 1, CHR);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  raceKit(spr, false);
}

/**
 * SUBAROO IMPREZA TURBO 2000 (Subaru Impreza GC8 saloon): the compact four-door - the bonnet's
 * air scoop, the round lamps either side of the grille, the small boot-lid spoiler (the third
 * colour) and the twin pipes under the tail; the Group A kit over it by level.
 * @param spr the painting context
 */
function paintGc8(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.06, 0.08));
  rallyCabin(spr, { rear: 0.13, roof: 0.23, roofEnd: 0.55, screen: 0.68, half: 0.66,
    roofTrim: false });
  block(along(0.04), 3, 2, wid - 6, third);
  block(along(0.04), 3, 2, 1, SHINE);
  block(along(0.77), mid - 3, along(0.1), 7, MESH);
  for (const y of [2, wid - 6]) block(len - 5, y, 4, 4, HEAD);
  block(len - 3, 5, 3, wid - 10, INK);
  block(len - 3, 5, 3, 1, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  for (const y of [mid - 4, mid + 3]) block(0, y, 1, 2, CHR);
  raceKit(spr, false);
}

/**
 * FJORD ESCOURT RS COSWORTH (Ford Escort RS Cosworth): the squat three-door - the tall double-deck
 * "whale tail" wing across the whole tail (the third colour), the bonnet's two vents, the big
 * round lamps and the deep chin under the nose; the Group A kit over it by level.
 * @param spr the painting context
 */
function paintEscosworth(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.09));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.16, roofTo: 0.5, screenTo: 0.66, half: 0.66 },
    spr.roofShade);
  if (!spr.spec.noWing) {   // (not once knocked off)
    block(0, 1, 5, wid - 2, third);
    block(0, 1, 5, 1, SHINE);
    block(2, 1, 1, wid - 2, INK);
    for (const y of [0, wid - 1]) block(0, y, 6, 1, INK);
  }
  for (const y of [mid - 7, mid + 5]) block(along(0.78), y, 4, 2, MESH);
  for (const y of [2, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, MESH);
  raceKit(spr, false);
}

/**
 * FOLKSVAGON POLLO GTEYE (Volkswagen Polo GTI 6C): the clean small three-door - the red line
 * across the grille between the sharp lamps, the roof's small spoiler (the third colour), the
 * twin pipes in the tail's diffuser; the R5 kit over it by level.
 * @param spr the painting context
 */
function paintPoloGti(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.1));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.13, roofTo: 0.55, screenTo: 0.7, half: 0.7 },
    spr.roofShade);
  block(along(0.1), 3, 2, wid - 6, third);
  block(along(0.1), 3, 2, 1, SHINE);
  for (const y of [2, wid - 6]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, '#c8102e');
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  for (const y of [mid - 4, mid + 3]) block(0, y, 1, 2, CHR);
  raceKit(spr, false);
}

/**
 * BMV 3 SERIOUS (G20; BMW 330i and its BTCC car): the long four-door - the two big kidney grilles
 * (the third colour's frames) between the slim lamps, the short boot and the twin pipes; the
 * touring car's flares, lip and flaps over it by level.
 * @param spr the painting context
 */
function paintG20(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.07));
  rallyCabin(spr, { rear: 0.11, roof: 0.21, roofEnd: 0.54, screen: 0.68, half: 0.64,
    roofTrim: false });
  for (const y of [mid - 6, mid + 2]) {
    block(len - 3, y, 3, 5, INK);
    block(len - 3, y, 3, 1, third);
  }
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  for (const y of [mid - 5, mid + 4]) block(0, y, 1, 2, CHR);
  raceKit(spr, false);
}

/**
 * HONDER CIVVIC TOURER (Honda Civic Tourer): the estate with the Civic's sharp nose - the long
 * roof running into a tall tail, the roof's spoiler line, the wide lower intake and the swept
 * lamps; the touring car's kit over it by level.
 * @param spr the painting context
 */
function paintTourer(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.06, 0.1));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.09, roofTo: 0.6, screenTo: 0.72, half: 0.68 },
    spr.roofShade);
  block(along(0.07), 3, 1, wid - 6, third);
  for (const y of [1, wid - 6]) block(len - 7, y, 6, 4, HEAD);
  block(len - 3, 4, 3, wid - 8, MESH);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, INK);
  raceKit(spr, false);
}

/**
 * SUBAROO LEVVORG GT (Subaru Levorg): the sporting estate - the bonnet's air scoop, the hexagonal
 * grille between the sharp lamps, the long roof with its rails (the third colour) and the
 * boot-lid spoiler; the touring car's kit over it by level.
 * @param spr the painting context
 */
function paintLevvorg(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.09, roofTo: 0.62, screenTo: 0.74, half: 0.68 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 5]) block(along(0.1), y, along(0.5), 1, third);
  block(along(0.78), mid - 3, along(0.1), 7, MESH);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 4, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  raceKit(spr, false);
}

/**
 * TOYOTER AVENSISS (Toyota Avensis): the plain, long four-door - the narrow grille bar under the
 * slim lamps, the smooth roof, the small boot lip and the wide tail lamps; the touring car's kit
 * over it by level.
 * @param spr the painting context
 */
function paintAvensiss(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.08));
  rallyCabin(spr, { rear: 0.1, roof: 0.2, roofEnd: 0.55, screen: 0.69, half: 0.66,
    roofTrim: false });
  block(along(0.04), 3, 1, wid - 6, third);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 3, mid - 6, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, MESH);
  for (const y of [0, wid - 6]) block(0, y, 2, 6, TAIL);
  raceKit(spr, false);
}

/**
 * EM-GEE SIX (MG6 GT): the fastback five-door - the glasshouse sloping into the tail, the
 * honeycomb grille with the badge, the sharp lamps and the small roof spoiler; the touring car's
 * kit over it by level.
 * @param spr the painting context
 */
function paintMg6(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.06, 0.1));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.14, roofTo: 0.52, screenTo: 0.68, half: 0.66 },
    spr.roofShade);
  block(along(0.1), 3, 1, wid - 6, third);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, mid - 5, 3, 11, MESH);
  block(len - 3, mid - 1, 3, 3, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  raceKit(spr, false);
}

/**
 * MERSHADY AYE-CLASS (Mercedes A-Class): the short, tall hatch - the wide grille with the badge
 * between the swept lamps, the wide tail lamps, the roof's small spoiler; the touring car's kit
 * over it by level.
 * @param spr the painting context
 */
function paintAyeClass(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.11));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.12, roofTo: 0.54, screenTo: 0.7, half: 0.68 },
    spr.roofShade);
  block(along(0.09), 3, 1, wid - 6, third);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, 4, 3, wid - 8, INK);
  block(len - 3, mid - 1, 3, 3, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 6]) block(0, y, 2, 6, TAIL);
  raceKit(spr, false);
}

/**
 * TOYOTER COROLLA GR SPORT (Toyota Corolla hatch, the road twin of the Corolla BTCC car): the
 * five-door with the sharp nose - the wide mesh grille with the black lower intake between the
 * swept lamps, the black roof line (the third colour) and the small tail spoiler; no race kit
 * (the touring car is its own row).
 * @param spr the painting context
 */
function paintCorollaRoad(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.06, 0.09));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.12, roofTo: 0.53, screenTo: 0.69, half: 0.66 },
    spr.roofShade);
  block(along(0.1), 3, 1, wid - 6, third);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 4, HEAD);
  block(len - 3, 4, 3, wid - 8, MESH);
  block(len - 3, 4, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
}

/**
 * A supercar's plan: the narrow nose, the wide haunches and the tapered tail.
 * @param share the share of the length (0 tail, 1 nose)
 * @param haunchFrom where the haunches start
 * @param haunchTo where they end
 * @returns the half width as a share of the widest
 */
const supercarPlan = (share: number, haunchFrom: number, haunchTo: number): number => {
  const haunch = inside(share, haunchFrom, haunchTo, 0.12);
  const nose = share > 0.72 ? 1 - 0.3 * ((share - 0.72) / 0.28) ** 1.3 : 1;
  const tail = share < 0.06 ? 0.82 + 0.18 * Math.sqrt(share / 0.06) : 1;
  return (0.82 + 0.18 * haunch) * nose * tail;
};

/**
 * BENTLEE CONTINENTLE GT (Bentley Continental GT and its GT3 car): the long, wide grand tourer -
 * the big oval grille with its chrome surround between the round lamps, the long bonnet, the
 * cabin set back, the full-width tail lamps; the GT3 kit's flares and wing over it by level.
 * @param spr the painting context
 */
function paintContiGt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * (0.9 + 0.1 * inside(x / (len - 1), 0.15, 0.8, 0.12)));
  hatchCabin(spr, { rear: 0.16, roofFrom: 0.26, roofTo: 0.5, screenTo: 0.62, half: 0.58 },
    spr.roofShade);
  block(len - 4, mid - 8, 4, 17, INK);
  block(len - 4, mid - 8, 4, 1, CHR);
  block(len - 4, mid + 8, 4, 1, CHR);
  for (const y of [1, wid - 5]) block(len - 7, y, 3, 4, HEAD);
  block(along(0.7), mid - 6, along(0.12), 1, CHR);
  block(along(0.7), mid + 6, along(0.12), 1, CHR);
  block(0, 1, 2, wid - 2, INK);
  block(0, 2, 1, wid - 4, TAIL);
  trackKit(spr);
}

/**
 * FREEARI 488 GTB (Ferrari 488 GTB and its GT3 car): the mid-engined wedge - the narrow nose with
 * its two slim lamps, the deep intakes in the flanks, the engine glass with its slats, the round
 * tail lamps and the diffuser; the GT3 kit's flares and wing over it by level.
 * @param spr the painting context
 */
function paint488(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * supercarPlan(x / (len - 1), 0.05, 0.42));
  hatchCabin(spr, { rear: 0.34, roofFrom: 0.42, roofTo: 0.52, screenTo: 0.66, half: 0.46 },
    spr.roofShade);
  block(along(0.1), mid - 5, along(0.22), 11, GLASS_HI);
  for (let x = along(0.12); x < along(0.3); x += 2) block(x, mid - 5, 1, 11, INK);
  for (const y of [2, wid - 6]) block(along(0.36), y, along(0.13), 4, INK);
  for (const y of [2, wid - 5]) block(len - 6, y, 4, 1, HEAD);
  block(len - 2, mid - 6, 2, 13, MESH);
  for (const y of [3, wid - 5]) block(0, y, 2, 2, TAIL);
  block(0, mid - 4, 1, 9, INK);
  trackKit(spr);
}

/**
 * HONDER NSX (Honda NSX and its GT3 car): the sharp mid-engined coupe - the slim lamps under the
 * tall nose's dark grille, the roof line to the engine cover's slats, the side intakes and the
 * narrow tail with its single lamp bar; the GT3 kit's flares and wing over it by level.
 * @param spr the painting context
 */
function paintNsx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * supercarPlan(x / (len - 1), 0.06, 0.45));
  hatchCabin(spr, { rear: 0.32, roofFrom: 0.4, roofTo: 0.52, screenTo: 0.66, half: 0.46 },
    spr.roofShade);
  for (let x = along(0.08); x < along(0.28); x += 2) block(x, mid - 4, 1, 9, INK);
  for (const y of [2, wid - 6]) block(along(0.38), y, along(0.12), 4, MESH);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(0, 2, 1, wid - 4, TAIL);
  trackKit(spr);
}

/**
 * CHEVVY CORVETT Z06 (Chevrolet Corvette Z06 C8 and its GT3 car): the wide mid-engined wedge - the
 * low nose with its slim lamps, the long cabin, the engine bay's glass cover with vents either
 * side, the wide haunches and the four tail lamps; the GT3 kit's flares and wing over it by
 * level.
 * @param spr the painting context
 */
function paintZ06(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * supercarPlan(x / (len - 1), 0.04, 0.5));
  hatchCabin(spr, { rear: 0.34, roofFrom: 0.42, roofTo: 0.54, screenTo: 0.68, half: 0.48 },
    spr.roofShade);
  block(along(0.08), mid - 5, along(0.24), 11, GLASS_HI);
  for (const y of [mid - 7, mid + 6]) block(along(0.1), y, along(0.2), 1, third);
  for (const y of [2, wid - 6]) block(along(0.4), y, along(0.1), 4, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 2, HEAD);
  block(len - 3, mid - 7, 3, 15, MESH);
  for (const y of [2, wid - 4]) {
    block(0, y, 1, 2, TAIL);
    block(0, y + (y < mid ? 3 : -3), 1, 2, TAIL);
  }
  trackKit(spr);
}

/**
 * PORCH 911 GT3 (992): the rounded rear-engined coupe - the two round lamps either side of the
 * low grille, the sloping roof to the engine lid with its slats, the full-width lamp bar and the
 * fixed wing; no race kit (the track car is its own row).
 * @param spr the painting context
 */
function paintPorch992(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * supercarPlan(x / (len - 1), 0.04, 0.4));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.3, roofTo: 0.5, screenTo: 0.64, half: 0.56 },
    spr.roofShade);
  for (let x = along(0.06); x < along(0.18); x += 2) block(x, mid - 4, 1, 9, INK);
  block(along(0.02), 3, 3, wid - 6, third);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  block(len - 2, mid - 4, 2, 9, INK);
  block(0, 1, 1, wid - 2, TAIL);
}

/**
 * BMV M4 COMPETITION (BMW M4 Competition, G82): the wide coupe - the two big kidney grilles under
 * the slim lamps, the bonnet's power dome, the long roof to the short boot with its lip, the
 * four tail pipes; no race kit (the track car is its own row).
 * @param spr the painting context
 */
function paintM4Comp(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.07));
  rallyCabin(spr, { rear: 0.13, roof: 0.24, roofEnd: 0.52, screen: 0.66, half: 0.62,
    roofTrim: false });
  block(along(0.04), 4, 2, wid - 8, third);
  block(along(0.74), mid - 3, along(0.12), 7, MESH);
  for (const y of [mid - 6, mid + 2]) block(len - 3, y, 3, 5, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  for (const y of [mid - 5, mid - 2, mid + 2, mid + 5]) block(0, y, 1, 1, CHR);
}

/** Batch 18's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH18_LOOKS: Look[] = [
  ['citrone-see4', { paint: paintSee4, bare: true }] as Look,
  ['lanced-evo9', { paint: paintEvo9, bare: true }] as Look,
  ['flabia-vrs', { paint: paintFlabia1, bare: true }] as Look,
  ['focust-rs', { paint: paintFocusRs, bare: true }] as Look,
  ['yawris-gr', { paint: paintGrYaris, bare: true }] as Look,
  ['hiyundai-i20c', { paint: paintI20c, bare: true }] as Look,
  ['imprezah-gc8', { paint: paintGc8, bare: true }] as Look,
  ['escourt-cossie', { paint: paintEscosworth, bare: true }] as Look,
  ['pollo-gti6c', { paint: paintPoloGti, bare: true }] as Look,
  ['bmv-g20', { paint: paintG20, bare: true }] as Look,
  ['civvic-tourer', { paint: paintTourer, bare: true }] as Look,
  ['levvorg-gt', { paint: paintLevvorg, bare: true }] as Look,
  ['avensiss-t27', { paint: paintAvensiss, bare: true }] as Look,
  ['emgee-six', { paint: paintMg6, bare: true }] as Look,
  ['mershady-aye', { paint: paintAyeClass, bare: true }] as Look,
  ['corolla-gr', { paint: paintCorollaRoad, bare: true }] as Look,
  ['bentlee-contigt', { paint: paintContiGt, bare: true }] as Look,
  ['freeari-488', { paint: paint488, bare: true }] as Look,
  ['honder-nsx', { paint: paintNsx, bare: true }] as Look,
  ['chevvy-z06', { paint: paintZ06, bare: true }] as Look,
  ['porch-911-992', { paint: paintPorch992, bare: true }] as Look,
  ['bmv-m4-comp', { paint: paintM4Comp, bare: true }] as Look,
];
