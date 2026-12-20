// fg-shots.mjs - pictures of the loading screen and the fly-in (worker FG, ?loadall): a launch, one
// shot while the screen is up, then back-to-back shots from the fade to some seconds after, each
// named with its ms from the fade. LEVEL= W= H= QUERY="tracks=1,linevary=1" TAG=off DIR=... SHOTS=14
import { startServer, launchBrowser } from '../lib/browser.mjs';

const env = process.env;
const LEVEL = env.LEVEL || 'sweaty-lamb', WIDTH = +(env.W || 844), HEIGHT = +(env.H || 390);
const QUERY = env.QUERY ? '&' + env.QUERY.replace(/,/g, '&') : '', TAG = env.TAG || 'off';
const DIR = env.DIR || '.', COUNT = +(env.SHOTS || 14), RATE = +(env.CPU || 1);
const server = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0${QUERY}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 180000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  const cdp = await ctx.newCDPSession(page);
  if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.evaluate((level) => window.__game.launch(level, 'hatch-rwd', { ai: 8, diff: 2 }), LEVEL);
  const name = `${DIR}/${LEVEL}-${WIDTH}x${HEIGHT}-${TAG}`;
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${name}-screen.png` });
  await page.waitForFunction(() => {
    const el = document.getElementById('loadscreen');
    return el && el.className === 'fading';
  }, null, { timeout: 240000, polling: 10 });
  const t0 = Date.now();
  for (let shot = 0; shot < COUNT; shot++) {
    await page.screenshot({ path: `${name}-fly${String(shot).padStart(2, '0')}-${Date.now() - t0}ms.png` });
  }
} finally {
  await browser?.close();
  server.stop();
}
process.exit(0);
