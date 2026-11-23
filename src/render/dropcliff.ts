// render/dropcliff.ts - THE DROPS AS CLIFFS SEEN FROM ABOVE (owner 11-22 on SPIKES PEAK: "the
// sections are still too distinct / not clearly drops"; each look its own switch, to compare),
// per hill-shade cell over the climb's shade (render/droplooks.ts addDropLooks; computed once a
// chunk, no work a frame):
//   ?dropdepth - DARKNESS AND A LITTLE HAZE BY DEPTH below the road, smooth and continuous (in
//     place of the steepness's darkening: render/tilesShade.ts cellShade);
//   ?droplip - a thin LIGHT ROCK RIM right where the ground breaks away, a DARK BAND just below it;
//   ?dropstreaks - faint ROCK AND SCREE STREAKS on the steep fall, running down it (across the
//     edge), so the eye reads which way it falls.
// The road's height and distance past its edge from the level (Level.roadRiseAt). First numbers.
import { FIX } from '../core/fixes.ts';

// ?dropdepth: m below the road the darkness is fullest (eased in), its colour and strength; the
// haze's start and fullest depth, its colour and strength
const DEPTH_FULL_M = 35, DEPTH_RGB = [22, 24, 34], DEPTH_ALPHA = 0.5;
const DEPTH_HAZE_FROM_M = 8, DEPTH_HAZE_FULL_M = 100, DEPTH_HAZE_RGB = [190, 205, 224],
  DEPTH_HAZE_ALPHA = 0.28;
// ?droplip: rise over run past which ground is a cliff's face; m past the road's edge it is looked
// for in (the drop's near side, not the trench's far wall); m below the road the light rim and
// then the dark band reach; their colours and strengths
const LIP_SLOPE = 0.6, LIP_OUT_MAX_M = 12, LIP_DEPTH_M = 1.5, BAND_DEPTH_M = 9;
const LIP_RGB = [222, 214, 198], LIP_ALPHA = 0.55, BAND_RGB = [26, 24, 28], BAND_ALPHA = 0.5;
// ?dropstreaks: the rise over run they show past; m across a streak and along one before it
// breaks; their light and dark colours and strength
const STREAK_SLOPE = 0.5, STREAK_WIDE_M = 1, STREAK_LONG_M = 5;
const STREAK_LIGHT = [200, 190, 172], STREAK_DARK = [58, 54, 52], STREAK_ALPHA = 0.24;

/** Whether any cliff look is on. */
export const cliffLooksOn = () => FIX.dropdepth || FIX.droplip || FIX.dropstreaks;

/**
 * Blends a colour over a premultiplied cell (in place).
 * @param base premultiplied RGB 0..255 and alpha 0..1
 * @param rgb the colour
 * @param alpha its strength, 0..1
 */
export function blendOver(base: number[], rgb: number[], alpha: number) {
  if (!(alpha > 0)) return;
  for (let i = 0; i < 3; i++) base[i] = rgb[i] * alpha + base[i] * (1 - alpha);
  base[3] = alpha + base[3] * (1 - alpha);
}

/** 0..1 eased (a smoothstep), clamped. */
const eased = (share: number) => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

/**
 * A fixed number 0..1 for a whole-number pair (the same every build).
 * @param first one number
 * @param second the other
 * @returns 0..1
 */
function hashPair(first: number, second: number): number {
  const wave = Math.sin(first * 127.1 + second * 311.7) * 43758.5453;
  return wave - Math.floor(wave);
}

/**
 * A streak's shade at a cell: the steep fall cut into strips running down it, each strip broken
 * into lengths, each length light, dark or plain by its own number.
 * @param base the cell (changed in place)
 * @param slopeX the ground's rise over run east
 * @param slopeY the ground's rise over run south
 * @param x the cell centre, m
 * @param y the cell centre, m
 * @param steepShift the steepness's wobble (?dropblend), rise over run
 */
function addStreak(base: number[], slopeX: number, slopeY: number, x: number, y: number,
  steepShift: number) {
  const steep = Math.hypot(slopeX, slopeY);
  if (steep + steepShift <= STREAK_SLOPE || steep <= 0) return;
  const downX = slopeX / steep, downY = slopeY / steep;
  const strip = Math.floor((x * -downY + y * downX) / STREAK_WIDE_M);
  const length = Math.floor((x * downX + y * downY) / STREAK_LONG_M + hashPair(strip, 0) * 3);
  const pick = hashPair(strip, length);
  const strength = STREAK_ALPHA * eased((steep + steepShift - STREAK_SLOPE) / STREAK_SLOPE);
  if (pick > 0.62) blendOver(base, STREAK_LIGHT, strength);
  else if (pick < 0.28) blendOver(base, STREAK_DARK, strength);
}

/**
 * A cell's cliff looks (in order: the depth, the streaks, the rim and its band on top).
 * @param base the cell's shade, premultiplied (changed in place)
 * @param slopeX the ground's rise over run east
 * @param slopeY the ground's rise over run south
 * @param depth m below the nearest road (negative above it)
 * @param outM m past the nearest road's edge
 * @param x the cell centre, m
 * @param y the cell centre, m
 * @param steepShift the steepness's wobble (?dropblend: render/shadeblend.ts), rise over run
 * @param rim where the rim and its band go instead of over the cell (?dropblend: drawn over the
 *   blurred cells, so the blur does not smear them away - render/glshade.ts): its colour and
 *   strength, set in place (strength 0: none)
 */
export function addCliffLooks(base: number[], slopeX: number, slopeY: number, depth: number,
  outM: number, x: number, y: number, steepShift = 0, rim?: number[]) {
  if (FIX.dropdepth && depth > 0) {
    blendOver(base, DEPTH_RGB, DEPTH_ALPHA * eased(depth / DEPTH_FULL_M));
    blendOver(base, DEPTH_HAZE_RGB, DEPTH_HAZE_ALPHA * eased((depth - DEPTH_HAZE_FROM_M)
      / (DEPTH_HAZE_FULL_M - DEPTH_HAZE_FROM_M)));
  }
  if (FIX.dropstreaks && depth > 0.5) addStreak(base, slopeX, slopeY, x, y, steepShift);
  const look = rimOf(slopeX, slopeY, depth, outM, steepShift);
  if (rim) {
    rim[3] = look ? look[3] : 0;
    if (look) for (let i = 0; i < 3; i++) rim[i] = look[i];
  } else if (look) blendOver(base, look, look[3]);
}

/**
 * The rim where the ground breaks away (light) or its band just below (dark), at a cell
 * (?droplip).
 * @param slopeX the ground's rise over run east
 * @param slopeY the ground's rise over run south
 * @param depth m below the nearest road
 * @param outM m past the nearest road's edge
 * @param steepShift the steepness's wobble, rise over run
 * @returns its colour and strength [r, g, b, alpha], or null
 */
function rimOf(slopeX: number, slopeY: number, depth: number, outM: number,
  steepShift: number): number[] | null {
  if (!FIX.droplip || outM > LIP_OUT_MAX_M || Math.hypot(slopeX, slopeY) + steepShift
    <= LIP_SLOPE) return null;
  if (depth > -0.5 && depth <= LIP_DEPTH_M) return [...LIP_RGB, LIP_ALPHA];
  if (depth > LIP_DEPTH_M && depth <= BAND_DEPTH_M)
    return [...BAND_RGB, BAND_ALPHA * (1 - 0.5 * (depth - LIP_DEPTH_M)
      / (BAND_DEPTH_M - LIP_DEPTH_M))];
  return null;
}
