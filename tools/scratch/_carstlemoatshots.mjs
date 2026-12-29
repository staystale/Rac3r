// _carstlemoatshots.mjs - THE MOAT, DECKS AND WOOD AS A DRIVER SEES THEM (?carstle), 440x746:
// at the ditch's corner, a deck, the gatehouse bridge and (a track with decks) the wood under the
// wheels; a car down in the ditch, in the water with its splash. WEATHER=dry|rain|snow (a launch
// with that weather, winter for snow). node tools/scratch/_carstlemoatshots.mjs <dir> [a,b,c]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'moatshots') + '/', WEATHER = process.env.WEATHER || 'dry';
const KEYS = (process.argv[3] || 'a,b,c').split(',');
mkdirSync(OUT, { recursive: true });
// [label, x, y, heading, kmh, lets the car move (else held still)]
const PLACES = [
  ['ditch-side', -51, -40, -Math.PI / 2, 0],
  ['corner-nw', -54, -72, -Math.PI / 4, 0],
  ['north-deck', -24.3, -75, Math.PI / 2, 0],
  ['gate-bridge', 0, 12, -Math.PI / 2, 0],
  ['car-in-water', -45, -45, -Math.PI / 2, 18],
  ['west-deck', -62, -11.2, 0, 0],
  ['ramp-east', 52, -12, -Math.PI / 2, 0],
];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (err) => errors.push(`${key}: ${err}`));
  const id = `storyhub-carstle-${key}-track`;
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + `&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(220, 370);
  await page.waitForTimeout(2500);
  if (WEATHER !== 'dry') {
    await page.evaluate(([levelId, mode]) => window.__game.launch(levelId, 'hatch-rwd', { ai: 0,
      weather: { mode, season: mode === 'snow' ? 3 : 2 }, time: 12 }), [id, WEATHER]);
    await page.waitForTimeout(4000);
  }
  for (const [label, x, y, heading, kmh] of PLACES) {
    await page.evaluate(([px, py, head, speed]) => {
      const game = window.__game, car = game.car;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: speed ? 0 : 1, handbrake: speed ? 0 : 1,
        reverse: 0, shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = head; car.yawRate = 0;
      car.vx = Math.cos(head) * speed / 3.6; car.vy = Math.sin(head) * speed / 3.6;
      game.renderer.snap(car);
    }, [x, y, heading, kmh]);
    await page.waitForTimeout(kmh ? 700 : 2200);
    await page.screenshot({ path: `${OUT}${key}-${WEATHER}-${label}.png` });
    console.log('shot', key, WEATHER, label);
  }
  await context.close();
}
// the whole castle with its ring: the home VIEW before the pick (the same moat and ground)
{
  const wide = await (await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  wide.setDefaultTimeout(240000);
  await wide.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + '&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle');
  await wide.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await wide.mouse.click(220, 370);
  await wide.waitForTimeout(6000);
  await wide.screenshot({ path: `${OUT}view-wide-${WEATHER}.png` });
  console.log('shot view wide');
}
const ref = await (await browser.newContext({ viewport: { width: 440, height: 746 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
ref.setDefaultTimeout(240000);
await ref.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&night=0&level=killder`);
await ref.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await ref.mouse.click(220, 370);
await ref.waitForTimeout(2500);
if (WEATHER !== 'dry') {
  await ref.evaluate(([mode]) => window.__game.launch('killder', 'hatch-rwd', { ai: 0,
    weather: { mode, season: mode === 'snow' ? 3 : 2 }, time: 12 }), [WEATHER]);
  await ref.waitForTimeout(4000);
}
for (const [label, x, y, heading, kmh] of [['ford-reference', 66, 205, 0, 18]]) {
  await ref.evaluate(([px, py, head, speed]) => {
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0;
    car.vx = Math.cos(head) * speed / 3.6; car.vy = Math.sin(head) * speed / 3.6;
    game.renderer.snap(car);
  }, [x, y, heading, kmh]);
  await ref.waitForTimeout(2600);
  await ref.screenshot({ path: `${OUT}killder-${WEATHER}-${label}.png` });
  console.log('shot killder', WEATHER, label);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
