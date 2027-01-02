// _n82hw.mjs - ?behaviour on an endless road: the picker shows under VS AI, and the launch deals kinds.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 440, height: 746 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await context.addInitScript(() => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
    diff: 'realish', money: 900, rep: 0, licences: ['driving'], owned: [], done: [], tried: true,
    started: true } }));
});
const page = await context.newPage(), errors = [];
page.on('pageerror', (err) => errors.push(err.message));
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const tap = async (text) => {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(800);
};
const rowCount = () => page.locator('#menu button', { hasText: 'RACER BEHAVIOUR' })
  .evaluateAll((els) => els.filter((el) => el.offsetParent).length);
try {
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&loadscreen=0&noaudio=1${extraQuery()}`);
  await page.waitForSelector('#menu button', { timeout: 300000 });
  await page.waitForTimeout(1500);
  await tap('TEST MODE'); await tap('ENDLESS ROADS');
  for (let depth = 0; depth < 4 && !(await page.locator('#menu button', { hasText: 'SOLO' }).count());
    depth++) {
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(1200);
  }
  console.log('buttons: ' + (await page.locator('#menu button').allTextContents()).join(' | '));
  const solo = await rowCount();
  await tap('VS AI');
  const vsAi = await rowCount();
  check('hidden on SOLO, shown on VS AI', solo === 0 && vsAi === 1, ` (${solo}, ${vsAi})`);
  await tap('RACER BEHAVIOUR'); await tap('RACER BEHAVIOUR'); await tap('RACER BEHAVIOUR');
  console.log((await page.locator('#menu button', { hasText: 'RACER BEHAVIOUR' }).textContent()));
  await page.locator('#menu button', { hasText: 'LAUNCH' }).first().click();
  await page.waitForFunction('window.__game && window.__game.level && window.__game.level.endless'
    + ' && window.__game.ai && window.__game.ai.length > 0', null, { timeout: 300000 });
  await page.waitForTimeout(8000);
  const info = await page.evaluate(async () => {
    const { shared } = await import('/src/game/state.ts');
    return { choice: shared.aiBehaviour, kinds: window.__game.ai.map((entry) => entry.car.behaviour) };
  });
  console.log(JSON.stringify(info));
  check('the highway launch deals DIRTY', info.choice === 'DIRTY' && info.kinds.every((kind) => kind === 'DIRTY'));
} catch (err) { console.log('FAIL script error: ' + err); bad++; }
check('no page errors', errors.length === 0, ' ' + errors.join(' | '));
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
await browser.close();
server.close?.();
process.exit(bad ? 1 : 0);
