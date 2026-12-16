import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const click = (page, sel, text) => page.locator(sel, { hasText: text }).first().click({ force: true, timeout: 8000 });
for (const [W, H] of [[844, 390], [390, 844]]) {
  const jobs = {
    estonia: async (page) => { await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&level=estonia&estonia=1`); },
    testcentre: async (page) => { await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&level=testcentre`); },
    highwayCard: async (page) => {
      await page.goto(`${server.url}/?touch=1&guide=0&menu=1`);
      await page.waitForFunction('window.__game', null, { timeout: 30000 }); await page.waitForTimeout(4000);
      await click(page, 'button', 'TEST MODE'); await click(page, 'button.cat', 'ENDLESS ROADS');
      await page.waitForTimeout(1500);
      console.log(W, 'scenery cards:', (await page.locator('button.card').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ')).join(' | '));
      await click(page, 'button.card', 'DEAF VALLEY'); await page.waitForTimeout(1000);
      await page.locator('button.card').first().click({ force: true }); await page.waitForTimeout(1500);
      const launch = page.locator('button', { hasText: 'LAUNCH' }).first();
      if (await launch.count()) { await launch.click({ force: true }); await page.waitForTimeout(6000); }
      console.log(W, 'launched:', !!(await launch.count()));
    },
    tyreShop: async (page) => {
      await page.goto(`${server.url}/?touch=1&guide=0&menu=1`);
      await page.waitForFunction('window.__game', null, { timeout: 30000 }); await page.waitForTimeout(4000);
      await click(page, 'button', 'TEST MODE'); await click(page, 'button.cat', 'CIRCUITS');
      await page.locator('button.card').first().click({ force: true }); await page.waitForTimeout(1500);
      await click(page, 'button', 'GARAGE'); await page.waitForTimeout(1500);
      await click(page, 'button', 'TYRES'); await page.waitForTimeout(1500);
      const txt = await page.locator('body').innerText();
      console.log(W, 'tyre shop shows WEARS:', /WEARS/.test(txt), 'MISHLIN:', /MISHLIN/.test(txt));
    },
  };
  for (const [name, fn] of Object.entries(jobs)) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    try { await fn(page); if (name === 'estonia' || name === 'testcentre') { await page.waitForFunction('window.__game', null, { timeout: 30000 }); await page.waitForTimeout(6000); } }
    catch (e) { errors.push('NAV ' + String(e).slice(0, 150)); }
    console.log(`${W}x${H} ${name}: page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
    bad += errors.length;
    await context.close();
  }
}
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
