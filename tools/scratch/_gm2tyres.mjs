// _gm2tyres.mjs - ?storymoney tyre shop proof: buy a set, buy another (the old one goes to the
// shared rack), fit a rack set free, sell one, reload, the bank list adds up, a set too dear is
// greyed, a full rack sells its oldest; pictures and the text overlap check at both phone sizes;
// with ?storymoney off the Story shop still says TRY. node tools/scratch/_gm2tyres.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import * as Y from '../../src/story/tyrebuy.ts';
import { HOMES } from '../../src/story/homes.ts';
import { todaysStock } from '../../src/story/spum.ts';
import { storyDay } from '../../src/story/storyday.ts';
import { ROSTER, TYRE_BRANDS, tyreFits, tyreOf } from '../../src/cars.ts';

const OUT = new URL('./gm2-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const MONEY_QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&menu=1&loadscreen=0&night=0';
const OFF_QUERY = '&story=1&storyhub=1&storybank=1&menu=1&loadscreen=0&night=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const SIZE = HOMES[0].rack;
const sets = (count) => Array.from({ length: count }, (_, i) => ({
  tyre: i % 2 ? 'road-sport' : 'all-season', wear: [0.1, 0.1, 0.1, 0.1] }));
const storeWith = (money, rack = []) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game',
  money, rep: 4, licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }], done: ['tc1'],
  tried: true, started: true, ...(rack.length ? { rack } : {}) } });
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
const press = (page, text) => page.locator('#menu button', { hasText: text }).first().click();
const overlapFound = (page) => page.evaluate(() => {
  // (the sticky BUY / BACK foot covers the list scrolled under it: it is checked on its own)
  const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu b, #menu button')]
    .filter((el) => !el.closest('[style*="sticky"]'))
    .map((el) => ({ el, r: el.getBoundingClientRect(), t: (el.textContent || '').trim().slice(0, 24) }))
    .filter((e) => e.r.width > 0 && e.t);
  const out = [];
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const wide = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const high = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (wide > 2 && high > 2) out.push(`${a.t} / ${b.t}`);
  }
  return out;
});

async function open(width, height, store) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + Number(localStorage.getItem('gm2.dayOffset') || 0);
  });
  await context.addInitScript((arg) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    }
  }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  return { page, context };
}

async function toGarage(page, query) {
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await press(page, /^STORY$/);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await press(page, /GARAGE/);
  await page.waitForTimeout(1200);
}
const toShop = async (page) => {
  await press(page, /^TYRES$/);
  await page.waitForTimeout(1200);
};
const pickTyre = async (page, name) => {
  await page.locator('#menu button', { hasText: name }).first().click();
  await page.waitForTimeout(500);
};
const goText = (page) => page.locator('#menu button.go').first().innerText();

const DAY = 86400000;
const hatch = ROSTER.find((row) => row.id === 'hatch-fwd');
const expectedCards = (offsetMs) => todaysStock(storyDay(Date.now() + offsetMs).seed).map(
  (offer) => {
    const tyre = tyreOf(offer.set.tyre), brand = TYRE_BRANDS.find((each) => each.id === tyre.brand);
    const mean = offer.set.wear.reduce((sum, each) => sum + each, 0) / 4;
    return { name: `${brand.name} · ${tyre.name.toUpperCase()}`, tread: Math.round((1 - mean) * 100),
      price: offer.price, fits: tyreFits(tyre, hatch), offer };
  });
// a day with at least one set that fits the hatchback and one that does not (so both show)
let dayShift = 0;
while (!(expectedCards(dayShift * DAY).some((card) => card.fits && card.price <= 4000)
  && expectedCards(dayShift * DAY).some((card) => !card.fits))) dayShift++;
const cardsOnPage = (page) => page.evaluate(() => [...document.querySelectorAll(
  '#menu .pane div[style*="grid-template-columns"] > div')].map((card) => ({
  text: card.innerText.replace(/\n+/g, ' | '), button: card.querySelector('button').innerText,
  locked: card.querySelector('button').classList.contains('is-locked') })));
const shownLike = (cards, wanted) => wanted.length === cards.length && wanted.every((card, i) =>
  cards[i].text.toUpperCase().includes(card.name) && cards[i].text.includes(`TREAD ${card.tread}%`)
  && cards[i].text.replace(/,/g, '').includes(`£${card.price}`));

/** SPUM's part-worns: today's stock, a reload, the next day, a buy, SOLD, the sale. */
async function spumScenario(width, height, tag) {
  const { page, context } = await open(width, height, storeWith(5000));
  await context.addInitScript((shift) => {
    if (localStorage.getItem('gm2.dayOffset') === null) {
      localStorage.setItem('gm2.dayOffset', String(shift));
    }
  }, dayShift * DAY);
  await toGarage(page, MONEY_QUERY);
  await toShop(page);
  await press(page, /PART-WORN/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}spum-window-${tag}.png` });
  const day1 = expectedCards(dayShift * DAY), seen1 = await cardsOnPage(page);
  check(`${tag} SPUM shows today's 4: ${seen1.map((card) => card.text).join(' // ')}`,
    shownLike(seen1, day1));
  const noFit = seen1.filter((card) => /NO FIT/.test(card.button)).length;
  check(`${tag} NO FIT greyed on the ${day1.filter((card) => !card.fits).length} that do not fit`
    + ` (${noFit} shown)`, noFit === day1.filter((card) => !card.fits).length
    && seen1.every((card, i) => day1[i].fits || card.locked));
  const geometry = await page.evaluate(() => ({ bottom: Math.round(Math.max(...[...document
    .querySelectorAll('#menu button')].map((button) => button.getBoundingClientRect().bottom))),
  height: innerHeight, overflow: document.querySelector('#menu .pane').scrollHeight
    - document.querySelector('#menu .pane').clientHeight }));
  check(`${tag} SPUM window: every button in view (lowest bottom ${geometry.bottom} of ${
    geometry.height}, overflow ${geometry.overflow}px)`, geometry.bottom <= geometry.height
    && geometry.overflow === 0);
  const overlap = await overlapFound(page);
  check(`text overlap ${tag} SPUM window`, overlap.length === 0, ' ' + overlap.join(' | '));
  // reload: the same stock
  await toGarage(page, MONEY_QUERY);
  await toShop(page);
  await press(page, /PART-WORN/);
  await page.waitForTimeout(800);
  check(`${tag} after a reload today's stock is the same`, shownLike(await cardsOnPage(page),
    day1));
  // the next day: new stock
  await page.evaluate((shift) => localStorage.setItem('gm2.dayOffset', String(shift)),
    (dayShift + 1) * DAY);
  await toGarage(page, MONEY_QUERY);
  await toShop(page);
  await press(page, /PART-WORN/);
  await page.waitForTimeout(800);
  const day2 = expectedCards((dayShift + 1) * DAY), seen2 = await cardsOnPage(page);
  check(`${tag} the next day the stock changes (${seen2.map((card) => card.text.split(' | ')[0])
    .join(', ')})`, shownLike(seen2, day2) && JSON.stringify(seen2.map((card) => card.text))
    !== JSON.stringify(seen1.map((card) => card.text)));
  // back to day 1 and buy the first one that fits
  await page.evaluate((shift) => localStorage.setItem('gm2.dayOffset', String(shift)),
    dayShift * DAY);
  await toGarage(page, MONEY_QUERY);
  await toShop(page);
  await press(page, /PART-WORN/);
  await page.waitForTimeout(800);
  const pick = day1.findIndex((card) => card.fits && card.price <= 4000);
  const before = await saved(page);
  await page.locator('#menu .pane div[style*="grid-template-columns"] > div').nth(pick)
    .locator('button').click();
  await page.waitForTimeout(1200);
  const bought = await saved(page), card = day1[pick];
  check(`${tag} buy part-worn #${pick}: -${card.price}, it is fitted (${card.offer.set.tyre}, `
    + `wear ${card.offer.set.wear[0]}), the old set on the rack (${bought.rack.length}),`
    + ` line "${bought.payments[0].what}"`, bought.money === before.money - card.price
    && bought.owned[0].set.tyre === card.offer.set.tyre
    && JSON.stringify(bought.owned[0].set.wear) === JSON.stringify(card.offer.set.wear)
    && bought.rack.length === (before.rack?.length ?? 0) + 1
    && bought.payments[0].amount === -card.price
    && /^SPUM part-worn/.test(bought.payments[0].what));
  await toShop(page);
  await press(page, /PART-WORN/);
  await page.waitForTimeout(800);
  const after = await cardsOnPage(page);
  check(`${tag} that set now reads ${after[pick].button} and is greyed`,
    after[pick].button === 'SOLD' && after[pick].locked);
  await page.screenshot({ path: `${OUT}spum-window-sold-${tag}.png` });
  // sell to SPUM from the rack (the rack row)
  await press(page, /TYRES/);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}spum-rack-${tag}.png` });
  const sell = page.locator('#menu button', { hasText: /^SELL \+/ }).first();
  const sellText = await sell.innerText();
  await sell.click();
  await page.waitForTimeout(900);
  const sold = await saved(page);
  check(`${tag} sold to SPUM: "${sellText.trim()}" -> line "${sold.payments[0].what}" `
    + `+${sold.payments[0].amount}`, /^Sold to SPUM/.test(sold.payments[0].what)
    && sold.money === bought.money + sold.payments[0].amount);
  await context.close();
}

for (const [width, height] of [[390, 844], [844, 390]]) {
  const tag = `${width}x${height}`;
  const { page, context } = await open(width, height, storeWith(5000));
  await toGarage(page, MONEY_QUERY);
  await toShop(page);
  await page.screenshot({ path: `${OUT}tyres-shop-${tag}.png` });
  const geometry = await page.evaluate(() => {
    const button = document.querySelector('#menu button.go').getBoundingClientRect();
    const pane = document.querySelector('#menu .pane');
    return { bottom: Math.round(button.bottom), height: innerHeight,
      overflow: pane.scrollHeight - pane.clientHeight };
  });
  check(`${tag} tyre shop: the BUY button is in view on first open (bottom ${geometry.bottom} of `
    + `${geometry.height}; the pane scrolls ${geometry.overflow}px)`, geometry.bottom
    <= geometry.height);
  await pickTyre(page, /^All-Season/);
  check(`${tag} the button BUYS: "${await goText(page)}" (no TRY)`,
    (await goText(page)) === `BUY £${Y.setPrice('all-season')} ▶`);
  const overlaps = await overlapFound(page);
  check(`text overlap ${tag} tyre shop`, overlaps.length === 0, ' ' + overlaps.join(' | '));
  await press(page, /BUY £/);
  await page.waitForTimeout(1200);
  const one = await saved(page);
  const p1 = Y.setPrice('all-season');
  check(`${tag} buy 1: money -${p1}, set kept, the factory set on the rack`,
    one.money === 5000 - p1 && one.owned[0].set.tyre === 'all-season' && one.rack.length === 1
    && one.payments[0].amount === -p1, ' ' + one.payments[0].what);
  await toShop(page);
  await pickTyre(page, /^Road Sport/);
  const p2 = Y.setPrice('road-sport');
  await press(page, /BUY £/);
  await page.waitForTimeout(1200);
  const two = await saved(page);
  check(`${tag} buy 2: money -${p2}, rack holds ${two.rack.length} sets (oldest first: ${
    two.rack.map((set) => set.tyre).join(', ')})`, two.money === one.money - p2
    && two.owned[0].set.tyre === 'road-sport' && two.rack.length === 2
    && two.rack[1].tyre === 'all-season');
  await toShop(page);
  await page.screenshot({ path: `${OUT}tyres-rack-${tag}.png` });
  const rackText = await page.locator('#menu').innerText();
  check(`${tag} the shop shows the rack count`, new RegExp(`2 OF ${SIZE} SETS`, 'i')
    .test(rackText));
  const rackOverlaps = await overlapFound(page);
  check(`text overlap ${tag} rack`, rackOverlaps.length === 0, ' ' + rackOverlaps.join(' | '));
  // FIT the newest rack set (the All-Season) for nothing
  await page.locator('#menu button', { hasText: /^FIT$/ }).first().click();
  await page.waitForTimeout(900);
  const fitted = await saved(page);
  check(`${tag} FIT is free: money ${fitted.money} = ${two.money}, All-Season on, rack still 2`,
    fitted.money === two.money && fitted.owned[0].set.tyre === 'all-season'
    && fitted.rack.length === 2 && fitted.payments.length === two.payments.length);
  // SELL a rack set
  const sellButton = page.locator('#menu button', { hasText: /^SELL \+/ }).first();
  const sellText = await sellButton.innerText();
  await sellButton.click();
  await page.waitForTimeout(900);
  const sold = await saved(page);
  const gain = sold.money - fitted.money;
  check(`${tag} SELL pays "${sellText.trim()}": +${gain}, rack ${sold.rack.length}`,
    gain > 0 && sold.rack.length === 1 && sold.payments[0].amount === gain
    && sold.payments[0].what.startsWith('Sold to SPUM') && sellText.includes(String(gain)),
  ' ' + sold.payments[0].what);
  // reload: the same money, set and rack
  await toGarage(page, MONEY_QUERY);
  const after = await saved(page);
  check(`${tag} after reload: money ${after.money}, set and rack unchanged`,
    after.money === sold.money && JSON.stringify(after.rack) === JSON.stringify(sold.rack)
    && after.owned[0].set.tyre === sold.owned[0].set.tyre);
  // the bank
  await press(page, /BACK/);
  await page.waitForTimeout(900);
  await press(page, /BANK/);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}tyres-bank-${tag}.png` });
  const bankText = await page.locator('#menu').innerText();
  const listed = [...bankText.matchAll(/([+\-−–])£([\d,]+)/g)].map((m) =>
    Number((m[1] === '+' ? '' : '-') + m[2].replace(/,/g, '')));
  const listedSum = listed.slice(0, sold.payments.length).reduce((sum, each) => sum + each, 0);
  check(`${tag} bank lists ${listed.slice(0, sold.payments.length).join(' ')}: 5000 + ${listedSum}`
    + ` = ${after.money}`, after.money === 5000 + listedSum && /TYRES - ROAD SPORT/i.test(bankText)
    && /SOLD TO SPUM/i.test(bankText));
  await context.close();

  // too dear
  const poor = await open(width, height, storeWith(100));
  await toGarage(poor.page, MONEY_QUERY);
  await toShop(poor.page);
  await pickTyre(poor.page, /^All-Season/);
  await poor.page.screenshot({ path: `${OUT}tyres-toodear-${tag}.png` });
  const text = await goText(poor.page);
  const locked = await poor.page.locator('#menu button.go.is-locked').count();
  await poor.page.locator('#menu button.go').first().click({ force: true });
  await poor.page.waitForTimeout(600);
  const stay = await saved(poor.page);
  check(`${tag} too dear: greyed "${text}", no purchase`, locked === 1 && /TOO DEAR/.test(text)
    && stay.money === 100 && !stay.owned[0].set);
  await poor.context.close();

  // a full rack sells its oldest
  const full = await open(width, height, storeWith(20000, sets(SIZE)));
  await toGarage(full.page, MONEY_QUERY);
  await toShop(full.page);
  await pickTyre(full.page, /^All-Season/);
  const oldestValue = Y.setValue(sets(SIZE)[0]);
  await press(full.page, /BUY £/);
  await full.page.waitForTimeout(1200);
  const swept = await saved(full.page);
  const lineNames = swept.payments.slice(0, 2).map((line) => line.what);
  check(`${tag} full rack (${SIZE}) stays ${swept.rack.length}; oldest auto-sold +${oldestValue};`
    + ` money ${swept.money}`, swept.rack.length === SIZE
    && swept.money === 20000 - Y.setPrice('all-season') + oldestValue
    && /^Auto-sold to SPUM/.test(swept.payments[0].what) && swept.payments[1].amount < 0,
  ' ' + lineNames.join(' | '));
  await full.context.close();

  // switch off: the Story shop still tries
  const off = await open(width, height, storeWith(5000));
  await toGarage(off.page, OFF_QUERY);
  await toShop(off.page);
  await pickTyre(off.page, /^All-Season/);
  check(`${tag} ?storymoney off: the shop still says "${await goText(off.page)}"`,
    /TRY/.test(await goText(off.page)));
  await off.context.close();
  await spumScenario(width, height, tag);
}
check('no page errors', errors.length === 0, ' ' + errors.join(' | '));
await browser.close();
await server.close?.();
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
