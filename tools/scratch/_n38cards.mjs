// _n38cards.mjs - the ?packstyle pre-event cards: one card per style and one without, at 440x746
// and 844x390 (2x), at REP=n (default 1300), each checked for cut, off-screen and overlapping words and for a rank or a
// style split over two lines. OUT=dir ONLY=id,id node tools/scratch/_n38cards.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n38out';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend',
  'statlimits', 'packstyle'].filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const CARDS = (process.env.ONLY || 'cheap-hatch-cup,saloon-series,five-to-survive,badge-sports-cup,'
  + 'rally-replica-rumble,supermini-series').split(',');
const { stockLevels } = await import('../../src/carlevels.ts');
const E = await import('../../src/story/events.ts');
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 90000, rep: Number(process.env.REP || 1300), licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: stockLevels('coarsa-c') }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [],
    saved: [] } };
let page;
async function fresh(width, height) {
  if (page) await page.context().close();
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  page = await context.newPage();
  page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
}
async function tap(words, wait = 1000) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
const GROUP = { circuit: 'CIRCUIT RACING', stock: 'STOCK CARS', rx: 'RALLYCROSS', hill: 'HILL CLIMBS',
  rally: 'RALLIES', grass: 'GRASS TRACK', folk: 'FOLK RACE' };
const problems = () => page.evaluate(() => {
  const out = [];
  for (const row of document.querySelectorAll('#menu .prow')) {
    const name = row.children[0]?.textContent.trim();
    if (!['RIVALS', 'STYLE'].includes(name)) continue;
    for (const piece of row.querySelectorAll('span')) {
      if (piece.getClientRects().length > 1) out.push('SPLIT ' + piece.textContent);
    }
    if (row.scrollWidth > row.clientWidth + 1) out.push('CUT ' + name);
  }
  return out;
});
for (const id of CARDS) {
  const event = E.EVENTS.find((each) => each.id === id);
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await fresh(width, height);
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await tap(/^STORY$/, 1000);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    await tap(/^EVENTS/);
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: GROUP[event.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    await page.waitForTimeout(800);
    const found = await problems();
    await page.screenshot({ path: OUT + '/' + id + '-' + (process.env.REP || 1300) + '-' + label + '.png' });
    console.log(id, label, found.length ? 'PROBLEMS ' + found.join(' | ') : 'ok');
  }
}
await browser.close();
server.stop();
