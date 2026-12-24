// _towtrafficshot.mjs - ?towtraffic ON THE REAL GAME (844x390): a Test highway run, the player placed
// behind the first towing vehicle that comes within reach (a pickup, van or 4x4 with a body on its
// ball), pictures of it as the game draws it. node tools/scratch/_towtrafficshot.mjs [preset]
// -> tools/scratch/towtraffic-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./towtraffic-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const PRESET = process.argv[2] || 'dual';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&towing=1&towtraffic=1&hw=${PRESET}`);
await page.waitForFunction('window.__game', null, { timeout: 240000 });
await page.touchscreen.tap(400, 200);
await page.waitForTimeout(1500);
await page.evaluate(async () => {
  const game = window.__game, road = await import('/src/highway.ts');
  game.launch('highway', 'hatch-fwd', { ai: 0, laps: 0, traffic: 1 });
  // the player is put 14 m behind the towing vehicle once there is one, in its lane, at its pace
  game.input.update = () => {
    const slot = window.__tower, me = game.car;
    if (slot && me) {
      const pose = road.roadPose(game.level, slot.s - 14, slot.laneOff);
      Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * slot.vAl,
        vy: Math.sin(pose.h) * slot.vAl });
    }
    return { steer: 0, throttle: slot ? 0 : 0.7, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false };
  };
});
let seen = 0;
for (let wait = 0; wait < 200 && seen < 2; wait++) {
  const found = await page.evaluate(() => {
    const game = window.__game;
    const slot = game.traffic.list.find((entry) => entry.tow && !entry.parked
      && (entry.dir ?? 1) > 0 && entry.car.trailer);
    if (!slot) return null;
    window.__tower = slot;
    return { car: slot.car.spec.id, body: slot.car.trailer.spec.id, lane: slot.lane,
      kmh: Math.round(slot.vAl * 3.6) };
  });
  if (found) {
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}tower-${PRESET}-${seen}.png` });
    console.log('tower', JSON.stringify(found));
    seen++;
    await page.evaluate(() => { window.__tower = null; });
    await page.waitForTimeout(6000);
  } else await page.waitForTimeout(1000);
}
console.log(seen ? `pictures: ${seen}` : 'NO TOWING VEHICLE SEEN');
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(0);
