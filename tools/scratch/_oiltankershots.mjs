// _oiltankershots.mjs - THE OIL TANKER (?oiltanker, owner 12-13): the three tankers upright side by
// side (fuel orange, milk blue, oil purple), a rolled oil tanker (side, 45 deg, roof), and an oil
// tanker's spill with the rig on it. RAC3R_QUERY="&oiltanker=1" (the page only gets switches
// through the tools' extraQuery). OUT=<dir> (default shots/oiltanker).
// node tools/scratch/_oiltankershots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/oiltanker';
const IDS = ['tanker-fuel', 'tanker-milk', 'tanker-oil'];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const BASE = `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1${extraQuery()}`;
const LAUNCH = `game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
  weather: { mode: 'dry', season: 2, seed: 4 } });`;
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, BASE);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'sheet'; canvas.width = 844; canvas.height = 390;
    canvas.style.cssText = 'position:fixed;left:0;top:0;width:844px;height:390px;z-index:99;'
      + 'background:#4a5058';
    document.body.appendChild(canvas);
  });
  for (let col = 0; col < IDS.length; col++) {
    await page.evaluate(async ([which, column]) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1500));
      const { drawnSpec } = await import('/src/render/cars.ts');
      const { createCarSprite } = await import('/src/render/carsprite.ts');
      const sprite = createCarSprite().pixelCar(drawnSpec(game.car.trailer.spec));
      const img = sprite.c;
      const ctx = document.getElementById('sheet').getContext('2d');
      ctx.save();
      ctx.translate(140 + column * 280, 195);
      ctx.fillStyle = '#4a5058';
      ctx.rotate(-Math.PI / 2);
      ctx.imageSmoothingEnabled = false;
      const scale = 0.7;
      ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale,
        img.height * scale);
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif';
      ctx.fillText(which, 100 + column * 280, 20);
    }, [IDS[col], col]);
  }
  await page.screenshot({ path: `${OUT}/three-upright.png` });
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'upright: no page errors');
  await page.close();

  // a rolled oil tanker: side, 45 deg, roof (render/rollbody.ts)
  const roll = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const rollErrors = [];
  roll.on('pageerror', (err) => rollErrors.push(err.message));
  await gotoGame(roll, BASE);
  await roll.waitForTimeout(1200);
  await roll.mouse.click(422, 195);
  await roll.waitForTimeout(800);
  await roll.evaluate(async () => {
    const which = 'tanker-oil', game = window.__game;
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 1500));
    const { drawRolledBody, newBodyFrame } = await import('/src/render/rollbody.ts');
    const { drawnSpec } = await import('/src/render/cars.ts');
    const { createCarSprite } = await import('/src/render/carsprite.ts');
    const canvas = document.createElement('canvas');
    canvas.width = 844; canvas.height = 390;
    canvas.style.cssText = 'position:fixed;left:0;top:0;width:844px;height:390px;z-index:99;'
      + 'background:#4a5058';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const trailer = game.car.trailer, spec = drawnSpec(trailer.spec);
    const sprite = createCarSprite().pixelCar(spec);
    [0, Math.PI / 4, Math.PI / 2, Math.PI].forEach(async (angle, col) => {
      const copy = { ...trailer, vx: 0, vy: 0, heading: 0, roll: { phase: 'rolling', phi: angle, w: 0 } };
      for (let tries = 0; tries < 8; tries++) {
        newBodyFrame();
        ctx.save();
        ctx.fillStyle = '#4a5058'; ctx.fillRect(col * 211, 0, 211, 390);
        ctx.translate(col * 211 + 105, 195);
        ctx.rotate(-Math.PI / 2);
        ctx.scale(0.6, 0.6);
        drawRolledBody(ctx, copy, spec, [sprite, sprite], 4);
        ctx.restore();
      }
    });
    await new Promise((done) => setTimeout(done, 400));
  });
  await roll.screenshot({ path: `${OUT}/oil-rolled.png` });
  console.log(rollErrors.length ? 'ERRORS ' + rollErrors.join('|') : 'rolled: no page errors');
  await roll.close();

  // the spill: the rig's tank opened (a hard hit), driving on; the ground behind it
  const spill = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const spillErrors = [];
  spill.on('pageerror', (err) => spillErrors.push(err.message));
  await gotoGame(spill, BASE);
  await spill.waitForTimeout(1200);
  await spill.mouse.click(422, 195);
  await spill.waitForTimeout(1200);
  await spill.evaluate(async () => {
    const which = 'tanker-oil', game = window.__game;
    game.launch('brands-snatch', 'scanyah-r450', { ai: 0, trailer: which,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 2500));
    window.__hold = 8;
    game.input.update = () => ({ steer: window.__steer || 0, throttle: Math.hypot(game.car.vx,
      game.car.vy) < window.__hold ? 0.8 : 0.1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false,
      shiftDown: false });
    await new Promise((done) => setTimeout(done, 3000));
    const tank = await import('/src/world/tankspill.ts');
    tank.tankerHit(game.car.trailer, 0.6, () => 0);
  });
  for (const wait of [3000, 5000, 6000]) {
    await spill.waitForTimeout(wait);
    const state = await spill.evaluate(() => {
      const trailer = window.__game.car.trailer, car = window.__game.car;
      return { litres: Math.round(trailer.litres), leak: Math.round(trailer.leakLps || 0),
        trailerOn: trailer.surface && trailer.surface.id, cabOn: car.surface && car.surface.id,
        kph: Math.round(Math.hypot(car.vx, car.vy) * 3.6) };
    });
    await spill.screenshot({ path: `${OUT}/oil-spill-${wait}.png` });
    console.log('spill', wait, JSON.stringify(state));
  }
  // turn back into the pool and note the slide: the cab's heading against its velocity
  await spill.evaluate(() => { window.__steer = 0.5; });
  for (let look = 0; look < 4; look++) {
    await spill.waitForTimeout(1200);
    const slide = await spill.evaluate(() => {
      const car = window.__game.car, sp = Math.hypot(car.vx, car.vy);
      const drift = sp > 1 ? Math.abs(Math.atan2(Math.sin(Math.atan2(car.vy, car.vx) - car.heading),
        Math.cos(Math.atan2(car.vy, car.vx) - car.heading))) * 180 / Math.PI : 0;
      return { on: car.surface && car.surface.id, kph: Math.round(sp * 3.6), driftDeg: Math.round(drift) };
    });
    console.log('turn', JSON.stringify(slide));
  }
  await spill.screenshot({ path: `${OUT}/oil-spill-turn.png` });
  console.log(spillErrors.length ? 'ERRORS ' + spillErrors.join('|') : 'spill: no page errors');
} finally {
  await browser.close();
  server.stop();
}
