// The one rule for where a wheel's tyre sits across a picture whose middle may fall on a half
// pixel (an odd-width body): the two sides are mirror images about that middle, so the tyres
// stick out of the body by the same amount on both sides.
import { FIX } from '../core/fixes.ts';

/**
 * The tyre's centre across the car, px, for a wheel on one side of a picture: the top side's tyre
 * starts on a whole pixel, the other side's is its mirror about the middle. Without ?tyresym each
 * centre is rounded on its own, which moves the bottom side half a pixel out.
 * @param middleY the picture's middle across the car, px (may be a half pixel)
 * @param side -1 for the top side, 1 for the bottom side
 * @param halfWidth px from the middle to the tyre's centre
 * @param tyreWidth the tyre's width across the car, px
 * @returns the tyre's centre, px
 */
export function liftTyreY(middleY: number, side: number, halfWidth: number,
  tyreWidth: number): number {
  if (!FIX.tyresym) return Math.round(middleY + side * halfWidth);
  const topStart = Math.round(middleY - halfWidth - tyreWidth / 2);
  const start = side < 0 ? topStart : 2 * middleY - topStart - tyreWidth;
  return start + tyreWidth / 2;
}
