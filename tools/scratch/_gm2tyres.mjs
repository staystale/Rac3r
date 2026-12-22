// _gm2tyres.mjs - ?storymoney tyre shop proof: buy a set, buy another (the old one goes to the
// shared rack), fit a rack set free, sell one, reload, the bank list adds up, a set too dear is
// greyed, a full rack sells its oldest; pictures and the text overlap check at both phone sizes;
// with ?storymoney off the Story shop still says TRY. node tools/scratch/_gm2tyres.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import * as Y from '../../src/story/tyrebuy.ts';
import { HOMES } from '../../src/story/homes.ts';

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
  const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu b, #menu button')]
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
  console.log(`info ${tag} tyre shop: buy button bottom ${geometry.bottom} of ${geometry.height},`
    + ` pane overflow ${geometry.overflow}px`);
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
    && sold.payments[0].what.startsWith('Sold tyres') && sellText.includes(String(gain)),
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
    && /SOLD TYRES/i.test(bankText));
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
    && /^Auto-sold tyres/.test(swept.payments[0].what) && swept.payments[1].amount < 0,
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
}
check('no page errors', errors.length === 0, ' ' + errors.join(' | '));
await browser.close();
await server.close?.();
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
