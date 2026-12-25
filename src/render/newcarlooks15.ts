// render/newcarlooks15.ts - THE NEXT GEN CUP CARS from above (newcars15.ts), nose +x: one spec
// chassis under three manufacturer bodies, so one shared body (the wide slab, the roof panel with
// its number, the windscreen's tear-off strip, the window net, the bonnet panel, sticker lamps,
// the spoiler) and three noses, three greenhouses, three tails and three sets of graphics: the
// Camaro's low wide grille slot and slit lamps, the Mustang's pointed shark nose and three-bar
// lamps, the Camry's tall blunt grille mouth and full-width tail strip.
import { CHR, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin } from "./rxcarlooks.ts";

/** What differs between the three bodies. */
interface NextGenBody {
  // the nose's plan: how far the half width falls over the last `noseShare` of the length
  noseShare: number; noseDrop: number;
  // the greenhouse: where the roof starts, ends, and the screen's foot, and its half width
  roofFrom: number; roofTo: number; screenTo: number; half: number;
}

/**
 * The slab shared by the three: the plan with its nose, the greenhouse, the roof number panel, the
 * windscreen's tear-off strip, the window net's dots, the bonnet panel (the second colour) with
 * its pins, the splitter.
 * @param spr the painting context
 * @param body what differs
 */
function nextGenSlab(spr: SpriteCtx, body: NextGenBody): void {
  const { lengthPx: len, widthPx: wid, mid, outline, trim, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const nose = share > 1 - body.noseShare
      ? 1 - body.noseDrop * ((share - (1 - body.noseShare)) / body.noseShare) ** 1.6 : 1;
    return mid * 0.97 * nose * (share < 0.02 ? 0.94 : 1);
  });
  hatchCabin(spr, { rear: 0.2, roofFrom: body.roofFrom, roofTo: body.roofTo,
    screenTo: body.screenTo, half: body.half }, spr.roofShade);
  block(along(body.roofFrom) + 1, mid - 4, along(body.roofTo - body.roofFrom) - 2, 9, '#f0f0f0');
  block(along(body.roofFrom) + 3, mid - 2, 2, 5, '#1c1e24');
  block(along(body.roofFrom) + 7, mid - 2, 2, 5, '#1c1e24');
  block(along(body.roofTo), mid, along(body.screenTo - body.roofTo), 1, '#56606e');
  for (let x = along(body.roofFrom) + 2; x < along(body.roofTo); x += 2) {
    block(x, 1, 1, 1, '#111');
  }
  block(along(body.screenTo + 0.04), 4, along(0.9 - body.screenTo - 0.04), wid - 8, outline);
  block(along(body.screenTo + 0.05), 5, along(0.9 - body.screenTo - 0.06), wid - 10, trim);
  for (const y of [6, wid - 7]) block(along(0.92), y, 1, 1, CHR);
  block(len, 3, 1, wid - 6, INK);
}

/**
 * The spoiler and the tail: the blade across the back (with end plates when asked), the diffuser
 * under it.
 * @param spr the painting context
 * @param plates the blade's end plates, px high (0: none)
 */
function nextGenTail(spr: SpriteCtx, plates: number): void {
  const { widthPx: wid, outline, third, block } = spr;
  if (!spr.spec.noWing) {   // (not once knocked off)
    block(-1, 1, 3, wid - 2, outline);
    block(0, 2, 1, wid - 4, third);
    if (plates) for (const y of [1, wid - 2]) block(-1, y, plates, 1, INK);
  }
  block(2, 4, 1, wid - 8, SHADE_SOFT);
}

/**
 * NAFFCAR CHEVVY CAMARRO ZL1 (Chevrolet Camaro ZL1): low and wide - the broad nose with a wide
 * black grille slot, long slit lamps, two vents in the bonnet, twin racing stripes (the third
 * colour) over roof and bonnet, split tail lamps.
 * @param spr the painting context
 */
function paintChevvy(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  nextGenSlab(spr, { noseShare: 0.1, noseDrop: 0.1, roofFrom: 0.3, roofTo: 0.5, screenTo: 0.62,
    half: 0.5 });
  block(len - 2, mid - 9, 2, 19, INK);
  block(len - 2, mid - 9, 1, 19, MESH);
  for (const y of [2, wid - 4]) block(len - 7, y, 6, 2, HEAD);
  for (const y of [mid - 6, mid + 4]) block(along(0.78), y, along(0.08), 2, INK);
  for (const y of [mid - 3, mid + 2]) block(along(0.12), y, along(0.78), 1, third);
  for (const y of [3, wid - 5]) {
    block(2, y, 1, 2, TAIL);
    block(2, y + 3 * (y < mid ? 1 : -1), 1, 1, TAIL);
  }
  nextGenTail(spr, 0);
}

/**
 * NAFFCAR FJORD MUSTUNG DARK HOARSE (Ford Mustang Dark Horse): the pointed shark nose narrowing to
 * the front, the three-bar lamps, a raised line down the bonnet, a side stripe (the third colour),
 * end plates on the spoiler, three-bar tail lamps.
 * @param spr the painting context
 */
function paintFjordNextGen(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  nextGenSlab(spr, { noseShare: 0.16, noseDrop: 0.36, roofFrom: 0.28, roofTo: 0.54,
    screenTo: 0.64, half: 0.54 });
  block(len - 2, mid - 3, 2, 7, INK);
  block(len - 3, mid, 3, 1, MESH);
  for (const y of [2, wid - 6]) {
    for (let bar = 0; bar < 3; bar++) block(len - 8 + bar * 2, y + bar, 2, 2, HEAD);
  }
  block(along(0.7), mid, along(0.26), 1, SHINE);
  for (const y of [1, wid - 2]) block(along(0.1), y, along(0.5), 1, third);
  for (const y of [3, wid - 6]) {
    for (let bar = 0; bar < 3; bar++) block(2, y + bar, 1, 1, TAIL);
  }
  nextGenTail(spr, 3);
}

/**
 * NAFFCAR TOYOTER CAMREE XSE (Toyota Camry XSE): the tall blunt nose with its big grille mouth,
 * large angular lamp stickers, two creases down the bonnet, a split livery (the third colour on
 * the lower flanks), the full-width tail lamp strip.
 * @param spr the painting context
 */
function paintToyoterNextGen(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  nextGenSlab(spr, { noseShare: 0.05, noseDrop: 0.05, roofFrom: 0.28, roofTo: 0.47,
    screenTo: 0.6, half: 0.56 });
  block(len - 3, mid - 7, 3, 15, INK);
  block(len - 3, mid - 7, 1, 15, CHR);
  for (const y of [1, wid - 5]) {
    block(len - 8, y, 7, 3, HEAD);
    block(len - 4, y + (y < mid ? 3 : -1), 3, 2, HEAD);
  }
  for (const y of [mid - 4, mid + 4]) {
    block(along(0.72), y, along(0.22), 1, SHINE);
    block(along(0.72), y + 1, along(0.22), 1, SHADE_SOFT);
  }
  for (const y of [1, wid - 3]) block(along(0.06), y, along(0.5), 2, third);
  block(1, 3, 1, wid - 6, TAIL);
  nextGenTail(spr, 0);
}

/** The Next Gen cars' bodies by id (render/carlooks.ts LOOKS takes them). */
export const NEXTGEN_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['naffcar-chevvy', { paint: paintChevvy, bare: true }],
  ['naffcar-fjord', { paint: paintFjordNextGen, bare: true }],
  ['naffcar-toyoter', { paint: paintToyoterNextGen, bare: true }],
];
