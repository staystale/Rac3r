// render/leadcam.ts - THE LOOK-AHEAD OF A LESSON THAT MUST SEE WHAT IS COMING (?lessonpath,
// lesson 1; ?clearlessons, lesson 4): the car sits back on the screen and the road ahead fills the
// rest, as on the endless highway (camera.ts followCar). Only where the camera looks changes: the
// zoom is the game's own, by speed, in every lesson. Off unless a lesson sets it
// (missions/cleartests.ts).

/** The lesson's look-ahead: on, the direction (a unit vector); or `lap`, along the road driven. */
export const leadCam: { on: boolean; dirX: number; dirY: number; lap: boolean } =
  { on: false, dirX: 0, dirY: 1, lap: false };

// (lesson 4) the share of the view's width and height the camera looks ahead by along a road
const LAP_LEAD_W = 0.3, LAP_LEAD_H = 0.26;
// (lesson 1) the share of the view's height the camera looks ahead by (the endless highway's)
const LEAD_SHARE = 0.26;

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
 * @param viewH the view's height, css px
 * @param ppm px a metre now
 * @returns the camera's look-ahead, m
 */
export const leadAheadM = (viewH: number, ppm: number): number => LEAD_SHARE * viewH / ppm;
