// du-menushots.mjs - THE THREE 12-16 MENU ITEMS in the real menu (worker DU): the Test Centre setup
// (traffic slider, no AI rows), the ENDLESS ROADS category (count, scenery cards, road list), a text
// overlap / clipping check on each screen, and every highway road launched from the menu (page
// errors, the level's scenery and road). Pictures print as "PNG <name> <base64>" (a PC run).
// node tools/scratch/du-menushots.mjs [pictures|launch|all]   (CHECK_PORT=...)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const mode = process.argv[2] || 'all';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const FLAGS = '&tcmap=1&tcpark=1&parkedsys=1&tctraffic=1&hwtracks=1';
const SCENERY = ['COUNTRYSIDE', 'DEAF VALLEY', 'GETAWAY STOCKHOLM'];
const ROADS = ['MOTORWAY', 'INTERSTATE', 'DUAL C/WAY', 'WALLED', 'SINGLE LANE'];
let bad = 0;
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
/** Text elements of the menu that overlap each other or spill out of their box. */
const overlapCheck = (page) => page.evaluate(() => {
  const menu = document.querySelector('#menu');
  const items = [...menu.querySelectorAll('*')].filter((el) => [...el.childNodes].some((node) =>
    node.nodeType === 3 && node.textContent.trim()) && el.offsetParent !== null
    && !['OPTION'].includes(el.tagName));
  const boxes = items.map((el) => ({ el, r: el.getBoundingClientRect() })).filter((b) => b.r.width && b.r.height);
  const found = [];
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
    const one = boxes[a], two = boxes[b];
    if (one.el.contains(two.el) || two.el.contains(one.el)) continue;
    const w = Math.min(one.r.right, two.r.right) - Math.max(one.r.left, two.r.left);
    const h = Math.min(one.r.bottom, two.r.bottom) - Math.max(one.r.top, two.r.top);
    if (w > 2 && h > 2) found.push(`overlap "${one.el.textContent.trim().slice(0, 24)}" / "${two.el.textContent.trim().slice(0, 24)}"`);
  }
  for (const { el } of boxes) if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible')
    found.push(`clipped "${el.textContent.trim().slice(0, 30)}"`);
  return { texts: boxes.length, found };
});
async function open(W, H) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0${FLAGS}`);
  await page.waitForSelector('#menu button', { timeout: 60000 });
  await page.waitForTimeout(1500);
  const tap = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(500);
  };
  return { ctx, page, errors, tap };
}
const check = async (page, label) => {
  const result = await overlapCheck(page);
  console.log(`overlap ${label}: ${result.texts} texts, ${result.found.length} problems ${result.found.slice(0, 4).join(' | ')}`);
  bad += result.found.length;
};
if (mode !== 'launch') for (const [W, H] of [[844, 390], [390, 844]]) {
  const tag = `${W}x${H}`;
  let { ctx, page, errors, tap } = await open(W, H);
  await tap('TEST MODE');
  await check(page, `types ${tag}`);
  console.log(`category cards ${tag}:`, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#menu button.cat')]
    .map((button) => button.querySelector('.nm')?.textContent + '=' + button.querySelector('.n')?.textContent))));
  emit(`types-${tag}.png`, await page.screenshot());
  await tap('ENDLESS ROADS');
  await check(page, `sceneries ${tag}`);
  emit(`sceneries-${tag}.png`, await page.screenshot());
  await tap('GETAWAY STOCKHOLM');
  await check(page, `roads ${tag}`);
  emit(`roads-${tag}.png`, await page.screenshot());
  await ctx.close();
  ({ ctx, page, errors, tap } = await open(W, H));
  await tap('TEST MODE');
  await tap('TEST GROUNDS');
  await tap('TEST CENTRE');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#menu button')].map((button) => button.textContent.trim().slice(0, 30)));
  console.log(`test centre setup buttons ${tag}:`, JSON.stringify(rows));
  const labels = await page.evaluate(() => document.querySelector('#menu').innerText.replace(/\n+/g, ' | ').slice(0, 600));
  console.log(`test centre setup text ${tag}:`, labels);
  await check(page, `setup ${tag}`);
  emit(`tcsetup-${tag}.png`, await page.screenshot());
  await page.evaluate(() => { for (const el of document.querySelectorAll('#menu *')) if (el.scrollHeight > el.clientHeight + 5) el.scrollTop = el.scrollHeight; });
  await page.waitForTimeout(300);
  emit(`tcsetup-${tag}-bottom.png`, await page.screenshot());
  console.log(`page errors ${tag}: ${errors.length} ${errors.join(' | ')}`);
  bad += errors.length;
  await ctx.close();
}
if (mode !== 'pictures') for (const [W, H] of [[844, 390], [390, 844]]) for (const scenery of SCENERY) for (const road of ROADS) {
  const { ctx, page, errors, tap } = await open(W, H);
  await tap('TEST MODE');
  await tap('ENDLESS ROADS');
  await tap(scenery);
  await tap(road);
  await tap('LAUNCH');
  await page.waitForFunction('window.__game && window.__game.level && window.__game.level.endless', null, { timeout: 30000 }).catch(() => errors.push('no endless level'));
  await page.mouse.click(W / 2, H / 2);
  await page.waitForTimeout(2500);
  const got = await page.evaluate(() => ({ scenery: window.__game.level.scenery, road: window.__game.level.roadType, y: Math.round(window.__game.car.y) }));
  console.log(`${W}x${H} ${scenery} / ${road}: level scenery=${got.scenery} road=${got.road} page errors ${errors.length} ${errors.join(' | ')}`);
  bad += errors.length;
  await ctx.close();
}
await browser.close();
server.stop?.();
console.log(bad ? `PROBLEMS: ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
