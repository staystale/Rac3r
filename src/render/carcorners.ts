// render/carcorners.ts - A WHEEL CORNER THE DAMAGE EXPOSES, drawn each frame under
// the body (render/cars.ts drawCarWheels), so it shows only through what the body really lacks -
// a lost wing's hole (render/carparts.ts withoutParts) or the crushed edge cut back past the wheel
// (render/cardamage.ts) - and so its arms, track rod and drive shaft STEER with the front wheel.
// A corner is EXPOSED when its wing is lost, or when the crush reaches its wheel - its end's
// crush past the wheel's arch, or its side crushed in CRUSH_EXPOSE_PX or more where the wheel is:
// that wing is TORN (render/cars.ts takes it off the sprite as a lost wing's, no part thrown). A
// crushed corner also pushes its WHEEL in with the crumpled metal - back by the end crush past
// the arch, inboard by the side crush there - and the arms run from the chassis to the wheel
// where it now is (drawn only: the physics' wheel is where it was). The well a dark cavity; the
// arms, shaft and track rod as the open cars draw theirs (render/cars.ts drawFixedArms), dark and
// UNDER the tyre - seen inboard of it where the body is gone; the strut's spring and top mount
// OVER the wheel, at the top of its arch (drawExposedStrut, after the tyre) - seen where the wing
// over the wheel is gone. Nothing is allocated per frame.
import { END_CRUSH_SHARE, REAR_CRUSH_SHARE, SIDE_CRUSH_SHARE } from "./cardamage.ts";
import { SPRITE_PPM } from "./shared.ts";
import { bitsOf } from "../carbits.ts";
import type { CarSprite, RenderCar } from "./types.ts";
import { SNAP_SHARE, SNAP_SHARE_NO_WISHBONE, SUBFRAME_M, SUSP_STRUT, SUSP_WISHBONE,
  WISHBONE_FROM } from "../world/debris.ts";
import { springColourOf } from './springcolours.ts';
import { ARM_SPREAD_M } from './armlines.ts';
import { tuckedInnerY, tuckedKinkMax, tuckedRailRow, tuckedTip } from './armtuck.ts';

// the strut's spring, its top mount, its nut
const SPRING = '#d0d4da', MOUNT = '#5a5f69', NUT = '#16181d';
// px a side's crush must reach to open its wheel's well (the arch's inner skin pushed in)
const CRUSH_EXPOSE_PX = 3;
// m of the steering arm from the hub (render/cars.ts drawWishbones)
const STEER_ARM_M = 0.14;
// a corner SEVERELY crushed shows all its strut (else only its inner half, the arch's inner lip):
// its damage to this (physics/cornerbreak.ts BREAK_AT, a broken corner), or its wheel pushed in or
// back by this share of the tyre
const STRUT_ALL_DAMAGE = 0.65, STRUT_ALL_PUSH = 0.5;
// m a wing's opening reaches in from the car's side (render/carparts.ts WELL_DEPTH_M): a strut
// not severely crushed stands at its inner lip
const OPENING_DEPTH_M = 0.68;

/** Where a corner's wheel is drawn off its place (px, car frame) and whether it is exposed. */
export interface CornerShift { x: number; y: number; exposed: boolean }
// the one shift handed out (read at once by the caller; nothing allocated per frame)
const SHIFT: CornerShift = { x: 0, y: 0, exposed: false };

/** Where a wheel sits: its axle (m), half the track (px), its tyre (px). */
export interface WheelPlace { axleX: number; halfWidth: number; tyreLen: number; tyreWid: number }

/**
 * A corner's exposure and its wheel's push-in by the crush, read where the wheel is (the crush's
 * own depths, render/cardamage.ts crushPixel: an end's by its corner, a side's sloped along it).
 * @param car the car (its crush)
 * @param sprite its sprite (its length and width, px)
 * @param corner the damage corner (0, 1 front; odd = +y)
 * @param wheel where the wheel sits
 * @param lost the parts gone, the torn wings with them ("kind:corner", joined by ",")
 * @returns the shift (the same object every call)
 */
export function cornerShift(car: RenderCar, sprite: CarSprite, corner: number,
  wheel: WheelPlace, lost: string): CornerShift {
  const { back, inward, sideDepth } = crushAtWheel(car, sprite, corner, wheel);
  const front = corner < 2, side = corner % 2 ? 1 : -1;
  SHIFT.x = Math.round(front ? -back : back);
  SHIFT.y = Math.round(-side * inward);
  SHIFT.exposed = back > 0 || sideDepth >= CRUSH_EXPOSE_PX || lost.includes('wing:' + corner);
  return SHIFT;
}

/**
 * Whether the crush has reached a corner's wheel: its wing is torn.
 * @param car the car (its crush)
 * @param sprite its sprite
 * @param corner the damage corner
 * @param wheel where the wheel sits
 * @returns torn
 */
export function isWingTorn(car: RenderCar, sprite: CarSprite, corner: number,
  wheel: WheelPlace): boolean {
  const { back, sideDepth } = crushAtWheel(car, sprite, corner, wheel);
  return back > 0 || sideDepth >= CRUSH_EXPOSE_PX;
}

// the crush read at a wheel, px (reused: read at once)
const AT_WHEEL = { back: 0, inward: 0, sideDepth: 0 };

/**
 * The crush at a wheel: px its end's crush has gone past the wheel's arch (the wheel pushed back
 * by that), the side's crush depth where the wheel is and the px it pushes the wheel in.
 * @param car the car
 * @param sprite its sprite
 * @param corner the damage corner
 * @param wheel where the wheel sits
 * @returns the depths (the same object every call)
 */
function crushAtWheel(car: RenderCar, sprite: CarSprite, corner: number, wheel: WheelPlace) {
  const front = corner < 2, ends = car.crushL, sides = car.crushS;
  const endDepth = ends ? sprite.Lp * END_CRUSH_SHARE * (front ? 1 : REAR_CRUSH_SHARE)
    * ends[corner] : 0;
  // (the side's crush slopes from its rear corner to its front one: crushPixel's depthNeg / Pos)
  const along = Math.min(1, Math.max(0, 0.5 + wheel.axleX * SPRITE_PPM / sprite.Lp));
  const frontCorner = corner % 2, rearCorner = frontCorner + 2;
  const sideDepth = sides ? sprite.Wp * SIDE_CRUSH_SHARE * (sides[rearCorner] * (1 - along)
    + sides[frontCorner] * along) : 0;
  // (px from the car's end to the tyre's end; from the car's side to the tyre's outer edge)
  const overhang = sprite.Lp / 2 - Math.abs(wheel.axleX) * SPRITE_PPM - wheel.tyreLen / 2;
  const beyond = sprite.Wp / 2 - (wheel.halfWidth + wheel.tyreWid / 2);
  AT_WHEEL.back = Math.min(wheel.tyreLen, Math.max(0, endDepth - overhang));
  AT_WHEEL.inward = Math.min(wheel.tyreWid, Math.max(0, sideDepth - Math.max(0, beyond)));
  AT_WHEEL.sideDepth = sideDepth;
  return AT_WHEEL;
}

/**
 * An exposed corner, under the body and before its tyre - nothing under the arch but the road:
 * the arms and a driven wheel's drive shaft from the chassis to the hub where it now is, and a
 * front's track rod to its steering arm at the wheel's steer (render/cars.ts drawWishbones' own).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param wheel the corner: its axle (m), side (-1 / 1), steer (rad), half the track (px)
 * @param shift the wheel's push-in (px)
 * @param arms paints the fixed arms and shaft to the hub (render/cars.ts drawFixedArms)
 * @param rod the track rod's colour, and its lighter edge if it has one (the arms')
 * @param rackY px across where the track rod leaves the rack (a closed car: its subframe)
 */
export function drawExposedCorner(ctx: CanvasRenderingContext2D,
  wheel: { axleX: number; side: number; steer: number; halfWidth: number },
  shift: CornerShift, arms: () => void, rod: { colour: string; edge?: string },
  rackY = wheel.side * 2): void {
  const { axleX, side, steer, halfWidth } = wheel;
  const hubX = axleX * SPRITE_PPM + shift.x, hubY = side * halfWidth + shift.y;
  arms();
  if (axleX <= 0) return;
  // the track rod from the rack to the steering arm, turned with the wheel (drawWishbones' own)
  const arm = STEER_ARM_M * SPRITE_PPM;
  const from = [hubX - arm, rackY], dest = [hubX - Math.cos(steer) * arm,
    hubY - Math.sin(steer) * arm];
  if (rod.edge) {
    ctx.fillStyle = rod.edge;
    steerRod(ctx, from, dest, 3);
  }
  ctx.fillStyle = rod.colour;
  steerRod(ctx, from, dest, 1);
}

/**
 * An exposed corner's STRUT, never under its tyre: severely crushed (its damage to
 * STRUT_ALL_DAMAGE, or its wheel pushed STRUT_ALL_PUSH of a tyre) it stands over the tyre's inner
 * edge, all of it seen; else at the opening's inner lip, its inner half under the body still there
 * (drawn before the body), so only part of it shows - never cut along the tyre.
 * @param ctx the canvas (the car's frame, sprite px)
 * @param wheel the corner: its axle (m), side (-1 / 1), half the track, the tyre's length and
 *   width, half the body's width (px), the corner's damage (0..1)
 * @param shift the wheel's push-in (px)
 */
export function drawExposedStrut(ctx: CanvasRenderingContext2D,
  wheel: { axleX: number; side: number; halfWidth: number; tyreLen: number; tyreWid: number;
    bodyHalf: number; damage: number; spring?: string | null; outline?: HTMLCanvasElement },
  shift: CornerShift): void {
  const { axleX, side, halfWidth, tyreLen, tyreWid, bodyHalf, damage } = wheel;
  const centreX = axleX * SPRITE_PPM + shift.x;
  const severe = damage >= STRUT_ALL_DAMAGE || Math.abs(shift.x) >= tyreLen * STRUT_ALL_PUSH
    || Math.abs(shift.y) >= tyreWid * STRUT_ALL_PUSH;
  const placedY = severe ? side * (halfWidth - tyreWid / 2) + shift.y
    : side * (bodyHalf - OPENING_DEPTH_M * SPRITE_PPM);
  // (?stubtuck: the strut's 5 px square stays on the body: its outer edge is the 'inner y' kept in)
  const centreY = wheel.outline ? tuckedInnerY(wheel.outline, { side,
    innerY: placedY + side * STRUT_HALF_PX, axleX: centreX, reachPx: STRUT_HALF_PX,
    originX: wheel.outline.width / 2, originY: wheel.outline.height / 2 })
    - side * STRUT_HALF_PX : placedY;
  strutTop(ctx, centreX, centreY, wheel.spring || SPRING);
}

/**
 * A line on the car's pixel grid, a square sizePx wide at each step.
 * @param ctx the canvas
 * @param from [x, y]
 * @param dest [x, y]
 * @param sizePx px (1: the line itself)
 */
function steerRod(ctx: CanvasRenderingContext2D, from: number[], dest: number[],
  sizePx: number): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(dest[0] - from[0]),
    Math.abs(dest[1] - from[1]))));
  const back = Math.floor(sizePx / 2);
  for (let step = 0; step <= steps; step++) {
    const share = step / steps;
    ctx.fillRect(Math.round(from[0] + (dest[0] - from[0]) * share) - back,
      Math.round(from[1] + (dest[1] - from[1]) * share) - back, sizePx, sizePx);
  }
}

/**
 * A STRUT seen from above, centred at (centreX, centreY) px: the coil spring's ring, the top
 * mount, its nut.
 * @param ctx the canvas
 * @param centreX px
 * @param centreY px
 */
function strutTop(ctx: CanvasRenderingContext2D, centreX: number, centreY: number,
  spring: string): void {
  const x = Math.round(centreX) - 2, y = Math.round(centreY) - 2;
  ctx.fillStyle = spring;
  ctx.fillRect(x + 1, y, 3, 5);
  ctx.fillRect(x, y + 1, 5, 3);
  ctx.fillStyle = MOUNT;
  ctx.fillRect(x + 1, y + 1, 3, 3);
  ctx.fillStyle = NUT;
  ctx.fillRect(x + 2, y + 2, 1, 1);
}

// the SUBFRAME rail (world/debris.ts SUBFRAME_M, where it sits): its colour, m either side of the
// axle, px thick
export const SUBFRAME = '#202227', SUBFRAME_HALF_M = 0.32, SUBFRAME_PX = 2;
// a dragging arm's hot end (the sparks' hottest colour, render/particles.ts), px
const HOT_END = '#ffcf6a', HOT_END_PX = 3;
// a front's track rod torn away with its wheel (SUSP_ROD): its stub at the rack, this share of the
// way out to where the steering arm was
export const ROD_STUB_SHARE = 0.3;
// the strut top is 5 px square: px from its middle to its edge
const STRUT_HALF_PX = 2;
// px either side of the axle a torn corner's rail and arms reach (the rail's half, the arms'
// spread and their sweep back)
const TUCK_REACH_PX = 12;
// the snapped ends' hub and the strut's place, reused (nothing allocated per frame)
const SNAP_HUB = { x: 0, y: 0 };
const SNAP_SHIFT: CornerShift = { x: 0, y: 0, exposed: true };

// THE FRAME RAIL BENDS in a big tear: none under BEND_FROM of the tearing hit's size
// (0..1, car.tearSize), then up to its max angle (BEND_DEG) at 1, the rail's ends bowing out toward
// the hub. 40 degrees: at 25 the bow was hardly visible at game zoom
export const BEND_FROM = 0.5;
let bendDeg = 40;

/**
 * TOOLS ONLY (tools/scratch/_armsgone.mjs): the rail's bend at full size, to render the options.
 * @param deg degrees
 */
export function tuneRailBend(deg: number): void { bendDeg = deg; }

/**
 * The frame rail's bend for a tearing hit's size.
 * @param size 0..1
 * @returns radians (0 under BEND_FROM)
 */
export function railBendRad(size: number): number {
  return size <= BEND_FROM ? 0 : bendDeg * Math.PI / 180 * Math.min(1, (size - BEND_FROM)
    / (1 - BEND_FROM));
}

// The arms (and shaft) a torn wheel left on the car are always bent, more with a bigger
// tear. At the full bend the hub end is swept back toward the rear by ARM_SWEEP_PX (sprite px: the
// road drags the broken end rearward; 6 px is 0.35 m, so it reads at phone size) and pulled in
// toward the body by ARM_PULL_SHARE (0..1 of the stub's length: a bent arm reaches less far out).
// ARM_MIN_SHARE (0..1) is the bend of the smallest tear: a torn corner is never straight.
export const ARM_SWEEP_PX = 6, ARM_PULL_SHARE = 0.6, ARM_MIN_SHARE = 0.5;

/**
 * How bent the arms a torn wheel left are, by the tearing hit's size: ARM_MIN_SHARE for the
 * smallest, 1 at the size from which the wishbone is thrown instead (world/debris.ts).
 * @param size the tearing hit's size, 0..1
 * @returns ARM_MIN_SHARE..1 (the full bend)
 */
export function armBendShare(size: number): number {
  return ARM_MIN_SHARE + (1 - ARM_MIN_SHARE) * Math.max(0, Math.min(1, size / WISHBONE_FROM));
}

// On a wheel still ON: its arms and shaft are kinked by the corner's impact damage
// (car.dmg[corner], 0..1: the number that also pulls the steering, damage.ts toe). Under
// ARM_KINK_FROM_DMG (damage, 0..1: a light knock) they stay straight; from there the kink grows
// linearly to ARM_KINK_PX (sprite px: how far the middle of each arm is pushed back and in toward
// the body at damage 1) - the hub end stays at the hub.
export const ARM_KINK_FROM_DMG = 0.1, ARM_KINK_PX = 5;

/**
 * How far the middle of an attached wheel's arms is kinked by its corner's damage.
 * @param damage the corner's damage, 0..1 (car.dmg[corner])
 * @returns whole sprite px, 0 (under ARM_KINK_FROM_DMG) .. ARM_KINK_PX
 */
export function armKinkPx(damage: number): number {
  if (damage <= ARM_KINK_FROM_DMG) return 0;
  return Math.round(ARM_KINK_PX * Math.min(1, (damage - ARM_KINK_FROM_DMG)
    / (1 - ARM_KINK_FROM_DMG)));
}

/**
 * a closed car's SUBFRAME rail at one corner, where its arms bolt on (drawn before the
 * arms and the body: it shows only through the corner's opening).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param axleX the axle, m
 * @param innerY px across, the arms' inner ends
 * @param side -1 / 1
 * @param bendRad the rail's bend (railBendRad), its ends bowing out toward the hub; 0 straight
 * @param outline ?stubtuck: the body sprite; no column of the rail is drawn past its outline
 */
export function drawSubframe(ctx: CanvasRenderingContext2D, axleX: number, innerY: number,
  side: number, bendRad = 0, outline?: HTMLCanvasElement): void {
  const half = SUBFRAME_HALF_M * SPRITE_PPM;
  ctx.fillStyle = SUBFRAME;
  if (bendRad > 0 || outline) {
    const centre = Math.round(axleX * SPRITE_PPM), slope = Math.tan(bendRad);
    for (let across = -Math.round(half); across < Math.round(half); across++) {
      const bow = Math.round(Math.abs(across + 0.5) * slope) * side;
      const row = Math.round(innerY - (side > 0 ? 1 : 0)) + bow;
      const railRow = outline ? tuckedRailRow(outline, centre + across, row, { side,
        thickPx: SUBFRAME_PX, originX: outline.width / 2, originY: outline.height / 2 }) : row;
      if (railRow !== null) ctx.fillRect(centre + across, railRow, 1, SUBFRAME_PX);
    }
    return;
  }
  ctx.fillRect(Math.round(axleX * SPRITE_PPM - half), Math.round(innerY - (side > 0 ? 1 : 0)),
    Math.round(half * 2), SUBFRAME_PX);
}

/**
 * A torn corner: the SUSP_* bits not drawn (what was thrown with the wheel) and the rail's bend.
 * @param car the car
 * @param corner the damage corner
 * @returns the bits thrown, the bend in radians
 */
function armsGone(car: RenderCar, corner: number): { thrown: number; bend: number } {
  return { thrown: car.suspOff?.[corner] ?? 0, bend: railBendRad(car.tearSize?.[corner] ?? 0) };
}

/**
 * A dragging snapped arm's glowing end.
 * @param ctx the canvas (the car's frame, sprite px)
 * @param axleX the axle, m
 * @param endY px across, where the snapped end is
 */
function drawHotEnd(ctx: CanvasRenderingContext2D, axleX: number, endY: number): void {
  ctx.fillStyle = HOT_END;
  ctx.fillRect(Math.round(axleX * SPRITE_PPM) - 1, Math.round(endY) - 1, HOT_END_PX, HOT_END_PX);
}

/**
 * Where a torn corner's chassis end sits: the subframe's place, or with ?stubtuck no further out
 * than the body's drawn outline.
 * @param outline the body sprite (?stubtuck), or none
 * @param side -1 / 1
 * @param axleX the axle, m
 * @param subframeY the subframe's inner y, px
 * @returns the chassis end's y, px
 */
function chassisEnd(outline: HTMLCanvasElement | undefined, side: number, axleX: number,
  subframeY: number): number {
  if (!outline) return subframeY;
  return tuckedInnerY(outline, { side, innerY: subframeY, axleX: axleX * SPRITE_PPM,
    reachPx: TUCK_REACH_PX, originX: outline.width / 2, originY: outline.height / 2 });
}

/**
 * ?stubtuck: bends the snapped arms' tip (SNAP_HUB) in to the body's outline.
 * @param tuck the body sprite and the px the arms' lines reach either side of the tip
 * @param geo side, the chassis end's y (px), how bent the arms are (0..1), the axle (m) and
 *   the hub's y
 * @returns the most px the arms' kink may be
 */
function tuckSnappedTip(tuck: { body: HTMLCanvasElement; spanPx: number },
  geo: { side: number; innerY: number; bent: number; axleX: number; hubY: number }): number {
  const { side, innerY, bent, hubY } = geo, axlePx = geo.axleX * SPRITE_PPM;
  const tip = { side, innerY, tipX: axlePx + SNAP_HUB.x, tipY: hubY + SNAP_HUB.y,
    spanPx: tuck.spanPx, bent, originX: tuck.body.width / 2, originY: tuck.body.height / 2 };
  const tucked = tuckedTip(tuck.body, tip);
  SNAP_HUB.y = tucked.y - hubY;
  SNAP_HUB.x = tucked.x - axlePx;
  tip.tipX = tucked.x;
  tip.tipY = tucked.y;
  return tuckedKinkMax(tuck.body, tip, axlePx - ARM_SPREAD_M * SPRITE_PPM);
}

/**
 * a closed car's corner whose wheel was torn off - no hub, the road through the torn
 * wing, the subframe, the arms and shaft that stayed snapped short, the strut if it stayed
 * (world/debris.ts wheelBits: what was thrown is gone from the car, car.suspOff).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param car the car
 * @param sprite its sprite
 * @param wheel the corner: its axle (m), side, half the track and the tyre (px), damage corner;
 *   tuck (?stubtuck): the body sprite and the px the arms' lines reach either side of the tip, to
 *   bend the tip in to the body's outline (render/armtuck.ts)
 * @param arms paints the fixed arms to a hub (offset px) from innerY (render/cars.ts); with
 *   it is told what was thrown (SUSP_* bits), and paints only what was not, and the most px its
 *   kink may be (?stubtuck: Infinity without it)
 */
export function drawSnappedCorner(ctx: CanvasRenderingContext2D, car: RenderCar,
  sprite: CarSprite, wheel: { axleX: number; side: number; halfWidth: number; corner: number;
    tyreLen: number; tyreWid: number; tuck?: { body: HTMLCanvasElement; spanPx: number } },
  arms: (hub: { x: number; y: number }, innerY: number, thrown: number, maxKink: number) => void
): void {
  const { axleX, side, halfWidth, corner } = wheel, off = car.suspOff?.[corner] ?? 0;
  const subframeY = side * (sprite.Wp / 2 - SUBFRAME_M * SPRITE_PPM), hubY = side * halfWidth;
  // (?stubtuck: a crushed side leaves the outline nearer the middle than the subframe: the
  // chassis end, the rail and the arms' inner ends move in with it)
  const innerY = chassisEnd(wheel.tuck?.body, side, axleX, subframeY);
  const share = off & SUSP_WISHBONE ? SNAP_SHARE_NO_WISHBONE : SNAP_SHARE;
  // (the arms that stayed are bent by the tear)
  const bent = off & SUSP_WISHBONE ? 0 : armBendShare(car.tearSize?.[corner] ?? 0);
  SNAP_HUB.y = innerY + (hubY - innerY) * share * (1 - ARM_PULL_SHARE * bent) - hubY;
  SNAP_HUB.x = -ARM_SWEEP_PX * bent;
  const maxKink = wheel.tuck ? tuckSnappedTip(wheel.tuck, { side, innerY, bent, axleX, hubY })
    : Infinity;
  const gone = armsGone(car, corner);
  drawSubframe(ctx, axleX, innerY, side, gone.bend, wheel.tuck?.body);
  arms(SNAP_HUB, innerY, gone.thrown, maxKink);
  // (dragging on hard ground - its sparks fly - the snapped end glows)
  if (car.rimSparks?.[corner]) drawHotEnd(ctx, axleX, hubY + SNAP_HUB.y);
  if (!(off & SUSP_STRUT || bitsOf(car.spec.id).inboardSprings)) {
    drawSnappedStrut(ctx, car, sprite, wheel);
  }
}

/**
 * The strut a torn corner kept, on its mount (on the body's outline with ?stubtuck).
 * @param ctx the canvas (the car's frame, sprite px)
 * @param car the car
 * @param sprite its sprite
 * @param wheel the corner (as drawSnappedCorner is given it)
 */
function drawSnappedStrut(ctx: CanvasRenderingContext2D, car: RenderCar, sprite: CarSprite,
  wheel: { axleX: number; side: number; halfWidth: number; corner: number; tyreLen: number;
    tyreWid: number; tuck?: { body: HTMLCanvasElement } }): void {
  const { axleX, side, halfWidth, corner } = wheel;
  drawExposedStrut(ctx, { axleX, side, halfWidth, tyreLen: wheel.tyreLen, tyreWid: wheel.tyreWid,
    bodyHalf: sprite.Wp / 2, damage: car.dmg ? car.dmg[corner] : 0,
    spring: springColourOf(car.spec), outline: wheel.tuck?.body }, SNAP_SHIFT);
}
