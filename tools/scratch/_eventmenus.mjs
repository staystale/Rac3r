// _eventmenus.mjs - PC browser pictures of the Story EVENTS menus and the milestone pop-up, both
// phone ways round, to tools/scratch/eventkinds/menu-*.png: EVENTS top to bottom, the inside of
// RALLYCROSS, HILL CLIMBS and CIRCUIT RACING, a card with the wrong car picked, the pop-up at rep
// 100 and 400.   RAC3R_QUERY=... node tools/scratch/_eventmenus.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./eventkinds/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const levels = { engine: 1, body: 1, suspension: 3, drivetrain: 3, quality: 8 };
let errors = 0;
for (const [tag, size] of [['up', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }]]) {
  for (const rep of [40, 100, 400]) {
    const save = { v: 1, diff: 'game', money: 20000, rep, licences: ['driving'], owned: [
      { id: 'c1', carId: 'focust-rs', condition: 'good', levels },
      { id: 'c2', carId: 'yawris-xp90', condition: 'good', levels }], done: ['tc5', 'hw-first'],
    tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
    await context.addInitScript((arg) => {
      if (localStorage.getItem('carsim.story.v1')) return;
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    }, save);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors++; console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0${extraQuery()}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
    await page.waitForTimeout(3000);
    const shot = (name) => page.screenshot({ path: `${OUT}menu-${tag}-${rep}-${name}.png` });
    const rows = async (name) => console.log(tag, rep, name, await page.evaluate(() =>
      [...document.querySelectorAll('#menu button')].filter((each) => each.offsetParent)
        .map((each) => (each.classList.contains('is-locked') ? '[grey] ' : '')
          + each.innerText.replace(/\s+/g, ' ')).join(' | ')));
    const row = async (name, wait = 1500) => {
      await page.locator('#menu button:visible').filter({ hasText: name }).first()
        .click({ timeout: 30000, noWaitAfter: true });
      await page.waitForTimeout(wait);
    };
    const type = async (name) => {
      await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
        { hasText: new RegExp('^' + name + '$') }) }).first()
        .click({ timeout: 30000, noWaitAfter: true });
      await page.waitForTimeout(1500);
    };
    await row(/^STORY$/, 500);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(3500);
    await type('EVENTS');
    if (rep === 40) {
      await rows('EVENTS');
      await shot('1-events');
      await page.evaluate(() => {
        const box = document.querySelector('#menu .pane');
        box.scrollTop = 1e6;
        document.querySelector('#menu').scrollTop = 1e6;
      });
      await page.waitForTimeout(600);
      await shot('2-events-end');
      for (const name of ['RALLYCROSS', 'HILL CLIMBS', 'CIRCUIT RACING']) {
        await type(name);
        await rows(name);
        await shot('3-' + name.toLowerCase().replace(' ', '-'));
        if (name === 'CIRCUIT RACING') {
          await row(/CHEAP HATCH CUP/);
          await rows('CARD');
          await shot('4-wrong-car');
        } else await row(/BACK/);
      }
    } else {
      await row(/BACK TO THE GARAGE/, 60);
      await page.waitForTimeout(230);
      await shot('5-pop-early');
      if (!await page.evaluate(() => document.querySelector('.mstone'))) console.log('NO POP-UP', rep);
      await page.waitForTimeout(1600);
      await rows('POP-UP');
      await shot('6-pop');
      await row(/LET'S GO/);
      await shot('7-after');
    }
    await context.close();
  }
}
console.log('page errors:', errors);
await browser.close(); server.stop(); process.exit(errors ? 1 : 0);
