// render/rollsection.ts - THE ROLLED BODY'S CROSS-SECTION, the one outline both the picture
// (render/rollbody.ts) and a rolled trailer's collision footprint (physics/rollfoot.ts, ?rollwall)
// are made from: a superellipse as round as the body, the cabin leaning in above the waist.
// Pure numbers, no canvas.

/** The turn angles a rolled body is drawn at: 12 pictures a turn. */
export const ROLL_FRAMES = 12;
/** Above the waist the cabin leans in: this share of its width is gone at the roof. */
export const CABIN_IN = 0.3;

/** One column's section: half width, middle and half height (px from the roll axis), the
 * superellipse's power, the waist and the roof (px from the axis). */
export interface SectionForm { half: number; mid: number; semi: number; power: number;
  waist: number; roof: number }

/**
 * A point on the section's outline.
 * @param turn the angle round the outline, rad
 * @param form the section
 * @returns across, up (px from the roll axis)
 */
export function sectionPoint(turn: number, form: SectionForm): number[] {
  const cos = Math.cos(turn), sin = Math.sin(turn), { half, mid, semi, power, waist, roof } = form,
    z = mid + semi * Math.sign(sin) * Math.abs(sin) ** power,
    lean = z > waist && roof > waist + 2 ? 1 - CABIN_IN * (z - waist) / (roof - waist) : 1;
  return [half * lean * Math.sign(cos) * Math.abs(cos) ** power, z];
}

/**
 * The picture a roll angle is drawn with: its bucket of the 12 and that bucket's own angle.
 * @param phi the roll angle, rad
 * @returns the bucket (0 .. 11) and its angle, rad
 */
export function rollBucket(phi: number): { bucket: number; angle: number } {
  const bucket = ((Math.round(phi / (2 * Math.PI / ROLL_FRAMES)) % ROLL_FRAMES) + ROLL_FRAMES)
    % ROLL_FRAMES;
  return { bucket, angle: bucket * 2 * Math.PI / ROLL_FRAMES };
}
