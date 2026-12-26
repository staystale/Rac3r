// _leaverace.mjs - PC browser: a grass round started from a half-done series, the pause menu's HOME and
// MAIN MENU ask first; KEEP RACING stays in it, LEAVE goes; no race number picked: one is dealt; laps.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./leaverace/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 500000);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'realish', money: 900, rep: 45, licences: ['driving', 'advanced', 'ards'],
  owned: [{ id: 'c1', carId: 'pollo-6r', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
  events: { 'mud-monday': { season: 1, paid: true, dealt: 30, places: [3], pts: [12], best: [3],
    bonus: false, rv: Array(14).fill(10) } } };
const context = await browser.newContext({ viewport: { width: 390, height: 660 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
await context.addInitScript((arg) => localStorage.setItem('carsim.story.v1',
  JSON.stringify({ v: 1, backedOut: true, save: arg })), save);
const page = await context.newPage(), errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
await page.goto(`${server.url}/?menu=1&loadscreen=0${extraQuery()}`);
const words = () => page.evaluate(() => [...document.querySelectorAll('#menu button, #menu h2, #menu .mcard .sub')]
  .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
async function tap(text, ms = 1500) {
  await page.waitForFunction((want) => [...document.querySelectorAll('#menu button')].some((el) =>
    el.offsetParent && el.innerText.replace(/\s+/g, ' ').toUpperCase().includes(want)), text, { timeout: 90000 });
  await page.waitForTimeout(700);
  await page.evaluate((want) => [...document.querySelectorAll('#menu button')].filter((el) => el.offsetParent
    && el.innerText.replace(/\s+/g, ' ').toUpperCase().includes(want)).pop().click(), text);
  await page.waitForTimeout(ms);
}
await tap('STORY', 5000);
console.log('OPENS ON', (await words()).slice(0, 300));
await tap('START ROUND 2', 12000);
const state = () => page.evaluate(() => { const game = window.__game; return { num: game.car.spec.num,
  laps: game.flow?.laps, aiSame: game.ai.filter((each) => each.car.spec.num === game.car.spec.num).length,
  ai: game.ai.length, dealt: JSON.stringify(window.__game.menu?.profile?.dealtNum) }; });
console.log('IN THE RACE', JSON.stringify(await state()));
await page.screenshot({ path: OUT + 'race.png' });
const pause = () => page.keyboard.press('Escape').then(() => page.waitForTimeout(1200));
await pause();
if (!/PAUSED/.test(await words())) { await page.keyboard.press('p'); await page.waitForTimeout(1200); }
console.log('PAUSE', (await words()).slice(0, 260));
await tap('HOME', 1200);
console.log('HOME ASKS', (await words()).slice(-260));
await page.screenshot({ path: OUT + 'ask.png' });
await page.setViewportSize({ width: 844, height: 340 }); await page.waitForTimeout(600);
await page.screenshot({ path: OUT + 'ask-wide.png' });
await page.setViewportSize({ width: 390, height: 660 }); await page.waitForTimeout(600);
await tap('KEEP RACING', 800);
console.log('STAYED', (await words()).slice(0, 120));
await tap('MAIN MENU', 1200);
console.log('MAIN MENU ASKS', (await words()).slice(-200));
await tap('LEAVE', 5000);
console.log('LEFT', (await words()).slice(0, 200));
await tap('STORY', 5000);
console.log('SERIES KEPT', (await words()).slice(0, 300));
console.log('ERRORS', errors.length, errors.join(' | '));
await browser.close(); server.stop?.(); process.exit(errors.length ? 1 : 0);
