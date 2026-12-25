// menu/tyrebars.ts - THE TYRE SCREEN'S TOP BAND (?tyrescreens): the screen's name, the car and the
// money, the tyre's brand and name, what it is for, its note, the tyre compared with, nine grip
// bars (the white line is the compared tyre, blue better, red worse), then WEARS, PUNCTURES, BEST
// HEAT and PRICE or WORN. Returns markup; the numbers are the game's own (cars.ts, tyredata.ts).
import { TYRE_BRANDS, TYRE_SURFS, tyreOf } from '../cars.ts';
import { USE_SURFACES, USE_WORDS, usesOf } from '../tyreuse.ts';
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
  rival: { entry: TyreEntry; words: string };
  fits: boolean;
  price: number;   // pounds: the set's price here (shop, used)
  isSold: boolean;
  isTall: boolean;
}

// the grip bars' scale: this grip is the empty end, and this many grip multipliers fill the track
const BAR_FROM = 0.4, BAR_SPAN = 1.4;
// a share under this is "the same" (the bars' colour, the arrows)
const SAME = 0.005;

const TITLES: Record<TyreMode, string> = { rack: 'TYRE RACK', shop: 'TYRE SHOP',
  used: 'USED TODAY', test: 'TYRES' };

/** @returns the class of a difference: up (better), dn (worse), eq */
const toneOf = (diff: number, good = 1): string => (Math.abs(diff) < SAME ? 'eq'
  : diff * good > 0 ? 'up' : 'dn');

/** @returns the bar's fill width, per cent */
const widthOf = (grip: number): number => Math.max(2, Math.min(100, (grip - BAR_FROM)
  / BAR_SPAN * 100));

/** @returns the nine bars' markup */
function barsHtml(model: TopModel, best: number[]): string {
  const grips = gripsNow(model.entry!), against = gripsNow(model.rival.entry);
  return TYRE_SURFS.map(([, words], index) => {
    const diff = grips[index] / against[index] - 1, percent = Math.round(diff * 100);
    const fill = diff > SAME ? MENU_COL.good : diff < -SAME ? MENU_COL.bad : MENU_COL.dim;
    return `<div class="bar${best.includes(index) ? ' best' : ''}"><span class="l">${words}</span>`
      + `<span class="v ${toneOf(diff)}">${percent > 0 ? '+' : ''}${percent}%</span>`
      + `<div class="trk"><i style="width:${widthOf(grips[index])}%;background:${fill}"></i>`
      + `<b style="left:${widthOf(against[index])}%"></b></div></div>`;
  }).join('');
}

/** @returns a cell that says better or worse with an arrow, or the plain word when the same */
function compared(words: string, now: number, against: number, good: number): string {
  const diff = now - against, tone = toneOf(diff, good);
  const mark = tone === 'up' ? ' ▲' : tone === 'dn' ? ' ▼' : '';
  return `<b class="${tone}">${words}${mark}</b>`;
}

/** @returns SLOW, NORMAL or FAST: how fast a tyre wears (Tyre.wearK) */
const wearWord = (rate: number): string => (rate < 0.9 ? 'SLOW' : rate > 1.1 ? 'FAST' : 'NORMAL');

/** @returns RARE, NORMAL or OFTEN: how often a tyre punctures (Tyre.punct) */
const punctWord = (rate: number): string => (rate < 0.9 ? 'RARE' : rate > 1.1 ? 'OFTEN'
  : 'NORMAL');

/** @returns the four figures under the bars */
function figuresHtml(model: TopModel): string {
  const tyre = tyreOf(model.entry!.tyre), other = tyreOf(model.rival.entry.tyre);
  const rate = tyre.wearK ?? 1, punct = tyre.punct ?? 1;
  const heat = tyre.opt ?? [65, 110];
  const last = model.mode === 'shop' || model.mode === 'used'
    ? ['PRICE', `<b class="gold">${pounds(model.price)}</b>`]
    : ['WORN', `<b>${Math.round(meanOf(model.entry!.wear) * 100)}%</b>`];
  return [['WEARS', compared(wearWord(rate), rate, other.wearK ?? 1, -1)],
    ['PUNCTURES', compared(punctWord(punct), punct, other.punct ?? 1, -1)],
    ['BEST HEAT', `<b>${heat[0]}-${heat[1]}°</b>`], last]
    .map(([name, value]) => `<div><span class="s">${name}</span>${value}</div>`).join('');
}

/** @returns the screen's name line: its name, the car, the money (Test: TEST) */
function headHtml(model: TopModel): string {
  const money = model.money === null ? '<span class="s">TEST</span>'
    : `<span class="s gold">${pounds(model.money)}</span>`;
  return `<div class="hd"><span class="ttl">${TITLES[model.mode]}</span>`
    + `<span class="s for" style="flex:1">${model.carName}</span>${money}</div>`;
}

/** @returns the name block: head, brand and name, what it is for, the note, the comparison */
function nameHtml(model: TopModel): string {
  const entry = model.entry!, tyre = tyreOf(entry.tyre);
  const brand = TYRE_BRANDS.find((each) => each.id === tyre.brand)!;
  const uses = usesOf(tyre.id).map((use) => USE_WORDS[use]).join(', ');
  const worn = model.mode === 'used'
    ? ' · ' + Math.round(meanOf(entry.wear) * 100) + '% WORN' : '';
  const sold = model.isSold ? ' <span class="dn">· SOLD</span>' : '';
  const noFit = model.fits ? '' : ' <span class="dn">· NO FIT</span>';
  const rival = model.rival.entry, rivalWorn = meanOf(rival.wear);
  return `<div>${headHtml(model)}<div class="nm"><span class="br" style="background:${brand.col}">`
    + `${brand.name}</span><span>${tyre.name.toUpperCase()}</span></div>`
    + `<div class="s"><span class="for">FOR ${uses}</span>${worn}${noFit}${sold}</div>`
    + (model.isTall ? `<div class="s" style="min-height:19px">${tyre.note ?? ''}</div>` : '')
    + `<div class="vs s"><span class="tick"></span>`
    + `${model.isTall ? model.rival.words + ': ' : 'VS '}${tyreOf(rival.tyre).name.toUpperCase()}`
    + `${rivalWorn > 0 ? ' ' + Math.round(rivalWorn * 100) + '% WORN' : ''}</div></div>`;
}

/**
 * The top band's markup.
 * @param model what it shows
 * @returns the markup, to go inside the band
 */
export function topBandHtml(model: TopModel): string {
  if (!model.entry) {
    const why = model.mode === 'rack' ? 'You have none for these conditions. Try the shop.'
      : 'None of these fit this car.';
    return `<div>${headHtml(model)}<div class="ttl" style="margin-top:8px">NO TYRES HERE</div>`
      + `<p class="s">${why}</p></div>`;
  }
  const uses = usesOf(model.entry.tyre), best = uses.flatMap((use) => USE_SURFACES[use] ?? []);
  return nameHtml(model) + `<div class="bars">${barsHtml(model, best)}</div>`
    + `<div class="fx">${figuresHtml(model)}</div>`;
}
