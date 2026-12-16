// menu/upgrades.ts - ONE STAT'S UPGRADE SCREEN in the TEST garage (the agreed garage's
// screen 3, owner 11-03, in the pit-stop look, owner 11-30): the stat's name, what it does, ten
// big numbered pips (fitted orange, the chosen one electric blue, the stock one marked), its rows
// NOW / LV n / GAIN (▲ blue, ▼ red; measured), the level, then TRY LEVEL n ▶ and ◀ GARAGE. Free to
// try: TRY keeps the level on the car (profile.levels, carried into the launch); FIT and the price
// come with Story. A stat not built yet shows greyed, COMING; a purpose-built car is fixed spec.
import { ROSTER } from '../cars.ts';
import { carNameAt } from '../carclass.ts';
import { CAR_STATS } from '../carstats.ts';
import { levelsOf, stockLevels, LEVEL_MIN, LEVEL_MAX, type CarLevels, type StatName } from
  '../carlevels.ts';
import { saveProfile } from './profile.ts';
import { pickedName } from './buildpick.ts';
import { FIX } from '../core/fixes.ts';
import { addPane, addButton, addElement } from './widgets.ts';
import { addActionPair, isCompactMenu } from './panelrow.ts';
import {
  STATS, levelFigures, statRows, rowText, rowTrend, type StatInfo, type StatRow,
} from './statrows.ts';
import { MENU_COL } from './palette.ts';
import { upgradePrice } from '../upgradeprice.ts';
import { sfx } from '../audiosfx.ts';
import type { Menu } from '../menu.ts';

// px: the title's size (the pit menu's PIT STOP), and on a short screen; the icon beside it
const TITLE_PX = 22, COMPACT_TITLE_PX = 16, TITLE_ICON_PX = 32;
// px: a big pip's height, and on a short screen
const PIP_PX = 42, COMPACT_PIP_PX = 32;
// a value cell: the header face (Silkscreen), its digits the menu's one set (owner 11-03)
const VALUE_CSS = 'font-family:R3Head,monospace;font-weight:700;font-size:13px;color:#fff;'
  + 'white-space:nowrap';
// the GAIN column wraps its unit under the number when a narrow phone has no room for both
const GAIN_CSS = VALUE_CSS.replace('white-space:nowrap', 'white-space:normal');

/**
 * The chosen level's price after the level (gold, the cost from the fitted level;
 * none at or below it), never charged in TEST.
 * @param carId the roster id
 * @param stat the stat
 * @param fitted the level fitted now
 * @param chosen the level picked
 * @returns the markup ('' for none)
 */
function priceMarkup(carId: string, stat: StatName, fitted: number, chosen: number): string {
  const price = upgradePrice(carId, stat, fitted, chosen);
  if (price === null) return '';
  return ` · <span style="color:${MENU_COL.gold}">£${price.toLocaleString('en-GB')}</span>`
    + ' · FREE IN TEST';
}

/**
 * The ten big numbered pips: fitted ones ember, the chosen one electric blue, the stock one marked
 * with a dim line under it; a tap picks that level.
 * @param menu the menu context
 * @param parent where they go
 * @param state the levels
 * @param state.fitted the level fitted now
 * @param state.stock the car's stock level
 * @param state.chosen the level being looked at
 * @param pick picks a level
 * @param isBuilt the stat's levels work today (else the pips are greyed, no taps)
 */
function addBigPips(menu: Menu, parent: HTMLElement,
  state: { fitted: number; stock: number; chosen: number }, pick: (level: number) => void,
  isBuilt: boolean) {
  const row = addElement(parent, 'div', '');
  row.style.cssText = 'display:flex;gap:3px';
  for (let level = LEVEL_MIN; level <= LEVEL_MAX; level++) {
    const cls = !isBuilt ? '' : level === state.chosen ? 'sel' : level <= state.fitted ? 'on' : '';
    const pip = addButton(menu, row, String(level), () => pick(level), cls, !isBuilt);
    const height = isCompactMenu() ? COMPACT_PIP_PX : PIP_PX;
    pip.style.cssText = `flex:1;min-width:0;min-height:${height}px;padding:0;font-size:14px`
      + (level === state.stock ? `;border-bottom:3px solid ${MENU_COL.dim}` : '')
      + (isBuilt ? '' : ';opacity:.45');
  }
}

/**
 * The change between two numbers of a row, unsigned (the arrow says which way), in its unit.
 * @param now the row now
 * @param chosen the row at the chosen level
 * @returns the text
 */
function gainText(now: StatRow, chosen: StatRow): string {
  // (a worded row - DRIVE, GEARBOX: gains its new word)
  if (chosen.rank !== undefined && chosen.value !== now.value) {
    return chosen.gain ?? String(chosen.value);
  }
  if (typeof now.value !== 'number' || typeof chosen.value !== 'number') return '';
  return rowText({ ...now, value: Math.abs(chosen.value - now.value) });
}

/**
 * The NOW / LV n / GAIN table: each row's name, then its number now, at the chosen level and the
 * change (▲ blue, ▼ red), the digits all Silkscreen (the menu's one set).
 * @param menu the menu context
 * @param carId the car
 * @param info the stat
 * @param levels the levels now, and with the chosen level
 * @param levels.now the levels fitted
 * @param levels.chosen the levels with this stat at the chosen level
 * @param onReady repaints once a measurement is done
 * @returns the markup
 */
function tableMarkup(menu: Menu, carId: string, info: StatInfo,
  levels: { now: CarLevels; chosen: CarLevels }, onReady: () => void): string {
  const figuresAt = (atLevels: CarLevels) => ({ ...CAR_STATS[carId],
    ...levelFigures({ [carId]: atLevels }, carId, onReady) });
  const now = statRows(menu, carId, info.stat, levels.now, figuresAt(levels.now));
  const chosen = statRows(menu, carId, info.stat, levels.chosen, figuresAt(levels.chosen));
  // (a short screen: each row on one line, its name first)
  const compact = isCompactMenu();
  const head = (label: string) => `<div class="sub" style="font-size:16px">${label}</div>`;
  let html = (compact ? '<div></div>' : '') + head('NOW (' + levels.now[info.stat] + ')')
    + head('LV ' + levels.chosen[info.stat]) + head('GAIN');
  now.forEach((row, i) => {
    const trend = rowTrend(chosen[i], row);
    const change = gainText(row, chosen[i]);
    const gain = trend > 0 ? `<span style="color:${MENU_COL.good}">▲ ${change}</span>`
      : trend < 0 ? `<span style="color:${MENU_COL.bad}">▼ ${change}</span>` : '—';
    const name = compact ? `<div class="sub">${row.name}</div>`
      : `<div class="sub" style="grid-column:1 / -1;margin-top:6px">${row.name}</div>`;
    html += name + `<b style="${VALUE_CSS}">${rowText(row)}</b>`
      + `<b style="${VALUE_CSS}">${rowText(chosen[i])}</b><b style="${GAIN_CSS}">${gain}</b>`;
  });
  return html;
}

/**
 * A screen for a car with no levels (purpose-built) or a stat not built yet: its note, ◀ GARAGE.
 * @param menu the menu context
 * @param panel the pane
 * @param note what it says
 * @param back back to the garage
 */
function addNoteOnly(menu: Menu, panel: HTMLElement, note: string, back: () => void) {
  addElement(panel, 'div', note, 'sub');
  addButton(menu, panel, '◀ GARAGE', back);
}

/**
 * UPGRADE: one stat's levels, tried for free in the test garage.
 * @param menu the menu context
 * @param carId the car being looked at in the garage
 * @param back back to the garage
 * @param stat the stat (ENGINE from the garage's UPGRADES button)
 */
export function showUpgrades(menu: Menu, carId: string, back: () => void,
  stat: StatName = 'engine') {
  // (the wide pane in both orientations: the table's three numbers need the room)
  const compact = isCompactMenu(), panel = addPane(menu, true);
  const info = STATS.find((entry) => entry.stat === stat)!;
  const car = ROSTER.find((row) => row.id === carId)!;
  const icon = info.icon ? `<img src="${info.icon}" width="${TITLE_ICON_PX}" `
    + `height="${TITLE_ICON_PX}" style="vertical-align:middle;margin-right:8px">` : '';
  const title = addElement(panel, 'h2', icon + info.title);
  title.style.fontSize = (compact ? COMPACT_TITLE_PX : TITLE_PX) + 'px';
  addElement(panel, 'div', (FIX.buildlist ? pickedName(menu.profile, car)
    : carNameAt(car, levelsOf(carId, (menu.profile.levels || {})[carId])))
    + ' · ' + info.what, 'sub');
  const saved = (menu.profile.levels || {})[carId], stock = stockLevels(carId);
  const now = levelsOf(carId, saved);
  if (!now || !stock) {
    addNoteOnly(menu, panel, 'FIXED SPEC: a purpose-built car, raced as it was built.', back);
    return;
  }
  if (!info.isBuilt) {
    addBigPips(menu, panel, { fitted: now[stat], stock: stock[stat], chosen: 0 }, () => {}, false);
    addNoteOnly(menu, panel, `COMING: ${info.title}'s levels are a later step.`, back);
    return;
  }
  let chosen = Math.min(LEVEL_MAX, now[stat] + 1);
  const pips = addElement(panel, 'div', ''), table = addElement(panel, 'div', '', 'picker');
  table.style.cssText = 'display:grid;gap:2px 8px;align-items:baseline;grid-template-columns:'
    + (compact ? 'minmax(0,1.4fr) repeat(3,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))');
  const levelLine = addElement(panel, 'div', '', 'sub');
  const { goButton } = addActionPair(menu, panel, '', () => {
    menu.profile.levels = menu.profile.levels || {};
    menu.profile.levels[carId] = { ...(menu.profile.levels[carId] || {}), [stat]: chosen };
    saveProfile(menu.profile);
    // (the wheel gun, then the success beeps)
    sfx('upgrade');
    back();
  }, '◀ GARAGE', back);
  const paint = () => {
    pips.innerHTML = '';
    addBigPips(menu, pips, { fitted: now[stat], stock: stock[stat], chosen }, (level) => {
      chosen = level;
      paint();
    }, true);
    table.innerHTML = tableMarkup(menu, carId, info, { now, chosen: { ...now, [stat]: chosen } },
      () => { if (table.isConnected) paint(); });
    levelLine.innerHTML = `LEVEL ${chosen}` + (chosen === stock[stat] ? ' · STOCK' : '')
      + priceMarkup(carId, stat, now[stat], chosen);
    goButton.textContent = chosen === now[stat] ? `LEVEL ${chosen} FITTED ✓`
      : `TRY LEVEL ${chosen} ▶`;
  };
  paint();
}
