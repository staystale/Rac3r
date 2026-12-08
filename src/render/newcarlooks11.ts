// render/newcarlooks11.ts - the STADIUM SUPER TRUCKS from above (newcars11.ts), nose +x: a short
// wheelbase truck on big tyres - flared fenders over the wheels, a short bonnet, a tall cab, a
// low open bed with a tailgate wing - built from render/newcarlooks.ts helpers.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { FIX } from "../core/fixes.ts";
import { SST_REAL_LOOKS } from "./sstlooks.ts";

/**
 * A super truck's plan, a half width at a share of its length (0 tail, 1 nose), as a share of
 * the sprite's half: the fenders flared over both axles, a narrower waist between them, the
 * squared tail, the rounded nose.
 * @param share along the truck, 0..1
 * @returns the half width, 0..1
 */
function sstPlan(share: number): number {
  const fender = Math.max(inside(share, 0.05, 0.3, 0.03), inside(share, 0.7, 0.95, 0.03));
  const tail = share < 0.03 ? 0.88 + 0.12 * (share / 0.03) : 1;
  const nose = share > 0.95 ? Math.sqrt(1 - 0.45 * ((share - 0.95) / 0.05) ** 2) : 1;
  return (0.84 + 0.16 * fender) * tail * nose;
}

/**
 * One super truck: the open bed with its tailgate wing, the tall cab (the roof in the second
 * colour, the rear glass and side glass, the raked screen), the short bonnet with its band (the
 * second colour) and louvres, the tube bumper and lamps, tail lamps.
 * @param spr the painting context
 * @param bedTo where the bed ends and the cab begins, 0..1
 */
function paintSst(spr: SpriteCtx, bedTo: number): void {
  const { lengthPx: len, widthPx: wid, mid, outline, light, trim, third, roof2, block,
    along } = spr;
  planBody(spr, (x) => mid * sstPlan(x / (len - 1)));
  // the open bed: a dark floor with its rail down each side and the tailgate wing across the back
  const half = Math.round(mid * 0.72), from = along(0.04), until = along(bedTo);
  block(from, mid - half, until - from, half * 2 + 1, '#1c1e24');
  block(from, mid - half, until - from, 1, CHR);
  block(from, mid + half, until - from, 1, CHR);
  block(along(0.02), mid - half - 1, 3, half * 2 + 3, trim);
  block(along(0.02), mid - half - 1, 1, half * 2 + 3, light);
  // the cab: rear glass, the roof (the second colour), side glass, the raked windscreen
  const cabHalf = Math.round(mid * 0.7), cabTo = along(bedTo + 0.28);
  block(until, mid - cabHalf, along(0.02), cabHalf * 2 + 1, GLASS);
  block(until + along(0.02), mid - cabHalf, cabTo - until - along(0.02), cabHalf * 2 + 1, roof2);
  block(until + along(0.02), mid - cabHalf, cabTo - until - along(0.02), 1, light);
  block(until + along(0.05), mid - 3, along(0.12), 7, trim);
  for (let x = cabTo; x < cabTo + along(0.06); x++) {
    const rake = Math.round((x - cabTo) * 0.3);
    block(x, mid - cabHalf - 1 + rake, 1, (cabHalf + 1 - rake) * 2 + 1, GLASS);
  }
  block(cabTo + 1, mid - cabHalf + 1, 1, cabHalf * 2 - 1, GLASS_HI);
  // the bonnet: its band (the second colour), louvres, the line along the fenders (the third)
  block(cabTo + along(0.07), mid - 4, len - cabTo - along(0.07) - 3, 9, trim);
  for (const y of [mid - 8, mid + 6]) block(cabTo + along(0.09), y, along(0.08), 2, INK);
  block(along(0.06), mid - Math.round(mid * 0.84) + 2, along(0.88), 1, third);
  block(along(0.06), mid + Math.round(mid * 0.84) - 2, along(0.88), 1, third);
  // the tube bumper, the lamps in the nose, the tail lamps in the wing
  block(len - 1, 4, 2, wid - 8, outline);
  for (const y of [mid - 7, mid - 3, mid + 3, mid + 7]) block(len - 3, y, 2, 2, HEAD);
  block(len - 3, mid - 1, 2, 3, MESH);
  block(1, mid - half + 1, 1, 4, TAIL);
  block(1, mid + half - 4, 1, 4, TAIL);
}

/** The super trucks' bodies by id (render/carlooks.ts LOOKS takes them). */
export const SST_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] =
  FIX.sstlook ? SST_REAL_LOOKS : [
    ['stadyum-sst1', { paint: (spr) => paintSst(spr, 0.4), bare: true }],
    ['stadyum-sst2', { paint: (spr) => paintSst(spr, 0.38), bare: true }],
  ];
