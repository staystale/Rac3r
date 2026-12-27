// menu/licencecard.ts - THE DRIVING LICENCE CARD (?licacc, with ?story): the pixel photocard
// (assets/accolades/licence-driving.png, made by tools/thumbart/licence.mjs) with the player's
// helmet colours swapped in and the Story name and licence number written into its empty fields in
// the game's font; and the picker for the helmet and visor colours (shown when the licence is
// handed over after the driving test, and from ACCOLADES).
import { addButton, addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { DAYS_PER_SEASON, SEASONS_PER_YEAR } from '../world/clock.ts';
import { LICENCE_COLOURS } from '../story/save.ts';
import { FIX } from '../core/fixes.ts';
import { advancedPassed } from '../story/advanced.ts';
import { ADV_IDS } from '../missions/advanced.ts';
import { drawCardStamp } from './licencesymbols.ts';
import { licenceCard, setCardColours, storyStore } from '../story/store.ts';
import type { LicenceCard } from '../story/save.ts';
import type { MenuCtx as Menu } from './widgets.ts';

/** The helmet and visor colours to pick from: the menu's own colour table, never ad hoc. */
export const CARD_COLOURS: readonly string[] = [
  MENU_COL.accent, MENU_COL.good, MENU_COL.bad, MENU_COL.gold, MENU_COL.fg, MENU_COL.dim,
  MENU_COL.edge, MENU_COL.black,
];
// the picture and its two marker colours (the same values as tools/thumbart/licence.mjs)
const CARD_URL = 'assets/accolades/licence-driving.png';
const CARD_W = 128, CARD_H = 80;
const MARK_HELMET = [0x5a, 0x3e, 0x68], MARK_VISOR = [0xfc, 0xf2, 0xfc];
// the name field and the number's place, card pixels (licence.mjs NAME_BOX and NUMBER_AT)
const NAME_BOX = { x: 46, y: 25, w: 76, h: 11 };
const NUMBER_AT = { x: 54, y: 40, w: 70 };
// the card is drawn at this whole-number zoom (crisp: no smoothing)
const ZOOM = 4;
const INK = '#2a1a2e';

let image: HTMLImageElement | null = null;

/** @returns the card picture (loaded once; null until then) */
function cardImage(): HTMLImageElement | null {
  if (!image) {
    image = new Image();
    image.src = CARD_URL;
  }
  return image.complete && image.naturalWidth ? image : null;
}

/**
 * The licence number: RAC3R, the race number (00 when none), the game day it was earned.
 * @param raceNum the race number 1-99 (undefined: none)
 * @param day game days since the clock began
 * @returns e.g. RAC3R-42-Y1S2D5 (year, season, day in the season)
 */
export function licenceNumber(raceNum: number | undefined, day: number): string {
  const daysInYear = DAYS_PER_SEASON * SEASONS_PER_YEAR;
  const year = Math.floor(day / daysInYear) + 1;
  const inYear = day % daysInYear;
  const season = Math.floor(inYear / DAYS_PER_SEASON) + 1;
  const dayInSeason = inYear % DAYS_PER_SEASON + 1;
  return 'RAC3R-' + String(raceNum ?? 0).padStart(2, '0') + '-Y' + year + 'S' + season + 'D'
    + dayInSeason;
}

/**
 * Swaps the two marker colours of the picture for the picked ones.
 * @param data the picture's pixels, changed in place
 * @param helmet the helmet colour '#rrggbb'
 * @param visor the visor colour '#rrggbb'
 */
function recolour(data: Uint8ClampedArray, helmet: string, visor: string): void {
  const rgb = (hex: string) => [1, 3, 5].map((offset) =>
    parseInt(hex.slice(offset, offset + 2), 16));
  const swaps: [number[], number[]][] = [[MARK_HELMET, rgb(helmet)], [MARK_VISOR, rgb(visor)]];
  for (let index = 0; index < data.length; index += 4) {
    for (const [mark, target] of swaps) {
      if (data[index] === mark[0] && data[index + 1] === mark[1]
        && data[index + 2] === mark[2]) {
        data[index] = target[0];
        data[index + 1] = target[1];
        data[index + 2] = target[2];
      }
    }
  }
}

/**
 * Writes one line of text into a field, shrunk to fit its width. The digits are the Silkscreen
 * face, drawn crisp only at sizes of 8 px and its multiples, so the size steps down by 8.
 * @param ctx the card's canvas context
 * @param text the words
 * @param field where: left, top and width in card pixels (the height is the card's text size)
 * @param step how much smaller each try is, canvas px
 */
function writeField(ctx: CanvasRenderingContext2D, text: string,
  field: { x: number; y: number; w: number }, step: number): void {
  let size = 8 * ZOOM;
  ctx.font = size + 'px R3Small, monospace';
  while (size > 4 * ZOOM && ctx.measureText(text).width > field.w * ZOOM) {
    size -= step;
    ctx.font = size + 'px R3Small, monospace';
  }
  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, field.x * ZOOM, (field.y + 5) * ZOOM);
}

/**
 * Draws the card into a canvas (an empty one until the picture has loaded: it redraws then).
 * @param canvas the card canvas
 * @param card the card's picks and day
 * @param name the Story name ('' leaves the field empty)
 * @param raceNum the race number
 */
export function drawCard(canvas: HTMLCanvasElement, card: LicenceCard, name: string,
  raceNum: number | undefined): void {
  const picture = cardImage();
  const ctx = canvas.getContext('2d');
  if (!picture || !ctx) {
    image?.addEventListener('load', () => drawCard(canvas, card, name, raceNum), { once: true });
    return;
  }
  const small = document.createElement('canvas');
  small.width = CARD_W;
  small.height = CARD_H;
  const sctx = small.getContext('2d');
  if (!sctx) return;
  sctx.drawImage(picture, 0, 0);
  const pixels = sctx.getImageData(0, 0, CARD_W, CARD_H);
  recolour(pixels.data, colourOf(card.helmet), colourOf(card.visor));
  sctx.putImageData(pixels, 0, 0);
  if (hasAdvancedStamp()) drawCardStamp(sctx);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
  if (name) {
    writeField(ctx, name.toUpperCase(), { x: NAME_BOX.x + 2, y: NAME_BOX.y, w: NAME_BOX.w - 4 }, 1);
  }
  writeField(ctx, licenceNumber(raceNum, card.day), NUMBER_AT, 8);
}

/** @returns ?licflow: all four advanced lessons are passed, so the card carries the stamp */
function hasAdvancedStamp(): boolean {
  const save = FIX.licflow ? storyStore().save : null;
  return !!save && advancedPassed(save) >= ADV_IDS.length;
}

/**
 * A palette colour by pick (a bad index falls back to the first).
 * @param pick index into CARD_COLOURS
 * @returns the colour
 */
function colourOf(pick: number): string {
  return CARD_COLOURS[pick] ?? CARD_COLOURS[0];
}

/**
 * The card as an element: a canvas at its zoom, scaled by CSS to the room there is.
 * @param parent where it goes
 * @param card the card
 * @param name the Story name
 * @param raceNum the race number
 * @param widthCss the card's CSS width
 * @returns a redraw for after the picks change
 */
export function addCard(parent: HTMLElement, card: LicenceCard, name: string,
  raceNum: number | undefined, widthCss: string): () => void {
  const canvas = addElement(parent, 'canvas', '') as HTMLCanvasElement;
  canvas.width = CARD_W * ZOOM;
  canvas.height = CARD_H * ZOOM;
  canvas.style.cssText = 'width:' + widthCss + ';max-width:100%;display:block;margin:6px auto;'
    + 'image-rendering:pixelated';
  const redraw = () => drawCard(canvas, card, name, raceNum);
  redraw();
  return redraw;
}

/**
 * One row of colour swatches: tap one to pick it (the picked one has the menu's pick outline).
 * @param menu the menu context
 * @param parent where the row goes
 * @param title the row's heading
 * @param first the pick at first
 * @param onPick called with the new pick
 */
function addSwatches(menu: Menu, parent: HTMLElement, title: string, first: number,
  onPick: (pick: number) => void): void {
  const heading = addElement(parent, 'div', title, 'sub') as HTMLElement;
  heading.style.cssText = 'opacity:1;color:' + MENU_COL.accent;
  const row = addElement(parent, 'div', '') as HTMLElement;
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin:4px 0';
  const buttons: HTMLButtonElement[] = [];
  const mark = (pick: number) => buttons.forEach((button, index) => {
    button.style.boxShadow = index === pick
      ? 'inset 0 0 0 3px ' + MENU_COL.pick + ', 0 0 0 2px #000'
      : 'inset 0 0 0 2px #000';
  });
  for (let pick = 0; pick < LICENCE_COLOURS; pick++) {
    const button = addButton(menu, row, '', () => {
      mark(pick);
      onPick(pick);
    });
    button.setAttribute('aria-label', title + ' ' + (pick + 1));
    button.style.cssText = 'width:30px;height:30px;min-width:30px;padding:0;background:'
      + colourOf(pick);
    buttons.push(button);
  }
  mark(first);
}

/**
 * The card with the two colour rows and a button: the licence handed over (or looked at again).
 * @param menu the menu context
 * @param panel the pane to fill
 * @param name the Story name
 * @param raceNum the race number
 * @param doneLabel the button's text
 * @param onDone what the button does
 */
export function fillLicencePicker(menu: Menu, panel: HTMLElement, name: string,
  raceNum: number | undefined, doneLabel: string, onDone: () => void): void {
  const card = licenceCard();
  if (!card) {
    onDone();
    return;
  }
  const isWide = innerWidth > innerHeight;
  const body = addElement(panel, 'div', '') as HTMLElement;
  if (isWide) body.style.cssText = 'display:flex;gap:16px;align-items:flex-start';
  const left = isWide ? addElement(body, 'div', '') as HTMLElement : panel;
  const right = isWide ? addElement(body, 'div', '') as HTMLElement : panel;
  if (isWide) right.style.cssText = 'flex:1;min-width:0';
  const redraw = addCard(left, card, name, raceNum, isWide ? '300px' : '100%');
  const pick = (helmet: number, visor: number) => {
    setCardColours(helmet, visor);
    redraw();
  };
  addSwatches(menu, right, 'HELMET', card.helmet, (index) => pick(index, card.visor));
  addSwatches(menu, right, 'VISOR', card.visor, (index) => pick(card.helmet, index));
  addButton(menu, right, doneLabel, onDone, 'go');
}
