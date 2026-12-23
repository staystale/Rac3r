// codriverpics.mjs - THE CO-DRIVER'S MENUS, PHOTOGRAPHED (?codriverreact=1): the pause menu on Sweaty Lamb
// (the sound row), the CO-DRIVER screen opened from the pause menu, and from SETTINGS in the main
// menu, at both phone sizes. Pictures go to shots/look/codriver-*.png. node tools/codriverpics.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
fs.mkdirSync('shots/look', { recursive: true });
const press = (page, pattern) => page.evaluate((source) => {
  const button = [...document.querySelectorAll('#menu button')].find((el) => new RegExp(source).test(el.textContent));
  if (button) button.click();
  return !!button;
}, pattern);
try {
  for (const [width, height, tag] of [[844, 390, 'land'], [390, 844, 'port']]) {
    const open = async () => {
      const made = await (await browser.newContext({ viewport: { width, height }, isMobile: true,
        hasTouch: true })).newPage();
      made.on('pageerror', (err) => errors.push(String(err)));
      return made;
    };
    let page = await open();
    const url = `${srv.url}/?touch=1&guide=0&menu=1&level=lab&codriverreact=1&loadscreen=0`;
    await page.goto(url);
    await page.waitForFunction('window.__game', null, { timeout: 120000 });
    await page.waitForSelector('#menu button', { timeout: 120000 });
    await page.waitForTimeout(1500);
    // the main menu's SETTINGS, then CO-DRIVER
    console.log(tag, 'main SETTINGS', await press(page, '^SETTINGS'));
    await page.waitForTimeout(900);
    console.log(tag, 'CO-DRIVER (settings)', await press(page, '^CO-DRIVER'));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/look/codriver-settings-${tag}.png` });
    // the pause menu on Sweaty Lamb (a fresh page: the first one's game is spent)
    await page.context().close();
    page = await open();
    await page.goto(url);
    await page.waitForFunction('window.__game', null, { timeout: 120000 });
    await page.waitForSelector('#menu button', { timeout: 120000 });
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.__game.launch('sweaty-lamb', 'rally-4x4', {}));
    await page.waitForTimeout(4000);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/look/codriver-pause-${tag}.png` });
    console.log(tag, 'CO-DRIVER (pause)', await press(page, '^CO-DRIVER'));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/look/codriver-screen-pause-${tag}.png` });
    await press(page, '^MUTE');
    await press(page, '^EARLY');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/look/codriver-screen-set-${tag}.png` });
    const kept = await page.evaluate(() => localStorage.getItem('rac3r.codriver'));
    console.log(tag, 'remembered:', kept);
    // the gain every clip plays with at some slider places (dB; 50 % is the level as it was)
    console.log(tag, 'gain dB at 0 / 25 / 50 / 75 / 100 %:', await page.evaluate(async () => {
      const mod = await import('/src/core/codriver.ts');
      return [0, 0.25, 0.5, 0.75, 1].map((vol) => {
        mod.setCoDriverVolume(vol);
        return +mod.coDriverGainDb().toFixed(2);
      });
    }));
    await page.context().close();
  }
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
} finally {
  await browser.close();
  srv.stop();
}
