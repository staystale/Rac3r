// menu/limitbars.ts - THE CAR'S LIMIT BARS (?clearlimits): for ENGINE and BODY, ten blocks, one
// a level: yours in the garage's pip colours, the levels still allowed outlined in gold, the
// blocked ones crossed (red with a dark cross when you already own them), and in words how many
// more levels are allowed. What is allowed comes from story/carlimits.ts, which asks fitsEvent.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { PIP_COLOURS } from './statsections.ts';
import { LEVEL_MAX, STAT_NAMES } from '../carlevels.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { limitsOf } from '../story/carlimits.ts';
import type { CarLimits, LimitStat } from '../story/carlimits.ts';
import { specOf } from '../story/events.ts';
import type { StoryEvent } from '../story/events.ts';
import type { OwnedCar } from '../story/save.ts';

// the crossed block's cross: a pixel-art X on a 7 by 7 grid, shown at this many px
const CROSS_GRID = 7, CROSS_PX = 14;
// the dull fills of a level that is not yours: allowed, blocked
const FREE_FILL = '#0a0810', BLOCKED_FILL = '#1b141f';
// the cross on a blocked level you own (dark on red) and on one you do not (red on dark)
const OWNED_CROSS = '#1a0508', OTHER_CROSS = '#b3202a';

/**
 * A small pixel X.
 * @param colour the cross's colour
 * @returns the canvas
 */
function crossOf(colour: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CROSS_GRID;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colour;
  for (let spot = 1; spot < CROSS_GRID - 1; spot++) {
    ctx.fillRect(spot, spot, 1, 1);
    ctx.fillRect(CROSS_GRID - 1 - spot, spot, 1, 1);
  }
  canvas.style.cssText = `width:${CROSS_PX}px;height:${CROSS_PX}px;image-rendering:pixelated`;
  return canvas;
}

/**
 * What a stat's bar says on the right: how many more levels are allowed, or what to take it
 * down to.
 * @param limits the car's limits
 * @param stat the stat
 * @returns the words and their colour
 */
function sayingOf(limits: CarLimits, stat: LimitStat): { words: string; colour: string } {
  const down = limits.take[stat], more = limits.more[stat];
  if (down !== null) return { words: 'TAKE IT DOWN TO ' + down, colour: MENU_COL.bad };
  return { words: more > 0 ? more + ' MORE ALLOWED' : 'AT THE LIMIT', colour: MENU_COL.gold };
}

/**
 * One stat's block: its name and level, the saying, then the ten blocks.
 * @param box the bars' box
 * @param limits the car's limits
 * @param stat the stat
 * @param level the car's level in it
 */
function addStatBar(box: HTMLElement, limits: CarLimits, stat: LimitStat, level: number): void {
  const block = addElement(box, 'div', '');
  block.style.cssText = 'display:flex;flex-direction:column;gap:5px';
  const head = addElement(block, 'div', '');
  head.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px';
  addElement(head, 'div', stat.toUpperCase() + ' ' + level).style.fontSize = '15px';
  const saying = sayingOf(limits, stat);
  addElement(head, 'div', saying.words).style.cssText = `font-size:14px;color:${saying.colour}`;
  const bar = addElement(block, 'div', '');
  bar.style.cssText = 'display:flex;gap:2px;padding:3px;background:#000';
  for (let pip = 1; pip <= LEVEL_MAX; pip++) {
    const isOwned = pip <= level, isOk = limits.allowed[stat][pip - 1];
    const fill = isOwned ? (isOk ? PIP_COLOURS[pip - 1] : MENU_COL.bad)
      : isOk ? FREE_FILL : BLOCKED_FILL;
    const cell = addElement(bar, 'div', '');
    cell.style.cssText = 'flex:1;height:18px;display:flex;align-items:center;'
      + `justify-content:center;background:${fill}`
      + (!isOwned && isOk ? `;box-shadow:inset 0 0 0 2px ${MENU_COL.gold}` : '');
    if (!isOk) cell.appendChild(crossOf(isOwned ? OWNED_CROSS : OTHER_CROSS));
  }
}

/**
 * A slim row for a part the event does not limit: its name and your level, and NO LIMIT (it may be
 * taken to the top).
 * @param box the bars' box
 * @param stat the part
 * @param level your level in it
 */
export function addNoLimitRow(box: HTMLElement, stat: StatName, level: number): void {
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px';
  addElement(row, 'div', stat.toUpperCase() + ' ' + level).style.fontSize = '14px';
  addElement(row, 'div', 'NO LIMIT').style.cssText = `font-size:14px;color:${MENU_COL.dim}`;
}

/**
 * The slim NO LIMIT rows of the parts the bars above do not draw, in the garage's order.
 * @param box the bars' box
 * @param levels the car's levels
 * @param drawn the parts already drawn as bars
 */
export function addNoLimitRows(box: HTMLElement, levels: CarLevels, drawn: StatName[]): void {
  STAT_NAMES.filter((stat) => !drawn.includes(stat))
    .forEach((stat) => addNoLimitRow(box, stat, levels[stat]));
}

/**
 * The bars of a car against an event with a level rule, and the rivals' usual level under them.
 * @param panel the pane
 * @param event the event
 * @param car your car
 * @returns false when there is nothing to draw (no level rule, or the car cannot fit the event
 * however far its levels come off): the caller keeps the class rows only
 */
export function addLimitBars(panel: HTMLElement, event: StoryEvent, car: OwnedCar): boolean {
  const limits = limitsOf(event, car.carId, car.levels), rule = specOf(event);
  if (!limits || !rule) return false;
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  addStatBar(box, limits, 'engine', car.levels.engine);
  addStatBar(box, limits, 'body', car.levels.body);
  addNoLimitRows(box, car.levels, ['engine', 'body']);
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;justify-content:space-between';
  addElement(row, 'div', 'RIVALS UP TO', 'sub');
  addElement(row, 'div', 'ENGINE ' + rule.engine.aiTop + ' · BODY ' + rule.body.aiTop)
    .style.fontSize = '14px';
  return true;
}
