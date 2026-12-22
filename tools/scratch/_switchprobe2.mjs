// _switchprobe2.mjs - where a level change's time goes (the fly investigation, 12-22): in the real
// game, from the main menu race,
//   1 building six menu tracks cold (buildLevel), one at a time;
//   2 the home's switch split in its two halves (enterLevel: made current; settleLevel: the race
//     reset) and the frames after;
//   3 the real STORY tap with the loading screen on: its stages' own timings (localStorage
//     rac3r.loadms, game/loading.ts) and how long from the tap to the home menu.
// node tools/scratch/_switchprobe2.mjs [throttle] (default 1) [WxH] (default 440x746)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const RATE = Number(process.argv[2] || 1);
const [WIDTH, HEIGHT] = (process.argv[3] || '440x746').split('x').map(Number);
const TRACKS = ['spa', 'moanaco', 'brands-snatch', 'pembreezyrx', 'sillystone', 'monza'];
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/**
 * Opens the game on its main menu.
 * @param loadScreen whether the loading screen is on
 * @returns the page and its context
 */
async function open(loadScreen) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(`${server.url}/?touch=1&menu=1&story=1&storyhub=1&night=0`
    + (loadScreen ? '' : '&loadscreen=0'), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.menu && window.__game.level', null,
    { timeout: 120000 });
  await page.waitForTimeout(4000);
  if (RATE > 1) {
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  }
  return { page, context };
}

try {
  // 1 and 2: no loading screen, straight calls
  let { page, context } = await open(false);
  const direct = await page.evaluate(async (tracks) => {
    const levels = (await import('/src/world/levels/index.ts')).LEVELS;
    const { buildLevel } = await import('/src/world/load.ts');
    const { enterLevel, settleLevel } = await import('/src/game/controls.ts');
    const timed = (work) => {
      const begin = performance.now();
      work();
      return Math.round(performance.now() - begin);
    };
    const builds = {};
    for (const id of tracks) {
      const level = levels.find((one) => one.id === id);
      if (!level) builds[id] = 'missing';
      else if (!level._build) builds[id] = 'built at start';
      else builds[id] = timed(() => buildLevel(level));
    }
    const menuLevel = window.__game.level.id;
    const enterMs = timed(() => enterLevel('storyhub'));
    const settleMs = timed(() => settleLevel());
    const gaps = await new Promise((done) => {
      const list = [];
      let last = 0, start = 0;
      const tick = (now) => {
        start = start || now;
        if (last) list.push(Math.round(now - last));
        last = now;
        if (now - start < 2500) requestAnimationFrame(tick);
        else done(list);
      };
      requestAnimationFrame(tick);
    });
    return { menuLevel, builds, homeEnterMs: enterMs, homeSettleMs: settleMs,
      homeFramesAfter: gaps.slice(0, 12).join(' ') + (gaps.length > 12 ? ' ...' : '') };
  }, TRACKS);
  console.log(`x${RATE} direct: ${JSON.stringify(direct)}`);
  await context.close();
  // 3: the real STORY tap with the loading screen
  ({ page, context } = await open(true));
  await page.evaluate(() => {
    localStorage.removeItem('rac3r.loadms');
    window.__tapAt = performance.now();
  });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  const real = await page.evaluate(() => ({ tapToHomeMs: Math.round(performance.now()
    - window.__tapAt), stages: JSON.parse(localStorage.getItem('rac3r.loadms') || '{}') }));
  console.log(`x${RATE} STORY tap: ${JSON.stringify(real)}`);
  await context.close();
} finally {
  console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
  await browser.close();
  server.stop();
}
process.exit(0);
