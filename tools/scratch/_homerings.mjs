// _homerings.mjs - the white rings of the home side by side: a car's, the tyre stacks' and the
// house's, each caught lit after a real tap and laid over a still of the home, enlarged.
//   RAC3R_QUERY=... node tools/scratch/_homerings.mjs OUT
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/homerings', CHUNK = 3, WIDE = 390, HIGH = 660;
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
const levels = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 6 };
const save = { v: 1, diff: 'realish', money: 9000, rep: 40, licences: ['driving'], done: ['tc5',
  'cop-letoff'], tried: true, started: true, owned: ['yawris-xp90', 'hatch-rwd'].map((carId, id) =>
  ({ id: 'c' + id, carId, condition: 'good', levels })), rack: ['road-sport', 'all-season',
  'gravel'].map((tyre) => ({ tyre, wear: [0, 0, 0, 0] })) };
const context = await browser.newContext({ viewport: { width: WIDE, height: HIGH },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await context.addInitScript((seed) => localStorage.setItem('carsim.story.v1',
  JSON.stringify({ v: 1, backedOut: true, save: seed })), save);
const page = await context.newPage();
page.on('pageerror', (error) => console.log('PAGE ERROR', error.stack));
const rings = [];
let still = '';
for (const [name, zone] of [['car', '#menu .htap:not([aria-label])'],
  ['tyres', '#menu .htap[aria-label="Tyre rack"]'],
  ['house', '#menu .htap[aria-label="Trophy room"]']]) {
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&noaudio=1&menu=1`
    + extraQuery());
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first()
    .evaluate((each) => each.click());
  await page.waitForSelector('#menu .htap[aria-label="Trophy room"]', { state: 'attached',
    timeout: 600000 });
  await page.waitForTimeout(3000);
  still = (await page.screenshot()).toString('base64');
  const caught = await page.evaluate(async (sel) => {
    const tap = document.querySelector(sel), box = tap.getBoundingClientRect();
    tap.click();
    let most = 0, url = '';
    const began = performance.now();
    while (performance.now() - began < 800) {
      await new Promise(requestAnimationFrame);
      const canvas = document.querySelector('#menu .tflash');
      if (!canvas) break;
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const dots = data.filter((value, index) => index % 4 === 3 && value).length;
      if (dots > most) [most, url] = [dots, canvas.toDataURL()];
    }
    return { most, url, box: [box.x, box.y, box.width, box.height].map(Math.round) };
  }, zone);
  console.log(name, caught.most, JSON.stringify(caught.box));
  rings.push(caught.url);
}
const sheet = await context.newPage();
await sheet.setViewportSize({ width: WIDE, height: 300 });
const css = 'position:absolute;left:0;top:0;image-rendering:pixelated;';
await sheet.setContent('<body style="margin:0;overflow:hidden">'
  + `<div style="position:absolute;left:-85px;top:-165px;zoom:1.35">`
  + `<img style="${css}width:${WIDE}px" src="data:image/png;base64,${still}">`
  + rings.map((url) => `<img style="${css}width:${Math.ceil(WIDE / CHUNK) * CHUNK}px" src="${url}">`)
    .join('') + '</div>');
await sheet.waitForTimeout(600);
await sheet.screenshot({ path: `${OUT}/rings.png` });
await browser.close();
server.stop();
