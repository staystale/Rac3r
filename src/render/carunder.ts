// render/carunder.ts - A CAR'S CORNERS SEEN FROM BELOW (the roll's underside picture,
// render/carprofile.ts paintUnderProfile): the subframe rail, the wishbone's two arms, a driven
// wheel's drive shaft, a front's track rod; a wheel torn off leaves them snapped (render/
// carcorners.ts draws the upright car's), and what was thrown is not drawn.
import { SPRITE_PPM } from "./shared.ts";
import { ARM_PULL_SHARE, ARM_SWEEP_PX, ROD_STUB_SHARE, SUBFRAME, SUBFRAME_HALF_M, SUBFRAME_PX,
  armBendShare, armKinkPx, railBendRad } from "./carcorners.ts";
import { ARM_SPREAD_M } from "./armlines.ts";
import { maskedRect, tuckUnderTips } from "./armtuck.ts";
import type { RenderCarSpec } from "./types.ts";
import { SNAP_SHARE, SNAP_SHARE_NO_WISHBONE, SUBFRAME_M, SUSP_ROD, SUSP_SHAFT, SUSP_STRUT,
  SUSP_WISHBONE } from "../world/debris.ts";

// the arms seen from below: light steel (on the dark floor), each line 1 px; a strut gone leaves
// its tower's hole in the floor
const UNDER_ARM = '#8a8f98', STRUT_HOLE = '#0e0f12';

/** A car's corners as the underside reads them: its wheels gone, what each took (SUSP_* bits). */
export interface UnderState { wheelOff?: boolean[]; suspOff?: number[]; tearSize?: number[];
  dmg?: number[] }
/** Where the underside's corners sit, px: the axles along, the middle, the track, the width. */
export interface UnderPlace { frontAxle: number; rearAxle: number; mid: number; track: number;
  widthPx: number }

/**
 * Paints a line of 1 px squares (sizePx wide).
 * @param rect the picture's block painter
 * @param from [x, y] px
 * @param dest [x, y] px
 * @param col its colour
 * @param sizePx its width
 */
function underLine(rect: (x: number, y: number, w: number, h: number, col: string) => void,
  from: number[], dest: number[], col: string, sizePx = 1): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(dest[0] - from[0]),
    Math.abs(dest[1] - from[1]))));
  for (let step = 0; step <= steps; step++) rect(from[0] + (dest[0] - from[0]) * step / steps,
    from[1] + (dest[1] - from[1]) * step / steps, sizePx, sizePx, col);
}

/**
 * The subframe rail from below, bent (render/carcorners.ts railBendRad) or straight.
 * @param rect the picture's block painter
 * @param rail its axle, inner y, half length (px) and side
 * @param bend the bend, radians (0: straight)
 */
function underRail(rect: (x: number, y: number, w: number, h: number, col: string) => void,
  rail: { axle: number; innerY: number; half: number; side: number }, bend: number): void {
  const { axle, innerY, half, side } = rail, slope = Math.tan(bend);
  if (bend <= 0) {
    rect(axle - half, innerY - SUBFRAME_PX / 2, half * 2, SUBFRAME_PX, SUBFRAME);
    return;
  }
  for (let across = -Math.round(half); across < Math.round(half); across++) {
    const bow = Math.round(Math.abs(across + 0.5) * slope) * side;
    rect(axle + across, innerY - SUBFRAME_PX / 2 + bow, 1, SUBFRAME_PX, SUBFRAME);
  }
}

/** Where one corner's parts meet, px: the axle along, the rail's inner y, the hub's y. */
interface UnderGeo { axle: number; innerY: number; hubY: number; mid: number; side: number }
/** What a corner lost: its wheel, the SUSP_* bits thrown with it, the thrown ones not drawn. */
interface UnderLoss { gone: boolean; off: number; thrown: number; bent: number; kinkPx: number;
  outline?: HTMLCanvasElement }

/**
 * A line of 1 px squares from the chassis to the hub, its middle pushed back toward the rear and
 * in toward the body by kink px (a bent arm; 0 straight).
 * @param rect the picture's block painter
 * @param ends [x, y] px of the chassis end and of the hub end
 * @param look its colour and width
 * @param kink px the middle is pushed, and the wheel's side (-1 / 1: in is toward the middle row)
 */
function underKinked(rect: (x: number, y: number, w: number, h: number, col: string) => void,
  ends: number[][], look: { col: string; sizePx?: number },
  kink: { px: number; side: number }): void {
  const [from, dest] = ends;
  if (!kink.px) {
    underLine(rect, from, dest, look.col, look.sizePx);
    return;
  }
  const middle = [(from[0] + dest[0]) / 2 - kink.px, (from[1] + dest[1]) / 2 - kink.side * kink.px];
  underLine(rect, from, middle, look.col, look.sizePx);
  underLine(rect, middle, dest, look.col, look.sizePx);
}

/**
 * The arms, drive shaft and track rod of one corner from below.
 * @param rect the picture's block painter
 * @param geo where the corner's parts meet
 * @param loss what the corner lost
 * @param kind whether the car is driven at this axle, and whether it is a front corner
 */
function underArms(drawRect: (x: number, y: number, w: number, h: number, col: string) => void,
  geo: UnderGeo, loss: UnderLoss, kind: { driven: boolean; front: boolean }): void {
  const { axle, innerY, hubY, mid, side } = geo, { gone, off, thrown, bent } = loss;
  const kink = { px: loss.kinkPx, side };
  const rect = maskedRect(drawRect, loss.outline);
  const spread = ARM_SPREAD_M * SPRITE_PPM, rodX = axle - spread * 0.7;
  const out = (share: number) => innerY + (hubY - innerY) * share;
  // (a bent arm: its end pulled in and swept back - render/carcorners.ts ARM_SWEEP_PX)
  const tips = { armEnd: !gone ? hubY
    : out((off & SUSP_WISHBONE ? SNAP_SHARE_NO_WISHBONE : SNAP_SHARE)
      * (1 - ARM_PULL_SHARE * bent)),
  sweep: ARM_SWEEP_PX * bent, kinkPx: loss.kinkPx,
  rodEnd: off & SUSP_ROD ? out(ROD_STUB_SHARE) : hubY - side };
  // (?stubtuck: the tips no further out than the body's drawn outline)
  if (gone && loss.outline) {
    tuckUnderTips(loss.outline, { side, axle, innerY, rodX, spread, bent }, tips);
    kink.px = tips.kinkPx;
  }
  const { armEnd, sweep, rodEnd } = tips;
  if (!(thrown & SUSP_WISHBONE)) {
    underKinked(rect, [[axle - spread, innerY], [axle - sweep, armEnd]], { col: UNDER_ARM }, kink);
    underKinked(rect, [[axle + spread, innerY], [axle - sweep, armEnd]], { col: UNDER_ARM }, kink);
  }
  const shaftEnd = !gone ? hubY : off & SUSP_SHAFT ? out(SNAP_SHARE_NO_WISHBONE) : armEnd;
  if (kind.driven && !(thrown & SUSP_SHAFT)) {
    underKinked(rect, [[axle - 1, mid], [axle - 1 - sweep, shaftEnd]],
      { col: '#5a5d66', sizePx: 2 }, kink);
  }
  if (kind.front && !(thrown & SUSP_ROD)) {
    underLine(rect, [rodX, innerY], [rodX, rodEnd], UNDER_ARM);
  }
}

/**
 * One corner seen from below, as the upright car draws it (render/carcorners.ts): the SUBFRAME
 * rail; the wishbone's two arms from it to the hub; a driven wheel's DRIVE SHAFT from the middle;
 * a front's TRACK ROD. A wheel torn off (state.wheelOff) leaves them snapped - the arms SNAP_SHARE
 * of the way out (less with the wishbone gone), the shaft and rod stubs when they went too - and
 * a strut gone its tower's hole. What was thrown is not drawn at all, and the
 * rail is bent by the tearing hit's size.
 * @param rect the picture's block painter
 * @param spec the car as drawn (its drive)
 * @param place where the corners sit
 * @param corner the damage corner (0, 1 front; odd +y)
 * @param snap its wheel torn off, what it took (SUSP_* bits), the tearing hit's size, the
 *   corner's impact damage (0..1: a wheel still on kinks its arms by it); outline (?stubtuck) the
 *   body sprite the snapped arms' tips are bent in to
 */
export function underCorner(
  rect: (x: number, y: number, w: number, h: number, col: string) => void,
  spec: RenderCarSpec, place: UnderPlace, corner: number,
  snap: { gone: boolean; off: number; tear: number; damage: number;
    outline?: HTMLCanvasElement }): void {
  const { mid, track, widthPx } = place, front = corner < 2, side = corner % 2 ? 1 : -1;
  const axle = front ? place.frontAxle : place.rearAxle;
  const { gone, off } = snap, thrown = gone ? off : 0;
  const innerY = mid + side * (widthPx / 2 - SUBFRAME_M * SPRITE_PPM);
  const hubY = mid + side * track / 2, half = SUBFRAME_HALF_M * SPRITE_PPM;
  underRail(rect, { axle, innerY, half, side }, thrown ? railBendRad(snap.tear) : 0);
  const drive = spec.drive ?? 0;
  const bent = gone && !(off & SUSP_WISHBONE) ? armBendShare(snap.tear) : 0;
  const kinkPx = armKinkPx(snap.damage);
  underArms(rect, { axle, innerY, hubY, mid, side },
    { gone, off, thrown, bent, kinkPx, outline: gone ? snap.outline : undefined },
    { driven: front ? drive > 0 : drive < 1, front });
  if (gone && off & SUSP_STRUT) rect(axle - 1.5, hubY - side * 2 - 1.5, 3, 3, STRUT_HOLE);
}
