// _spot.mjs: screenshot of a stage spot: QUERY="&turini=1" LV=turini X=-93 Y=-712 H=-2.84 OUT=file.png
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const ctx = await browser.newContext({ viewport: { width: Number(process.env.W || 844), height: Number(process.env.HT || 390) }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0${process.env.QUERY}&noaudio=1&level=${process.env.LV}&car=rally-4x4&ai=0`);
  await page.touchscreen.tap(Number(process.env.W || 844) / 2, Number(process.env.HT || 390) / 2);
  await page.waitForTimeout(2500);
  await page.evaluate(([x, y, h]) => { const c = window.__game.car; c.x = x; c.y = y; c.vx = 0; c.vy = 0; c.heading = h; }, [Number(process.env.X), Number(process.env.Y), Number(process.env.H || 0)]);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: process.env.OUT });
} finally { await browser.close(); srv.stop(); }
