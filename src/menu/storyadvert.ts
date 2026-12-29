// menu/storyadvert.ts - ONE ADVERT, as FLOGGER shows it (?flogger; story/market.ts): the car's own
// sprite on the workshop floor, its price and condition, the time left, the measured figures and
// the five upgrade levels with what is fitted and what is worn - and the swipe that moves a card
// (left PASS, right SAVE). FLOGGER's CSS lives here; the screens are menu/storyflogger.ts.
import { addElement, drawLift } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { pounds } from './storystrip.ts';
import { STAT_NAMES, stockLevels } from '../carlevels.ts';
import { CAR_STATS } from '../carstats.ts';
import { looksOf } from '../upgradelooks.ts';
import { ROSTER } from '../cars.ts';
import { levelFigures } from './statrows.ts';
import { conditionWord, shownOf, timeLeftText } from '../story/market.ts';
import { engineClassLine, fitsWords } from '../story/advertwords.ts';
import { storyStore } from '../story/store.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';
import type { Listing } from '../story/market.ts';
import { carQuote } from '../story/cardeal.ts';

const FLOG = MENU_COL.flogger;
const FLOG_CSS = `
#menu .fl .fbar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; \
background: ${FLOG.bar}; border: 2px solid #000; }
#menu .fl .fbar b { font-size: 17px; letter-spacing: .16em; color: ${FLOG.barText}; }
#menu .fl .fbar span { margin-left: auto; font-size: 12px; color: ${FLOG.barText}; }
#menu .fl .fbar.fboard { display: block; padding: 0; background: none; border: 2px solid #000; }
#menu .fl .fbar.fboard img.sboard { display: block; width: 312px; height: 42px; max-width: none; \
image-rendering: pixelated; }
#menu .fl .fbar.fboard .fbnote { padding: 3px 8px; font-size: 12px; letter-spacing: .08em; }
#menu .fl .fcard { position: relative; display: flex; flex-direction: column; gap: 8px; \
padding: 10px; background: ${FLOG.card}; border: 2px solid ${FLOG.line}; color: ${FLOG.text}; \
touch-action: pan-y; user-select: none; -webkit-user-select: none; }
#menu .fl .fcard .ftop { display: flex; flex-direction: column; gap: 2px; }
#menu .fl .fcard .fname { font-size: 17px; letter-spacing: .08em; }
#menu .fl .fcard .fslogan { font-size: 13px; color: ${FLOG.mute}; }
#menu .fl .fcard .fbody { display: flex; flex-direction: column; gap: 8px; }
#menu .fl .fcard canvas { width: 100%; height: auto; max-height: 130px; \
image-rendering: pixelated; border: 2px solid #000; background: #17141b; }
#menu .fl .fcard .fprice { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
#menu .fl .fcard .fprice b { font-size: 26px; color: ${MENU_COL.gold}; letter-spacing: .04em; }
#menu .fl .fcard .fcond { padding: 1px 8px; font-size: 13px; color: #14100a; \
border: 2px solid #000; }
#menu .fl .fcard .fleft { margin-left: auto; font-size: 13px; color: ${FLOG.mute}; }
#menu .fl .fcard .fseller { font-size: 12px; color: ${FLOG.mute}; }
#menu .fl .fcard .ffig { display: block; font-size: 13px; color: ${FLOG.text}; }
#menu .fl .fcard .frow { display: flex; align-items: center; gap: 8px; font-size: 12px; }
#menu .fl .fcard .frow .fk { width: 108px; flex: none; color: ${FLOG.mute}; }
#menu .fl .fcard .frow .fpips { display: flex; gap: 2px; flex: 1; }
#menu .fl .fcard .frow .fpips i { flex: 1; height: 9px; background: ${MENU_COL.well}; \
border: 1px solid #000; }
#menu .fl .fcard .frow .fpips i.on { background: ${FLOG.text}; }
#menu .fl .fcard .frow .fpips i.up { background: ${FLOG.fitted}; }
#menu .fl .fcard .frow .fpips i.dn { background: ${FLOG.worn}; }
#menu .fl .fcard .frow .fd { width: 28px; flex: none; text-align: right; }
#menu .fl .fcard .ffit { display: block; font-size: 12px; color: ${FLOG.fitted}; \
line-height: 1.35; }
#menu .fl .fcard .fclass { display: block; font-size: 14px; color: ${FLOG.text}; \
letter-spacing: .04em; line-height: 1.3; }
#menu .fl .fcard .ftop .fclass { margin-top: 6px; }
#menu .fl .fcard .fnone { display: block; font-size: 12px; color: ${FLOG.mute}; \
line-height: 1.35; }
#menu .fl .fcard .fwear { display: block; font-size: 12px; color: ${FLOG.worn}; line-height: 1.35; }
#menu .fl .fcard .fstamp { position: absolute; top: 14px; padding: 4px 12px; font-size: 22px; \
letter-spacing: .12em; border: 3px solid; opacity: 0; pointer-events: none; z-index: 3; \
background: rgba(0,0,0,.6); }
#menu .fl .fcard .fstamp.pass { right: 14px; color: ${FLOG.pass}; transform: rotate(10deg); }
#menu .fl .fcard .fstamp.save { left: 14px; color: ${FLOG.save}; transform: rotate(-10deg); }
#menu .fl .fcard.ended { opacity: .6; }
#menu .fl button.fpass { background: ${FLOG.pass}; \
box-shadow: inset 0 0 0 2px #e08070, 4px 4px 0 #000; }
#menu .fl button.fsave { background: ${FLOG.save}; \
box-shadow: inset 0 0 0 2px #7fd09a, 4px 4px 0 #000; color: #0d1a16; }
#menu .fl .fbtns { display: flex; flex-wrap: wrap; gap: 8px; }
#menu .fl .fbtns button { flex: 1 1 40%; min-width: 0; text-align: center; padding: 8px 6px; \
margin: 0; }
#menu .fl .fbtns .fb-pass { order: 1; } #menu .fl .fbtns .fb-save { order: 2; }
#menu .fl .fbtns .fb-buy { order: 3; flex-basis: 100%; }
#menu .fl .fbtns .fb-home { order: 4; } #menu .fl .fbtns .fb-saved { order: 5; }
#menu .fl .fnote { padding: 10px 12px; font-size: 14px; color: ${FLOG.text}; \
background: ${FLOG.card}; border: 2px solid ${FLOG.line}; line-height: 1.4; }
#menu .fl .fsum { display: flex; justify-content: space-between; gap: 10px; font-size: 15px; \
padding: 3px 0; color: ${FLOG.text}; }
#menu .fl .fsum.big { font-size: 18px; color: ${MENU_COL.gold}; }
@media (orientation: landscape) {
  #menu .fl { padding: 6px 8px; gap: 5px; }
  #menu .fl .fbar { padding: 4px 10px; }
  #menu .fl .fcard .ftop { flex-direction: row; align-items: baseline; justify-content: \
space-between; gap: 10px; }
  #menu .fl .fcard .ftop { flex-wrap: wrap; }
  #menu .fl .fcard .ftop .fclass { margin-top: 0; order: 1; }
  #menu .fl .fcard .ftop .fslogan { order: 2; }
  #menu .fl .fbtns { position: sticky; bottom: -6px; z-index: 4; padding: 4px 0 8px; \
background: #14161b; }
  #menu .fl .fcard .fname { font-size: 15px; }
  #menu .fl .fcard .fprice b { font-size: 22px; }
  #menu .fl .fcard .fbody { flex-direction: row; align-items: flex-start; gap: 12px; }
  #menu .fl .fcard .fbody > * { flex: 1; min-width: 0; display: flex; flex-direction: column; \
gap: 3px; }
  #menu .fl .fcard canvas { max-height: 96px; }
  #menu .fl .fbtns { flex-wrap: nowrap; }
  #menu .fl .fbtns button { flex: 1 1 0; }
  #menu .fl .fbtns .fb-buy { flex-basis: 0; }
  #menu .fl .fbtns .fb-home { order: 1; } #menu .fl .fbtns .fb-saved { order: 2; }
  #menu .fl .fbtns .fb-pass { order: 3; } #menu .fl .fbtns .fb-save { order: 4; }
  #menu .fl .fbtns .fb-buy { order: 5; }
  #menu .fl .fcard { padding: 6px 10px; gap: 4px; }
}
@media (orientation: portrait) {
  #menu .fl { gap: 6px; }
  #menu .fl .fcard { gap: 5px; padding: 8px 10px; }
  #menu .fl .fcard .fbody { gap: 5px; }
  #menu .fl .fcard .ftop .fclass { margin-top: 3px; }
  #menu .fl .fbtns { gap: 5px; }
}
`;

let styled = false;
/** Puts FLOGGER's style into the page once. */
export function ensureFloggerStyle(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement('style');
  style.textContent = FLOG_CSS;
  document.head.appendChild(style);
}

// what the worn looks say, by the look's name (upgradelooks.ts WORN_GRADED)
const WEAR_WORDS: Record<string, string> = { rustall: 'RUSTED ALMOST THROUGH',
  rustheavy: 'HEAVY RUST', rust: 'RUST SPOTS', dent: 'A DENT', faded: 'FADED PAINT' };
// what the fitted looks say (upgradelooks.ts LADDER; the springs' colour is not a part)
const FITTED_WORDS: Record<string, string> = { skirts: 'SIDE SKIRTS', cage: 'ROLL CAGE',
  flares: 'ARCH FLARES', lip: 'LIP SPOILER', pod: 'LAMP POD', splitter: 'SPLITTER',
  wing: 'BIG WING',
  widebody: 'WIDE BODY', aero: 'FULL AERO', exhaust: 'BIGGER EXHAUST', pins: 'BONNET PINS',
  vents: 'BONNET VENTS', scoop: 'ROOF SCOOP', twin: 'TWIN PIPES', bulge: 'ENGINE SWAP',
  sidepipe: 'SIDE PIPE', lowered: 'LOWERED', brakes: 'BIG BRAKES', flaps: 'MUD FLAPS',
  track: 'WIDER TRACK', strapfront: 'TOW STRAPS', strapback: 'TOW STRAPS',
  pops: 'SEQUENTIAL BOX', bigpops: 'SEQUENTIAL BOX', shine: 'FRESH SHINE' };
const STAT_WORDS: Record<string, string> = { engine: 'ENGINE', body: 'BODY',
  suspension: 'SUSPENSION', drivetrain: 'DRIVETRAIN', quality: 'QUALITY' };

/** The car's name as the roster has it. */
export const carNameOf = (carId: string): string =>
  ROSTER.find((row) => row.id === carId)?.name.toUpperCase() ?? carId.toUpperCase();

/** One upgrade row: the label, ten pips (stock white, fitted blue, worn red) and the change. */
function levelRow(parent: HTMLElement, stat: string, level: number, stock: number): void {
  const row = addElement(parent, 'div', '', 'frow');
  addElement(row, 'span', STAT_WORDS[stat], 'fk');
  const pips = addElement(row, 'span', '', 'fpips');
  for (let pip = 1; pip <= 10; pip++) {
    const isFitted = pip > stock && pip <= level, isWorn = pip > level && pip <= stock;
    const cls = pip <= Math.min(level, stock) ? 'on' : isFitted ? 'up' : isWorn ? 'dn' : '';
    addElement(pips, 'i', '', cls);
  }
  const change = level - stock;
  const note = addElement(row, 'span', change ? (change > 0 ? '+' : '−') + Math.abs(change)
    : String(level), 'fd');
  note.style.color = change > 0 ? FLOG.fitted : change < 0 ? FLOG.worn : FLOG.mute;
}

/**
 * The figures line: 0-100 (0-60 MPH when MPH is picked, measured as the garage does) and top
 * speed as measured at stock (the car's own garage numbers).
 * @param menu the menu context (the units)
 * @param carId the car
 * @param onReady repaints the line once the 0-60 MPH is measured
 * @returns the line
 */
function figuresLine(menu: Menu, carId: string, onReady: () => void): string {
  const stat = CAR_STATS[carId];
  if (!stat) return '';
  const isMph = !!menu.api.units?.mph();
  const top = stat.topKph ? Math.round(isMph ? stat.topKph * 0.6214 : stat.topKph) : 0;
  const parts = [];
  const mph = isMph ? levelFigures({}, carId, onReady, carId, true).zeroTo60Mph : undefined;
  if (isMph && mph) parts.push('0-60 ' + mph.toFixed(1) + ' S');
  else if (!isMph && stat.zeroTo100) parts.push('0-100 ' + stat.zeroTo100.toFixed(1) + ' S');
  if (top) parts.push('TOP ' + top + (isMph ? ' MPH' : ' KM/H'));
  return parts.join(' · ');
}

/** The words for a list of looks, only the ones a table knows, each once. */
function lookWords(looks: string, words: Record<string, string>): string[] {
  const found = looks.split(',').map((look) => words[look]).filter((word) => !!word);
  return [...new Set(found)];
}

/**
 * Draws one advert: the card, its picture and its words.
 * @param menu the menu context (the car sprite, the units)
 * @param parent where the card goes
 * @param listing the advert
 * @param nowS seconds since 1970 now
 * @returns the card element and the time-left element (for the clock to keep fresh)
 */
export function drawAdvert(menu: Menu, parent: HTMLElement, listing: Listing, nowS: number):
  { card: HTMLElement; left: HTMLElement } {
  const card = addElement(parent, 'div', '', 'fcard' + (nowS >= listing.endS ? ' ended' : ''));
  const top = addElement(card, 'div', '', 'ftop');
  addElement(top, 'span', carNameOf(listing.carId), 'fname');
  addElement(top, 'span', listing.title, 'fslogan');
  const engine = engineClassLine(listing.carId, shownOf(listing).levels);
  if (engine) addElement(top, 'span', engine, 'fclass');
  const body = addElement(card, 'div', '', 'fbody');
  const picture = addElement(body, 'div', ''), facts = addElement(body, 'div', '');
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 120;
  picture.appendChild(canvas);
  drawLift(canvas, menu.api.carSprite(listing.carId));
  addElement(picture, 'span', 'SELLER: ' + listing.seller, 'fseller');
  const price = addElement(facts, 'div', '', 'fprice');
  addElement(price, 'b', pounds(carQuote(storyStore().save?.deals?.live ?? [], listing).price));
  const shown = shownOf(listing);
  const cond = addElement(price, 'span', conditionWord(listing), 'fcond');
  cond.style.background = FLOG[shown.condition];
  const left = addElement(price, 'span', timeLeftText(listing, nowS), 'fleft');
  const figures = addElement(facts, 'span', '', 'ffig');
  const paintFigures = () => {
    figures.textContent = figuresLine(menu, listing.carId, paintFigures);
  };
  paintFigures();
  const stock = stockLevels(listing.carId)!;
  for (const stat of STAT_NAMES) levelRow(facts, stat, shown.levels[stat], stock[stat]);
  const looks = looksOf(listing.carId, shown.levels);
  const fitted = lookWords(looks, FITTED_WORDS), worn = lookWords(looks, WEAR_WORDS);
  if (fitted.length) addElement(facts, 'span', 'FITTED: ' + fitted.join(' · '), 'ffit');
  if (worn.length) addElement(facts, 'span', 'WEAR: ' + worn.join(' · '), 'fwear');
  addSuits(facts, listing);
  addElement(card, 'span', 'PASS', 'fstamp pass');
  addElement(card, 'span', 'SAVE', 'fstamp save');
  return { card, left };
}

/** ?buycars: how many open events the car can enter, and the first (none: said so, muted). */
function addSuits(facts: HTMLElement, listing: Listing): void {
  const save = storyStore().save;
  if (!FIX.buycars || !save) return;
  const fits = fitsWords(listing.carId, shownOf(listing).levels, save);
  addElement(facts, 'span', fits.words, fits.hasEvent ? 'ffit' : 'fnone');
}

// px: how far a card is dragged sideways to count as a swipe, and how long it flies off for (ms)
const SWIPE_PX = 70, FLY_MS = 180;

/**
 * Makes a card swipeable: drag it sideways, past a short way it flies off (left PASS, right SAVE),
 * short of that it springs back. A tap or a vertical drag does nothing here (the pane scrolls).
 * @param card the card
 * @param onPass called after a left swipe
 * @param onSave called after a right swipe
 */
export function attachSwipe(card: HTMLElement, onPass: () => void, onSave: () => void): void {
  let startX = 0, startY = 0, shift = 0, isDown = false, isSide = false;
  const stamps = { pass: card.querySelector<HTMLElement>('.fstamp.pass')!,
    save: card.querySelector<HTMLElement>('.fstamp.save')! };
  const place = () => {
    card.style.transform = 'translateX(' + shift + 'px) rotate(' + shift / 40 + 'deg)';
    stamps.pass.style.opacity = String(Math.min(1, Math.max(0, -shift / SWIPE_PX)));
    stamps.save.style.opacity = String(Math.min(1, Math.max(0, shift / SWIPE_PX)));
  };
  const release = () => {
    isDown = false;
    isSide = false;
    shift = 0;
    card.style.transition = 'transform 120ms';
    place();
  };
  card.addEventListener('pointerdown', (evt) => {
    isDown = true;
    startX = evt.clientX;
    startY = evt.clientY;
    card.style.transition = 'none';
  });
  card.addEventListener('pointermove', (evt) => {
    if (!isDown) return;
    const dx = evt.clientX - startX, dy = evt.clientY - startY;
    if (!isSide && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      isSide = true;
      card.setPointerCapture(evt.pointerId);
    }
    if (!isSide) return;
    shift = dx;
    place();
  });
  const finish = () => {
    if (!isDown) return;
    const verdict = isSide ? shift : 0;
    if (Math.abs(verdict) < SWIPE_PX) {
      release();
      return;
    }
    isDown = false;
    shift = verdict < 0 ? -card.offsetWidth * 1.2 : card.offsetWidth * 1.2;
    card.style.transition = 'transform ' + FLY_MS + 'ms';
    place();
    setTimeout(verdict < 0 ? onPass : onSave, FLY_MS);
  };
  card.addEventListener('pointerup', finish);
  card.addEventListener('pointercancel', release);
  card.addEventListener('lostpointercapture', () => {
    if (isDown && !isSide) release();
  });
}
