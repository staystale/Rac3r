// _loadtipshots.mjs - THE LOADING SCREEN WITH A TIP, at 844x390 and 390x844: screenshots of the
// START screen, of the MENU screen (?loadall: leaving a race), and of the RESTART screen; and the
// text overlap check - every tip in LOAD_TIPS set in turn, then the pane's pieces (LOADING, name,
// bar, tip) must lie inside the pane, inside the screen, and not touch each other.
// CHECK_PORT=8188 node tools/scratch/_loadtipshots.mjs <output folder>   (scratch)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { LOAD_TIPS } from '../../src/menu/loadtips.ts';
const out = process.argv[2];
const server = await startServer();
const browser = await launchBrowser();
let bad = 0;
/**
 * The overlap check over every tip, on the screen as it is now.
 * @param page the page
 * @param size the label
 */
async function overlapCheck(page, size) {
  const result = await page.evaluate((tips) => {
    const root = document.getElementById('loadscreen');
    const pane = root.querySelector('.pane'), tip = root.querySelector('.tip');
    const parts = ['.what', '.name', '.well', '.tip'].map((sel) => root.querySelector(sel));
    const problems = [];
    let tallest = 0;
    for (const text of tips) {
      tip.textContent = text;
      const box = pane.getBoundingClientRect();
      tallest = Math.max(tallest, box.height);
      const rects = parts.map((part) => part.getBoundingClientRect());
      if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight)
        problems.push('pane off screen: ' + text);
      rects.forEach((rect, i) => {
        if (rect.left < box.left || rect.right > box.right || rect.top < box.top
          || rect.bottom > box.bottom) problems.push('outside pane ' + i + ': ' + text);
        if (i && rect.top < rects[i - 1].bottom - 0.5) problems.push('overlap ' + i + ': ' + text);
        if (rect.width < parts[i].scrollWidth - 1) problems.push('clipped ' + i + ': ' + text);
      });
    }
    return { problems, tallest };
  }, LOAD_TIPS);
  console.log(`${size}: ${LOAD_TIPS.length} tips, tallest pane ${result.tallest.toFixed(0)} px, `
    + `problems ${result.problems.length}`);
  for (const line of result.problems.slice(0, 8)) console.log('  ' + line);
  bad += result.problems.length;
}
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const size = `${W}x${H}`;
    const context = await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&noaudio=1&menu=1&loadall=1&loadtips=1`);
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.__game.launch('thruston', window.__game.car.spec.id,
      { ai: 3 }));
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${out}/start-${size}.png` });
    await overlapCheck(page, size);
    await page.waitForFunction('window.__game.raceHeld === false', null, { polling: 100,
      timeout: 40000 });
    await page.waitForTimeout(800);
    await page.evaluate(() => window.__game.restart());
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${out}/restart-${size}.png` });
    await page.waitForFunction('window.__game.raceHeld === false', null, { polling: 100,
      timeout: 40000 });
    await page.waitForTimeout(800);
    // the way back to the menu: the pause menu's MAIN MENU (the menu race's level is random: a
    // try or two until another level than the one left)
    for (let tries = 0; tries < 4; tries++) {
      const button = page.locator('#menu button', { hasText: 'MAIN MENU' }).first();
      for (let key = 0; key < 4 && !(await button.isVisible()); key++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(700);
      }
      await button.click();
      await page.waitForTimeout(200);
      const shown = await page.evaluate(() => {
        const screen = document.getElementById('loadscreen');
        return !!screen && screen.className === '';
      });
      if (shown) {
        await page.screenshot({ path: `${out}/menu-${size}.png` });
        break;
      }
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.__game.launch('thruston', window.__game.car.spec.id,
        { ai: 3 }));
      await page.waitForFunction('window.__game.raceHeld === false', null, { polling: 100,
        timeout: 40000 });
      await page.waitForTimeout(800);
    }
    console.log(`${size} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
    bad += errors.length;
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(bad ? 1 : 0);
