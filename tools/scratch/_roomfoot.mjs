// _roomfoot.mjs - the trophy room reaches the foot of the screen, upright and sideways.
//   RAC3R_QUERY=... node tools/scratch/_roomfoot.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = 'tools/scratch/roomfoot';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
const save = { v: 1, diff: 'realish', money: 9000, rep: 2, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 6 } }], done: ['tc5', 'cop-letoff'], tried: true,
  started: true };
let bad = 0;
for (const [width, height] of [[390, 660], [844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript((seed) => localStorage.setItem('carsim.story.v1',
    JSON.stringify({ v: 1, backedOut: true, save: seed })), save);
  const page = await context.newPage();
  page.on('pageerror', (error) => { bad++; console.log('PAGE ERROR', error.stack); });
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&noaudio=1&menu=1`
    + extraQuery());
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first()
    .evaluate((each) => each.click());
  const house = '#menu .htap[aria-label="Trophy room"]';
  await page.waitForSelector(house, { state: 'attached', timeout: 600000 });
  await page.waitForTimeout(2500);
  // (the house shows the white ring, never the blue of a pressed button; the ring is laid over a
  // still of the home for the picture)
  const still = (await page.screenshot()).toString('base64');
  const look = await page.evaluate(async (sel) => {
    const zone = document.querySelector(sel);
    zone.classList.add('hit');
    const pressed = getComputedStyle(zone).backgroundColor;
    zone.classList.remove('hit');
    zone.click();
    let lit = 0;
    const began = performance.now();
    while (performance.now() - began < 1500 && !document.querySelector('#menu .pane')) {
      await new Promise(requestAnimationFrame);
      const canvas = document.querySelector('#menu .tflash');
      if (!canvas) break;
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const dots = data.filter((value, index) => index % 4 === 3 && value).length;
      if (dots > lit) {
        lit = dots;
        window.ringShot = canvas.toDataURL();
      }
    }
    return { pressed, lit };
  }, house);
  if (look.pressed !== 'rgba(0, 0, 0, 0)' || !look.lit) bad++;
  console.log('house tap', JSON.stringify(look));
  const ring = await page.evaluate(() => ({ url: window.ringShot,
    wide: Math.ceil(innerWidth / 3) * 3 }));
  const sheet = await context.newPage();
  await sheet.setContent('<body style="margin:0;overflow:hidden"><img style="position:absolute;'
    + `width:${width}px" src="data:image/png;base64,${still}"><img style="position:absolute;`
    + `width:${ring.wide}px;image-rendering:pixelated" src="${ring.url}">`);
  await sheet.waitForTimeout(500);
  await sheet.screenshot({ path: `${OUT}/ring-${width}x${height}.png` });
  await sheet.close();
  await page.bringToFront();
  await page.waitForSelector("#menu .pane", { state: "attached", timeout: 60000 }).catch(async () => {
    await page.screenshot({ path: `${OUT}/stuck-${width}x${height}.png` });
  });
  await page.waitForTimeout(1500);
  const foot = await page.evaluate(() => {
    const pane = document.querySelector('#menu .pane'), box = pane.getBoundingClientRect();
    pane.scrollTop = pane.scrollHeight;
    const cut = [...pane.querySelectorAll('div')].filter((each) => each.style.overflow === 'hidden'
      && each.scrollHeight > each.clientHeight).map((each) => each.textContent);
    return { bottom: box.bottom, screen: innerHeight, isRoom: !!pane.querySelector('canvas'), cut };
  });
  await page.screenshot({ path: `${OUT}/room-${width}x${height}.png` });
  const isOk = foot.isRoom && !foot.cut.length && Math.abs(foot.bottom - foot.screen) < 1;
  if (!isOk) bad++;
  console.log((isOk ? 'ok   ' : 'FAIL ') + `${width}x${height}`, JSON.stringify(foot));
  await context.close();
}
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
