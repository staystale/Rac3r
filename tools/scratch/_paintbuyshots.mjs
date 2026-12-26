// _paintbuyshots.mjs - Story: PAINT and RIMS with a price, bought once, and the LICENCES hub, at
// both ways of holding the phone, with the link's switches (RAC3R_QUERY).
//   node tools/scratch/_paintbuyshots.mjs [OUT]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/paintbuy';
mkdirSync(OUT, { recursive: true });
const CAR = 'hatch-rwd', server = await startServer(), browser = await launchBrowser();
let bad = 0;
for (const [name, width, height] of [['up', 390, 660], ['wide', 844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript((carId) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
      diff: 'realish', money: 1600, rep: 120, licences: ['driving', 'advanced', 'ards'],
      done: ['tc5', 'hw-first'], tried: true, started: true, rack: [], owned: [{ id: 'c1', carId,
        condition: 'good', levels: { quality: 5, body: 4 } }] } }));
  }, CAR);
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    bad++;
    console.log('PAGE ERROR', name, error.stack);
  });
  const tap = async (words) => {
    await page.waitForTimeout(700);
    const button = page.locator('#menu button', { hasText: words }).first();
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.waitForTimeout(900);
  };
  const shot = (tag) => page.screenshot({ path: `${OUT}/${tag}-${name}.png` });
  const told = (what) => page.evaluate((label) => label + ': ' + [...document
    .querySelectorAll('#menu button')].map((each) => each.textContent + (each.classList
    .contains('is-locked') ? ' [GREY]' : '') + '@' + Math.round(each.getBoundingClientRect()
    .bottom)).filter((text) => !text.startsWith('@')).join(' | '), what).then((text) =>
    console.log(name, text));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  await tap(/^STORY$/);
  await page.waitForFunction("window.__game.level?.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  await tap(/^EVENTS/);
  await tap(/^LICENCES/);
  await told('LICENCES');
  await shot('licences');
  await tap('BACK');
  await tap('BACK');
  await tap(/^GARAGE/);
  await tap(/^PAINT/);
  await told('PAINT');
  await page.locator('#menu button[data-c="#c8372d"], #menu button[data-c]').nth(4).click();
  await page.waitForTimeout(500);
  await told('PICKED');
  await page.locator('#menu button', { hasText: 'BUY' }).first().scrollIntoViewIfNeeded();
  await shot('paint');
  await tap(/^BUY/);
  const money = await page.evaluate(() => { const { save } = JSON.parse(localStorage
    .getItem('carsim.story.v1')); return [save.money, save.owned[0].paint, save.payments]; });
  console.log(name, 'AFTER', JSON.stringify(money));
  await tap(/^RIMS/);
  await told('RIMS');
  await shot('rims');
  await context.close();
}
console.log('page errors: ' + bad);
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
