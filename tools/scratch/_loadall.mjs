// _loadall.mjs - EVERY SLOW SWITCH in the live game at phone size (844 x 390): for each place the
// game swaps a big thing (leave a race by the pause menu's MAIN MENU or TRACK SELECT; START;
// RESTART): the ms from the press to the first frame drawn after it, to the first usable frame
// (the menu or the race shown, no loading screen up), the longest gap between frames, and over
// the WINDOW_MS after the press the frozen ms (the sum of the gaps over 100 ms) and when the last
// such freeze ended (a new level's first drawn frames cost most, after the menu is shown).
// CHECK_PORT=8188 node tools/scratch/_loadall.mjs [levels a,b,..] [runs]
// env: QUERY="&loadall=1"  CPU=4 (the phone's slowness)  HOW="MAIN MENU,START"
//      RND=0.25,0.5 (run n makes the menu race's random picks that number: its level)
// (scratch; hold a browser slot "timing": nothing else may run)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const levels = (process.argv[2] || 'thruston,moanaco,highway,stage-sahara-sandpants').split(',');
const runs = +(process.argv[3] || 2);
const query = process.env.QUERY || '';
const CPU = +(process.env.CPU || 1);
const HOWS = (process.env.HOW || 'MAIN MENU,TRACK SELECT,START,RESTART').split(',');
const RNDS = (process.env.RND || '').split(',').filter(Boolean).map(Number);
const WINDOW_MS = 9000;
const server = await startServer();
const browser = await launchBrowser();

// page side: a frame logger; the press time is taken by the capture click or by the call itself
const LOGGER = () => {
  window.__fr = []; window.__press = 0; window.__usable = 0; window.__arm = false;
  window.__ready = () => false;
  const tick = (now) => {
    window.__fr.push(now);
    if (window.__press && !window.__usable && now > window.__press && window.__ready())
      window.__usable = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  document.addEventListener('click', () => {
    if (window.__arm) window.__press = performance.now();
  }, true);
};
const SCREEN_UP = `(() => { const s = document.getElementById('loadscreen');
  return !!s && !/fading|gone/.test(s.className); })()`;
const SHOWN = `[...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent)`;
const READY_MENU = `() => !${SCREEN_UP} && ${SHOWN}.length > 0
  && !${SHOWN}.some((b) => /RESUME/.test(b.textContent))`;
const READY_RACE = `() => !${SCREEN_UP} && window.__game.raceHeld === false`;
const ready = (page, src) => page.evaluate((code) => {
  window.__ready = (0, eval)('(' + code + ')');
}, src);
/**
 * Summarises the frames after the press.
 * @param page the page
 * @returns the ms to the first frame and to the usable one, the longest gap, the frozen ms and
 *   when the last freeze ended
 */
const summary = (page) => page.evaluate((windowMs) => {
  const frames = window.__fr, press = window.__press;
  const after = frames.filter((t) => t > press && t <= press + windowMs);
  let worst = 0, frozen = 0, settled = 0, last = frames.filter((t) => t <= press).at(-1) ?? press;
  for (const t of after) {
    const gap = t - last;
    worst = Math.max(worst, gap);
    if (gap > 100) {
      frozen += gap;
      settled = t - press;
    }
    last = t;
  }
  return { first: after[0] - press, usable: window.__usable ? window.__usable - press : -1, worst,
    frozen, settled };
}, WINDOW_MS);
const usable = (page) => page.waitForFunction('window.__usable', null, { polling: 100,
  timeout: 40000 });
/**
 * Leaves the race by a pause menu button.
 * @param page the page
 * @param how the button's label
 * @param run the run number (picks the RND value)
 * @returns false when the pause menu never opened
 */
let blockedMs = 0;
async function pressPause(page, how, run) {
  const button = page.locator('#menu button', { hasText: how }).first();
  for (let tries = 0; tries < 4 && !(await button.isVisible()); tries++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);
  }
  try {
    await button.waitFor({ state: 'visible', timeout: 3000 });
  } catch {
    return false;
  }
  if (RNDS.length) await page.evaluate((num) => { Math.random = () => num; },
    RNDS[run % RNDS.length]);
  // (the press itself timed: the ms the page is blocked inside the click, whatever the frames say)
  blockedMs = await button.evaluate((element) => {
    window.__press = performance.now();
    element.click();
    return performance.now() - window.__press;
  });
  return true;
}
try {
  for (const level of levels) for (let run = 0; run < runs; run++) for (const how of HOWS) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 },
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&noaudio=1&menu=1${query}`);
    await page.waitForTimeout(2000);
    if (CPU > 1) {
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    }
    await page.evaluate(LOGGER);
    const launch = () => page.evaluate((lv) => {
      window.__press = performance.now();
      window.__game.launch(lv, window.__game.car.spec.id, { ai: 3 });
    }, level);
    if (how === 'START') {
      await ready(page, READY_RACE);
      await launch();
    } else {
      await launch();
      await page.waitForFunction('window.__game.raceHeld === false', null, { polling: 100,
        timeout: 40000 });
      await page.waitForTimeout(800);
      await page.evaluate(() => { window.__usable = 0; window.__press = 0; });
      if (how === 'RESTART') {
        await ready(page, READY_RACE);
        await page.evaluate(() => {
          window.__press = performance.now();
          window.__game.restart();
        });
      } else {
        await ready(page, READY_MENU);
        await page.evaluate(() => { window.__arm = true; });
        if (!(await pressPause(page, how, run))) {
          console.log(`${level} ${how}: the pause menu never opened, skipped`);
          await context.close();
          continue;
        }
      }
    }
    await usable(page).catch(() => errors.push('never usable'));
    await page.waitForTimeout(WINDOW_MS);
    const result = await summary(page);
    const target = await page.evaluate(async () => (await import('/src/world/state.ts')).LEVEL.id);
    console.log(`${level.padEnd(24)} ${how.padEnd(13)} -> ${target.padEnd(18)} `
      + `first frame ${result.first.toFixed(0)} ms, usable ${result.usable.toFixed(0)} ms, `
      + `longest gap ${result.worst.toFixed(0)} ms, frozen ${result.frozen.toFixed(0)} ms, `
      + `last freeze ends ${result.settled.toFixed(0)} ms, `
      + `blocked in the press ${blockedMs.toFixed(0)} ms`
      + (errors.length ? ' ERRORS ' + errors.join('|') : ''));
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
