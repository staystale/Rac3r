// _stickerlive.mjs - ?stickers: (1) the sticker editor's TOP view right after a bonnet sticker is
// picked (the garage lift was drawn first, so a cache that ignores the stickers shows a plain car),
// and the setup screen; (2) a rolled car (60 and 90 degrees) with a different sticker on each door.
// node tools/scratch/_stickerlive.mjs [part: editor|roll]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./sticker-live/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
const CAR = 'hatch-rwd';
const DOORS = { doorL: 'nissun', doorR: 'fjord' };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game with a profile (stickers per the car). */
async function open(width, height, stickers, dpr = 2) {
  const profile = { active: CAR, raceNum: 27, livery: { [CAR]: { paint: '#2f6fd0',
    trim: '#f0f0ea', stickers } } };
  const context = await browser.newContext({ viewport: { width, height },
    deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  await context.addInitScript(([key, value]) => localStorage.setItem(key, JSON.stringify(value)),
    ['carsim.profile.v1', profile]);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1&stickers=1&loadscreen=0&guide=0&menu=1`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { page, context };
}
const press = async (page, text) => {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(900);
};

if (want('editor')) {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const { page, context } = await open(width, height, {});
    await page.locator('#menu button', { hasText: /^TEST MODE/ }).first().click();
    for (let hop = 0; hop < 5; hop++) {
      await page.waitForTimeout(900);
      if (await page.locator('#menu button', { hasText: /GARAGE/ }).count()) break;
      await page.locator('#menu button:not(:has-text("BACK")):not(:has-text("◀"))').first().click();
    }
    await page.screenshot({ path: `${OUT}setup-${width}x${height}.png` });
    await press(page, /GARAGE/);
    await press(page, /^STICKERS/);
    // BRAND next: the first sticker on the BONNET spot
    await page.locator('#menu .prow button', { hasText: '▶' }).nth(1).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}editor-top-${width}x${height}.png` });
    await press(page, /^LEFT$/);
    await page.screenshot({ path: `${OUT}editor-left-${width}x${height}.png` });
    await context.close();
  }
}

if (want('sides')) {
  // the editor's LEFT and RIGHT views with a text sticker on each door (portrait, dpr 3)
  const { page, context } = await open(390, 844, DOORS, 3);
  await page.locator('#menu button', { hasText: /^TEST MODE/ }).first().click();
  for (let hop = 0; hop < 5; hop++) {
    await page.waitForTimeout(900);
    if (await page.locator('#menu button', { hasText: /GARAGE/ }).count()) break;
    await page.locator('#menu button:not(:has-text("BACK")):not(:has-text("◀"))').first().click();
  }
  await press(page, /GARAGE/);
  await press(page, /^STICKERS/);
  for (const view of ['LEFT', 'RIGHT']) {
    await press(page, new RegExp('^' + view + '$'));
    await page.locator('#menu canvas.lift').screenshot({ path: `${OUT}side-${view.toLowerCase()}.png` });
  }
  await context.close();
}

if (want('setup')) {
  // the setup screen with a stickered car: the menu race behind it is YOUR car in its livery
  const { page, context } = await open(844, 390, { bonnet: 'castrait', windscreen: 'spum', ...DOORS });
  await page.locator('#menu button', { hasText: /^TEST MODE/ }).first().click();
  for (let hop = 0; hop < 5; hop++) {
    await page.waitForTimeout(900);
    if (await page.locator('#menu button', { hasText: /GARAGE/ }).count()) break;
    await page.locator('#menu button:not(:has-text("BACK")):not(:has-text("◀"))').first().click();
  }
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}setup-stickered.png` });
  await context.close();
}

if (want('roll')) {
  const { page, context } = await open(844, 390, DOORS, 3);
  await page.evaluate(([carId, livery]) => {
    window.__game.launch('knobhill', carId, { livery });
  }, [CAR, { paint: '#2f6fd0', trim: '#f0f0ea', stickers: DOORS }]);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'knobhill'", null,
    { timeout: 120000 });
  await page.waitForTimeout(3000);
  for (const degrees of [60, 90, -60, -90]) {
    await page.evaluate((angle) => {
      const raf = window.requestAnimationFrame.bind(window);
      window.__rollAngle = angle * Math.PI / 180;
      if (!window.__rollHooked) {
        window.__rollHooked = true;
        window.requestAnimationFrame = (callback) => raf((time) => {
          window.__game.car.roll = { phase: 'rolling', phi: window.__rollAngle, w: 0, still: 0 };
          callback(time);
        });
      }
    }, degrees);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}roll-${degrees}.png`,
      clip: { x: 322, y: 95, width: 200, height: 200 } });
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS\n' + errors.join('\n') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
