// _homeclock.mjs - ?homeclock: on the Story home the game clock moves 24 game seconds per second
// of SIM time (1 game minute per 2.5 s) and stands still on the main menu. The sim time is the
// physics steps the loop ran (a slow machine runs fewer than real time, in a race too).
// node tools/scratch/_homeclock.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 15,
  licences: [], owned: [], done: ['tc1'], tried: true, started: true } };
const STEP_SECONDS = 1 / 120, GAME_PER_SIM = 24, WINDOW_MS = 40000;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;

/**
 * Loads a page, goes to the screen, and counts the sim steps and the clock over a stretch.
 * @param label what is measured
 * @param query the link's switches
 * @param story true to seed a Story save and enter the home
 * @param expectMoving true when the clock must move by 24 per sim second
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
  if (story) {
    await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  }
  await page.waitForTimeout(8000);
  const result = await page.evaluate(async (windowMs) => {
    const clock = (await import('/src/world/clock.ts')).CLOCK;
    const first = clock.globalS;
    let steps = 0;
    const began = performance.now();
    await new Promise((resolve) => {
      const tick = () => {
        steps += window.__game.stepsLastFrame || 0;
        if (performance.now() - began < windowMs) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    return { moved: clock.globalS - first, steps, fps: window.__game.fps };
  }, WINDOW_MS);
  const expected = result.steps * STEP_SECONDS * GAME_PER_SIM;
  const ratio = result.moved / (expected || 1);
  const ok = expectMoving ? result.moved > 0 && Math.abs(ratio - 1) < 0.05 : result.moved === 0;
  console.log(`${label}: moved ${result.moved.toFixed(0)} game s in ${WINDOW_MS / 1000} real s; `
    + `${result.steps} sim steps = ${(result.steps * STEP_SECONDS).toFixed(1)} sim s, so `
    + `${expected.toFixed(0)} expected; ${(result.moved / (WINDOW_MS / 1000)).toFixed(1)} per real `
    + `s (24 = 1 game minute per 2.5 s); fps ${result.fps && result.fps.toFixed(0)} `
    + `${ok ? 'OK' : 'WRONG'} errors: ${errors.length}`);
  if (!ok || errors.length) bad++;
  await context.close();
}

await measure('home, switch on', '&story=1&storyhub=1&homeclock=1&hubcar=hatch-rwd', true, true);
await measure('home, switch off', '&story=1&storyhub=1&hubcar=hatch-rwd', true, false);
await measure('main menu, switch on', '&homeclock=1', false, false);
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
