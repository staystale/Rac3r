// render/armlines.ts - A WHEEL'S FIXED ARMS drawn on the car's pixel grid: the upper and lower
// arm of its wishbone and a driven wheel's drive shaft, straight or kinked by the corner's impact
// damage (render/carcorners.ts armKinkPx). The open cars draw them with their wheels
// (render/cars.ts drawWishbones), a closed car through a damage opening (drawExposed).
import { SPRITE_PPM } from "./shared.ts";
import { SUSP_SHAFT, SUSP_WISHBONE } from "../world/debris.ts";
import type { CornerShift } from "./carcorners.ts";
import type { RenderCarSpec } from "./types.ts";

// m either side of the axle where a wishbone's two arms leave the chassis
export const ARM_SPREAD_M = 0.2;
// an open-wheeler's suspension arms
export const WISHBONE = '#2a2d34', DRIVE_SHAFT = '#4a4f57', CV_JOINT = '#16181d';
/**
 * How a wheel's fixed arms are drawn: their colours, how many px wide each line is, and a lighter
 * edge round each line (none on an open car).
 */
export interface ArmsLook {
  wishbone: string; shaft: string; joint: string; widePx: number; edge?: string;
}
// an open car's arms, in the air (dark against the ground)
export const OPEN_ARMS: ArmsLook = { wishbone: WISHBONE, shaft: DRIVE_SHAFT, joint: CV_JOINT,
  widePx: 1 };
// a closed car's arms seen through a lost wing's opening or past its crushed end -
// the open cars' own look, dark and under the tyre (owner 11-16: "they should keep their old look
// still just be drawn correctly" - the lighter edge is gone), bolted to its SUBFRAME
// - THICKER on a road car than a single-seater's (owner: "maybe thicker wishbones on cars / vans
// etc like real life"): lines side by side per arm; a heavier vehicle's (a van, a 4x4, the bus,
// the trophy truck: from HEAVY_KG) thicker again
export const WELL_ARMS: ArmsLook = { ...OPEN_ARMS, widePx: 2 };
const HEAVY_ARMS: ArmsLook = { ...OPEN_ARMS, widePx: 3 };
const HEAVY_KG = 2000;

/**
 * A closed car's exposed arms' look: thicker on a heavier vehicle.
 * @param spec the car as drawn
 * @returns the look
 */
export const wellArms = (spec: RenderCarSpec): ArmsLook => (
  (spec.mass ?? 0) >= HEAVY_KG ? HEAVY_ARMS : WELL_ARMS);


/**
 * Draws a 1 px line on the car's pixel grid.
 * @param ctx the canvas (the car's frame, sprite px)
 * @param from [x, y]
 * @param dest [x, y]
 */
export function pixelLine(ctx: CanvasRenderingContext2D, from: number[], dest: number[],
  sizePx = 1): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(dest[0] - from[0]),
    Math.abs(dest[1] - from[1]))));
  // (a square sizePx wide at each step, centred on the line: 1 px is the line itself)
  const back = Math.floor(sizePx / 2);
  for (let i = 0; i <= steps; i++) {
    ctx.fillRect(Math.round(from[0] + (dest[0] - from[0]) * i / steps) - back,
      Math.round(from[1] + (dest[1] - from[1]) * i / steps) - back, sizePx, sizePx);
  }
}

/**
 * A pixel line from the chassis to the hub, its middle pushed back toward the rear and in toward
 * the body by kink.px (a bent arm; 0 straight).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param from [x, y] px
 * @param dest [x, y] px
 * @param sizePx its width
 * @param kink px the middle is pushed, and the wheel's side (-1 / 1: in is toward 0)
 */
function kinkedLine(ctx: CanvasRenderingContext2D, from: number[], dest: number[],
  sizePx: number, kink: { px: number; side: number }): void {
  if (!kink.px) {
    pixelLine(ctx, from, dest, sizePx);
    return;
  }
  const middle = [(from[0] + dest[0]) / 2 - kink.px, (from[1] + dest[1]) / 2 - kink.side * kink.px];
  pixelLine(ctx, from, middle, sizePx);
  pixelLine(ctx, middle, dest, sizePx);
}


/**
 * A wheel's suspension that does not move: its upper and lower arms, and a driven wheel's drive
 * shaft and joints (not the front's track rod, which turns with the steering).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param spec the car as drawn (its drive)
 * @param axleX the axle, m
 * @param side -1 or 1
 * @param halfWidth px from the middle to the wheel
 * @param look the colours and line width (an open car's by default)
 * @param place where the arms end: hub px the hub is drawn off its place (pushed in by the
 *   crush; the inner ends stay at the chassis), innerY px across where they leave the chassis,
 *   thrown the SUSP_* bits not drawn, kinkPx px the arms' middles are kinked back and in
 *   (armKinkPx)
 */
export function drawFixedArms(ctx: CanvasRenderingContext2D, spec: RenderCarSpec, axleX: number,
  side: number, halfWidth: number, look: ArmsLook = OPEN_ARMS,
  place: { hub?: { x: number; y: number }; innerY?: number; thrown?: number;
    kinkPx?: number } = {}): void {
  // (the lighter edge first, every line's: the dark lines go over it)
  const wheel = { axleX, side, halfWidth, hub: place.hub ?? NO_PUSH, innerY: place.innerY,
    thrown: place.thrown, kinkPx: place.kinkPx };
  if (look.edge) armLines(ctx, spec, wheel, look, 3);
  armLines(ctx, spec, wheel, look, 1);
}

/**
 * A driven wheel's drive shaft: as thick as the arms (two lines at the least), its two joints.
 * @param ctx the canvas (the car's frame, sprite px)
 * @param ends px: the chassis end's x and y (innerX, body) and the hub's (hubX, hubY)
 * @param style the colours and line width, px of each step's square (sizePx > 1 draws the
 *   lighter edge, no joints) and the kink of the middle
 */
function shaftLines(ctx: CanvasRenderingContext2D,
  ends: { innerX: number; hubX: number; body: number; hubY: number },
  style: { look: ArmsLook; sizePx: number; kink: { px: number; side: number } }): void {
  const { innerX, hubX, body, hubY } = ends, { look, sizePx, kink } = style, edge = sizePx > 1;
  ctx.fillStyle = edge ? look.edge! : look.shaft;
  for (let line = 0; line < Math.max(2, look.widePx); line++)
    kinkedLine(ctx, [innerX + line, body], [hubX + line, hubY], sizePx, kink);
  if (edge) return;
  ctx.fillStyle = look.joint;
  ctx.fillRect(Math.round(innerX) - 1, Math.round(body + kink.side * 2) - 1, 3, 2);
  ctx.fillRect(Math.round(hubX) - 1, Math.round(hubY - kink.side * 3) - 1, 3, 2);
}

/**
 * A wheel's fixed arms' lines, each a square sizePx wide at each step: the drive shaft (and its
 * joints) to a driven wheel, the two arms of its wishbone. sizePx 1 the lines in their colours;
 * more, the lighter edge round them (look.edge).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param spec the car as drawn (its drive)
 * @param wheel its axle (m), side (-1 / 1), half the track (px), the hub's push-in (px) and the
 *   kink of the lines' middles (px, 0 straight)
 * @param look the colours and line width
 * @param sizePx px of each step's square
 */
function armLines(ctx: CanvasRenderingContext2D, spec: RenderCarSpec,
  wheel: { axleX: number; side: number; halfWidth: number; hub: { x: number; y: number };
    innerY?: number; thrown?: number; kinkPx?: number },
  look: ArmsLook, sizePx: number): void {
  const { axleX, side, halfWidth, hub } = wheel, edge = sizePx > 1;
  const innerX = axleX * SPRITE_PPM, hubX = innerX + hub.x, hubY = side * halfWidth + hub.y;
  const front = axleX > 0;
  // the chassis where the arms meet it: the NOSE at the front axle, the GEARBOX at the rear (owner
  // 11-07: "front wishbones etc don't link up to the body on f1 car" - they started at the
  // sidepods' width, in mid-air at the nose)
  const body = wheel.innerY ?? side * (front ? 2 : 3);
  // a DRIVE SHAFT to a driven wheel ("no drive shafts either"): straight across, its two joints
  const drive = spec.drive ?? 0;
  const thrown = wheel.thrown ?? 0, kink = { px: wheel.kinkPx ?? 0, side };
  if ((front ? drive > 0 : drive < 1) && !(thrown & SUSP_SHAFT)) {
    shaftLines(ctx, { innerX, hubX, body, hubY }, { look, sizePx, kink });
  }
  if (thrown & SUSP_WISHBONE) return;
  ctx.fillStyle = edge ? look.edge! : look.wishbone;
  for (const spread of [-ARM_SPREAD_M, ARM_SPREAD_M]) for (let line = 0; line < look.widePx;
    line++) {
    const shift = line * Math.sign(spread);
    kinkedLine(ctx, [innerX + spread * SPRITE_PPM + shift, body], [hubX + shift, hubY], sizePx,
      kink);
  }
}

// no push: a wheel drawn at its place
export const NO_PUSH: CornerShift = { x: 0, y: 0, exposed: false };

