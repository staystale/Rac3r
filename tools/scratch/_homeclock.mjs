// _homeclock.mjs - ?homeclock: the game clock (saved every 10 s) moves at 24 game seconds per real
// second on the Story home and stands still on the main menu. node tools/scratch/_homeclock.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 15,
  licences: [], owned: [], done: ['tc1'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;

/** Reads the saved game clock, game seconds. */
const readClock = (page) => page.evaluate(() => Number(localStorage.getItem('carsim.clock.v1')));

/**
 * Loads a page, waits for the menu, then measures the saved clock over a stretch.
 * @param label what is measured
 * @param query the link's switches
 * @param story true to seed a Story save (the home)
 * @param expectMoving true when the clock must move
 */
async function measure(label, query, story, expectMoving) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  if (story) await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(8000);
  const first = await readClock(page);
  await page.waitForTimeout(40000);
  const second = await readClock(page);
  const moved = second - first;
  const perRealSecond = moved / 40;
  const ok = expectMoving ? perRealSecond > 18 && perRealSecond < 30 : moved === 0;
  console.log(`${label}: ${first} -> ${second} game s over 40 real s (${perRealSecond.toFixed(1)} `
    + `per s; 24 = 1 game minute per 2.5 s) ${ok ? 'OK' : 'WRONG'} errors: ${errors.length}`);
  if (!ok || errors.length) bad++;
  await context.close();
}

await measure('home, switch on', '&story=1&storyhub=1&homeclock=1&hubcar=hatch-rwd', true, true);
await measure('home, switch off', '&story=1&storyhub=1&hubcar=hatch-rwd', true, false);
await measure('main menu, switch on', '&homeclock=1', false, false);
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
