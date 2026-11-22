// The garage block, the control tower and the hangar painters.
import { FIX } from '../../core/fixes.ts';
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

/**
 * Draws the garages prop (garages).
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawGarages(propCtx: PropCtx, prop: Prop, ppm: number) {
  const { view } = propCtx;
  // PIT GARAGES (Thruxton photo): concrete-block units under a red tyre-brand banner. Local
  // +x = along the lane, -y = the lane side. Top-down: the flat roof with a divider per unit,
  // the banner along the front edge. Squares only (pixel rule). First cut (photographed): a
  // light grey roof vanished into the concrete apron and a 1.3 m banner read as a red wall.
  // Now a dark slate roof with an outline, ribbed per unit, and a 0.9 m banner with the brand
  // once, centred.
  const garageW = prop.w! * ppm,
    garageH = prop.h! * ppm,
    unit = 5,
    edge = Math.max(1, 0.25 * ppm);
  view.ctx.fillStyle = 'rgba(10,12,16,0.40)';
  view.ctx.fillRect(-garageW / 2 + 0.6 * ppm, -garageH / 2 + 0.8 * ppm, garageW, garageH);
  view.ctx.fillStyle = '#3b4047';
  view.ctx.fillRect(-garageW / 2, -garageH / 2, garageW, garageH); // outline
  view.ctx.fillStyle = '#5b626b';
  view.ctx.fillRect(
    -garageW / 2 + edge,
    -garageH / 2 + edge,
    garageW - 2 * edge,
    garageH - 2 * edge,
  ); // roof
  view.ctx.fillStyle = '#666d77';
  for (let y = 1; y < 10; y += 2)
    view.ctx.fillRect(
      -garageW / 2 + edge,
      -garageH / 2 + (garageH * y) / 10,
      garageW - 2 * edge,
      Math.max(1, 0.2 * ppm),
    ); // roof ribs
  view.ctx.fillStyle = '#3b4047';
  const units = Math.max(1, Math.round(prop.w! / unit));
  for (let unitIdx = 1; unitIdx < units; unitIdx++)
    view.ctx.fillRect(
      -garageW / 2 + (garageW * unitIdx) / units - edge / 2,
      -garageH / 2,
      edge,
      garageH,
    );
  const bannerH = 0.9 * ppm; // the banner, lane side
  view.ctx.fillStyle = '#c8302c';
  view.ctx.fillRect(-garageW / 2, -garageH / 2, garageW, bannerH);
  if (bannerH >= 8) {
    view.ctx.fillStyle = '#ffffff';
    view.ctx.font = `900 ${Math.round(bannerH * 0.8)}px Impact, ui-sans-serif, sans-serif`;
    view.ctx.textAlign = 'center';
    view.ctx.textBaseline = 'middle';
    if (FIX.pitfit && Math.cos(prop.rot || 0) < 0) {
      // (?pitfit: a block turned more than a right angle had its banner upside down - turned half
      // round about the banner's middle it reads the right way up)
      view.ctx.save();
      view.ctx.translate(0, -garageH / 2 + bannerH / 2);
      view.ctx.rotate(Math.PI);
      view.ctx.fillText(prop.brand || 'KUM TYRES', 0, -1, garageW * 0.9);
      view.ctx.restore();
    } else view.ctx.fillText(
      prop.brand || 'KUM TYRES',
      0,
      -garageH / 2 + bannerH / 2 + 1,
      garageW * 0.9,
    );
  } else {
    view.ctx.fillStyle = '#ffffff';
    view.ctx.fillRect(
      -garageW * 0.25,
      -garageH / 2 + bannerH * 0.3,
      garageW * 0.5,
      Math.max(1, bannerH * 0.4),
    );
  }
}

/**
 * Draws the tower prop (tower).
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawTower(propCtx: PropCtx, prop: Prop, ppm: number) {
  const { view } = propCtx;
  // CONTROL TOWER: a two-storey block (long shadow = tall) with a small glazed cab on the
  // roof. The first cut — a square with
  // a thick dark band — photographed as a swimming pool. A square of size m, or a mapped
  // building's w x h (a venue's control tower: the cab sized to its shorter side)
  const towerW = (prop.w || prop.size || 9) * ppm, towerH = (prop.h || prop.size || 9) * ppm,
    cabSize = Math.min(towerW, towerH) * 0.45;
  view.ctx.fillStyle = 'rgba(10,12,16,0.40)';
  view.ctx.fillRect(
    -towerW / 2 + 1.6 * ppm,
    -towerH / 2 + 2.2 * ppm,
    towerW,
    towerH,
  );
  view.ctx.fillStyle = '#d9d5cc';
  view.ctx.fillRect(-towerW / 2, -towerH / 2, towerW, towerH); // flat roof
  view.ctx.fillStyle = '#bdb8ad';
  view.ctx.fillRect(-towerW / 2, towerH / 2 - 0.5 * ppm, towerW, 0.5 * ppm);
  // parapet shade
  view.ctx.fillRect(towerW / 2 - 0.5 * ppm, -towerH / 2, 0.5 * ppm, towerH);
  view.ctx.fillStyle = 'rgba(10,12,16,0.35)';
  // the cab's shadow
  view.ctx.fillRect(-cabSize / 2 + 0.6 * ppm, -cabSize / 2 + 0.8 * ppm, cabSize, cabSize);
  view.ctx.fillStyle = '#2f4656';
  view.ctx.fillRect(-cabSize / 2, -cabSize / 2, cabSize, cabSize); // glazed cab
  view.ctx.fillStyle = '#e9e6df';
  view.ctx.fillRect(
    -cabSize / 2 + 0.35 * ppm,
    -cabSize / 2 + 0.35 * ppm,
    cabSize - 0.7 * ppm,
    cabSize - 0.7 * ppm,
  ); // its roof
  view.ctx.fillStyle = '#5a5e66';
  view.ctx.fillRect(-0.25 * ppm, -0.25 * ppm, 0.5 * ppm, 0.5 * ppm); // mast
}

/**
 * Draws the hangar prop (hangar).
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawHangar(propCtx: PropCtx, prop: Prop, ppm: number) {
  const { view } = propCtx;
  // T2-style hangar: corrugated roof (ribs across), a lighter ridge, dark door end. Squares
  // only.
  const hangarW = prop.w! * ppm,
    hangarH = prop.h! * ppm;
  view.ctx.fillStyle = 'rgba(10,12,16,0.40)';
  view.ctx.fillRect(-hangarW / 2 + 1.2 * ppm, -hangarH / 2 + 1.6 * ppm, hangarW, hangarH);
  view.ctx.fillStyle = '#7b8188';
  view.ctx.fillRect(-hangarW / 2, -hangarH / 2, hangarW, hangarH);
  view.ctx.fillStyle = '#8c929a';
  view.ctx.fillRect(-hangarW / 2, -hangarH / 2, hangarW, hangarH * 0.5);
  view.ctx.fillStyle = '#6a7077';
  for (let x = -prop.w! / 2 + 1; x < prop.w! / 2; x += 1.6)
    view.ctx.fillRect(x * ppm, -hangarH / 2, Math.max(1, 0.18 * ppm), hangarH);
  view.ctx.fillStyle = '#a7adb4';
  view.ctx.fillRect(-hangarW / 2, -Math.max(1, 0.2 * ppm), hangarW, Math.max(2, 0.4 * ppm));
  view.ctx.fillStyle = '#3d4249';
  view.ctx.fillRect(hangarW / 2 - 0.8 * ppm, -hangarH / 2, 0.8 * ppm, hangarH);
}

// A TWIN TOWER (Old Wobbly's: the old Wembley's white towers by the entrance, ~38 m tall): from
// above, a white square base, an eight-sided tier on it, the dome and its flagpole on top, the
// long shadow of a tall thing down and right. TWIN_TOWER_M across, or size m
const TWIN_TOWER_M = 11, TWIN_SHADOW_M = 7;

/**
 * Draws a twin tower (twintower; ctx at its middle, turned by its rot).
 * @param propCtx the view and painter helpers
 * @param prop the prop (size: m across)
 * @param ppm pixels per metre
 */
export function drawTwinTower(propCtx: PropCtx, prop: Prop, ppm: number) {
  const ctx = propCtx.view.ctx, half = (prop.size || TWIN_TOWER_M) * ppm / 2;
  const shadow = TWIN_SHADOW_M * ppm;
  ctx.fillStyle = 'rgba(10,12,16,0.34)';
  ctx.fillRect(-half + shadow * 0.6, -half + shadow, 2 * half, 2 * half);
  ctx.fillStyle = '#d9d6ce';
  ctx.fillRect(-half, -half, 2 * half, 2 * half);
  ctx.fillStyle = '#c3bfb5';
  ctx.fillRect(-half, half - 0.06 * 2 * half, 2 * half, 0.06 * 2 * half);
  ctx.fillRect(half - 0.06 * 2 * half, -half, 0.06 * 2 * half, 2 * half);
  // the eight-sided tier
  const tier = half * 0.78;
  ctx.fillStyle = '#eeebe4';
  ctx.beginPath();
  for (let side = 0; side < 8; side++) {
    const angle = Math.PI / 8 + side * Math.PI / 4;
    ctx.lineTo(Math.cos(angle) * tier, Math.sin(angle) * tier);
  }
  ctx.closePath();
  ctx.fill();
  // the dome: lit from the top left
  const dome = half * 0.5;
  ctx.fillStyle = '#bcb8ae';
  ctx.beginPath();
  ctx.arc(dome * 0.12, dome * 0.12, dome, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f4ef';
  ctx.beginPath();
  ctx.arc(-dome * 0.08, -dome * 0.08, dome * 0.86, 0, Math.PI * 2);
  ctx.fill();
  // the flagpole's foot and its flag
  ctx.fillStyle = '#3d4049';
  ctx.fillRect(-0.25 * ppm, -0.25 * ppm, 0.5 * ppm, 0.5 * ppm);
  ctx.fillStyle = '#c8302c';
  ctx.fillRect(0.25 * ppm, -0.25 * ppm, 2.2 * ppm, 1.3 * ppm);
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(0.25 * ppm, 0.2 * ppm, 2.2 * ppm, 0.4 * ppm);
}
