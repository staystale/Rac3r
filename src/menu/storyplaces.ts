// menu/storyplaces.ts - BUY CARS (?buycars; story/sitedata.ts): the list of places to buy a car,
// in the EVENTS manner: a row for each place (its small sign in its colours, its name, its line
// of words), grouped by what it sells, and a SELL row (FLOGGER's own selling screens). A tap opens
// the place: the same advert screens FLOGGER uses (menu/storyflogger.ts).
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { cheapestAt, showSell, showSite } from './storyflogger.ts';
import { pounds } from './storystrip.ts';
import { storyStore } from '../story/store.ts';
import { boardOf } from './siteboard.ts';
import { SITE_LIST } from '../story/sitedata.ts';
import { slotsOf } from '../story/market.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Site, SiteGroup } from '../story/sitedata.ts';

// the group captions, in order
const GROUP_WORDS: [SiteGroup, string][] = [
  ['flogger', 'USED · SWIPE'],
  ['cheap', 'CHEAP DEALERS · USED'],
  ['main', 'MAIN DEALERS · NEW + APPROVED USED'],
  ['big', 'BIG DEALERS · BETTER USED'],
  ['race', 'RACE CARS · TUNED · CLASSICS'],
];

const PLACES_CSS = `
#menu .cat .psign { flex: none; width: 36px; height: 36px; display: flex; align-items: center; \
justify-content: center; margin-right: 10px; font-size: 13px; letter-spacing: .04em; \
border: 2px solid #000; box-shadow: 2px 2px 0 #000; }
#menu .cat .tx .k { white-space: normal; }
#menu .cat img.sboard { display: block; width: 312px; height: 42px; max-width: none; \
image-rendering: pixelated; }
#menu .cat img.sboard.sgrey { filter: grayscale(1) opacity(.45); }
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

/** What a place is to the player now: its cheapest car and whether the money reaches it. */
interface Standing { site: Site; cheapest: number | null; canAfford: boolean }

/** One place's row: sign, name, line and cheapest car; greyed when it has no stock. */
function addPlaceRow(menu: Menu, panel: HTMLElement, standing: Standing, open: () => void): void {
  const { site, cheapest, canAfford } = standing;
  const hasStock = slotsOf(site) > 0;
  const price = cheapest === null ? '' : '\nFROM ' + pounds(cheapest)
    + (canAfford ? '' : ' · MORE THAN YOU HAVE');
  const row = rowButton(menu, panel, site.name, site.flavour + price, open, 'cat',
    hasStock ? '' : 'NO NEW CARS');
  const board = boardOf(site);
  if (board) {
    // (the place's own sponsor board in place of the sign and the typed name; the name stays the
    // button's label)
    const name = row.querySelector<HTMLElement>('.nm')!;
    name.textContent = '';
    name.appendChild(board);
    row.setAttribute('aria-label', site.name);
    // (a board is 312 px of whole pixels: the row gives it the room)
    row.style.padding = '8px 4px 8px 8px';
    if (!hasStock) board.classList.add('sgrey');
    return;
  }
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
  const panel = pane(menu, true);
  addElement(panel, 'h2', 'BUY CARS');
  addElement(panel, 'div', 'PICK A PLACE. EVERY ADVERT HAS A TEST DRIVE.', 'sub');
  const back = () => showPlaces(menu, ways);
  const money = storyStore().save?.money ?? 0;
  const standings: Standing[] = SITE_LIST.map((site) => {
    const cheapest = cheapestAt(site.id);
    return { site, cheapest, canAfford: cheapest !== null && cheapest <= money };
  });
  // (the places whose cheapest car your money reaches come first, a group with one before the rest)
  const hasReach = (group: SiteGroup): boolean => standings.some((each) =>
    each.site.group === group && each.canAfford);
  const groups = [...GROUP_WORDS].sort((one, two) => Number(hasReach(two[0]))
    - Number(hasReach(one[0])));
  for (const [group, words] of groups) {
    addElement(panel, 'div', words, 'sub');
    const rows = standings.filter((each) => each.site.group === group)
      .sort((one, two) => Number(two.canAfford) - Number(one.canAfford));
    for (const standing of rows) {
      const site = standing.site;
      addPlaceRow(menu, panel, standing, () => showSite(menu, { ways, site, leave: back }));
    }
  }
  rowButton(menu, panel, 'SELL YOUR CAR', 'BUYERS PAY LESS THAN AN ADVERT ASKS',
    () => showSell(menu, ways, back), 'cat go');
  addButton(menu, panel, '◀ BACK TO THE GARAGE', ways.home);
}
