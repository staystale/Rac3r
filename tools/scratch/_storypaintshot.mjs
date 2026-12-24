// _storypaintshot.mjs - ?storypaint: the same car in Test mode (red, Test stickers) and in Story
// (its own blue, no stickers) at 844x390. node tools/scratch/_storypaintshot.mjs [OUT] -> OUT/*.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/storypaint';
mkdirSync(OUT, { recursive: true });
const CAR = 'hatch-rwd';
const TEST_PAINT = { paint: '#d62a2a', trim: '#f2f2f2', third: '#d62a2a', rims: '', spokes: '' };
const STORY_PAINT = { paint: '#2a6fd6', trim: '#101010', third: '#2a6fd6', rims: '', spokes: '' };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await context.addInitScript(([testPaint, storyPaint, carId]) => {
  if (sessionStorage.getItem('seeded')) return;
  sessionStorage.setItem('seeded', '1');
  localStorage.setItem('carsim.profile.v1', JSON.stringify({ active: carId, lastLevel: 'lab',
    livery: { [carId]: { ...testPaint, stickers: { doorL: 'SPONSOR', doorR: 'SPONSOR' } } } }));
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: {
    v: 1, diff: 'game', money: 20000, rep: 4, licences: [], done: ['tc1', 'tc2'], tried: true,
    started: true, rack: [], owned: [{ id: 'c1', carId, condition: 'good', paint: storyPaint,
      levels: {} }] } }));
}, [TEST_PAINT, STORY_PAINT, CAR]);
const open = async (query) => {
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&night=0${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  await page.waitForTimeout(2500);
  return page;
};
// the Test car: a real sticker brand id, then a drive
let page = await open('');
await page.evaluate(async (carId) => {
  const brand = (await import('/src/stickers.ts')).wearableBrands()[0].id;
  const raw = JSON.parse(localStorage.getItem('carsim.profile.v1'));
  raw.livery[carId].stickers = { doorL: brand, doorR: brand };
  localStorage.setItem('carsim.profile.v1', JSON.stringify(raw));
  window.__game.launch('highway', carId, { ai: 0, laps: 0, traffic: 0, livery: raw.livery[carId] });
}, CAR);
await page.waitForTimeout(3000);
await page.touchscreen.tap(400, 200);
await page.waitForTimeout(4000);
await page.screenshot({ path: `${OUT}/test.png` });
console.log('test mode shot');
await page.close();
// the Story car at home
const base = '&story=1&storyhub=1&storybank=1&storymoney=1&storypaint=1&menu=1&hubcar=' + CAR;
page = await open(base);
await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
  + "&& document.querySelector('.hmenu')", null, { timeout: 240000 });
await page.waitForTimeout(3500);
await page.screenshot({ path: `${OUT}/story-hub.png` });
const dressed = await page.evaluate(() => ({ paint: window.__game.car.spec.paint,
  trim: window.__game.car.spec.trim, stickers: window.__game.car.spec.stickers }));
console.log('story hub car', JSON.stringify(dressed));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(0);
