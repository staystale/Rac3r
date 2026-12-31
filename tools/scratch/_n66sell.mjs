// _n66sell.mjs - the ?sellpics pictures: the SELL list with 3 cars and with 60, at 440x746 and
// 844x390 (2x), with the time the list takes to appear and to fill with pictures (CPU x4).
// CHECK_PORT=8191 OUT=C:/path node tools/scratch/_n66sell.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n66out';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'flogger',
  ...(process.env.NOPICS ? [] : ['sellpics'])].filter((name, at, list) => list.indexOf(name) === at && name !== 'buycars');
for (const name of SW) process.env[name.toUpperCase()] = '1';
const { ROSTER } = await import('../../src/cars.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const cars = ROSTER.filter((row) => stockLevels(row.id));
const ownedOf = (count) => Array.from({ length: count }, (unused, at) => ({ id: 'c' + (at + 1),
  carId: cars[(at * 7) % cars.length].id, condition: 'good', levels: stockLevels(cars[(at * 7)
    % cars.length].id) }));
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [];
// ALL=1: every car of the roster once, measuring each picture against its room (no 60 list)
for (const count of process.env.ALL ? [cars.length] : [3, 60]) {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    const save = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving'],
      owned: ownedOf(count), done: ['tc5', 'hw-first'], tried: true, started: true,
      market: { seed: 4242, bought: [], saved: [] } };
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      if (localStorage.getItem('carsim.story.v1')) return;
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
    }, save);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    const tap = async (words) => {
      await page.locator('#menu button:visible', { hasText: words }).first().evaluate((el) => el.click());
      await page.waitForTimeout(900);
    };
    await tap(/^STORY$/);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    console.log('HOME TEXT', (await page.evaluate(() => document.querySelector('#menu').innerText))
      .replace(/\s+/g, ' ').slice(0, 200));
    await tap(/^BUY/);
    console.log('AFTER BUY', (await page.evaluate(() => document.querySelector('#menu').innerText))
      .replace(/\s+/g, ' ').slice(0, 200));
    // (a place list: SELL is its own row; the old home: SELL is a button of FLOGGER's page)
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const timing = await page.evaluate(() => new Promise((resolve) => {
      const button = [...document.querySelectorAll('#menu button')].find((each) => /^SELL/
        .test(each.innerText.trim()));
      const before = performance.now();
      button.click();
      const opened = performance.now() - before;
      const watch = () => {
        const rows = document.querySelectorAll('#menu .pane button.cat');
        const done = [...rows].filter((each) => each.querySelector('canvas')).length;
        if (done >= rows.length || performance.now() - before > 20000) {
          resolve({ opened: Math.round(opened), rows: rows.length, pictures: done,
            filled: Math.round(performance.now() - before) });
        } else requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    }));
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log('SELL', count, label, process.env.NOPICS ? 'no pictures' : 'pictures',
      JSON.stringify(timing));
    await page.waitForTimeout(800);
    if (process.env.ALL) {
      const widest = await page.evaluate(() => [...document.querySelectorAll('#menu .pane button.cat')]
        .map((row) => ({ name: row.querySelector('.nm')?.textContent, room: row.firstChild
          .getBoundingClientRect(), picture: row.querySelector('canvas')?.getBoundingClientRect() }))
        .filter((row) => row.picture).map((row) => ({ name: row.name, width: Math.round(
          row.picture.width), clearLeft: Math.round(row.picture.left - row.room.left),
        clearRight: Math.round(row.room.right - row.picture.right) }))
        .sort((one, two) => two.width - one.width));
      console.log('WIDEST', JSON.stringify(widest.slice(0, 8)), 'least clear', Math.min(
        ...widest.map((row) => Math.min(row.clearLeft, row.clearRight))));
      await page.evaluate((name) => [...document.querySelectorAll('#menu .pane button.cat')].find(
        (row) => row.querySelector('.nm')?.textContent === name)?.scrollIntoView({ block: 'center' }),
      widest[0].name);
      await page.waitForTimeout(400);
    }
    await page.screenshot({ path: OUT + '/n66-sell-' + (process.env.NOPICS ? 'off-' : '') + count
      + '-' + label + '.png' });
    await context.close();
  }
}
console.log('page errors', errors.length);
await browser.close();
server.stop();
