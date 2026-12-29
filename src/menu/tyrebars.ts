// menu/tyrebars.ts - THE TYRE SCREEN'S TOP BAND (?tyrescreens): the screen's name, the car and the
// money, the tyre's brand and name, what it is for, its note, nine grip bars marked 0 to 100 (blue
// on the surfaces it is made for), then WEARS, PUNCTURES, BEST HEAT and PRICE or WORN. Returns
// markup; the numbers are the game's own (cars.ts, tyredata.ts).
import { TYRE_BRANDS, TYRE_SURFS, tyreOf } from '../cars.ts';
import { forWordsOf, surfacesOf } from '../tyreuse.ts';
import { MENU_COL } from './palette.ts';
import { gripsNow, meanOf } from './tyredata.ts';
import { pounds } from './storystrip.ts';
import type { TyreEntry, TyreMode } from './tyredata.ts';

/** What the top band shows. */
export interface TopModel {
  mode: TyreMode;
  carName: string;
  money: number | null;   // Story's money (none in Test)
  entry: TyreEntry | null;   // the tyre looked at (none: nothing in this list)
  fits: boolean;
  price: number;   // pounds: the set's price here (shop, used)
  isSold: boolean;
  isTall: boolean;
  hasShop?: boolean;   // false: no shop to send the player to (a championship under way)
  // ?tyrewarehouse: a line under what it is for (does not fit this car), and the words that
  // stand in place of NO TYRES HERE when nothing is picked
  fitNote?: { words: string; isBad: boolean; isGood?: boolean };
  hint?: string;
  // the set on the chosen car, told in the head of every Story screen (none: Test)
  onCar?: TyreEntry;
}

/** The words that name the set on the chosen car, the same on every tyre screen. */
export const ON_CAR_WORDS = 'ON YOUR CAR';

// the grip bars' scale: this grip is the empty end, and this many grip multipliers fill the track
const BAR_FROM = 0.4, BAR_SPAN = 1.4;

export const TITLES: Record<TyreMode, string> = { rack: 'TYRE RACK', shop: 'TYRE SHOP',
  used: 'USED TODAY', test: 'TYRES' };

/** @returns the grip's mark, 0 to 100: the bar's fill, per cent */
export const widthOf = (grip: number): number => Math.max(2, Math.min(100, (grip - BAR_FROM)
  / BAR_SPAN * 100));

/** @returns the nine bars' markup */
function barsHtml(model: TopModel, best: number[]): string {
  const grips = gripsNow(model.entry!);
  return TYRE_SURFS.map(([, words], index) => {
    const mark = Math.round(widthOf(grips[index])), isBest = best.includes(index);
    return `<div class="bar${isBest ? ' best' : ''}"><span class="l">${words}</span>`
      + `<span class="v ${isBest ? 'up' : 'eq'}">${mark}</span><div class="trk">`
      + `<i style="width:${mark}%;background:${isBest ? MENU_COL.good : MENU_COL.dim}"></i>`
      + `</div></div>`;
  }).join('');
}

/** @returns a cell with a rate's word: blue where it is good news, red where it is bad */
const rated = (words: string, rate: number): string =>
  `<b class="${rate < 0.9 ? 'up' : rate > 1.1 ? 'dn' : 'eq'}">${words}</b>`;

/** @returns SLOW, NORMAL or FAST: how fast a tyre wears (Tyre.wearK) */
const wearWord = (rate: number): string => (rate < 0.9 ? 'SLOW' : rate > 1.1 ? 'FAST' : 'NORMAL');

/** @returns RARE, NORMAL or OFTEN: how often a tyre punctures (Tyre.punct) */
const punctWord = (rate: number): string => (rate < 0.9 ? 'RARE' : rate > 1.1 ? 'OFTEN'
  : 'NORMAL');

/** @returns the four figures under the bars */
function figuresHtml(model: TopModel): string {
  const tyre = tyreOf(model.entry!.tyre);
  const rate = tyre.wearK ?? 1, punct = tyre.punct ?? 1;
  const heat = tyre.opt ?? [65, 110];
  const last = model.mode === 'shop' || model.mode === 'used'
    ? ['PRICE', `<b class="gold">${pounds(model.price)}</b>`]
    : ['WORN', `<b>${Math.round(meanOf(model.entry!.wear) * 100)}%</b>`];
  return [['WEARS', rated(wearWord(rate), rate)],
    ['PUNCTURES', rated(punctWord(punct), punct)],
    ['BEST HEAT', `<b>${heat[0]}-${heat[1]}°</b>`], last]
    .map(([name, value]) => `<div><span class="s">${name}</span>${value}</div>`).join('');
}

/** @returns the line naming the set on the car: its maker's block, its name and its wear */
function onCarHtml(set: TyreEntry): string {
  const tyre = tyreOf(set.tyre), brand = TYRE_BRANDS.find((each) => each.id === tyre.brand)!;
  return `<div class="s oncar" data-slot="oncar"><span class="up">${ON_CAR_WORDS}</span> `
    + `<span class="set"><span class="br" style="background:${brand.col}">${brand.name}</span> `
    + `${tyre.name.toUpperCase()} · ${Math.round(meanOf(set.wear) * 100)}% WORN</span></div>`;
}

/** @returns the screen's name line: its name, the car, the money (Test: TEST), the set on it */
function headHtml(model: TopModel): string {
  const money = model.money === null ? '<span class="s">TEST</span>'
    : `<span class="s gold">${pounds(model.money)}</span>`;
  return `<div class="hd"><span class="ttl">${TITLES[model.mode]}</span>`
    + `<span class="s for" data-slot="car">${model.carName}</span>${money}</div>`
    + (model.onCar ? onCarHtml(model.onCar) : '');
}

/** @returns the name block: head, brand and name, what it is for, the note */
function nameHtml(model: TopModel): string {
  const entry = model.entry!, tyre = tyreOf(entry.tyre);
  const brand = TYRE_BRANDS.find((each) => each.id === tyre.brand)!;
  const uses = forWordsOf(tyre.id);
  const worn = model.mode === 'used'
    ? ' · ' + Math.round(meanOf(entry.wear) * 100) + '% WORN' : '';
  // (landscape: the button says SOLD, and here it would take a line of its own)
  const sold = model.isSold && model.isTall ? ' <span class="dn">· SOLD</span>' : '';
  const noFit = model.fits ? '' : ' <span class="dn">· NO FIT</span>';
  const tone = model.fitNote?.isBad ? 'dn' : model.fitNote?.isGood ? 'up' : 'eq';
  const note = model.fitNote ? `<div class="s ${tone}">${model.fitNote.words}</div>` : '';
  return `<div>${headHtml(model)}<div class="nm"><span class="br" style="background:${brand.col}">`
    + `${brand.name}</span><span>${tyre.name.toUpperCase()}</span></div>`
    + `<div class="s"><span class="for">FOR ${uses}</span>${worn}${noFit}${sold}</div>${note}`
    + (model.isTall ? `<div class="s note" style="min-height:19px">${tyre.note ?? ''}</div>` : '')
    + '</div>';
}

/**
 * The top band's markup.
 * @param model what it shows
 * @returns the markup, to go inside the band
 */
export function topBandHtml(model: TopModel): string {
  if (!model.entry && model.hint) {
    return `<div>${headHtml(model)}<div class="s" data-slot="hint" style="margin-top:6px">`
      + `${model.hint}</div></div>`;
  }
  if (!model.entry) {
    const why = model.mode === 'rack' ? 'You have none for these conditions.'
      + (model.hasShop === false ? '' : ' Try the shop.')
      : 'None of these fit this car.';
    return `<div>${headHtml(model)}<div class="ttl" style="margin-top:8px">NO TYRES HERE</div>`
      + `<p class="s">${why}</p></div>`;
  }
  const best = surfacesOf(model.entry.tyre);
  return nameHtml(model) + `<div class="bars">${barsHtml(model, best)}</div>`
    + `<div class="fx">${figuresHtml(model)}</div>`;
}
