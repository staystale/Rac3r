// render/sstlooks.ts - THE STADIUM SUPER TRUCKS FROM ABOVE, built from the real trucks (?sstlook,
// owner 12-08: "I don't really like how they look ... based on real images of Super Trucks").
// Nose +x. What the real trucks show from above (Wikipedia "Stadium Super Trucks"; The Checkered
// Flag, "Introducing Stadium Super Trucks", 2015; the series' photographs): a pickup-style
// fibreglass shell 4.09 m long and 1.75 m wide over a steel tube frame - a short tall cab, a short
// bonnet with a raised scoop and its pins, an OPEN BED behind the cab (the roll hoop and the tube
// frame show in it), and across the very back a big FLAT WING on two endplates, as wide as the
// truck. The 35 in tyres (0.89 m) stand OUTBOARD of the narrow shell at all four corners, the
// fender only a thin ridge over each, a coil-over standing beside it (660 mm of travel).
// Liveries: the SST-1 the white, red and blue of the series' own look with its number on the roof;
// the SST-2 Lite black with a yellow and orange flame. Built from render/newcarlooks.ts's helpers
// like the other researched cars.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { GLASS_HI, INK, MESH, STEEL, inside, planBody } from "./newcarlooks.ts";
import { SHINE, SHADE_SOFT } from "./newcarlooks2.ts";

/** One truck's livery: the colours that are not the sprite's own. */
interface Livery {
  // the bonnet's and roof's stripe, the second stripe, the wing blade, its endplates, the number
  // panel and its digits, the roof
  stripe: string; stripe2: string; wing: string; plate: string; panel: string; digit: string;
  roof: string;
  // the bed's end (the cab's back) and the cab's roof, as shares of the length; the flame
  bedTo: number; cabLen: number; flame: boolean;
}

const SST1_LIVERY: Livery = { stripe: '#c42a22', stripe2: '#1f4aa6', wing: '#1f4aa6',
  plate: '#c42a22', panel: '#f6f4ea', digit: '#16181d', roof: '#ecebe4', bedTo: 0.4,
  cabLen: 0.2, flame: false };
const SST2_LIVERY: Livery = { stripe: '#e8c21a', stripe2: '#e5701a', wing: '#e8c21a',
  plate: '#16181d', panel: '#e8c21a', digit: '#16181d', roof: '#23262d', bedTo: 0.38,
  cabLen: 0.2, flame: true };

/**
 * The truck's plan, a half width at a share of its length (0 tail, 1 nose), as a share of the
 * sprite's half: the wing across the back is the full width; the shell is narrower (the tyres
 * stand outboard of it), with a thin fender ridge over each axle, the nose narrower again.
 * @param share along the truck, 0..1
 * @returns the half width, 0..1
 */
function sstPlan(share: number): number {
  if (share < 0.115) return share < 0.01 ? 0.7 + 0.3 * (share / 0.01) : 1;
  const ridge = Math.max(inside(share, 0.13, 0.27, 0.02), inside(share, 0.72, 0.9, 0.02));
  const nose = share > 0.93 ? 1 - 0.18 * ((share - 0.93) / 0.07) : 1;
  return (0.7 + 0.13 * ridge) * nose;
}

/**
 * The wing: a flat blade across the back on two dark endplates, its edge lit, two struts and the
 * number panel.
 * @param spr the painting context
 * @param liv the livery
 */
function paintWing(spr: SpriteCtx, liv: Livery): void {
  const { widthPx: wid, mid, outline, block, along } = spr;
  const from = along(0.012), length = along(0.06);
  block(from, 1, length, wid - 2, liv.wing);
  block(from, 1, 1, wid - 2, CHR);
  block(from + length - 1, 1, 1, wid - 2, SHADE_SOFT);
  block(from + 1, 2, 1, wid - 4, SHINE);
  const plateLength = along(0.115) - along(0.005);
  for (const side of [1, wid - 3]) block(along(0.005), side, plateLength, 2, liv.plate);
  for (const side of [1, wid - 2]) block(along(0.005), side, plateLength, 1, outline);
  const strut = Math.round(mid * 0.5);
  for (const side of [mid - strut, mid + strut - 1]) {
    block(along(0.075), side, along(0.04), 2, STEEL);
  }
  block(from + 2, mid - 3, length - 4, 7, liv.panel);
  block(from + 3, mid - 2, length - 6, 2, liv.digit);
  block(from + 3, mid + 1, length - 6, 2, liv.digit);
}

/**
 * The open bed: a dark floor with its ribs, the tube frame's two rails and the hoop at the cab.
 * @param spr the painting context
 * @param liv the livery
 * @param shell the shell's half width, px
 */
function paintBed(spr: SpriteCtx, liv: Livery, shell: number): void {
  const { mid, block, along } = spr;
  const from = along(0.125), until = along(liv.bedTo), half = Math.round(shell * 0.86);
  block(from, mid - half, until - from, half * 2 + 1, '#1a1c22');
  for (let col = from + 3; col < until - 2; col += 5) {
    block(col, mid - half + 1, 1, half * 2 - 1, '#252830');
  }
  for (const side of [mid - half, mid + half]) block(from, side, until - from, 1, STEEL);
  block(until - 2, mid - half, 2, half * 2 + 1, STEEL);
  block(from + along(0.06), mid - 2, along(0.08), 5, '#22252c');
}

/**
 * The cab: the roof with its stripes and number panel, the glass at its back, the raked screen.
 * @param spr the painting context
 * @param liv the livery
 * @param shell the shell's half width, px
 */
function paintCab(spr: SpriteCtx, liv: Livery, shell: number): void {
  const { mid, light, block, along } = spr;
  const from = along(liv.bedTo), until = along(liv.bedTo + liv.cabLen);
  const half = Math.round(shell * 0.92), roofLength = until - from - 2;
  block(from, mid - half, 2, half * 2 + 1, GLASS);
  block(from + 2, mid - half, roofLength, half * 2 + 1, liv.roof);
  block(from + 2, mid - half, roofLength, 1, light);
  block(from + 2, mid + half, roofLength, 1, STEEL);
  block(from + 2, mid - 6, roofLength, 2, liv.stripe);
  block(from + 2, mid + 5, roofLength, 2, liv.stripe);
  block(from + 4, mid - 4, roofLength - 4, 9, liv.panel);
  block(from + 5, mid - 3, roofLength - 6, 2, liv.digit);
  block(from + 5, mid, roofLength - 6, 2, liv.digit);
  for (let col = until; col < until + along(0.07); col++) {
    const rake = Math.round((col - until) * 0.25);
    block(col, mid - half + rake, 1, (half - rake) * 2 + 1, GLASS);
  }
  block(until + 1, mid - half + 2, 1, half * 2 - 3, GLASS_HI);
}

/**
 * The bonnet: the stripe, the raised scoop with its slats, the pins, and the SST-2's flame.
 * @param spr the painting context
 * @param liv the livery
 * @param from the bonnet's back, px
 */
function paintBonnet(spr: SpriteCtx, liv: Livery, from: number): void {
  const { lengthPx: len, mid, block, along } = spr;
  const until = len - 4;
  block(from, mid - 2, until - from, 5, liv.stripe);
  block(from + along(0.03), mid - 5, along(0.09), 11, INK);
  for (let col = from + along(0.04); col < from + along(0.11); col += 2) {
    block(col, mid - 4, 1, 9, STEEL);
  }
  for (const side of [mid - 8, mid + 8]) {
    block(from + 2, side, 1, 1, CHR);
    block(until - 3, side, 1, 1, CHR);
  }
  block(from, mid - 7, 1, 15, liv.stripe2);
  if (!liv.flame) return;
  for (const side of [-1, 1]) {
    for (let tongue = 0; tongue < 3; tongue++) {
      const length = along(0.2) - tongue * 4;
      const across = mid + side * (6 + tongue * 2) - (side > 0 ? 0 : 1);
      const colour = tongue === 1 ? liv.stripe2 : liv.stripe;
      block(from + along(0.02) + tongue * 3, across, length, 2, colour);
      block(from + along(0.02) + tongue * 3 + length, across, 2, 1, liv.stripe);
    }
  }
}

/**
 * The nose and tail: the tube bumper, the grille between four lamps, the tail lamps behind the
 * wing, the coil-overs and the fender ridges at the four corners.
 * @param spr the painting context
 * @param shell the shell's half width, px
 */
function paintEnds(spr: SpriteCtx, shell: number): void {
  const { lengthPx: len, widthPx: wid, mid, paint, light, block, along } = spr;
  block(len - 3, 3, 3, wid - 6, INK);
  block(len - 2, mid - 5, 1, 11, MESH);
  for (const side of [mid - 8, mid - 5, mid + 5, mid + 8]) block(len - 4, side, 2, 2, HEAD);
  block(1, mid - 7, 1, 3, TAIL);
  block(1, mid + 5, 1, 3, TAIL);
  for (const share of [0.2, 0.81]) {
    for (const side of [mid - shell - 1, mid + shell]) block(along(share), side, 2, 2, CHR);
  }
  for (const [start, end] of [[0.13, 0.27], [0.72, 0.9]]) {
    const length = along(end - start);
    for (const side of [mid - shell - 1, mid + shell]) block(along(start), side, length, 1, paint);
    for (const side of [mid - shell, mid + shell - 1]) block(along(start), side, length, 1, light);
  }
}

/**
 * One super truck from above.
 * @param spr the painting context
 * @param liv the livery
 */
function paintSst(spr: SpriteCtx, liv: Livery): void {
  const { lengthPx: len, mid, along } = spr;
  planBody(spr, (col) => mid * sstPlan(col / (len - 1)));
  const shell = Math.round(mid * 0.7);
  paintWing(spr, liv);
  paintBed(spr, liv, shell);
  paintCab(spr, liv, shell);
  paintBonnet(spr, liv, along(liv.bedTo + liv.cabLen) + along(0.07));
  paintEnds(spr, shell);
}

/** The super trucks' bodies by id (render/newcarlooks11.ts takes them with ?sstlook). */
export const SST_REAL_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['stadyum-sst1', { paint: (spr) => paintSst(spr, SST1_LIVERY), bare: true }],
  ['stadyum-sst2', { paint: (spr) => paintSst(spr, SST2_LIVERY), bare: true }],
];
