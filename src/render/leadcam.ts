// render/leadcam.ts - THE CAMERA OF A LESSON THAT MUST SEE WHAT IS AHEAD (?lessonpath, lesson 1):
// the car sits near the top of the screen and the road fills the rest (the endless highway's
// look-ahead, camera.ts followCar), and the zoom is held out only as far as it takes to keep the
// thing ahead on the screen above the buttons, eased in by the camera's own spring. Off unless a
// lesson sets it (missions/cleartests.ts); nothing else about the camera changes.

/**
 * The lesson's look-ahead: on, the direction (a unit vector) and the y of what must be seen; or
 * `fit`, a course held whole in view (its middle and size, m: lesson 2's lane and box).
 */
export const leadCam: { on: boolean; dirX: number; dirY: number; aimY: number; lap: boolean;
  fit: { x: number; y: number; w: number; h: number } | null } =
  { on: false, dirX: 0, dirY: 1, aimY: 0, lap: false, fit: null };

// px the top buttons take, and the room kept at the bottom, for a fitted course (css px)
export const FIT_TOP_PX = 52, FIT_BOTTOM_PX = 8;
// (?clearlessons, lesson 4) the share of the view's width and height the camera looks ahead by
// along a road, the share of each that shows road clear of the HUD, and the seconds of road to show
const LAP_LEAD_W = 0.3, LAP_LEAD_H = 0.26, LAP_CLEAR_W = 0.7, LAP_CLEAR_H = 0.4, LAP_SECONDS = 2.4;
const LAP_NOSE_M = 3;

/**
 * @param dirX the way the car goes (a unit vector)
 * @param dirY the way the car goes
 * @param viewW the view's width, css px
 * @param viewH the view's height, css px
 * @param ppm px a metre now
 * @returns how far the camera looks ahead of the car along the road, m
 */
export function lapAheadM(dirX: number, dirY: number, viewW: number, viewH: number,
  ppm: number): number {
  const alongW = Math.abs(dirX) * LAP_LEAD_W * viewW, alongH = Math.abs(dirY) * LAP_LEAD_H * viewH;
  return (alongW + alongH) / ppm;
}

/**
 * @param viewW the view's width, css px
 * @param viewH the view's height, css px
 * @param ppmFull px a metre at zoom 1
 * @param speed the car's speed, m/s
 * @param dirX the way the car goes (a unit vector)
 * @param dirY the way the car goes
 * @returns the biggest zoom that keeps LAP_SECONDS of road ahead on the screen, clear of the HUD
 */
export function lapZoomCap(viewW: number, viewH: number, ppmFull: number, speed: number,
  dirX: number, dirY: number): number {
  if (!leadCam.lap) return 1;
  const clearPx = Math.abs(dirX) * LAP_CLEAR_W * viewW + Math.abs(dirY) * LAP_CLEAR_H * viewH;
  return clearPx / (speed * LAP_SECONDS + LAP_NOSE_M) / ppmFull;
}

/** The share of the view's width a fitted course may fill (the HUD takes the rest). */
export const FIT_W_SHARE = 0.94;

// the share of the view's height the camera looks ahead by (the endless highway's), the share of
// the height below the car that is clear of the buttons, m kept past the thing, m of the car's
// half length
const LEAD_SHARE = 0.26, CLEAR_SHARE = 0.46, PAST_M = 2, NOSE_M = 2.1;

/**
 * @param viewH the view's height, css px
 * @param ppm px a metre now
 * @returns the camera's look-ahead, m
 */
export const leadAheadM = (viewH: number, ppm: number): number => LEAD_SHARE * viewH / ppm;

/**
 * @param viewH the view's height, css px
 * @param ppmFull px a metre at zoom 1
 * @param carY the car's y
 * @returns the biggest zoom that keeps the aim on the screen clear of the buttons (1: none asked)
 */
export function leadZoomCap(viewH: number, ppmFull: number, carY: number): number {
  const ahead = leadCam.aimY - carY - NOSE_M;
  if (!leadCam.on || ahead <= 0) return 1;
  return CLEAR_SHARE * viewH / (ahead + PAST_M) / ppmFull;
}
