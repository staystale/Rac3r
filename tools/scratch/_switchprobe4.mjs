// _switchprobe4.mjs - is a level change's first frame slow every time, or only the first time a
// level is drawn (the fly investigation, 12-22)? From the main menu race: menu -> home -> menu ->
// home -> highway -> home -> menu, each switch (enterLevel + settleLevel) timed, then its first
// three frames; three pages (three menu tracks).
// node tools/scratch/_switchprobe4.mjs [throttle] (default 1) [WxH] (default 440x746)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const RATE = Number(process.argv[2] || 1);
const [WIDTH, HEIGHT] = (process.argv[3] || '440x746').split('x').map(Number);
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

try {
  for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
      isMobile: true, hasTouch: true });
    await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
      JSON.stringify(store)), STORE);
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&story=1&storyhub=1&night=0`,
      { timeout: 120000 });
    await page.waitForFunction('window.__game && window.__game.menu && window.__game.level', null,
      { timeout: 120000 });
    await page.waitForTimeout(4000);
    if (RATE > 1) {
      const client = await context.newCDPSession(page);
      await client.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    }
    const rows = await page.evaluate(async () => {
      const levels = (await import('/src/world/levels/index.ts')).LEVELS;
      const { enterLevel, settleLevel } = await import('/src/game/controls.ts');
      const menu = window.__game.level.id, highway = levels.find((one) => one.endless).id;
      const route = ['storyhub', menu, 'storyhub', highway, 'storyhub', menu];
      const frames = (count) => new Promise((done) => {
        const gaps = [];
        let last = performance.now();
        const tick = (now) => {
          gaps.push(Math.round(now - last));
          last = now;
          if (gaps.length < count) requestAnimationFrame(tick);
          else done(gaps);
        };
        requestAnimationFrame(tick);
      });
      const out = [];
      for (const to of route) {
        const begin = performance.now();
        enterLevel(to);
        settleLevel();
        const switchMs = Math.round(performance.now() - begin);
        out.push(`${to}: switch ${switchMs} ms, frames ${(await frames(3)).join(' ')}`);
        await new Promise((done) => setTimeout(done, 2500));
      }
      return out;
    });
    console.log(`x${RATE} run ${run}:\n  ${rows.join('\n  ')}`);
    await context.close();
  }
} finally {
  console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
  await browser.close();
  server.stop();
}
process.exit(0);
