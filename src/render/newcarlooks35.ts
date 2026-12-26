// render/newcarlooks35.ts - ?cars26=1's BODIES from above (newcars35.ts), nose +x, in the house
// style (render/newcarlooks.ts planBody and the batch helpers): the Jagwar E-Typo's long
// tapering bonnet and fastback, the X-Typo's four-door saloon, the Lotuss Eliss's open mid-engined
// roadster with its side intakes, the Espree's wedge, the Aston Martyr DB5's notchback GT and the
// DBS V12's wide grille and bonnet vents.
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, planBody } from './newcarlooks.ts';
import { SHADE_SOFT, SHINE } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { FIX } from '../core/fixes.ts';
import { keiCockpit, roundLamps, roundPlan } from './beginnerlooks.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * JAGWAR E-TYPO (Jaguar E-Type fixed head coupe): the very long, tapering bonnet with its centre
 * bulge, the oval mouth with its chrome rim, the headlamps in the wing tips, the small cabin set
 * well back under a fastback that runs to a narrow tail with its round lamps.
 * @param spr the painting context
 */
function paintEtype(spr: SpriteCtx): void {
  const { lengthPx: len, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.2, 0.3));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.14, roofTo: 0.34, screenTo: 0.47, half: 0.56 },
    spr.roofShade);
  block(along(0.52), mid - 2, along(0.34), 5, SHADE_SOFT);
  block(along(0.52), mid - 2, along(0.34), 1, SHINE);
  block(len - 4, mid - 4, 3, 9, INK);
  block(len - 5, mid - 5, 1, 11, CHR);
  for (const y of [mid - 7, mid + 6]) block(len - 11, y, 4, 2, HEAD);
  for (const y of [mid - 4, mid + 3]) block(0, y, 2, 2, TAIL);
}

/**
 * JAGWAR X-TYPO (Jaguar X-Type saloon): the four-door saloon - the oval grille between the
 * swept lamps, the long bonnet, the sedan's boot with its lip and the slim tail-lamp bars.
 * @param spr the painting context
 */
function paintXtype(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.1, 0.14));
  hatchCabin(spr, { rear: 0.15, roofFrom: 0.25, roofTo: 0.5, screenTo: 0.65, half: 0.62 },
    spr.roofShade);
  block(along(0.14), 3, 1, wid - 6, SHADE_SOFT);
  block(along(0.4), 1, 1, 3, INK);
  block(along(0.4), wid - 4, 1, 3, INK);
  for (const y of [1, wid - 5]) block(len - 7, y, 6, 3, HEAD);
  block(len - 3, mid - 4, 3, 9, MESH);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 3, mid + 5, 3, 1, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  block(along(0.08), mid - 3, 1, 7, SHADE_SOFT);
}

/**
 * LOTUSS ELISS (Lotus Elise S2): the tiny open mid-engined roadster - the wide-hipped body, the
 * two seats and roll hoop, the engine cover with its louvres, the side intakes ahead of the rear
 * wheels, the bulging round lamps and the central exhaust.
 * @param spr the painting context
 */
function paintEliss(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.16, 0.12, 0.2));
  keiCockpit(spr, 0.34, 0.62, '');
  block(along(0.08), mid - 5, along(0.24), 11, spr.roofShade);
  for (let x = along(0.1); x < along(0.3); x += 3) block(x, mid - 3, 1, 7, INK);
  block(along(0.34), mid - 4, 2, 9, third);
  for (const y of [0, wid - 3]) block(along(0.26), y, along(0.1), 3, INK);
  roundLamps(spr, 3, 3);
  block(len - 2, mid - 3, 2, 7, MESH);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  block(0, mid - 1, 1, 3, INK);
}

/**
 * LOTUSS ESPREE V8 (Lotus Esprit V8): the low wedge - the sharply pointed nose with its slim
 * closed lamps, the fastback roof into the engine cover, the big side intakes ahead of the rear
 * wheels, the wide tail with its bar of lamps under the lip spoiler.
 * @param spr the painting context
 */
function paintEspree(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  // the wedge: the plan narrows from the front wheels to a blunt point
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const wedge = share > 0.68 ? 1 - 0.5 * Math.pow((share - 0.68) / 0.32, 1.4) : 1;
    return mid * roundPlan(share, 0.1, 0.08, 0.05) * wedge;
  });
  hatchCabin(spr, { rear: 0.16, roofFrom: 0.26, roofTo: 0.46, screenTo: 0.64, half: 0.54 },
    spr.roofShade);
  block(along(0.03), mid - 6, along(0.13), 13, SHADE_SOFT);
  for (const y of [0, wid - 4]) block(along(0.2), y, along(0.12), 4, INK);
  for (const y of [mid - 8, mid + 6]) block(len - 7, y, 5, 3, HEAD);
  block(len - 2, mid - 4, 2, 9, MESH);
  block(0, 1, 2, wid - 2, third);
  block(1, 2, 1, wid - 4, TAIL);
}

/**
 * ASTON MARTYR DB5 (Aston Martin DB5): the long-bonnet GT - the upright oval grille with its
 * chrome rim, the lamps in the wings, the centre bonnet scoop, the notchback cabin and boot.
 * @param spr the painting context
 */
function paintDb5(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.09, 0.14, 0.2));
  hatchCabin(spr, { rear: 0.14, roofFrom: 0.22, roofTo: 0.44, screenTo: 0.57, half: 0.58 },
    spr.roofShade);
  block(along(0.14), 3, 1, wid - 6, SHADE_SOFT);
  block(along(0.66), mid - 3, along(0.12), 7, SHADE_SOFT);
  block(along(0.66), mid - 3, along(0.12), 1, SHINE);
  block(len - 3, mid - 4, 3, 9, MESH);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 3, mid + 5, 3, 1, CHR);
  for (const y of [1, wid - 4]) block(len - 8, y, 4, 3, HEAD);
  for (const y of [2, wid - 5]) block(0, y, 2, 3, TAIL);
}

/**
 * ASTON MARTYR DBS V12 (Aston Martin DBS): the wide, muscular GT - the big grille across the
 * nose, the slim lamps, the two bonnet vents, the carbon panel in the third colour, the
 * ducktail and the full-width tail-lamp strip over the diffuser.
 * @param spr the painting context
 */
function paintDbs(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.09, 0.14));
  hatchCabin(spr, { rear: 0.13, roofFrom: 0.22, roofTo: 0.48, screenTo: 0.65, half: 0.6 },
    spr.roofShade);
  block(along(0.68), mid - 7, along(0.26), 15, third);
  for (const y of [mid - 5, mid + 4]) block(along(0.7), y, along(0.12), 1, INK);
  block(len - 3, 4, 3, wid - 8, INK);
  block(len - 3, 3, 1, wid - 6, CHR);
  for (const y of [1, wid - 5]) block(len - 7, y, 6, 3, HEAD);
  block(0, 2, 1, wid - 4, TAIL);
  block(along(0.04), 3, 1, wid - 6, SHADE_SOFT);
  block(0, mid - 5, 2, 11, INK);
}

/** ?cars26=1's bodies by id (render/carlooks.ts LOOKS takes them). */
const ALL_LOOKS: Look[] = [
  ['jagwar-etype', { paint: paintEtype, bare: true }] as Look,
  ['jagwar-xtype', { paint: paintXtype, bare: true }] as Look,
  ['lotuss-eliss', { paint: paintEliss, bare: true }] as Look,
  ['lotuss-espree', { paint: paintEspree, bare: true }] as Look,
  ['aston-db5', { paint: paintDb5, bare: true }] as Look,
  ['aston-dbs', { paint: paintDbs, bare: true }] as Look,
];

/** The bodies in use (none with ?cars26 off). */
export const LOOKS35: Look[] = FIX.cars26 ? ALL_LOOKS : [];
