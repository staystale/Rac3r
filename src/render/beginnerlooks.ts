// render/beginnerlooks.ts - CAR BATCH 5 (BEGINNERS)'s bodies from above (newcars6.ts), each its
// own painter, shaded the TS010's way (the planBody plan) as render/rxcarlooks.ts: the city cars'
// rounded little bodies, the everyday hatches, the kei roadsters and the Jimny's box.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { folkPlan, hatchCabin } from "./rxcarlooks.ts";

/**
 * A rounded small car's plan, a half width at a share of its length (0 tail, 1 nose): the body
 * pulled in by `waist` between the wheel arches, the tail and nose rounding off over their given
 * shares of the length.
 * @param share along the car, 0..1
 * @param waist how far in the body sits between the arches, 0..1 of the half
 * @param tailRound the share of the length the tail rounds over
 * @param noseRound the share of the length the nose rounds over
 * @returns the half width, 0..1
 */
export function roundPlan(share: number, waist: number, tailRound: number,
  noseRound: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.05), inside(share, 0.68, 0.9, 0.05));
  const tail = share < tailRound ? 0.75 + 0.25 * Math.sqrt(share / tailRound) : 1;
  const nose = share > 1 - noseRound ? 0.75 + 0.25 * Math.sqrt((1 - share) / noseRound) : 1;
  return (1 - waist + waist * arch) * tail * nose;
}

/**
 * Round lamps at the nose's corners (a block of the headlamp colour with a lit centre).
 * @param spr the painting context
 * @param inset px in from each side
 * @param sizePx the lamp's size, px
 */
export function roundLamps(spr: SpriteCtx, inset: number, sizePx: number): void {
  const { lengthPx: len, widthPx: wid, block } = spr;
  for (const y of [inset, wid - inset - sizePx]) {
    block(len - sizePx, y, sizePx, sizePx, HEAD);
    block(len - sizePx, y, 1, 1, SHADE_SOFT);
  }
}

/**
 * CITRONE TOO-SEE-VEE (Citroen 2CV6): the separate front wings bulging out ahead of the doors, the
 * ribbed bonnet, the long roll-back canvas roof (the second colour) from the screen to the boot,
 * the round lamps on their bar, the little boot hump.
 * @param spr the painting context
 */
function paintTwocv(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const wing = inside(share, 0.66, 0.92, 0.06);
    return mid * (0.82 + 0.18 * Math.max(wing, inside(share, 0.06, 0.28, 0.06)))
      * (share > 0.92 ? 0.8 + 0.2 * Math.sqrt((1 - share) / 0.08) : 1)
      * (share < 0.08 ? 0.78 + 0.22 * Math.sqrt(share / 0.08) : 1);
  });
  hatchCabin(spr, { rear: 0.14, roofFrom: 0.16, roofTo: 0.6, screenTo: 0.66, half: 0.7 }, trim);
  // the canvas's folds
  for (const share of [0.28, 0.4, 0.52]) {
    block(along(share), mid - Math.round(mid * 0.7) + 1, 1, Math.round(mid * 0.7) * 2 - 1,
      SHADE_SOFT);
  }
  // the ribbed bonnet, the lamps on their bar, the slim grille
  for (let y = 4; y < wid - 4; y += 2) block(along(0.68), y, along(0.24), 1, SHADE_SOFT);
  block(len - 3, 2, 1, wid - 4, CHR);
  roundLamps(spr, 1, 3);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [2, wid - 4]) block(0, y, 2, 2, TAIL);
}

/**
 * FYAT 126 (Fiat 126): the tiny two-door with its engine in the tail - the louvred engine lid
 * behind the rear glass, the short boot lid at the front, the round-cornered box, the small
 * bumpers.
 * @param spr the painting context
 */
function paintFyat126(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.08));
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.27, roofTo: 0.6, screenTo: 0.68, half: 0.74 },
    spr.roofShade);
  // the engine lid's louvres, the front lid's shut line
  for (let x = 2; x < along(0.17); x += 2) block(x, mid - 4, 1, 9, INK);
  block(along(0.7), 3, 1, wid - 6, INK);
  roundLamps(spr, 2, 3);
  block(len - 1, 2, 1, wid - 4, CHR);
  block(0, 2, 1, wid - 4, CHR);
  for (const y of [2, wid - 4]) block(1, y, 2, 2, TAIL);
}

/**
 * TRABUNT 601 (Trabant 601): the flat-sided little saloon in its Duroplast panels - the flat bonnet
 * with the narrow grille between round lamps, the short boot, the roof in the second colour (the
 * two-tone 601s), the small tail fins at the rear corners.
 * @param spr the painting context
 */
function paintTrabunt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  hatchCabin(spr, { rear: 0.22, roofFrom: 0.29, roofTo: 0.6, screenTo: 0.67, half: 0.74 }, trim);
  // the boot's and bonnet's shut lines, the fins
  block(along(0.2), 3, 1, wid - 6, INK);
  block(along(0.69), 3, 1, wid - 6, INK);
  for (const y of [0, wid - 1]) block(0, y, along(0.08), 1, SHINE);
  block(len - 2, mid - 5, 1, 11, MESH);
  roundLamps(spr, 2, 3);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
}

/**
 * FJORD KAR (Ford Ka Mk1): the oval three-door bubble, its unpainted grey bumpers and arch
 * mouldings wrapping the corners (the second colour), the oval lamps swept into the wings, the
 * small rear glass in the rounded tailgate.
 * @param spr the painting context
 */
function paintKar(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.1, 0.12));
  for (const [from, until] of [[0.02, 0.3], [0.7, 0.98]]) {
    block(along(from), 0, along(until - from), 1, trim);
    block(along(from), wid - 1, along(until - from), 1, trim);
  }
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.16, roofTo: 0.56, screenTo: 0.68, half: 0.72 },
    spr.roofShade);
  block(len - 1, 3, 1, wid - 6, trim);
  block(0, 3, 1, wid - 6, trim);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [2, wid - 5]) block(1, y, 2, 3, TAIL);
}

/**
 * HONDER JASS (Honda Jazz Mk1): the tall one-box five-door - the very short bonnet, the long raked
 * screen, the long roof, the upright tailgate with its tall lamps up the pillars.
 * @param spr the painting context
 */
function paintJass(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.04, 0.1));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.11, roofTo: 0.6, screenTo: 0.76, half: 0.76 },
    spr.roofShade);
  block(along(0.78), 3, 1, wid - 6, INK);
  for (const y of [1, wid - 6]) block(len - 3, y, 3, 5, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [0, wid - 2]) block(1, y, along(0.1), 2, TAIL);
}

/**
 * DARCIA SANDYRO (Dacia Sandero Mk1): the plain five-door hatch - the upright tailgate, the
 * square-ish lamps and the chrome-barred grille, the black door handles and mirrors.
 * @param spr the painting context
 */
function paintSandyro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.14, roofTo: 0.58, screenTo: 0.7, half: 0.74 },
    spr.roofShade);
  block(along(0.71), 3, 1, wid - 6, INK);
  for (const y of [2, wid - 6]) block(len - 3, y, 3, 4, HEAD);
  block(len - 2, mid - 5, 1, 11, MESH);
  block(len - 2, mid - 4, 1, 9, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * KIYA SEED (Kia Ceed, the first): the five-door hatch with its swept lamps, the narrow grille
 * with its chrome bar, the raked tailgate between the wrap-round tail lamps.
 * @param spr the painting context
 */
function paintSeed(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.06, 0.1));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.16, roofTo: 0.58, screenTo: 0.7, half: 0.72 },
    spr.roofShade);
  block(along(0.72), 3, 1, wid - 6, INK);
  for (const y of [1, wid - 7]) block(len - 4, y, 4, 6, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 1, mid - 3, 1, 7, CHR);
  for (const y of [0, wid - 4]) block(0, y, 3, 4, TAIL);
}

/**
 * MADZA FREE (Mazda3, the first hatch): the low sporty five-door - the long sloping bonnet with
 * its creases over the wings, the five-point grille, the steeply raked tailgate with the
 * round-in-square tail lamps, the roof spoiler's lip.
 * @param spr the painting context
 */
function paintMadzaFree(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.06, 0.12));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.18, roofTo: 0.56, screenTo: 0.68, half: 0.7 },
    spr.roofShade);
  for (const y of [4, wid - 5]) block(along(0.7), y, along(0.26), 1, SHINE);
  block(along(0.17), mid - Math.round(mid * 0.7), 1, Math.round(mid * 0.7) * 2 + 1, INK);
  for (const y of [1, wid - 6]) block(len - 4, y, 4, 5, HEAD);
  block(len - 2, mid - 3, 2, 7, MESH);
  block(len - 1, mid, 1, 1, CHR);
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
}

/**
 * A kei roadster's cockpit: the short windscreen, the two seats open to the sky or under its
 * top, the roll hoops (or the top's colour), between the given shares.
 * @param spr the painting context
 * @param from the cockpit's back, a share of the length
 * @param until the screen's top, a share of the length
 * @param topCol the top's colour, or '' when open
 */
export function keiCockpit(spr: SpriteCtx, from: number, until: number, topCol: string): void {
  const { mid, third, block, along } = spr;
  const back = along(from), screen = along(until), cabinHalf = Math.round(mid * 0.68);
  block(back, mid - cabinHalf, screen - back, cabinHalf * 2 + 1, topCol || INK);
  if (!topCol) {
    for (const y of [mid - cabinHalf + 2, mid + 2]) {
      block(back + 2, y, screen - back - 5, cabinHalf - 3, GLASS_HI);
    }
  }
  block(back, mid - cabinHalf, screen - back, 1, SHINE);
  block(screen - 3, mid - cabinHalf, 3, cabinHalf * 2 + 1, GLASS);
  block(screen - 3, mid - cabinHalf - 2, 2, 2, third);
  block(screen - 3, mid + cabinHalf + 1, 2, 2, third);
}

/**
 * SUZOOKI CAPUCHINO (Suzuki Cappuccino): the long-bonnet front-engined kei roadster, its
 * three-piece hard top on (the second colour, the T-bar between the roof panels), the short
 * tail, the slim lamps.
 * @param spr the painting context
 */
function paintCapuchino(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.08, 0.14));
  keiCockpit(spr, 0.2, 0.5, trim);
  block(along(0.2), mid, along(0.27), 1, SHADE_SOFT);
  // the long bonnet's vent, the lamps
  block(along(0.7), mid - 3, along(0.08), 7, INK);
  for (const y of [2, wid - 5]) block(len - 3, y, 3, 3, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * HONDER BEET (Honda Beat): the mid-engined kei roadster - the cockpit well forward, its soft top
 * down, the engine deck behind the seats with its louvres, the short nose with the round lamps.
 * @param spr the painting context
 */
function paintBeet(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.14));
  keiCockpit(spr, 0.38, 0.68, '');
  for (let x = along(0.12); x < along(0.32); x += 2) block(x, mid - 5, 1, 11, INK);
  roundLamps(spr, 2, 3);
  block(len - 1, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * DYEHATSU COPENN (Daihatsu Copen, the first): the round little roadster, its folding hard top
 * closed in the body's colour, the short round tail, the big round lamps and the oval mouth.
 * @param spr the painting context
 */
function paintCopenn(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.16, 0.16));
  keiCockpit(spr, 0.25, 0.6, spr.roofShade);
  block(along(0.2), mid - 4, 2, 9, GLASS);
  roundLamps(spr, 2, 4);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [2, wid - 5]) block(1, y, 2, 3, TAIL);
}

/**
 * SUZOOKI JIMMINY (Suzuki Jimny JB43): the upright three-door box on its black arch flares (the
 * second colour), the spare wheel on the side-hinged tailgate, the clamshell bonnet, the
 * five-slot grille between the round lamps.
 * @param spr the painting context
 */
function paintJimminy(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  for (const [from, until] of [[0.06, 0.3], [0.7, 0.94]]) {
    block(along(from), 0, along(until - from), 1, trim);
    block(along(from), wid - 1, along(until - from), 1, trim);
  }
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.1, roofTo: 0.6, screenTo: 0.68, half: 0.76 },
    spr.roofShade);
  // the spare wheel on the tailgate (seen over the tail), the bonnet's shut lines
  block(-2, mid - 5, 3, 11, INK);
  block(-2, mid - 2, 3, 5, MESH);
  for (const y of [3, wid - 4]) block(along(0.69), y, along(0.29), 1, INK);
  for (let y = mid - 4; y <= mid + 4; y += 2) block(len - 2, y, 1, 1, MESH);
  roundLamps(spr, 2, 3);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
}

/** Batch 5's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BEGINNER_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['citrone-2cv', { paint: paintTwocv, bare: true }],
  ['fyat-126', { paint: paintFyat126, bare: true }],
  ['trabunt-601', { paint: paintTrabunt, bare: true }],
  ['fjord-kar', { paint: paintKar, bare: true }],
  ['honder-jass', { paint: paintJass, bare: true }],
  ['darcia-sandyro', { paint: paintSandyro, bare: true }],
  ['kiya-seed', { paint: paintSeed, bare: true }],
  ['madza-free', { paint: paintMadzaFree, bare: true }],
  ['suzooki-capuchino', { paint: paintCapuchino, bare: true }],
  ['honder-beet', { paint: paintBeet, bare: true }],
  ['dyehatsu-copenn', { paint: paintCopenn, bare: true }],
  ['suzooki-jimminy', { paint: paintJimminy, bare: true }],
];
