// menu/upgrades.ts - ONE STAT'S UPGRADE SCREEN in the TEST garage (the agreed garage's
// screen 3, owner 11-03, in the pit-stop look, owner 11-30): the stat's name, what it does, ten
// big numbered pips (fitted orange, the chosen one electric blue, the stock one marked), its rows
// NOW / LV n / GAIN (▲ blue, ▼ red; measured), the level, then TRY LEVEL n ▶ and ◀ GARAGE. Free to
// try: TRY keeps the level on the car (profile.levels, carried into the launch); FIT and the price
// come with Story. A stat not built yet shows greyed, COMING; a purpose-built car is fixed spec.
import { ROSTER } from '../cars.ts';
import { CAR_STATS } from '../carstats.ts';
import { levelsOf, stockLevels, LEVEL_MIN, LEVEL_MAX, type CarLevels, type StatName } from
  '../carlevels.ts';
import { saveProfile } from './profile.ts';
import { pickedName, pickedRef } from './buildpick.ts';
import { addPane, addButton, addElement, lockButton } from './widgets.ts';
import { askIfOverSpec } from './overspec.ts';
import { addUpgradeCar } from './upgradecar.ts';
import { addActionPair, isCompactMenu } from './panelrow.ts';
import {
  STATS, levelFigures, statRows, rowText, rowTrend, type StatInfo, type StatRow,
} from './statrows.ts';
import { MENU_COL } from './palette.ts';
import { upgradePrice } from '../upgradeprice.ts';
import { FIX } from '../core/fixes.ts';
import { sfx } from '../audiosfx.ts';
import { levelsStoreOf, setLevelsOf } from './storycars.ts';
import { fitPart, ownedOfModel, partQuote } from '../story/upgradebuy.ts';
import { brandShort } from '../story/dealwords.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { pounds } from './storystrip.ts';
import type { StorySave } from '../story/save.ts';
import type { PartQuote } from '../story/upgradebuy.ts';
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
 * The line under the pips in a Story garage that buys (?storymoney): what the change costs (gold)
 * or pays back (green) and the money in hand.
 * @param quote the money the change moves
 * @param money pounds in hand
 * @returns the markup
 */
function moneyMarkup(quote: PartQuote, money: number): string {
  const colour = quote.kind === 'sell' ? MENU_COL.good : MENU_COL.gold;
  const cutLine = quote.cut ? ` · <s>${pounds(quote.cut.list)}</s>` : '';
  const price = quote.kind === 'none' ? '' : cutLine + ` · <span style="color:${colour}">`
    + `${quote.kind === 'sell' ? '+' : ''}${pounds(quote.pounds)}</span>`
    + (quote.kind === 'sell' ? ' SELL BACK' : '');
  const green = quote.cut ? '<br><span style="color:#9fdc8a">SPONSORED DISCOUNT -'
    + `${quote.cut.percent}% · ${brandShort(quote.cut.brand)}</span>` : '';
  return price + ` · MONEY ${pounds(money)}` + green;
}

/**
 * The go button's words in a Story garage that buys: BUY with the price (greyed when too dear),
 * SELL BACK with what it pays, or the level fitted.
 * @param quote the money the change moves
 * @param level the level picked and the level fitted
 * @param money pounds in hand
 * @returns the words
 */
function buyWords(quote: PartQuote, level: { chosen: number; fitted: number },
  money: number): string {
  const chosen = level.chosen;
  if (quote.kind === 'none') {
    return `LEVEL ${chosen} FITTED ✓`;
  }
  if (quote.kind === 'sell') return `SELL DOWN TO ${chosen} · +${pounds(quote.pounds)} ▶`;
  return quote.pounds > money ? `${pounds(quote.pounds)} · TOO DEAR`
    : `BUY LEVEL ${chosen} · ${pounds(quote.pounds)} ▶`;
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
    ...levelFigures({ [carId]: atLevels }, carId, onReady,
      pickedRef(menu.profile, carId), !!menu.api.units && menu.api.units.mph()) });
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
 * Fits the chosen level on the car (a Story part is bought or sold), keeps it and goes back.
 * @param menu the menu context
 * @param save the Story save (none in Test)
 * @param change the car, the stat, the level and the car's name
 * @param back where the screen goes after
 */
function applyPart(menu: Menu, save: StorySave | null,
  change: { carId: string; stat: StatName; chosen: number; carName: string },
  back: () => void): void {
  if (save && !fitPart(save, change)) return;
  if (save) autoSave();
  setLevelsOf(menu, change.carId, { ...(levelsStoreOf(menu.profile)?.[change.carId] || {}),
    [change.stat]: change.chosen });
  saveProfile(menu.profile);
  // (the wheel gun, then the success beeps)
  sfx('upgrade');
  back();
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
  // (a short screen: the pit menu's tighter spacing keeps the buttons in view)
  if (compact) panel.style.cssText += ';gap:6px;padding:10px';
  const info = STATS.find((entry) => entry.stat === stat)!;
  const car = ROSTER.find((row) => row.id === carId)!;
  const icon = info.icon ? `<img src="${info.icon}" width="${TITLE_ICON_PX}" `
    + `height="${TITLE_ICON_PX}" style="vertical-align:middle;margin-right:8px">` : '';
  const title = addElement(panel, 'h2', icon + info.title);
  title.style.fontSize = (compact ? COMPACT_TITLE_PX : TITLE_PX) + 'px';
  addElement(panel, 'div', pickedName(menu.profile, car)
    + ' · ' + info.what, 'sub');
  addUpgradeCar(menu, panel, carId, undefined, true);
  const saved = (levelsStoreOf(menu.profile) || {})[carId], stock = stockLevels(carId);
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
  // (?storymoney in a Story garage: the part is bought or sold on the owned car)
  const save = FIX.storymoney && menu.storyCar ? storyStore().save : null;
  const mine = save ? ownedOfModel(save, carId) : undefined;
  const quoteNow = (): PartQuote => (mine ? partQuote(mine, stat, chosen,
    FIX.deals ? save?.deals?.live : undefined)
    : { kind: 'none', pounds: 0 });
  // (a sale asks twice: the first tap warns what goes and what it pays, the second sells)
  let isArmed = false;
  const { goButton } = addActionPair(menu, panel, '', () => {
    const quote = quoteNow();
    if (quote.kind === 'sell' && !isArmed) {
      isArmed = true;
      goButton.textContent = `TAP AGAIN · SELL ${now[stat]}-${chosen} · +${pounds(quote.pounds)}`
        + ' · SLOWER CAR';
      return;
    }
    const apply = () => applyPart(menu, save, { carId, stat, chosen, carName: car.name }, back);
    // (?onerun: a part that takes the car out of the championship under way asks first)
    if (save) askIfOverSpec(menu, carId, { ...now, [stat]: chosen }, apply);
    else apply();
  }, '◀ GARAGE', back);
  const paint = () => {
    pips.innerHTML = '';
    addBigPips(menu, pips, { fitted: now[stat], stock: stock[stat], chosen }, (level) => {
      chosen = level;
      isArmed = false;
      paint();
    }, true);
    table.innerHTML = tableMarkup(menu, carId, info, { now, chosen: { ...now, [stat]: chosen } },
      () => { if (table.isConnected) paint(); });
    levelLine.innerHTML = `LEVEL ${chosen}` + (chosen === stock[stat] ? ' · STOCK' : '')
      + (save ? moneyMarkup(quoteNow(), save.money)
        : priceMarkup(carId, stat, now[stat], chosen));
    if (save) {
      const quote = quoteNow();
      goButton.textContent = buyWords(quote, { chosen, fitted: now[stat] }, save.money);
      lockButton(goButton as HTMLButtonElement, quote.kind === 'none'
        || (quote.kind === 'buy' && quote.pounds > save.money));
      return;
    }
    goButton.textContent = chosen === now[stat] ? `LEVEL ${chosen} FITTED ✓`
      : `TRY LEVEL ${chosen} ▶`;
  };
  paint();
}
