// ec-tcload.mjs - the Test Centre on the plain link: in LEVELS, its picture listed, loads and runs.
import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
for (const [W, H] of [[844, 390], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, isMobile: true,
    hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1`);
  await page.waitForFunction('window.__game', null, { timeout: 90000 });
  await page.waitForTimeout(3000);
  const info = await page.evaluate(async () => {
    const { LEVELS } = await import('/src/world/levels/index.ts');
    const art = await (await fetch('assets/thumbs/art/index.json')).json();
    const png = await fetch('assets/thumbs/art/' + art.of.testcentre + '.png');
    return { inList: LEVELS.some((l) => l.id === 'testcentre'), picture: art.of.testcentre,
      pngOk: png.ok };
  });
  await page.evaluate(() => window.__game.launch('testcentre', 'kiya-pickanto'));
  await page.waitForTimeout(5000);
  const level = await page.evaluate(() => window.__game.level.id);
  console.log(`${W}x${H}`, JSON.stringify(info), 'loaded', level, 'errors:',
    errors.length ? errors.join(' | ') : 'none');
  if (errors.length || !info.inList || !info.pngOk || level !== 'testcentre') bad++;
}
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
