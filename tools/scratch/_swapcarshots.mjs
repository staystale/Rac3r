// _swapcarshots.mjs - Story: a championship card with the wrong car picked: the tap asks, TAKE IT
// swaps the car at home and START lights; with the link's switches (RAC3R_QUERY).
//   node tools/scratch/_swapcarshots.mjs [OUT]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/swapcar';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
let bad = 0;
for (const [name, width, height] of [['up', 390, 660], ['wide', 844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    bad++;
    console.log('PAGE ERROR', name, error.stack);
  });
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  const pick = await page.evaluate(async () => {
    const { EVENTS, poolOf, fitsEvent } = await import('/src/story/events.ts');
    const { stockLevels } = await import('/src/carlevels.ts');
    const { storyStore, autoSave } = await import('/src/story/store.ts');
    const { newSave } = await import('/src/story/save.ts');
    const event = EVENTS.find((each) => each.id === 'cheap-hatch-cup')
      ?? EVENTS.find((each) => each.name === 'CHEAP HATCH CUP');
    const right = poolOf(event).find((id) => fitsEvent(event, id, stockLevels(id)));
    const wrong = ['saxo-vtr', 'em3-e46', 'hatch-rwd'].find((id) => stockLevels(id)
      && !fitsEvent(event, id, stockLevels(id)));
    const save = newSave('realish');
    Object.assign(save, { money: 3225, rep: 108, licences: ['driving', 'ards'], tried: true,
      started: true, done: ['tc5', 'hw-first'], pick: wrong, owned: [wrong, right]
        .map((carId, index) => ({ id: 'c' + index, carId, condition: 'good',
          levels: stockLevels(carId) })) });
    storyStore().save = save;
    autoSave();
    return { id: event.id, right, wrong };
  });
  console.log(name, JSON.stringify(pick));
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first()
    .evaluate((each) => each.click());
  await page.waitForFunction("window.__game.level?.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  for (const label of [/^EVENTS/, /^CIRCUIT RACING/, /CHEAP HATCH CUP/]) {
    const row = page.locator('#menu button', { hasText: label }).first();
    await row.waitFor({ state: 'attached', timeout: 60000 });
    await row.evaluate((each) => each.click());
    await page.waitForTimeout(1200);
  }
  await page.waitForTimeout(1200);
  const shot = (tag) => page.screenshot({ path: `${OUT}/${tag}-${name}.png` });
  const words = () => page.evaluate(() => [...document.querySelectorAll('button')]
    .map((each) => each.textContent).filter(Boolean).join(' | '));
  const go = page.locator('#menu button', { hasText: 'START ROUND' }).first();
  await go.evaluate((each) => each.scrollIntoView({ block: 'center' }));
  await shot('1-wrong');
  console.log(name, 'CARD', await words());
  await go.evaluate((each) => each.click());
  await page.waitForTimeout(900);
  await shot('2-ask');
  console.log(name, 'ASK', await words());
  await page.locator('button', { hasText: 'TAKE IT' }).first()
    .evaluate((each) => each.click());
  await page.waitForTimeout(1500);
  await shot('3-swapped');
  console.log(name, 'AFTER', await words(), await page.evaluate(() => JSON.parse(localStorage
    .getItem('carsim.story.v1')).save.pick));
  await context.close();
}
console.log('page errors: ' + bad);
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
