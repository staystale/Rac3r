// render/props/gantrybanner.ts - THE SPONSOR BANNERS ON STRUCTURES (?trackdressing): the brand's
// board picture hung along a gantry's beam on the side after the start line, the same size as a
// trackside board; laid on a footbridge's panel; along a garage row's fascia. Upright whichever
// way the road runs.
import { sponsorImage } from '../../sponsors.ts';
import { BOARD_H_M, BOARD_W_M } from './scenery.ts';
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

// m: the banner hangs this far past the beam's middle line, and the shadow it throws falls this
// far off it
const HANG_M = 1.5;
// a footbridge panel: the emblem fills this share of its depth, and stands this share of the span
// either side of the middle
const PANEL_FILL = 0.85, PANEL_SPREAD = 0.2;

/**
 * Draws the banner a gantry carries (the gantry's frame: x across the road).
 * @param propCtx the view and painter helpers
 * @param prop the gantry (sponsor: the brand's id)
 * @param ppm pixels per metre
 */
export function drawGantryBanner(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const picture = prop.sponsor ? sponsorImage(prop.sponsor, 'board') : null;
  if (!picture) return;
  const { ctx } = propCtx.view;
  const width = Math.min(BOARD_W_M, (prop.wid || BOARD_W_M) - 2) * ppm, height = BOARD_H_M * ppm;
  ctx.save();
  // (never upside down: a gantry across a road running west is turned half a circle)
  if (Math.cos(prop.rot || 0) < 0) ctx.rotate(Math.PI);
  ctx.fillStyle = 'rgba(10,12,16,0.30)';
  ctx.fillRect(-width / 2 + 2, HANG_M * ppm + 3, width, height);
  ctx.imageSmoothingEnabled = Math.abs(Math.sin(2 * (prop.rot || 0))) > 0.02;
  ctx.drawImage(picture, -width / 2, HANG_M * ppm, width, height);
  ctx.imageSmoothingEnabled = false;
  ctx.restore();
}

/**
 * Draws the sponsor's compact emblem on a footbridge's panel, as deep as the panel less a rim,
 * twice along a long span, upright whichever way the road runs.
 * @param propCtx the view and painter helpers
 * @param prop the footbridge (sponsor: the brand's id)
 * @param ppm pixels per metre
 * @param halfDeepM half the panel's depth, m
 */
export function drawFootbridgeBanner(propCtx: PropCtx, prop: Prop, ppm: number,
  halfDeepM: number): void {
  const emblem = prop.sponsor ? sponsorImage(prop.sponsor, 'sticker') : null;
  if (!emblem) return;
  const { ctx } = propCtx.view;
  const height = halfDeepM * 2 * ppm * PANEL_FILL, width = height * emblem.width / emblem.height;
  const spread = (prop.wid || 27) * PANEL_SPREAD;
  ctx.save();
  if (Math.cos(prop.rot || 0) < 0) ctx.rotate(Math.PI);
  for (const offset of [-spread, spread]) {
    ctx.drawImage(emblem, offset * ppm - width / 2, -height / 2, width, height);
  }
  ctx.restore();
}
