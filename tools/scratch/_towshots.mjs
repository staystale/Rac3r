// _towshots.mjs - ?towing: the caravan on the real game. Pictures: the Test garage's TOWING row
// (the advice line for a hatch, a Jimny and a supercar), the caravan behind a hatch on a circuit
// and on the highway, a tight turn; and the hitch angle / pin gap while driving.
// node tools/scratch/_towshots.mjs [garage | circuit | highway | turn | tilt]  -> tools/scratch/tow-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./tow-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
const CAR = process.env.CAR || 'hatch-fwd';
const CIRCUIT = process.env.CIRCUIT || 'brands-snatch';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

async function open(query, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${query}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&towing=1${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  return { page, context };
}

if (want('garage')) {
  for (const [width, height] of [[390, 844], [844, 390]]) for (const carId of [CAR, 'suzooki-jimminy',
    'lamburghini-diabolo']) {
    const { page, context } = await open('&menu=1&loadscreen=0', width, height);
    await page.waitForFunction('window.__game.menu', null, { timeout: 120000 });
    await page.waitForTimeout(2000);
    // (the garage's own TOWING row, built on a menu pane over the real menu style: the garage
    // itself sits behind four screens of the track picker)
    await page.evaluate(async (id) => {
      const widgets = await import('/src/menu/widgets.ts'), row = await import('/src/menu/towrow.ts');
      const root = document.getElementById('menu');
      root.className = '';
      const menu = { api: {}, root, profile: window.__game.menu.profile, thumbs: null, openedAt: 0 };
      menu.profile.towing = { [id]: 'caravan-single' };
      const panel = widgets.addPane(menu, true);
      widgets.addElement(panel, 'h2', 'GARAGE');
      widgets.addElement(panel, 'div', id.toUpperCase(), 'sub');
      row.addTowRow(menu, panel, () => id);
    }, carId);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}garage-${carId}-${width}x${height}.png` });
    console.log('garage', carId, width, height);
    await context.close();
  }
}

/** Starts a launch with the caravan and a hands-off input the page can steer; returns the page. */
async function race(levelId, width, height, drive) {
  const { page, context } = await open(`&level=${levelId}&car=${CAR}`, width, height);
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(([level, car, mode]) => {
    const game = window.__game;
    game.launch(level, car, { ai: 0, laps: 0, tow: 'caravan-single' });
    game.input.update = () => {
      const speed = game.car.t ? game.car.t.vLong : 0;
      const wantSpeed = mode === 'turn' ? 8 : 22;
      if (mode === 'park') return { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false };
      return { steer: mode === 'turn' ? 0.8 : 0, throttle: speed < wantSpeed ? 0.7 : 0.1,
        brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
    };
  }, [levelId, CAR, drive]);
  await page.waitForTimeout(9000);
  return { page, context };
}

const stats = (page) => page.evaluate(() => {
  const car = window.__game.car, body = car.trailer;
  if (!body) return 'NO TRAILER';
  const hitch = Math.atan2(Math.sin(body.heading - car.heading), Math.cos(body.heading - car.heading));
  return `speed ${(car.t.vLong * 3.6).toFixed(0)} km/h, hitch ${(hitch * 57.3).toFixed(1)} deg, `
    + `pin gap ${((body.pinGap || 0) * 100).toFixed(1)} cm, pin ${body.pinFree ? 'FREE' : 'held'}`;
});

if (want('circuit')) {
  const { page, context } = await race(CIRCUIT, 844, 390, 'straight');
  await page.screenshot({ path: `${OUT}circuit-844x390.png` });
  console.log('circuit:', await stats(page));
  await context.close();
}
if (want('highway')) {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const { page, context } = await race('highway', width, height, 'straight');
    await page.screenshot({ path: `${OUT}highway-${width}x${height}.png` });
    console.log('highway', width, height, ':', await stats(page));
    await context.close();
  }
}
if (want('turn')) {
  const { page, context } = await race('test-track', 844, 390, 'turn');
  await page.screenshot({ path: `${OUT}turn-844x390.png` });
  console.log('tight turn:', await stats(page));
  await context.close();
}
if (want('tilt')) {
  // the caravan held at 0, 30, 60, 90 degrees of tilt and upside down, parked; and with the pin
  // broken at 60 degrees, the car driven on
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const { page, context } = await race('test-track', width, height, 'park');
    for (const [name, degrees, broken] of [['0', 0], ['30', 30], ['60', 60], ['90', 90],
      ['180', 180], ['60-pinfree', 60, true]]) {
      await page.evaluate(([deg, free]) => {
        const body = window.__game.car.trailer;
        const phi = deg * Math.PI / 180;
        const phase = deg === 0 ? 'none' : deg < 80 ? 'tipping' : deg < 120 ? 'side' : 'roof';
        Object.defineProperty(body, 'roll', { configurable: true,
          get: () => (deg ? { phase, phi, w: 0 } : null), set: () => undefined });
        if (free) body.pinFree = true;
      }, [degrees, !!broken]);
      if (broken) {
        await page.evaluate(() => {
          window.__game.input.update = () => ({ steer: 0, throttle: 0.8, brake: 0, handbrake: 0,
            reverse: 0, shiftUp: false, shiftDown: false });
        });
      }
      await page.waitForTimeout(broken ? 3500 : 1200);
      await page.screenshot({ path: `${OUT}tilt-${name}-${width}x${height}.png` });
      console.log('tilt', name, width, height);
    }
    await context.close();
  }
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
console.log('pictures in', OUT);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
