// ea-catshots.mjs (worker EA, ?hwtracks): the TEST MODE category list at both sizes, switch off and
// on: every card's count, and the pictures (the top and the bottom of the list). Pictures print as
// "PNG <name> <base64>" (a PC run).   node tools/scratch/ea-catshots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
let bad = 0;
for (const [tag, flags] of [['off', ''], ['on', '&hwtracks=1']]) for (const [W, H] of [[844, 390], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0${flags}`);
  await page.waitForSelector('#menu button', { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: 'TEST MODE' }).first().click();
  await page.waitForTimeout(2500);
  const cards = await page.evaluate(() => [...document.querySelectorAll('#menu button.cat')]
    .map((button) => button.querySelector('.nm')?.textContent + '=' + button.querySelector('.n')?.textContent));
  console.log(`cards ${tag} ${W}x${H}: ${cards.join(' | ')}`);
  emit(`cats-${tag}-${W}x${H}-top.png`, await page.screenshot());
  await page.evaluate(() => { for (const el of document.querySelectorAll('#menu *')) el.scrollTop = 99999; });
  await page.waitForTimeout(400);
  emit(`cats-${tag}-${W}x${H}-bottom.png`, await page.screenshot());
  // ALL TRACKS: the cards it lists, and any count text on the page
  await page.locator('#menu button.cat', { hasText: 'ALL TRACKS' }).first().click();
  await page.waitForTimeout(2500);
  const listed = await page.evaluate(() => ({ cards: document.querySelectorAll('#menu .grid > *').length,
    head: document.querySelector('#menu h2')?.textContent,
    counts: [...document.querySelectorAll('#menu *')].map((el) => el.children.length ? '' : el.textContent)
      .filter((text) => /\b\d+\s*(TRACKS?|ROADS?)\b/i.test(text)).slice(0, 5) }));
  console.log(`ALL TRACKS list ${tag} ${W}x${H}: ${JSON.stringify(listed)}`);
  console.log(`page errors ${tag} ${W}x${H}: ${errors.length ? errors.join(' | ') : 'none'}`);
  bad += errors.length;
  await ctx.close();
}
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
