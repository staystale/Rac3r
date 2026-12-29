// menu/tysimple.ts - THE SIMPLE TYRE SCREEN'S TOP BAND AND SHEETS (?tyresimple): what is ON YOUR
// CAR first, in a box of its own; under it the set looked at, beside the one on the car (better
// in blue, worse in red, as the garage shows upgrades); MORE INFO's nine grounds as a sheet.
// Returns markup. The figures are menu/tycompare.ts's and the game's own (cars.ts).
import { TYRE_BRANDS, TYRE_SURFS, tyreOf } from '../cars.ts';
import { forWordsOf, surfacesOf } from '../tyreuse.ts';
import { MENU_COL } from './palette.ts';
import { pounds } from './storystrip.ts';
import { gripsNow, meanOf } from './tyredata.ts';
import { TITLES, ON_CAR_WORDS, widthOf } from './tyrebars.ts';
import { compareRows } from './tycompare.ts';
import type { CompareRow } from './tycompare.ts';
import type { TyreEntry } from './tyredata.ts';
import type { TopModel } from './tyrebars.ts';

/** @returns the maker's block and the tyre's name */
function nameHtml(tyreId: string): string {
  const tyre = tyreOf(tyreId), brand = TYRE_BRANDS.find((each) => each.id === tyre.brand)!;
  return `<span class="br" style="background:${brand.col}">${brand.name}</span>`
    + `<span class="tn">${tyre.name.toUpperCase()}</span>`;
}

/** @returns the screen's head: its name, the rack's count, and the money (Test: TEST) */
function headHtml(model: TopModel, count: string): string {
  const money = model.money === null ? '<span class="s">TEST</span>'
    : `<span class="s gold">${pounds(model.money)}</span>`;
  // (upright, the title goes and the count and the money lie in the scene's corner)
  return `<div class="sh"><span class="ttl">${TITLES[model.mode]}</span>`
    + `<span class="mny"><span class="s">${count}</span> ${money}</span></div>`;
}

/** @returns the ON YOUR CAR box: the car, the tyre, how worn, what it is good for */
function onCarHtml(model: TopModel): string {
  const set = model.onCar!, worn = Math.round(meanOf(set.wear) * 100);
  return `<div class="box oncar" data-slot="oncar"><div class="bh"><span class="up">`
    + `${ON_CAR_WORDS}</span><span class="s" data-slot="car">${model.carName}</span></div>`
    + `<div class="sn">${nameHtml(set.tyre)}<span class="s">${worn}% WORN</span></div>`
    + `<div class="s for">FOR ${forWordsOf(set.tyre)}</div></div>`;
}

/** @returns one comparison row */
function rowHtml(row: CompareRow): string {
  return `<div class="cr"><span class="l">${row.label}</span><span class="c">${row.car}</span>`
    + `<b class="${row.tone}">${row.here}<i>${row.change}</i></b></div>`;
}

/** @returns one narrow cell: the thing, then this set's figure and its change */
function chipHtml(row: CompareRow): string {
  return `<div class="cp"><span class="l">${row.short}</span>`
    + `<b class="${row.tone}">${row.here}<i>${row.change}</i></b></div>`;
}

/** @returns what stands at the right of the first line: how worn, or the price, or sold */
function sideHtml(model: TopModel): string {
  const entry = model.entry!, worn = Math.round(meanOf(entry.wear) * 100) + '% WORN';
  if (model.isSold) return '<span class="dn">SOLD</span>';
  if (model.mode === 'shop') return `<span class="gold">${pounds(model.price)}</span>`;
  if (model.mode === 'used') return `${worn} · <span class="gold">${pounds(model.price)}</span>`;
  return model.mode === 'rack' ? worn : '';
}

/** @returns the box for the set looked at, beside the one on the car */
function compareHtml(model: TopModel, place: string): string {
  const entry = model.entry!, compared = compareRows(entry, model.onCar!);
  const note = model.fits ? `<span class="for">FOR ${forWordsOf(entry.tyre)}</span>`
    : '<span class="dn">DOES NOT FIT THIS CAR</span>';
  return `<div class="box cmp"><div class="bh"><span class="up">LOOKING AT <span class="s">`
    + `${place}</span></span><span class="s">${sideHtml(model)}</span></div>`
    + `<div class="sn">${nameHtml(entry.tyre)}<span class="s fw">${note}</span></div>`
    + `<div class="chips">${compared.map(chipHtml).join('')}</div>`
    + `<div class="ct"><span></span><span class="c">ON CAR</span><span class="c">THIS</span>`
    + `</div><div class="cg">${compared.map(rowHtml).join('')}</div></div>`;
}

/** @returns the box that says nothing is picked, and why */
function emptyHtml(model: TopModel): string {
  const why = model.hint ?? (model.mode === 'rack' ? 'You have none for these conditions.'
    + (model.hasShop === false ? '' : ' Try the shop.') : 'None of these fit this car.');
  return `<div class="box cmp"><div class="bh"><span class="up">LOOKING AT</span></div>`
    + `<div class="ttl" style="margin-top:6px">NO TYRES HERE</div><p class="s">${why}</p></div>`;
}

/**
 * The simple top band's markup.
 * @param model what it shows (onCar is set)
 * @param words where the set stands in the list (3 OF 7), and how full the rack is (8 OF 20)
 * @returns the markup, to go inside the band
 */
export function simpleTopHtml(model: TopModel, words: { place: string; count?: string }):
  string {
  const head = headHtml(model, words.count ?? '');
  return head + `<div class="boxes">${onCarHtml(model)}`
    + (model.entry ? compareHtml(model, words.place) : emptyHtml(model)) + '</div>';
}

/** The grips of both sets and the bars to mark best, for one ground. */
interface Ground { index: number; here: number[]; car: number[]; best: number[] }

/** @returns one ground's bar: its name, its mark and the change, the car's mark as a tick */
function barHtml(grounds: Ground): string {
  const { index, here, car, best } = grounds, words = TYRE_SURFS[index][1];
  const mark = Math.round(widthOf(here[index])), tick = Math.round(widthOf(car[index]));
  const gap = mark - tick, isBest = best.includes(index);
  const tone = gap > 0 ? 'up' : gap < 0 ? 'dn' : 'eq';
  return `<div class="bar${isBest ? ' best' : ''}"><span class="l">${words}</span>`
    + `<span class="v ${tone}">${mark}${gap ? ' ' + (gap > 0 ? '+' : '') + gap : ''}</span>`
    + `<div class="trk"><i style="width:${mark}%;background:`
    + `${isBest ? MENU_COL.good : MENU_COL.dim}">`
    + `</i><b style="left:${tick}%"></b></div></div>`;
}

/**
 * MORE INFO's sheet: all nine grounds with the car's figure as a tick, then the rest.
 * @param model what the screen shows (entry and onCar are set)
 * @returns the markup
 */
export function moreInfoHtml(model: TopModel): string {
  const entry: TyreEntry = model.entry!, tyre = tyreOf(entry.tyre);
  const here = gripsNow(entry), car = gripsNow(model.onCar!), best = surfacesOf(entry.tyre);
  const bars = TYRE_SURFS.map((unused, index) => barHtml({ index, here, car, best })).join('');
  const punct = tyre.punct ?? 1;
  const puncture = punct < 0.9 ? 'RARE' : punct > 1.1 ? 'OFTEN' : 'NORMAL';
  return `<div class="bh"><span class="up">ALL NINE GROUNDS</span><span class="s">`
    + `THE TICK IS YOUR CAR'S TYRE</span></div><div class="bars">${bars}</div>`
    + `<div class="s facts">PUNCTURES ${puncture}${tyre.note ? ' · ' + tyre.note.toUpperCase()
      : ''}</div>`;
}
