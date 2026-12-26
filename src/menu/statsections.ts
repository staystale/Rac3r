// menu/statsections.ts - THE GARAGE'S STAT SECTIONS (the agreed garage, owner 11-03,
// drawn in the pit-stop look, owner 11-30: "a sensible blend between pit stop and the old ref").
// One framed panel per stat - ENGINE, DRIVETRAIN, SUSPENSION, BODY, QUALITY - its pixel icon, its
// name with "LV n/10" beside it, its ten-pip segmented bar (fitted pips orange to gold, the stock
// pip marked), its measured rows (a ▲ / ▼ against stock, "also" where two parts move a number)
// and its UPGRADE ▸ button; tapping the panel's rows or button opens its upgrade screen
// (upgrades.ts). The stats not built yet show greyed, COMING. Then TYRES, and the KM/H / MPH chip
// (the game's one speed setting, the HUD's).
import { ROSTER, TYRE_BRANDS, fittedTyre } from '../cars.ts';
import { reliabilityWord } from '../tyres2.ts';
import { CAR_STATS } from '../carstats.ts';
import { levelsOf, stockLevels, LEVEL_MIN, LEVEL_MAX, type StatName } from '../carlevels.ts';
import { addButton, addElement } from './widgets.ts';
import { sfx } from '../audiosfx.ts';
import { addIconRow, paintPipBar, type Pip } from './panelrow.ts';
import {
  STATS, SCORE_OUT_OF, levelFigures, statRows, rowText, rowTrend, type StatInfo, type StatRow,
} from './statrows.ts';
import { MENU_COL } from './palette.ts';
import { pickedRef } from './buildpick.ts';
import { levelsStoreOf, tyreSetOf } from './storycars.ts';
import type { Menu } from '../menu.ts';

// a fitted pip's colour by its level, orange to gold (the pit mockup's bar)
export const PIP_COLOURS = ['#e0261a', '#ff3a1a', '#ff4a1a', '#ff5a1a', '#ff6a1a', '#ff7a2a',
  '#ff8a3a', '#ffa43a', '#ffc23a', '#ffd23a'];
// a greyed (COMING) stat's fitted pips
const PIP_GREY = '#4a4248';
// a score past 10: its cells over (gold, one a point, at most this many)
const OVER_CELLS = 5, OVER_GOLD = MENU_COL.gold;

/**
 * A stat's ten pips: fitted to its level (orange to gold, grey when not built), the stock one
 * marked.
 * @param level the level fitted
 * @param stock the car's stock level
 * @param isBuilt its levels work today
 * @returns the pips
 */
export function statPips(level: number, stock: number, isBuilt: boolean): Pip[] {
  const pips: Pip[] = [];
  for (let pip = LEVEL_MIN; pip <= LEVEL_MAX; pip++) {
    const colour = pip > level ? MENU_COL.well : isBuilt ? PIP_COLOURS[pip - 1] : PIP_GREY;
    pips.push({ colour, isStock: pip === stock });
  }
  return pips;
}

/**
 * A score's bar (TOUGHNESS): ten small cells, as many lit electric blue as it scores; over 10 (it
 * is not capped) every cell lit and, after a gap, a gold cell a point over (up to OVER_CELLS).
 * @param row the row
 * @returns the markup ('' for a row that is no score)
 */
function scoreBar(row: StatRow): string {
  if (!row.isScore || typeof row.value !== 'number') return '';
  const cell = (colour: string) => `<span style="display:inline-block;width:6px;height:11px;`
    + `border:1px solid #000;background:${colour}"></span>`;
  let cells = '';
  for (let index = 1; index <= SCORE_OUT_OF; index++) {
    cells += cell(index <= row.value ? MENU_COL.good : MENU_COL.well);
  }
  const over = Math.min(OVER_CELLS, Math.ceil(row.value - SCORE_OUT_OF));
  if (over > 0) cells += '<span style="width:3px"></span>' + cell(OVER_GOLD).repeat(over);
  return ` <span style="display:inline-flex;gap:1px;vertical-align:middle">${cells}</span>`;
}

/**
 * One measured row: its name, its number, a ▲ / ▼ against the reference, "also" another part.
 * @param row the row
 * @param ref the same row at the reference
 * @returns the markup
 */
export function rowMarkup(row: StatRow, ref: StatRow): string {
  const trend = rowTrend(row, ref);
  const mark = trend > 0 ? ` <span style="color:${MENU_COL.good}">▲</span>`
    : trend < 0 ? ` <span style="color:${MENU_COL.bad}">▼</span>` : '';
  const also = row.also ? ` <span style="color:${MENU_COL.dim}">also ${row.also}</span>` : '';
  return `<span style="color:${MENU_COL.dim}">${row.name}</span> <b style="color:${MENU_COL.fg};`
    + `font-weight:400">${rowText(row)}</b>${scoreBar(row)}${mark}${also}`;
}

/** The car and what a section's taps open. */
interface SectionCtx { menu: Menu; carId: string; open: (stat: StatName) => void;
  onReady: () => void }

/**
 * One stat's panel.
 * @param ctx the car and the taps
 * @param parent where it goes
 * @param info the stat
 */
function addStatSection(ctx: SectionCtx, parent: HTMLElement, info: StatInfo) {
  const { menu, carId } = ctx;
  const saved = (levelsStoreOf(menu.profile) || {})[carId];
  const levels = levelsOf(carId, saved), stock = stockLevels(carId);
  const level = levels ? levels[info.stat] : 0, stockLevel = stock ? stock[info.stat] : 0;
  const note = !levels ? 'FIXED SPEC' : info.isBuilt ? `LV ${level}/${LEVEL_MAX}` : 'COMING';
  const { box, text, control } = addIconRow(parent, info.icon,
    `${info.title} <span class="sub">${note}</span>`, false);
  if (!info.isBuilt || !levels) box.style.opacity = '0.6';
  if (levels) paintPipBar(addElement(text, 'div', ''), statPips(level, stockLevel, info.isBuilt));
  const isMph = !!menu.api.units && menu.api.units.mph();
  const pickedKey = pickedRef(menu.profile, carId);
  const now = statRows(menu, carId, info.stat, levels,
    { ...CAR_STATS[carId], ...levelFigures(levelsStoreOf(menu.profile), carId, ctx.onReady,
      pickedKey, isMph) });
  const ref = statRows(menu, carId, info.stat, stock, { ...CAR_STATS[carId],
    ...levelFigures({ [carId]: stock ?? {} }, carId, ctx.onReady, pickedKey, isMph) });
  now.forEach((row, i) => {
    const line = addElement(text, 'div', rowMarkup(row, ref[i]), 'sub');
    line.style.cursor = 'pointer';
    line.addEventListener('click', () => {
      sfx('menu-tap');
      ctx.open(info.stat);
    });
  });
  if (!levels) return;
  addButton(menu, control, info.isBuilt ? 'UPGRADE ▸' : 'COMING ▸', () => ctx.open(info.stat),
    info.isBuilt ? 'go' : '');
}

/**
 * The KM/H / MPH chip: the game's one speed setting (the HUD's), flipped on the spot.
 * @param menu the menu context
 * @param parent where it goes
 * @param repaint redraws the sections in the new units
 */
function addUnitsChip(menu: Menu, parent: HTMLElement, repaint: () => void) {
  const units = menu.api.units;
  if (!units) return;
  const chip = addElement(parent, 'div', '', 'row');
  chip.style.cssText = 'gap:0;justify-content:flex-end;grid-column:1 / -1';
  for (const [label, isMph] of [['KM/H', false], ['MPH', true]] as [string, boolean][]) {
    const button = addButton(menu, chip, label, () => {
      units.setMph(isMph);
      repaint();
    }, units.mph() === isMph ? 'sel' : '');
    button.style.cssText = 'flex:none;min-height:36px;padding:4px 10px;font-size:13px';
  }
}

/**
 * The garage's sections for a car: the units chip, a panel per stat, and TYRES.
 * @param menu the menu context
 * @param parent where they go (emptied first)
 * @param carId the car being looked at
 * @param taps what the taps open: a stat's upgrade screen, the tyre shop, and a repaint (a
 * measurement done, the units flipped)
 * @param taps.open a stat's upgrade screen
 * @param taps.repaint redraws the sections
 */
export function addStatSections(menu: Menu, parent: HTMLElement, carId: string,
  taps: { open: (stat: StatName) => void; repaint: () => void }) {
  parent.innerHTML = '';
  parent.className = 'statgrid';
  addUnitsChip(menu, parent, taps.repaint);
  const ctx = { menu, carId, open: taps.open, onReady: taps.repaint };
  for (const info of STATS) addStatSection(ctx, parent, info);
  const car = ROSTER.find((row) => row.id === carId)!;
  const tyre = fittedTyre(car, tyreSetOf(menu, carId).tyre),
    brand = TYRE_BRANDS.find((entry) => entry.id === tyre.brand)!;
  const tyres = addIconRow(parent, 'assets/pit/tyre.png', 'TYRES', false), text = tyres.text;
  addElement(text, 'div', `<span style="color:${MENU_COL.dim}">FITTED</span> `
    + `<b style="color:${brand.col};font-weight:400">${brand.name} · `
    + `${tyre.name.toUpperCase()}</b>`,
  'sub');
  // (?tyres2: how likely the fitted set is to puncture)
  if (tyre.punct !== undefined) {
    addElement(text, 'div', `<span style="color:${MENU_COL.dim}">RELIABILITY</span> `
      + `<b style="font-weight:400">${reliabilityWord(tyre.punct)} (x${tyre.punct})</b>`, 'sub');
  }
}
