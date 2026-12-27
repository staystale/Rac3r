// _linkards.mjs - the phone link exactly as sent (RAC3R_QUERY only) with a save code's file: from
// home by real taps to the first ARDS leg's START; the lent car's tyres and heat, the traffic and
// the goal card read off the running game, after START, a RESTART and a RETRY.
// SAVE_FILE=... RAC3R_QUERY=... node tools/scratch/_linkards.mjs    pictures: tools/scratch/linkwalk/
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { decodeSave } from '../../src/story/savecode.ts';
const OUT = new URL('./linkwalk/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const { save } = decodeSave(readFileSync(process.env.SAVE_FILE, 'utf8').trim());
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true });
await context.addInitScript((arg) => {
  if (!localStorage.getItem('carsim.story.v1')) localStorage.setItem('carsim.story.v1',
    JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.guideSeen', '1');   // (HOW TO PLAY seen long ago)
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
}, save);
const page = await context.newPage();
let errors = 0;
page.on('pageerror', (err) => { errors += 1; console.log('PAGE ERROR', String(err)); });
// (no loading page and not the one-file build: that keeps the game's state to itself)
await page.goto(`${server.url}/?menu=1&loadscreen=0&bundle=0&flyfields=0&flylive=0&flysharp=0${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
// TAP TO START, as a player does: until then the title covers the game and holds everything
await page.locator('#bootbar button').click({ timeout: 400000 });
await page.waitForFunction(() => document.getElementById('bootbar')?.className === 'gone', null, { timeout: 120000 });
console.log('title page tapped away');
await page.waitForTimeout(1500);
const tap = async (words, wait = 1500) => {
  await page.locator('#menu button:visible', { hasText: words }).first()
    .dispatchEvent('click', {}, { timeout: 400000 });
  console.log('tapped', String(words));
  await page.waitForTimeout(wait);
};
const state = (tag) => page.evaluate(async (name) => {
  const { shared, game } = await import('/src/game/state.ts');
  const eng = await import('/src/missions/engine.ts'), car = game.car, guide = shared.guide;
  return `${name} | mode ${shared.mode} level ${shared.level?.id ?? ''} car ${car.spec.id} set `
    + `${car.spec.tyre?.id} heat ${(car.tyreT || []).map((temp) => temp.toFixed(0))} engine `
    + `${car.levels?.engine} | open track ${!!game.openTrack} traffic ${game.ai.length} | card `
    + `${guide.active ? guide.kind + ' ' + (guide.card + 1) + '/' + guide.count : 'none'} clock `
    + eng.missionSeconds().toFixed(1);
}, tag).then((line) => console.log(line));
const next = () => page.evaluate(async () => {
  const guide = (await import('/src/game/state.ts')).shared.guide, box = guide.last?.nextB;
  return guide.active && box ? { x: box.x + box.w / 2, y: box.y + box.h / 2 } : null;
});
async function cards(tag) {
  for (let tries = 0; tries < 90 && !await next(); tries++) await page.waitForTimeout(500);
  await state(tag + ', card up');
  await page.screenshot({ path: `${OUT}${tag}.png` });
  for (let taps = 0; taps < 8; taps++) {
    const box = await next();
    if (!box) break;
    await page.touchscreen.tap(box.x, box.y);
    await page.waitForTimeout(600);
  }
  await state(tag + ', card closed');
}
/** One mission: START, RESTART, RESET to its sheet, RETRY, then out and START once more. */
async function round(name, open) {
  await open();
  await cards(name + '-start');
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}${name}-lap.png` });
  await page.touchscreen.tap(47, 28);
  await cards(name + '-restart');
  await page.waitForTimeout(2000);
  await page.touchscreen.tap(115, 28);
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}${name}-reset.png` });
  await state(name + '-reset');
  const sheet = await page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
    .replace(/\s+/g, ' ').slice(0, 260));
  console.log('SHEET', sheet);
  if (/RETRY/.test(sheet)) {
    await tap(/RETRY/, 500);
    await cards(name + '-retry');
  }
}
const toLicences = async () => { await tap(/^EVENTS/); await tap(/^LICENCES/); };
// (the fly home is off here: slow on the PC, and the menus after it are the same)
await tap(/^STORY/, 8000);
console.log('home');
await toLicences();
if (process.env.ONLY !== 'lesson') {
  await round('ards', async () => { await tap(/ARDS/); await tap(/BRANDS/); await tap(/^START/, 3000); });
}
if (process.env.ONLY === 'lesson') {
  await round('lesson', async () => { await tap(/ADVANCED/); await tap(/SKID CONTROL/, 3000);
    if (await page.locator('#menu button:visible', { hasText: /^START/ }).count()) {
      await tap(/^START/, 3000);
    } });
}
console.log('page errors:', errors);
await browser.close(); server.stop(); process.exit(errors ? 1 : 0);
