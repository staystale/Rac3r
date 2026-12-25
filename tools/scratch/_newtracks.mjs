// _newtracks.mjs - the new tracks with the WHOLE phone link's switches on: the menu category at
// both phone sizes, then each track raced against AI for a while (page errors, NaN, finish order).
// RAC3R_QUERY=<the link's query, commas for &> node tools/scratch/_newtracks.mjs
import fs from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = 'tools/scratch/playtest';
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
const errors = [];
const TRACKS = ['gurston-frown', 'hairwood-hill', 'lotion-park', 'les-danglers', 'mayhem-drift',
  'slidden-drift'];
// (a new save keeps TEST MODE locked with ?story on: the menu part runs without it)
const withoutStory = (query) => query.replace(/&story=1/, '');
async function open(width, height, more) {
  const query = more === '&menu=1' ? withoutStory(extraQuery()) : extraQuery();
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGE ERROR', err.message); });
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&noaudio=1${more}${query}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  return { context, page };
}
const press = (page, selector, text) => page.evaluate(([sel, want]) => {
  const found = [...document.querySelectorAll(sel)].find((el) => el.offsetParent && el.textContent.includes(want));
  if (found) found.click();
  return !!found;
}, [selector, text]);
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    for (const [category, first] of [['HILL CLIMBS', 'Gurston'], ['DRIFT', 'Mayhem']]) {
      const { context, page } = await open(width, height, '&menu=1');
      await page.waitForTimeout(9000);
      console.log('test mode', await press(page, 'button', 'TEST MODE'));
      await page.waitForTimeout(1500);
      console.log(category, await press(page, 'button.cat', category));
      await page.waitForTimeout(3000);
      await page.evaluate((name) => [...document.querySelectorAll('button.card')]
        .find((el) => el.textContent.toLowerCase().includes(name.toLowerCase()))?.scrollIntoView({ block: 'start' }), first);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/card-${category.split(' ')[0]}-${width}.png` });
      console.log('cards', await page.evaluate(() => [...document.querySelectorAll('button.card')]
        .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ')).join(' | ')));
      await context.close();
    }
  }
  for (const id of process.env.CARDS ? [] : TRACKS) {
    const { context, page } = await open(844, 390, '&menu=0');
    await page.evaluate((level) => window.__game.launch(level, 'bmv-e36peak',
      { ai: 3, laps: 1, weather: { mode: 'dry', season: 2 }, time: 13 }), id);
    await page.waitForTimeout(12000);
    await page.mouse.click(422, 195);
    await page.waitForTimeout(20000);
    await page.screenshot({ path: `${OUT}/new-${id}.png` });
    console.log(id, JSON.stringify(await page.evaluate(() => { const game = window.__game;
      return { level: game.level?.id, x: game.car.x, y: game.car.y,
        ok: Number.isFinite(game.car.x + game.car.y + game.car.heading) }; })));
    await context.close();
  }
} finally {
  console.log('page errors:', errors.length);
  await browser.close();
  server.stop();
}
process.exit(errors.length ? 1 : 0);
