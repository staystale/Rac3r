// menu/carstlepick.ts - BUYING THE CARSTLE PICKS ITS TRACK (?carstle; docs/specs/home-scenes.md s.
// 3): three tracks round the castle, each a card with its outline, then the one picked on a screen
// of its own that says it cannot be changed and pays: the track and the home are written in one
// purchase (story/homebuy.ts), so backing out or closing the game before it buys nothing.
import { addElement, addButton } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { startCard, addInfo } from './homeview.ts';
import type { ViewWays } from './homeview.ts';
import { buyHome, buyHomeOnMortgage, homeBuyWhy, homeMortgageWhy } from '../story/homebuy.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { TRACKS, TRACK_FACTS, TRACK_KEYS, trackLine } from '../world/levels/homes/carstletracks.ts';
import type { CarstleTrackKey } from '../world/levels/homes/carstletracks.ts';
import type { Home } from '../story/homes.ts';
import type { Point } from '../world/types.ts';
import type { Menu } from '../menu.ts';

// the outline's colours: the park, the moat, the castle, the car yard, the road and its start bar
const PARK = '#4d7a3c', MOAT = '#4a7a9e', CASTLE = '#a8a69e', YARD = '#b4a078', ROAD = '#ffc83c';
const ROAD_RIM = '#14161b', START_BAR = '#ffffff';
// m: the grounds the outline always shows (the moat's outer edges and the car yard below it)
const GROUNDS = { x0: -50, x1: 50, y0: -68, y1: 49 };

/**
 * Draws a track's outline: the castle and its moat and yard for scale, the road thick, a white
 * bar at the start.
 * @param canvas the canvas (its size is the picture's, device pixels)
 * @param key the track
 */
export function drawOutline(canvas: HTMLCanvasElement, key: CarstleTrackKey): void {
  const g = canvas.getContext('2d');
  if (!g) return;
  const layout = TRACKS[key], line = trackLine(layout.points);
  const xs = [GROUNDS.x0, GROUNDS.x1, ...line.map((point) => point[0])];
  const ys = [GROUNDS.y0, GROUNDS.y1, ...line.map((point) => point[1])];
  const x0 = Math.min(...xs) - 12, y0 = Math.min(...ys) - 12;
  const wide = Math.max(...xs) + 12 - x0, high = Math.max(...ys) + 12 - y0;
  const scale = Math.min(canvas.width / wide, canvas.height / high);
  const left = (canvas.width - wide * scale) / 2, top = (canvas.height - high * scale) / 2;
  const at = (x: number, y: number): [number, number] => [(x - x0) * scale + left,
    (y - y0) * scale + top];
  g.fillStyle = PARK;
  g.fillRect(0, 0, canvas.width, canvas.height);
  const block = (x: number, y: number, w: number, h: number, colour: string) => {
    g.fillStyle = colour;
    g.fillRect(...at(x - w / 2, y - h / 2), w * scale, h * scale);
  };
  block(0, -30.5, 100, 75, MOAT);
  block(0, -27, 70, 54, CASTLE);
  block(0, 31.5, 69.6, 35, YARD);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  line.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, y)));
  g.closePath();
  const unit = canvas.width / 200;
  for (const [colour, width] of [[ROAD_RIM, 5.5 * unit], [ROAD, 3 * unit]] as const) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.stroke();
  }
  drawStartBar(g, line, layout.start, at, unit);
}

/**
 * The start line's white bar across the road.
 * @param g the canvas context
 * @param line the road's centre line
 * @param start where the line is, m
 * @param at world to canvas
 * @param unit the line width unit, px
 */
function drawStartBar(g: CanvasRenderingContext2D, line: Point[], start: Point,
  at: (x: number, y: number) => [number, number], unit: number): void {
  let nearest = 0, gap = Infinity;
  line.forEach(([x, y], i) => {
    const away = Math.hypot(x - start[0], y - start[1]);
    if (away < gap) [nearest, gap] = [i, away];
  });
  const [ax, ay] = line[nearest], [bx, by] = line[(nearest + 3) % line.length];
  const across = Math.atan2(by - ay, bx - ax) + Math.PI / 2, [px, py] = at(ax, ay);
  g.strokeStyle = START_BAR;
  g.lineWidth = 2.5 * unit;
  g.beginPath();
  g.moveTo(px - Math.cos(across) * 6 * unit, py - Math.sin(across) * 6 * unit);
  g.lineTo(px + Math.cos(across) * 6 * unit, py + Math.sin(across) * 6 * unit);
  g.stroke();
}

/**
 * A rough lap as minutes and seconds.
 * @param seconds the lap
 * @returns the words, 0:59
 */
const lapWords = (seconds: number): string => Math.floor(seconds / 60) + ':'
  + String(seconds % 60).padStart(2, '0');

/**
 * One track's card on the pick screen: the outline on the left half, the name and the figures
 * (gold) on the right; a tap picks it.
 * @param menu the menu context
 * @param box the card
 * @param key the track
 * @param pick what a tap does
 */
function addTrackCard(menu: Menu, box: HTMLElement, key: CarstleTrackKey, pick: () => void): void {
  const facts = TRACK_FACTS[key];
  const button = addButton(menu, box, '', pick, 'hcap hnext hview big');
  button.style.cssText += ';display:flex;gap:10px;align-items:center;padding:6px';
  const canvas = addElement(button, 'canvas', '') as HTMLCanvasElement;
  canvas.width = 400;
  canvas.height = 236;
  canvas.style.cssText = 'width:200px;height:118px;flex:none';
  drawOutline(canvas, key);
  const side = addElement(button, 'div', '');
  side.style.cssText = 'flex:1;min-width:0;text-align:left';
  addElement(side, 'div', TRACKS[key].name);
  for (const [left, right] of [['LENGTH', facts.lengthM + ' M'], ['CORNERS', String(facts.corners)],
    ['LAP', lapWords(facts.lapS)]]) {
    const row = addElement(side, 'div', '', 'hrow');
    addElement(row, 'span', left);
    addElement(row, 'span', right).style.color = '#ffc83c';
  }
  addElement(side, 'div', facts.words);
}

/**
 * PICK YOUR TRACK: the three cards.
 * @param menu the menu context
 * @param home the Carstle
 * @param ways where a purchase goes (the home screen)
 * @param back shows the Carstle's card again
 */
export function showTrackPick(menu: Menu, home: Home, ways: ViewWays, back: () => void): void {
  const box = startCard(menu, home);
  addInfo(box, 'PICK YOUR TRACK', []);
  for (const key of TRACK_KEYS) {
    addTrackCard(menu, box, key, () => showTrackLock(menu, home, ways, key,
      () => showTrackPick(menu, home, ways, back)));
  }
  addButton(menu, box, '◀ BACK', back, 'big');
}

/**
 * The picked track: its name, its outline big, THIS CAN'T BE CHANGED, and the lock-in that pays
 * (in full or on the mortgage): the track is saved with the buying and not before.
 * @param menu the menu context
 * @param home the Carstle
 * @param ways where a purchase goes
 * @param key the track picked
 * @param back shows the pick again
 */
function showTrackLock(menu: Menu, home: Home, ways: ViewWays, key: CarstleTrackKey,
  back: () => void): void {
  const save = storyStore().save!, box = startCard(menu, home);
  addInfo(box, TRACKS[key].name, []);
  const picture = addElement(box, 'div', '', 'hcap hnext hview big');
  const canvas = addElement(picture, 'canvas', '') as HTMLCanvasElement;
  canvas.width = 800;
  canvas.height = 460;
  canvas.style.cssText = 'width:100%;height:auto';
  drawOutline(canvas, key);
  addInfo(box, "THIS CAN'T BE CHANGED", []);
  const done = (buy: (target: typeof save, bought: Home, track: string) => string | null) => () => {
    if (buy(storyStore().save!, home, key)) return;
    autoSave();
    ways.bought();
  };
  const full = homeBuyWhy(save, home), mortgage = homeMortgageWhy(save, home);
  addButton(menu, box, 'LOCK IT IN · PAY ' + pounds(home.price), done(buyHome), 'go big', !!full,
    full ?? '');
  addButton(menu, box, 'LOCK IT IN · MORTGAGE ' + pounds(home.deposit) + ' NOW',
    done(buyHomeOnMortgage), 'go big', !!mortgage, mortgage ?? '');
  addButton(menu, box, '◀ BACK', back, 'big');
}
