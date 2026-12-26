// menu/storyplaces.ts - BUY CARS (?buycars; story/sitedata.ts): the list of places to buy a car,
// in the EVENTS manner: a row for each place (its small sign in its colours, its name, its line
// of words), grouped by what it sells, and a SELL row (FLOGGER's own selling screens). A tap opens
// the place: the same advert screens FLOGGER uses (menu/storyflogger.ts).
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { showSell, showSite } from './storyflogger.ts';
import { SITE_LIST } from '../story/sitedata.ts';
import { slotsOf } from '../story/market.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Site, SiteGroup } from '../story/sitedata.ts';

// the group captions, in order
const GROUP_WORDS: [SiteGroup, string][] = [
  ['flogger', 'USED · SWIPE'],
  ['cheap', 'CHEAP DEALERS · USED'],
  ['main', 'MAIN DEALERS · BRAND NEW'],
  ['big', 'BIG DEALERS · BETTER USED'],
  ['race', 'RACE CARS · TUNED · CLASSICS'],
];

const PLACES_CSS = `
#menu .cat .psign { flex: none; width: 36px; height: 36px; display: flex; align-items: center; \
justify-content: center; margin-right: 10px; font-size: 13px; letter-spacing: .04em; \
border: 2px solid #000; box-shadow: 2px 2px 0 #000; }
#menu .cat .tx .k { white-space: normal; }
`;

let styled = false;
/** Puts the places' style into the page once. */
function ensurePlacesStyle(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement('style');
  style.textContent = PLACES_CSS;
  document.head.appendChild(style);
}

/** One place's row: its sign, its name and its line; greyed with a reason when it has no stock. */
function addPlaceRow(menu: Menu, panel: HTMLElement, site: Site, open: () => void): void {
  const hasStock = slotsOf(site) > 0;
  const row = rowButton(menu, panel, site.name, site.flavour, open, 'cat',
    hasStock ? '' : 'NO NEW CARS');
  const sign = document.createElement('span');
  sign.className = 'psign';
  sign.textContent = site.badge;
  sign.style.background = site.colours.bar;
  sign.style.color = site.colours.text;
  row.insertBefore(sign, row.firstChild);
}

/**
 * BUY CARS: every place to buy a car, then SELL.
 * @param menu the menu context
 * @param ways where HOME goes
 */
export function showPlaces(menu: Menu, ways: HomeWays): void {
  ensurePlacesStyle();
  const panel = pane(menu);
  addElement(panel, 'h2', 'BUY CARS');
  addElement(panel, 'div', 'PICK A PLACE. EVERY ADVERT HAS A TEST DRIVE.', 'sub');
  const back = () => showPlaces(menu, ways);
  for (const [group, words] of GROUP_WORDS) {
    addElement(panel, 'div', words, 'sub');
    for (const site of SITE_LIST.filter((each) => each.group === group)) {
      addPlaceRow(menu, panel, site, () => showSite(menu, { ways, site, leave: back }));
    }
  }
  rowButton(menu, panel, 'SELL YOUR CAR', 'BUYERS PAY LESS THAN AN ADVERT ASKS',
    () => showSell(menu, ways, back), 'cat go');
  addButton(menu, panel, '◀ BACK TO THE GARAGE', ways.home);
}
