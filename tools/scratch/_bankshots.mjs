// _bankshots.mjs - ?storybank: pictures of BARCLUNKS at 844x390 and 390x844 (the main screen with no
// loan, LOANS, the confirm, the main screen with a loan, the home strip showing the loan), plus a
// check that every button is 44 px tall and nothing sticks out sideways. Pictures go to
// tools/scratch/bank-shots/. node tools/scratch/_bankshots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./bank-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 15, licences: [],
  owned: [], done: ['tc1'], tried: true, started: true } };
const base = '&story=1&storyhub=1&storybank=1&menu=1&loadscreen=0&night=0&hubcar=hatch-rwd';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Taps the button with these words and lets the screen settle. */
async function tap(page, words) {
  await page.locator('#menu button', { hasText: words }).first().click();
  await page.waitForTimeout(900);
}

/** Logs the buttons under 44 px tall and anything wider than the screen. */
async function audit(page, name) {
  const bad = await page.evaluate(() => {
    const wide = innerWidth, out = [];
    for (const el of document.querySelectorAll('#menu button, #menu .bcard, #menu .bpay')) {
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      if (el.tagName === 'BUTTON' && box.height < 44 && !el.classList.contains('htap')) {
        out.push('SHORT ' + el.textContent.slice(0, 20) + ' ' + Math.round(box.height));
      }
      if (box.right > wide + 1 || box.left < -1) out.push('WIDE ' + el.textContent.slice(0, 20));
    }
    return out;
  });
  console.log(name, bad.length ? bad.join(' | ') : 'buttons ok');
}

for (const [width, height] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1${base}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  const shot = async (name) => {
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    await audit(page, name + ' ' + width + 'x' + height);
  };
  await tap(page, /^BANK/);
  await shot('1-bank-noloan');
  await tap(page, /^LOANS/);
  await shot('2-loans');
  await tap(page, /MEDIUM/);
  await shot('3-confirm');
  await tap(page, /TAKE THIS LOAN/);
  await shot('4-bank-loan');
  await tap(page, /^LOANS/);
  await shot('5-loans-held');
  await tap(page, /BACK/);
  await tap(page, /HOME/);
  await shot('6-home-strip');
  console.log('saved loan', JSON.stringify(await page.evaluate(() =>
    JSON.parse(localStorage.getItem('carsim.story.v1')).save.loan)));
  await context.close();
}
console.log('page errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close?.();
process.exit(errors.length ? 1 : 0);
