// _floggershots.mjs - ?flogger: pictures of FLOGGER at 844x390 and 390x844 (the empty pitch, the
// stack, a swipe, SAVED, a saved advert that has ended, the BUY page, not enough money, the home
// with the bought car, BARCLUNKS with its line), a check that every button is 44 px tall and
// nothing sticks out sideways. Pictures go to tools/scratch/flogger-shots/.
// node tools/scratch/_floggershots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./flogger-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const market = { seed: 4242, bought: [], saved: [] };
const saveWith = (money) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money, rep: 15,
  licences: [], owned: [], done: ['tc1'], tried: true, started: true, market } });
const base = '&story=1&storyhub=1&storybank=1&flogger=1&menu=1&loadscreen=0&night=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Taps the button with these words and lets the screen settle. */
async function tap(page, words) {
  await page.locator('#menu button', { hasText: words }).first().click({ timeout: 15000 });
  await page.waitForTimeout(900);
}

/** Logs the buttons under 44 px tall and anything wider than the screen. */
async function audit(page, name) {
  const bad = await page.evaluate(() => {
    const wide = innerWidth, out = [];
    const things = document.querySelectorAll('#menu button, #menu .fcard, #menu .fnote');
    for (const el of things) {
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      if (el.tagName === 'BUTTON' && box.height < 44 && !el.classList.contains('htap')) {
        out.push('SHORT ' + el.textContent.slice(0, 20) + ' ' + Math.round(box.height));
      }
      if (box.right > wide + 1 || box.left < -1) out.push('WIDE ' + el.textContent.slice(0, 20));
    }
    const pane = document.querySelector('#menu .pane');
    if (pane && pane.scrollHeight > pane.clientHeight + 2) {
      out.push('SCROLLS ' + pane.scrollHeight + '>' + pane.clientHeight);
    }
    return out;
  });
  console.log(name, bad.length ? bad.join(' | ') : 'buttons ok');
}

/** Opens the page in a context holding this store, and gets to the home. */
async function openHome(width, height, money) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    }
  }, saveWith(money));
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    errors.push(`${width}x${height}: ${err}`);
    console.log('PAGE ERROR', String(err));
  });
  await page.goto(`${server.url}/?touch=1${base}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { context, page };
}

/** Drags the card sideways with the pointer (a swipe). */
async function swipe(page, dx) {
  const box = await page.locator('#menu .fcard').first().boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y, { steps: 4 });
  await page.mouse.move(x + dx, y, { steps: 4 });
  return { release: () => page.mouse.up() };
}

for (const [width, height] of [[844, 390], [390, 844]]) {
  const tag = `${width}x${height}`;
  const { context, page } = await openHome(width, height, 50000);
  const shot = async (name) => {
    await page.screenshot({ path: `${OUT}${name}-${tag}.png` });
    await audit(page, name + ' ' + tag);
  };
  await shot('1-home-empty-pitch');
  // (timing of the market on this machine, in the page's own module)
  console.log('market timing', JSON.stringify(await page.evaluate(async () => {
    const market = await import('/src/story/market.ts');
    const started = performance.now();
    const list = market.listingsAt('flogger', { seed: 4242, bought: [], saved: [] }, Date.now() / 1000);
    return { now: Date.now(), ms: Math.round(performance.now() - started), count: list.length,
      first: list[0]?.carId };
  })));
  await tap(page, /^BUY & SELL/);
  await shot('2-stack');
  // a half swipe to the right shows the SAVE stamp, then let go past the line
  const drag = await swipe(page, 110);
  await page.waitForTimeout(150);
  await shot('3-swipe-save');
  await drag.release();
  await page.waitForTimeout(700);
  const saved = await swipe(page, -160);
  await saved.release();
  await page.waitForTimeout(700);
  console.log('after a save and a pass: saved list',
    JSON.stringify(await page.evaluate(() =>
      JSON.parse(localStorage.getItem('carsim.story.v1')).save.market.saved)));
  await tap(page, /^SAVE$/);
  await tap(page, /^SAVED/);
  await shot('4-saved-list');
  await page.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 40 * 3600 * 1000;
  });
  await tap(page, /BACK TO THE ADVERTS/);
  await tap(page, /^SAVED/);
  await shot('5-saved-ended');
  await context.close();

  const buy = await openHome(width, height, 50000);
  const buyPage = buy.page;
  const shot2 = async (name) => {
    await buyPage.screenshot({ path: `${OUT}${name}-${tag}.png` });
    await audit(buyPage, name + ' ' + tag);
  };
  await tap(buyPage, /^BUY & SELL/);
  await tap(buyPage, /^BUY £/);
  await shot2('6-buy-page');
  await tap(buyPage, /^BUY FOR/);
  await buyPage.waitForTimeout(2500);
  await shot2('7-home-bought-car');
  console.log('bought', JSON.stringify(await buyPage.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save;
    return { owned: save.owned, money: save.money, fleet: save.fleet, line: save.payments?.[0] };
  })));
  await tap(buyPage, /^BANK/);
  await shot2('8-bank-line');
  await buy.context.close();

  const poor = await openHome(width, height, 300);
  await tap(poor.page, /^BUY & SELL/);
  await tap(poor.page, /^BUY £/);
  await poor.page.screenshot({ path: `${OUT}9-not-enough-${tag}.png` });
  await audit(poor.page, '9-not-enough ' + tag);
  await tap(poor.page, /BARCLUNKS LOANS/);
  await poor.page.screenshot({ path: `${OUT}10-loans-${tag}.png` });
  await poor.context.close();
}
console.log('page errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close?.();
process.exit(errors.length ? 1 : 0);
