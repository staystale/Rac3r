// _soundscreen.mjs - the SOUND screen (volumes and voices) from SETTINGS at a phone's sizes.
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
fs.mkdirSync('tools/scratch/playtest', { recursive: true });
for (const [width, height, tag] of [[390, 660, 'tall'], [844, 340, 'wide']]) {
  const page = await (await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=1&level=lab&codriverreact=1&instructor=1`
    + '&loadscreen=0');
  await page.waitForSelector('#menu button', { timeout: 400000 });
  await page.waitForTimeout(1500);
  const press = (word) => page.evaluate((text) => [...document.querySelectorAll('#menu button')]
    .find((one) => one.textContent.startsWith(text))?.click(), word);
  await press('SETTINGS');
  await page.waitForTimeout(700);
  for (let tries = 0; tries < 20 && !(await page.locator('#menu input[type=range]').count());
    tries++) {
    await page.waitForTimeout(700);
    await press('SOUND');
  }
  await page.waitForTimeout(700);
  await page.screenshot({ path: `tools/scratch/playtest/sound-${tag}.png`, timeout: 200000 });
  const sliders = page.locator('#menu input[type=range]');
  await sliders.nth(5).fill('30');
  console.log(tag, 'sliders', await sliders.count(), 'saved', await page.evaluate(() =>
    localStorage.getItem('rac3r.codriver')));
}
await browser.close();
await server.stop?.();
process.exit(0);
