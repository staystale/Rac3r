// _tyrebrand.mjs - ?tyrebrand SAMPLES: a tyre carries its brand on its sidewall, so only a tyre
// lying on its side shows it. One contact sheet of crops of the real game, each at game size and
// enlarged 3x: a car's mounted wheels (plain, as ever), then lying tyres and lying wheels of each
// brand beside the car, and the home rack close up and whole. Nothing is changed in the game with the switch off.
// node tools/scratch/_tyrebrand.mjs  -> tools/scratch/tyrebrand-shots/sheet.png (and the crops)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./tyrebrand-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const CAR = process.env.CAR || 'hatch-rwd';
// one tyre of each brand the game has (the second column of the sheet)
const TYRES = ['pre-spun', 'road-sport', 'tarmac-rally', 'p-medium', 'polyglass', 'et-street'];
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 20000, rep: 4,
  licences: [], owned: [], done: ['tc1', 'tc2'], tried: true, started: true,
  rack: TYRES.concat(TYRES, TYRES).map((tyre, i) => ({ tyre, wear: [0, 0, 0, 0].map(() => (i % 4) * 0.2) })) } };

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const crops = [];

/** Opens a page at a size, at the phone's pixel density (3). */
async function open(query, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${query}: ${err}`));
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  return { page, context };
}

/** A crop of the page's middle, kept with its label. */
async function crop(page, label, box) {
  const png = await page.screenshot({ clip: box });
  crops.push([label, png]);
  writeFileSync(`${OUT}${label.replace(/[^a-z0-9]+/gi, '-')}.png`, png);
}

// the car in a race (the switch off, then each brand's tyre on)
for (const mode of ['off', 'on']) {
  const { page, context } = await open(`&guide=0&level=test-track&car=${CAR}&tyrebrand=${mode === 'on' ? 1 : 0}`
    + '&night=0', 844, 390);
  // (the race is started by a key, as tools/framecheck.mjs does)
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(8000);
  for (const tyre of mode === 'off' ? ['pre-spun'] : ['road-sport']) {
    await page.evaluate(async (tyreId) => {
      const cars = await import('/src/cars.ts');
      window.__game.car.spec.tyre = cars.TYRES.find((each) => each.id === tyreId);
    }, tyre);
    await page.waitForTimeout(500);
    await crop(page, `car ${mode} ${tyre}`, { x: 422 - 40, y: 195 - 28, width: 80, height: 56 });
  }
  if (mode === 'on') {
    // lying tyres and lying wheels (what a torn-off wheel becomes), one of each brand, in rows
    // beside the car (the sim's own thrown wheel carries the same fields: game/sim.ts looseRim)
    await page.evaluate(async (tyreIds) => {
      const cars = await import('/src/cars.ts'), tyreBrand = await import('/src/render/tyrebrand.ts');
      const car = window.__game.car;
      tyreIds.forEach((id, i) => {
        const brand = tyreBrand.brandColourOf(cars.TYRES.find((each) => each.id === id));
        const x = car.x + (i - 2.5) * 1.5;
        window.__game.cones.add({ x, y: car.y + 3.2, vx: 0, vy: 0, mode: 'flat', brand });
        window.__game.cones.add({ x, y: car.y + 5, vx: 0, vy: 0, mode: 'flat', rimCol: '#c9c9d2',
          spokes: 'five', wheelD: 0.62, rimD: 0.4, tyreW: 0.2, brand });
      });
    }, TYRES);
    await page.waitForTimeout(600);
    await crop(page, 'lying tyres and wheels on', { x: 422 - 80, y: 195 + 10, width: 160, height: 90 });
  }
  await context.close();
}

// the rack at home (a stack for each of 18 sets), the switch on
{
  const { page, context } = await open('&story=1&storyhub=1&storybank=1&storymoney=1&menu=1'
    + '&loadscreen=0&night=0&tyrebrand=1&hubcar=' + CAR, 844, 390);
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  // (the pad's east part, where the rack stands: from the scene's own world-to-screen)
  const box = await page.evaluate(async () => {
    const hub = await import('/src/game/hubscene.ts'), from = hub.screenAt(36, 42);
    const to = hub.screenAt(64, 53);
    return { x: Math.max(0, from.x), y: Math.max(0, from.y), width: to.x - from.x,
      height: to.y - from.y };
  });
  await crop(page, 'home stacks on', box);
  const near = await page.evaluate(async () => {
    const hub = await import('/src/game/hubscene.ts'), from = hub.screenAt(37.5, 43.8);
    const to = hub.screenAt(46, 47.5);
    return { x: Math.max(0, from.x), y: Math.max(0, from.y), width: to.x - from.x,
      height: to.y - from.y };
  });
  await crop(page, 'home stacks close', near);
  await context.close();
}

// the contact sheet, made in a page: each crop at game size and at 3x, labelled
{
  const context = await browser.newContext({ viewport: { width: 900, height: 600 } });
  const page = await context.newPage();
  const items = crops.map(([label, png]) => [label, 'data:image/png;base64,' + png.toString('base64')]);
  const data = await page.evaluate(async (list) => {
    const images = await Promise.all(list.map(([, url]) => new Promise((done) => {
      const img = new Image(); img.onload = () => done(img); img.src = url; })));
    const canvas = document.createElement('canvas');
    const rowH = (img) => img.height * 3 + 24, width = 1300;
    canvas.width = width; canvas.height = images.reduce((sum, img) => sum + rowH(img), 8);
    const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#20242c'; ctx.fillRect(0, 0, width, canvas.height);
    ctx.font = '14px sans-serif';
    let top = 4;
    images.forEach((img, i) => {
      ctx.fillStyle = '#ddd'; ctx.fillText(list[i][0] + '   (left: game size, right: 3x)', 8, top + 14);
      ctx.drawImage(img, 8, top + 20);
      ctx.drawImage(img, 20 + img.width, top + 20, img.width * 3, img.height * 3);
      top += rowH(img);
    });
    return canvas.toDataURL('image/png');
  }, items);
  writeFileSync(`${OUT}sheet.png`, Buffer.from(data.split(',')[1], 'base64'));
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
console.log('pictures in', OUT, 'crops:', crops.map(([label]) => label).join(' / '));
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
