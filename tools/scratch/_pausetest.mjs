import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage();
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=1&dakar=1&noaudio=1`);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__game.launch('dakar-1', 'rally-4x4', { ai: 2 }));
  await page.waitForTimeout(3000);
  await page.touchscreen.tap(400, 195);
  await page.waitForTimeout(1500);
  console.log('mode', await page.evaluate(() => document.getElementById('menu') ? document.getElementById('menu').className + '|' + document.getElementById('menu').innerHTML.slice(0, 80) : 'no #menu'));
  for (const key of ['Escape', 'p']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(700);
    const texts = await page.evaluate(() => [...document.querySelectorAll('button, .btn, [role=button]')].map((el) => el.textContent.trim()).filter(Boolean).slice(0, 14));
    console.log(key, JSON.stringify(texts));
  }
  await page.screenshot({ path: 'tools/scratch/dakar/pausetest.png' });
} finally { await browser.close(); srv.stop(); }
