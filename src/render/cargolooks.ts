// render/cargolooks.ts - THE TRAILER BODIES AND THEIR LOADS from above (physics/cargo.ts; a trailer
// spec's `cargo` id, set by physics/trailer.ts with ?cargo): a flatbed with steel pipes, pallets
// or a container, a dry freight box, a fuel and a milk tanker, nose +x with the kingpin at the
// front. The sprite is cached by id and cargo (render/carsprite.ts), so each is painted once.
import { CHR, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, STEEL, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { CARGO_CHOICES } from "../physics/cargo.ts";

/**
 * The trailer's rear: the twin rear lamps, the under-run bar, the number plate.
 * @param spr the painting context
 */
function trailerTail(spr: SpriteCtx): void {
  const { widthPx: wid, mid, block } = spr;
  block(-1, 2, 1, wid - 4, INK);
  for (const y of [1, wid - 4]) block(0, y, 1, 3, TAIL);
  block(-1, mid - 2, 1, 5, '#e8d34a');
}

/**
 * The flatbed: the steel deck, the low side rails, the headboard at the nose with the kingpin's
 * plate, the twist-lock castings along the edges.
 * @param spr the painting context
 */
function flatbedDeck(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * (x < 1 || x > len - 2 ? 0.96 : 1));
  block(1, 3, len - 2, wid - 6, '#8a8f98');
  for (let x = along(0.04); x < len - 3; x += along(0.1)) block(x, 3, 1, wid - 6, SHADE_SOFT);
  for (const y of [1, wid - 3]) block(1, y, len - 2, 2, STEEL);
  block(len - 3, 1, 3, wid - 2, '#9aa0a8');
  block(len - 3, 1, 1, wid - 2, SHINE);
  block(along(0.88), mid - 2, 3, 5, INK);
  for (const share of [0.08, 0.3, 0.52, 0.74]) {
    for (const y of [2, wid - 4]) block(along(share), y, 2, 2, INK);
  }
}

/**
 * A stack of steel pipes lying lengthways: rows of steel tubes with a highlight, their rusty ends.
 * @param spr the painting context
 */
function loadPipes(spr: SpriteCtx): void {
  const { widthPx: wid, block, along } = spr;
  for (let y = 4; y < wid - 5; y += 3) {
    block(along(0.07), y, along(0.78), 2, '#6f757e');
    block(along(0.07), y, along(0.78), 1, '#a9aeb6');
    block(along(0.07), y, 1, 2, '#5a4030');
    block(along(0.85), y, 1, 2, '#5a4030');
  }
  for (const share of [0.2, 0.45, 0.7]) block(along(share), 3, 1, wid - 6, '#2a2d34');
}

/**
 * Wrapped pallets of goods in two rows, strapped.
 * @param spr the painting context
 */
function loadPallets(spr: SpriteCtx): void {
  const { widthPx: wid, mid, block, along } = spr;
  const pallet = along(0.1);
  for (let index = 0; index < 8; index++) {
    const start = along(0.06) + index * (pallet + 1);
    const shade = index % 2 ? '#d9d6c8' : '#cfcab8';
    for (const y of [4, mid + 1]) {
      block(start, y, pallet, mid - 5, shade);
      block(start, y, pallet, 1, SHINE);
      block(start + Math.round(pallet / 2), y, 1, mid - 5, '#3a3d45');
    }
  }
  block(along(0.05), mid, along(0.88), 1, '#2a2d34');
  block(along(0.05), 2, along(0.88), 1, STEEL);
  block(along(0.05), wid - 3, along(0.88), 1, STEEL);
}

/**
 * A 40 foot container: its corrugated roof, the door end at the tail with its locking bars, the
 * corner castings.
 * @param spr the painting context
 */
function loadContainer(spr: SpriteCtx): void {
  const { widthPx: wid, mid, block, along } = spr;
  const from = along(0.04), length = along(0.9);
  block(from, 2, length, wid - 4, '#a8431f');
  for (let y = 3; y < wid - 3; y += 2) block(from, y, length, 1, '#8c3618');
  block(from, 2, length, 1, '#c25a30');
  for (const x of [from, from + length - 2]) {
    for (const y of [2, wid - 4]) block(x, y, 2, 2, INK);
  }
  block(from, mid - 4, 1, 9, STEEL);
  block(from + 2, mid, 1, 1, INK);
  block(from + length - 1, 3, 1, wid - 6, '#6a2a12');
}

/**
 * The dry freight box: a flat white roof with its seams and rooflights, a stripe down the middle
 * (the livery), the rear doors with their locking bars.
 * @param spr the painting context
 */
function freightBox(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * (x < 1 || x > len - 2 ? 0.96 : 1));
  block(1, 3, len - 3, wid - 6, '#f2f3ef');
  for (let x = along(0.06); x < len - 4; x += along(0.09)) block(x, 3, 1, wid - 6, '#d8dad4');
  for (const y of [1, wid - 3]) block(1, y, len - 2, 2, '#8a9099');
  block(along(0.04), mid - 1, along(0.86), 3, '#1d3f8f');
  for (const share of [0.2, 0.5, 0.75]) block(along(share), 5, along(0.06), 3, '#bcd6e8');
  block(len - 3, 1, 3, wid - 2, '#9aa0a8');
  block(along(0.88), mid - 2, 3, 5, INK);
  block(0, mid, 2, 1, INK);
  for (const y of [mid - 6, mid - 3, mid + 3, mid + 6]) block(0, y, 2, 1, STEEL);
}

/**
 * A road tanker: the long rounded steel barrel (the fuel one white with a hazard-orange band, the
 * milk one polished steel with a blue band), the ridge of its top, the manlids along it, the
 * rear valve cabinet.
 * @param spr the painting context
 * @param liquid what it carries
 */
function tanker(spr: SpriteCtx, liquid: 'fuel' | 'milk'): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => {
    const end = Math.min(x, len - 1 - x);
    return mid * 0.86 * (end < 4 ? 0.7 + 0.075 * end : 1);
  });
  const steel = liquid === 'fuel' ? '#e4e5e1' : '#c9ccd4';
  const band = liquid === 'fuel' ? '#d4561c' : '#2f5fa8';
  block(3, 4, len - 6, wid - 8, steel);
  block(3, 4, len - 6, 2, SHINE);
  block(3, wid - 6, len - 6, 2, SHADE_SOFT);
  block(3, mid, len - 6, 1, CHR);
  block(along(0.1), 4, along(0.7), wid - 8, steel);
  block(along(0.18), 4, 3, wid - 8, band);
  block(along(0.68), 4, 3, wid - 8, band);
  for (const share of [0.14, 0.32, 0.5, 0.66, 0.8]) {
    block(along(share), mid - 2, 4, 5, '#4a4f58');
    block(along(share) + 1, mid - 1, 2, 3, '#7a808a');
  }
  block(len - 4, 2, 3, wid - 4, '#9aa0a8');
  block(along(0.9), mid - 2, 3, 5, INK);
  block(0, mid - 4, 3, 9, INK);
  if (liquid === 'fuel') block(along(0.4), mid + 3, 3, 3, '#e8b02a');
}

/**
 * Paints a cargo trailer: its body, its load, its tail.
 * @param spr the painting context
 * @param cargoId the physics/cargo.ts choice
 * @returns true when it is one of them (the caller paints the curtainsider otherwise)
 */
export function paintCargoTrailer(spr: SpriteCtx, cargoId: string | undefined): boolean {
  const choice = CARGO_CHOICES.find((entry) => entry.id === cargoId);
  if (!choice) return false;
  if (choice.body === 'flatbed') {
    flatbedDeck(spr);
    if (choice.load === 'pipes') loadPipes(spr);
    else if (choice.load === 'pallets') loadPallets(spr);
    else loadContainer(spr);
  } else if (choice.body === 'box') {
    freightBox(spr);
  } else {
    tanker(spr, choice.liquid ?? 'fuel');
  }
  trailerTail(spr);
  return true;
}
