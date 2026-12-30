// _n63heap.mjs - WHAT THE PAGE ALLOCATES on the Carstle's track lap with 250 and with 0 cars at home
// (?homegarage): the allocation sampling profile (CDP HeapProfiler.startSampling, collected objects
// included) over the lap, the total and the top five places. node tools/scratch/_n63heap.mjs [c] [seconds 20]
import { mkdirSync } from 'node:fs';
import os from 'node:os';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const KEY = process.argv[2] || "c";
const SECONDS = Number(process.argv[3] || 20);
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
if (process.env.PICS) mkdirSync(process.env.PICS, { recursive: true });
const storeOf = (count, key) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: key, cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: Math.max(1, count) }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [], all = [];
for (const count of [250, 0]) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1', JSON.stringify(store)),
    storeOf(count, KEY));
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (err) => errors.push(`${count}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&homebuy=1&carstle=1&owncards=1&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0'
    + '&flylive=1&flyfields=1&noaudio=1&guide=0&autopilot=1&night=0');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /THE CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)", null,
    { timeout: 180000 });
  await page.waitForTimeout(3000);
  const session = await context.newCDPSession(page);
  await session.send('HeapProfiler.enable');
  await session.send('HeapProfiler.startSampling', { samplingInterval: 512,
    includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await page.waitForTimeout(SECONDS * 1000);
  const { profile } = await session.send('HeapProfiler.stopSampling');
  const places = new Map();
  let total = 0;
  const walk = (node) => {
    const frame = node.callFrame;
    const key = frame.functionName + ' ' + frame.url.split('/').slice(-2).join('/') + ':' + (frame.lineNumber + 1);
    places.set(key, (places.get(key) || 0) + node.selfSize);
    total += node.selfSize;
    node.children.forEach(walk);
  };
  walk(profile.head);
  console.log('cars=' + count + ': sampled allocation ' + (total / 1048576).toFixed(1) + ' MB in ' + SECONDS
    + ' s; top five:');
  [...places].sort((one, two) => two[1] - one[1]).slice(0, 5).forEach(([place, bytes]) =>
    console.log('  ' + (bytes / 1048576).toFixed(2) + ' MB  ' + place));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
