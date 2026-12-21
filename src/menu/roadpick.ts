// menu/roadpick.ts - THE ENDLESS ROADS PICKED IN THE LEVEL SELECTOR (passed 11-09; owner: "The
// menu to choose needs to be simple and clear / and be in the level selector not the pre race setup
// menu after / So you choose the asthetic type and then the road type"): TEST MODE > ENDLESS ROADS
// is the SCENERY's cards (COUNTRYSIDE, DEAF VALLEY), then the ROAD's (every road in every scenery),
// then the setup. Each card a little painting of the road in its scenery.
import { LEVELS } from '../world/levels/index.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import { saveProfile } from './profile.ts';
import { addPane, addButton, addElement } from './widgets.ts';
import { showSetup } from './setup.ts';
import { showTrackSelect } from './tracks.ts';
import type { Menu } from '../menu.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { paintSceneryPicture } from './thumbfiles.ts';
import { FIX } from '../core/fixes.ts';

// a card's painting, px (the card canvas's 16:10), and each scenery's colours
const CARD_W = 320, CARD_H = 200;
const LOOK: Record<string, { ground: string; band: string; dot: string; dot2: string }> = {
  countryside: { ground: '#4f7a3a', band: '#5d8a44', dot: '#2f5a2a', dot2: '#3d6b30' },
  canyon: { ground: '#c9a46a', band: '#d8b77e', dot: '#9a4a2c', dot2: '#4f7a3a' },
  // GETAWAY STOCKHOLM: concrete lots, grey flat roofs and the old town's red ones
  stockholm: { ground: '#8d9196', band: '#9a9ea3', dot: '#4a4f57', dot2: '#a2452f' },
};
const TARMAC = '#3b3e44', PAINT = '#e8e8e0', WALL = '#9a9a94';

/**
 * The scenery's ground: its colour, stripes of the fields or the sand, and its dots - trees and
 * hedges, or red rocks and cacti - kept off the road.
 * @param ctx the card's context
 * @param scenery the scenery
 * @param roadAt the road's middle (px across) at a height, and its half width
 */
function paintGround(ctx: CanvasRenderingContext2D, scenery: string,
  roadAt: (y: number) => { mid: number; half: number }) {
  const look = LOOK[scenery] || LOOK.countryside;
  ctx.fillStyle = look.ground;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = look.band;
  for (let y = 0; y < CARD_H; y += 40) ctx.fillRect(0, y, CARD_W, 18);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let dot = 0; dot < 46; dot++) {
    const x = rand() * CARD_W, y = rand() * CARD_H, size = 5 + rand() * 9, road = roadAt(y);
    if (Math.abs(x - road.mid) < road.half + size + 6) continue;
    ctx.fillStyle = dot % 3 ? look.dot : look.dot2;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(size), Math.round(size));
  }
}

/**
 * A road's painting across the card: its carriageways, the central reservation, the lane lines
 * (and the walls; the twisty road winding, its centre line).
 * @param ctx the card's context
 * @param road the road type (HW_ROADS)
 * @param roadAt the road's middle and half width at a height
 */
function paintRoad(ctx: CanvasRenderingContext2D, road: string,
  roadAt: (y: number) => { mid: number; half: number }) {
  const lanes = road === 'interstate' ? 4 : road === 'dual' ? 2 : road === 'twisty' ? 1 : 3;
  const twin = road !== 'twisty', median = twin ? 6 : 0;
  for (let y = 0; y < CARD_H; y += 2) {
    const { mid, half } = roadAt(y), laneW = (half - median / 2) / lanes;
    ctx.fillStyle = TARMAC;
    ctx.fillRect(Math.round(mid - half), y, Math.round(2 * half), 2);
    if (road === 'walled') {
      ctx.fillStyle = WALL;
      ctx.fillRect(Math.round(mid - half - 5), y, 3, 2);
      ctx.fillRect(Math.round(mid + half + 2), y, 3, 2);
    }
    ctx.fillStyle = PAINT;
    if (twin) {
      // the central reservation's barrier
      ctx.fillStyle = WALL;
      ctx.fillRect(Math.round(mid - 1), y, 2, 2);
      ctx.fillStyle = PAINT;
    }
    if ((y >> 3) % 2) continue;
    for (const side of [-1, 1]) for (let lane = 1; lane < lanes; lane++)
      ctx.fillRect(Math.round(mid + side * (median / 2 + lane * laneW)), y, 1, 2);
    if (!twin) ctx.fillRect(Math.round(mid), y, 1, 2);
  }
}

/**
 * Paints a card: a road (none: the scenery's motorway) running up through a scenery.
 * @param scenery the scenery
 * @param road the road type, or null
 * @returns the canvas
 */
function paintCard(scenery: string, road: string | null): HTMLCanvasElement {
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!, kind = road || 'motorway';
  const half = kind === 'interstate' ? 46 : kind === 'dual' ? 28 : kind === 'twisty' ? 14 : 38;
  const roadAt = (y: number) => ({ half, mid: CARD_W / 2 + (kind === 'twisty'
    ? 60 * Math.sin(y / 34) : 22 * Math.sin(y / 90)) });
  paintGround(ctx, scenery, roadAt);
  paintRoad(ctx, kind, roadAt);
  return canvas;
}

// the plain card under a picture (the menu panel's colour, menu/pixelstyle.ts)
const PLAIN_CARD = '#120e12';

/**
 * A card's canvas: the hand-made picture goes over it. With ?hwcards it is a plain card in the
 * menu's colour (what stays if the picture is missing); off, the road painted in code.
 * @param scenery the scenery
 * @param road the road type, or null
 * @returns the canvas
 */
function cardCanvas(scenery: string, road: string | null): HTMLCanvasElement {
  if (!FIX.hwcards) return paintCard(scenery, road);
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PLAIN_CARD;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  return canvas;
}

/**
 * How many tracks the highway is (owner 12-16: "the highway levels are classed as one
 * track, and really there are at least 3 if not more"): every scenery's every road type.
 * @returns the count (3 x 5 = 15)
 */
export const roadTrackCount = (): number => Object.keys(HW_SCENERY).length
  * Object.keys(HW_ROADS).length;

/** The highway level (the one endless level). */
const highwayLevel = () => LEVELS.find((level) => level.endless);

/**
 * TEST MODE > ENDLESS ROADS, step 1: the scenery.
 * @param menu the menu context
 */
export function showSceneryList(menu: Menu) {
  const panel = addPane(menu, true), profile = menu.profile;
  addElement(panel, 'h2', 'TEST MODE · ENDLESS ROADS');
  addElement(panel, 'div', 'CHOOSE THE SCENERY · ' + roadTrackCount() + ' ROADS', 'sub');
  const grid = addElement(panel, 'div', '', 'grid');
  for (const [key, entry] of Object.entries(HW_SCENERY)) {
    const button = addButton(menu, grid, '', () => {
      profile.hwScenery = key;
      saveProfile(profile);
      showRoadList(menu, key);
    }, 'card' + (key === (profile.hwScenery || 'countryside') ? ' on' : ''));
    const card = cardCanvas(key, null);
    button.appendChild(card);
    void paintSceneryPicture(key, card);
    addElement(button, 'span', entry.name, 'nm');
    addElement(button, 'span', entry.line, 'k');
    // (the scenery is a venue, its roads its layouts: as a circuit's card says its layouts)
    addElement(button, 'span', Object.keys(HW_ROADS).length + ' ROADS', 'k');
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, '◀ TYPES', () => showTrackSelect(menu));
}

/**
 * TEST MODE > ENDLESS ROADS, step 2: the road in a scenery, then its setup.
 * @param menu the menu context
 * @param scenery the scenery picked (HW_SCENERY)
 */
export function showRoadList(menu: Menu, scenery: string) {
  const panel = addPane(menu, true), profile = menu.profile, level = highwayLevel();
  addElement(panel, 'h2', 'TEST MODE · ' + (HW_SCENERY[scenery] || HW_SCENERY.countryside).name);
  addElement(panel, 'div', 'CHOOSE A LAYOUT', 'sub');
  const grid = addElement(panel, 'div', '', 'grid');
  for (const [key, entry] of Object.entries(HW_ROADS)) {
    const button = addButton(menu, grid, '', () => {
      profile.hwRoad = key;
      if (level) profile.lastLevel = level.id;
      saveProfile(profile);
      if (level) showSetup(menu, level, { road: key, scenery });
    }, 'card' + (key === (profile.hwRoad || 'motorway') ? ' on' : ''));
    const card = cardCanvas(scenery, key);
    button.appendChild(card);
    // (a layout with a hand-made picture, art/index.json 'hw-<scenery>-<road>', shows it)
    void paintSceneryPicture(scenery + '-' + key, card);
    addElement(button, 'span', entry.name, 'nm');
    addElement(button, 'span', entry.line, 'k');
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, '◀ SCENERY', () => showSceneryList(menu));
}
