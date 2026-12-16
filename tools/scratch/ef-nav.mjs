import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
for (const [W, H] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=1`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 }); await page.waitForTimeout(4000);
  const go = async (sel, text) => { await page.locator(sel, { hasText: text }).first().click({ force: true, timeout: 8000 }); await page.waitForTimeout(1500); };
  await go('button', 'TEST MODE'); await go('button.cat', 'ENDLESS ROADS'); await go('button.card', 'DEAF VALLEY');
  console.log(W, 'roads:', (await page.locator('button.card').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ')).join(' | '));
  await page.locator('button.card').nth(1).click({ force: true }); await page.waitForTimeout(2000);
  console.log(W, 'setup buttons:', (await page.locator('button').allInnerTexts()).join(' | ').slice(0, 300));
  await page.locator('button', { hasText: 'LAUNCH' }).first().click({ force: true, timeout: 8000 }).catch((e) => errors.push('NAV ' + String(e).slice(0, 100)));
  await page.waitForTimeout(8000);
  console.log(`${W}x${H} highway road launched: page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  bad += errors.length;
  await context.close();
}
await browser.close(); await server.close?.(); process.exit(bad ? 1 : 0);
