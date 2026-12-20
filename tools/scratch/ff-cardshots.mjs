// ff-cardshots.mjs - the track lists as pictures: TEST MODE > RALLY STAGES, HILL CLIMBS and CIRCUITS,
// at 844x390 and 390x844, and every card's text read out. node tools/scratch/ff-cardshots.mjs OUT=dir
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'ff-out';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=1`);
    await page.waitForTimeout(6000);
    for (const [cat, tag] of [['RALLY STAGES', 'stages'], ['HILL CLIMBS', 'hill'], ['CIRCUITS', 'circuits']]) {
      await page.locator('button', { hasText: 'TEST MODE' }).first().click({ force: true });
      await page.waitForTimeout(800);
      await page.locator('button', { hasText: cat }).first().click({ force: true });
      await page.waitForTimeout(1500);
      const cards = await page.evaluate(() => [...document.querySelectorAll('.card')].map((card) => card.innerText.replace(/\n+/g, ' | ')));
      console.log(`${W}x${H} ${tag}: ${cards.length} cards`);
      cards.forEach((text) => console.log('  ' + text));
      await page.screenshot({ path: `${OUT}/ff-cards-${tag}-${W}x${H}.png` });
      await page.reload();
      await page.waitForTimeout(3000);
    }
    console.log('errors', errors.length);
    await context.close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(0);
