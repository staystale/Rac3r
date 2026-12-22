// _switchprobe.mjs - THE PREBUILT-LEVEL QUESTION (owner 12-22: build the next fly's levels in the
// loading bars, so the fly never waits): in the real game, from the main menu race, it times
//   1 building the home (storyhub) cold - what a load bar would carry;
//   2 switching to the home once it is built (enterLevel + settleLevel) and the frames after;
//   3 switching back to the menu track (built) and the frames after;
//   4 the same three for the highway (its countryside) and its frames flown over at the fly's
//     height (the camera lifted to zoom 0.1 and moving at the fly's cruise).
// node tools/scratch/_switchprobe.mjs [throttle,...] (default 1,4) [WxH] (default 440x746)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const RATES = (process.argv[2] || '1,4').split(',').map(Number);
const [WIDTH, HEIGHT] = (process.argv[3] || '440x746').split('x').map(Number);
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/**
 * The page's own probe: every time and frame summary, in the page (one call, no round trips).
 * @returns the results
 */
function probeInPage() {
  return (async () => {
    const levels = (await import('/src/world/levels/index.ts')).LEVELS;
    const { buildLevel } = await import('/src/world/load.ts');
    const { enterLevel, settleLevel } = await import('/src/game/controls.ts');
    const renderer = window.__game.renderer;
    const summary = (gaps) => {
      const sorted = [...gaps].sort((a, b) => a - b);
      return { frames: gaps.length, median: Math.round(sorted[sorted.length >> 1] ?? 0),
        worst: Math.round(sorted[sorted.length - 1] ?? 0), over50: gaps.filter((g) => g > 50).length };
    };
    // frames for a while, each frame running `each` first (the fly's camera move)
    const frames = (ms, each = () => {}) => new Promise((done) => {
      const gaps = [];
      let last = 0, start = 0;
      const tick = (now) => {
        start = start || now;
        if (last) gaps.push(now - last);
        last = now;
        each(now - start);
        if (now - start < ms) requestAnimationFrame(tick);
        else done(summary(gaps));
      };
      requestAnimationFrame(tick);
    });
    const timed = (work) => {
      const begin = performance.now();
      work();
      return Math.round(performance.now() - begin);
    };
    const flyOver = (ms) => frames(ms, (elapsed) => renderer.setLift({ x: 0,
      y: -elapsed / 1000 * 280, zoom: 0.1 }));
    const out = { menuLevel: window.__game.level.id };
    out.menuIdle = await frames(2000);
    out.menuFly = await flyOver(2500);
    renderer.setLift(null);
    const home = levels.find((one) => one.id === 'storyhub');
    out.homeBuildCold = timed(() => buildLevel(home));
    out.homeSwitchBuilt = timed(() => { enterLevel('storyhub'); settleLevel(); });
    out.homeAfter = await frames(2500);
    out.backSwitchBuilt = timed(() => { enterLevel(out.menuLevel); settleLevel(); });
    out.backAfter = await frames(2500);
    const highway = levels.find((one) => one.endless);
    out.highwayId = highway?.id;
    if (highway) {
      out.highwayBuildCold = timed(() => buildLevel(highway));
      out.highwaySwitchBuilt = timed(() => { enterLevel(highway.id); settleLevel(); });
      out.highwayAfter = await frames(2000);
      out.highwayFly = await flyOver(4000);
      renderer.setLift(null);
    }
    return out;
  })();
}

try {
  for (const rate of RATES) {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
      isMobile: true, hasTouch: true });
    await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
      JSON.stringify(store)), STORE);
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(`x${rate}: ${err.message}`));
    await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&story=1&storyhub=1&night=0`,
      { timeout: 120000 });
    await page.waitForFunction('window.__game && window.__game.menu && window.__game.level', null,
      { timeout: 120000 });
    await page.waitForTimeout(4000);
    if (rate > 1) {
      const client = await context.newCDPSession(page);
      await client.send('Emulation.setCPUThrottlingRate', { rate });
    }
    const result = await page.evaluate(probeInPage);
    console.log(`x${rate} ${WIDTH}x${HEIGHT}: ${JSON.stringify(result)}`);
    await context.close();
  }
} finally {
  console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
  await browser.close();
  server.stop();
}
process.exit(0);
