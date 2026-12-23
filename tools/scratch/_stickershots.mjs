// _stickershots.mjs - ?stickers: pictures of the sticker editor (Test garage: every view at both
// sizes, the paint menu's view switch; Story garage: the plain line), a stickered car in a race and
// its door and bonnet knocked off. node tools/scratch/_stickershots.mjs [part: menu|story|race]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./sticker-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
const CAR = 'hatch-rwd';
const WORN = { bonnet: 'castrait', boot: 'moanster', windscreen: 'spum', doorL: 'fjord',
  doorR: 'gulp' };
const PROFILE = { active: CAR, livery: { [CAR]: { paint: '#2f6fd0', trim: '#f0f0ea',
  num: 27, stickers: WORN } } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const SIZES = [[390, 844], [844, 390]];

/** Opens the game with the profile and the switch. */
async function open(width, height, query, extra = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript(([key, value, store]) => {
    localStorage.setItem(key, JSON.stringify(value));
    if (store) localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  }, ['carsim.profile.v1', PROFILE, extra.store]);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height} ${query}: ${err}`));
  await page.goto(`${server.url}/?touch=1&stickers=1&loadscreen=0&guide=0${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { page, context };
}

// TEST MODE, then the first category, track and setup button each time, until GARAGE shows
const garage = async (page) => {
  await page.locator('#menu button', { hasText: /^TEST MODE/ }).first().click();
  for (let hop = 0; hop < 5; hop++) {
    await page.waitForTimeout(900);
    const found = page.locator('#menu button', { hasText: /GARAGE/ });
    if (await found.count()) {
      await found.first().click();
      return;
    }
    await page.locator('#menu button:not(:has-text("BACK")):not(:has-text("◀"))').first().click();
  }
};
const press = async (page, text) => {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(900);
};

if (want('menu')) {
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, '&menu=1');
    await garage(page);
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}garage-${width}x${height}.png` });
    await press(page, /^STICKERS/);
    for (const view of ['TOP', 'LEFT', 'RIGHT']) {
      await press(page, new RegExp('^' + view));
      await page.screenshot({ path: `${OUT}stickers-${view.toLowerCase()}-${width}x${height}.png` });
    }
    await press(page, /^LEFT DOOR/);
    await press(page, /^TOP/);
    await page.screenshot({ path: `${OUT}stickers-door-${width}x${height}.png` });
    await press(page, /BACK/);
    await press(page, /^PAINT/);
    await press(page, /^LEFT/);
    await page.screenshot({ path: `${OUT}paint-left-${width}x${height}.png` });
    await context.close();
  }
}

if (want('story')) {
  const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4,
    licences: [], owned: [], done: ['tc1'], tried: true, started: true } };
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height,
      `&story=1&storyhub=1&menu=1&night=0&hubcar=${CAR}`, { store });
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(2500);
    await press(page, /^GARAGE/);
    await page.waitForTimeout(2500);
    await press(page, /^STICKERS/);
    await page.screenshot({ path: `${OUT}story-${width}x${height}.png` });
    console.log('story text:', await page.evaluate(() => document.querySelector('#menu .sub')
      ?.textContent));
    await context.close();
  }
}

if (want('race')) {
  const { page, context } = await open(844, 390, '&menu=1');
  await page.evaluate(([carId, livery]) => {
    window.__game.launch('knobhill', carId, { livery });
  }, [CAR, PROFILE.livery[CAR]]);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'knobhill'", null,
    { timeout: 120000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}race-844x390.png`,
    clip: { x: 322, y: 95, width: 200, height: 200 } });
  const parts = await page.evaluate(async () => {
    const { flatPart, cutPart, partRegion } = await import('/src/render/carparts.ts');
    const { drawnSpec } = await import('/src/render/cars.ts');
    const spec = drawnSpec(window.__game.car.spec), sprite = window.__game.renderer.pixelCar(spec);
    const scale = 8, sheet = document.createElement('canvas');
    const pieces = [['car', sprite.c], ['door', flatPart(spec, 'door', 0, 1)],
      ['doorR', flatPart(spec, 'door', 1, 1)],
      ['bonnet', cutPart(sprite, partRegion(spec, sprite, 'bonnet', 0), 1)],
      ['boot', cutPart(sprite, partRegion(spec, sprite, 'boot', 0), 1)]];
    sheet.width = 5 * 300;
    sheet.height = 200;
    const ctx = sheet.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#5a6068';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    pieces.forEach(([, canvas], index) => {
      const fit = Math.min(scale, 280 / canvas.width, 180 / canvas.height);
      ctx.drawImage(canvas, index * 300 + 10, 10, canvas.width * fit, canvas.height * fit);
    });
    return { url: sheet.toDataURL(), names: pieces.map(([name]) => name).join(' ') };
  });
  writeFileSync(`${OUT}parts.png`, Buffer.from(parts.url.split(',')[1], 'base64'));
  console.log('parts sheet:', parts.names);
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS\n' + errors.join('\n') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
