// _upgradelookshots.mjs (scratch) - THE VISIBLE UPGRADES (?upgradelooks) in the real game at its
// zoom: each car parked on the lab floor at its stock levels, BODY 4, 6 and 8, everything at 10
// and worn (QUALITY 1), beside a rally car at its own levels, at 844x390 and 390x844; one sheet a
// size (a crop round the car for each).
//   CHECK_PORT=<port> node tools/scratch/_upgradelookshots.mjs <outdir> [car,car...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/upgradelooks', CARS = 'saxo-vtr,em3-e46,pugoat-106'] = process.argv.slice(2);
const RALLY = process.env.LOOK_SETS === 'quality' ? [] : ['saxo-kit', 'kit-2l'];
const RALLY = process.env.LOOK_SETS === 'road' ? [] : ['saxo-kit', 'kit-2l'];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
// the crop round the car, CSS px (shown at 2x on the sheet), and the raw sprite's scale
const CROP = [150, 84], RAW_SCALE = 6;
// the level sets shown, over the car's stock (null: its stock)
const SETS = process.env.LOOK_SETS === 'quality' ? [1, 2, 3, 4, 5, 9].map((level) =>
  [`QUALITY ${level}`, { quality: level }]) : [
// (LOOK_SETS=road: a road version at stock, BODY 4 / 6 / 8 and its rally build's levels)
const SETS = process.env.LOOK_SETS === 'road' ? [['stock', null], ['BODY 4', { body: 4 }],
  ['BODY 6', { body: 6 }], ['BODY 8', { body: 8 }], ['RALLY LEVELS', 'rally']] : [
  ['stock', null], ['BODY 4', { body: 4 }], ['BODY 6', { body: 6 }], ['BODY 8', { body: 8 }],
  ['ALL 10', { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 }],
  ['WORN Q1', { quality: 1 }],
];

/**
 * Photographs every car at every set at one size.
 * @param {number} width px
 * @param {number} height px
 * @returns {Promise<string[][]>} [label, base64] rows
 */
async function shootSize(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage(), errors = [], shots = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
    + '&upgradelooks=1' + (process.env.QUERY || ''));
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(2300);
  const [cropW, cropH] = CROP;
  const jobs = [...CARS.split(',').flatMap((car) => SETS.map(([label, levels]) => [car, label,
    levels])), ...RALLY.map((car) => [car, 'rally stock', null])];
  for (const [car, label, levels] of jobs) {
    await page.evaluate(async ([carId, set]) => {
      const game = window.__game;
      const { looksOf } = await import('/src/upgradelooks.ts');
      const { levelsOf, rallyLevels } = await import('/src/carlevels.ts');
      if (game.car.spec.id !== carId) game.selectCar(carId);
      const car = game.car;
      const levels = set === 'rally' ? rallyLevels(carId) : levelsOf(carId, set);
      car.spec.looks = looksOf(carId, levels);
      car.x = -20; car.y = -10; car.heading = 0; car.vx = 0; car.vy = 0; car.delta = 0.25;
      game.renderer.snap(car);
    }, [car, levels]);
    await page.waitForTimeout(500);
    const clip = { x: (width - cropW) / 2, y: (height - cropH) / 2, width: cropW, height: cropH };
    const raw = await page.evaluate((scale) => {
      const game = window.__game, sprite = game.renderer.pixelCar(game.car.spec);
      const canvas = document.createElement('canvas');
      canvas.width = sprite.c.width * scale;
      canvas.height = sprite.c.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#7f9f62';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(sprite.c, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(',')[1];
    }, RAW_SCALE);
    shots.push([`${car} · ${label}`, (await page.screenshot({ clip })).toString('base64'), raw]);
  }
  console.log(`${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await context.close();
  return shots;
}

try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const shots = await shootSize(width, height);
    const html = '<body style="margin:0;background:#1b1d22;color:#e8e8ee;font:600 14px system-ui;'
      + 'display:flex;flex-wrap:wrap;width:1900px">' + shots.map(([label, b64, raw]) =>
      `<figure style="margin:6px"><img src="data:image/png;base64,${b64}" width="300"><br>`
      + `<img src="data:image/png;base64,${raw}" style="image-rendering:pixelated" width="300">`
      + `<figcaption>${label}</figcaption></figure>`).join('') + '</body>';
    writeFileSync(`${OUT}/sheet-${width}x${height}.html`, html);
    const page = await browser.newPage({ viewport: { width: 1900, height: 800 } });
    await page.setContent(html);
    await page.screenshot({ path: `${OUT}/sheet-${width}x${height}.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
