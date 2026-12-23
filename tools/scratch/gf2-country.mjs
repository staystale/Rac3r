// gf2-country.mjs - pictures of the countryside round a level from the Story fly's height
// (?flylive: world/countryside.ts). For each level, size and time of day: the view held at a zoom
// over one edge of the floor, painted as the lift's flat overview ("ov") and as the live tiles
// ("live"). node tools/scratch/gf2-country.mjs   env: LEVELS=a,b  SIZES=440x746,844x390
// NIGHTS=0,0.9  WEATHER="&rain=0.8"  ZOOM=0.1  SIDE=east|north|south|west|wide  MODES=ov,live
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = new URL('./gf2-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LEVELS = (process.env.LEVELS || 'knobhill,moanaco,monza,storyhub').split(',');
const SIZES = (process.env.SIZES || '440x746,844x390').split(',').map((one) => one.split('x').map(Number));
const NIGHTS = (process.env.NIGHTS || '0,0.9').split(',');
const SIDES = (process.env.SIDE || 'east').split(',');
const MODES = (process.env.MODES || 'ov').split(',');
const ZOOMS = (process.env.ZOOMS || process.env.ZOOM || '0.1').split(',').map(Number);
const EXTRA = process.env.EXTRA || '';
const WEATHER = process.env.WEATHER || '';
const base = '&story=1&storyhub=1&flylive=1&menu=0&loadscreen=0';
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
setTimeout(() => { console.log('gf2-country: timeout'); process.exit(2); }, 14 * 60 * 1000).unref();

/** Opens a level at a size; returns the page and the floor's rectangle. */
async function open(level, width, height, night) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${level} ${width}x${height}: ${err}`));
  await gotoGame(page, `http://localhost:${process.env.CHECK_PORT || '8090'}/?touch=1&level=${level}`
    + `${base}&night=${night}${WEATHER}${EXTRA}`);
  await page.touchscreen.tap(width / 2, height / 2);
  await page.waitForTimeout(4000);
  // (the menu and the HUD are taken off the picture)
  await page.addStyleTag({ content: '#boot, #menu, .hmenu, #hud, [class*="menu"] { display: none !important }' });
  const floor = await page.evaluate(async () => {
    const bounds = await import('/src/world/bounds.ts');
    return { x0: bounds.FX0, x1: bounds.FX1, y0: bounds.FY0, y1: bounds.FY1 };
  });
  return { page, context, floor };
}

/** Where the view is centred for a side: over that edge of the floor, a little outside it. */
function centreFor(side, floor, car) {
  const midX = Math.max(floor.x0, Math.min(floor.x1, car.x));
  const midY = Math.max(floor.y0, Math.min(floor.y1, car.y));
  if (side === 'wide') return { x: (floor.x0 + floor.x1) / 2, y: (floor.y0 + floor.y1) / 2 };
  if (side === 'east') return { x: floor.x1 + 15, y: midY };
  if (side === 'west') return { x: floor.x0 - 15, y: midY };
  if (side === 'north') return { x: midX, y: floor.y0 - 15 };
  return { x: midX, y: floor.y1 + 15 };
}

/** Holds the view and lets it paint; returns the page's frame notes. */
async function heldMb(page) {
  return page.evaluate(async () => (await import('/src/core/memorybudget.ts')).heldMb());
}

async function hold(page, centre, zoom, mode, settleMs) {
  await page.evaluate(([place, level, which]) => {
    const renderer = window.__game.renderer;
    renderer.setScene({ x: place.x, y: place.y, zoom: level });
    if (which === 'ov') renderer.setLift({ x: 0, y: 0, zoom: level });
  }, [centre, zoom, mode]);
  await page.waitForTimeout(settleMs);
}

for (const level of LEVELS) for (const [width, height] of SIZES) for (const night of NIGHTS) {
  const { page, context, floor } = await open(level, width, height, night);
  const car = await page.evaluate(() => ({ x: window.__game.car.x, y: window.__game.car.y }));
  for (const side of SIDES) for (const mode of MODES) for (const zoomAsked of ZOOMS) {
    const zoom = side === 'wide' ? 0.012 : zoomAsked;
    const memBefore = await heldMb(page);
    await hold(page, centreFor(side, floor, car), zoom, mode, mode === 'ov' ? 2500 : 7000);
    const memAfter = await heldMb(page);
    const name = `${level}-${side}-z${zoom}-${mode}-n${night}${WEATHER ? '-w' : ''}-${width}x${height}`;
    await page.screenshot({ path: `${OUT}${name}.png`, timeout: 120000 });
    const stand = await page.evaluate(() => !!window.__game.renderer.standInFrame);
    console.log('shot', name, 'standIn', stand, 'MB', memBefore.toFixed(1), '->',
      memAfter.toFixed(1), JSON.stringify(floor));
  }
  await context.close();
}
console.log('page errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.stop();
process.exit(0);
