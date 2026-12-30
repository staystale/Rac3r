// n61-crops.mjs - THE FLY'S GROUND BESIDE THE LEVEL'S OWN (?flyworld): the same place, zoom and light
// drawn three ways: as the fly draws it with the switch off, with it on, and as the level itself is
// drawn there by its live tiles. One picture a level and light: three crops side by side, a screen
// pixel to a picture pixel.
// node tools/scratch/n61-crops.mjs   env: LEVELS=thruston,yasmarina,dongington:snow,id:road OUTDIR=dir
//   ZOOM=0.15 WIDE=440 AT=field|edge|both
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from '../lib/png.mjs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const { env } = process, OUT = env.OUTDIR || 'shots/n61crops', WIDE = Number(env.WIDE || 440);
const FLAGS = '&flyhand=1&flylook=1&homegarage=1&homepass=1', GAP = 8;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/** In the page: one drawing of a place, as RGBA rows in base64. */
async function shoot({ zoom, outM, dark, wide, isLevel, isRoad, isOn }) {
  const game = window.__game, { renderer, daylight } = game, { flyView } = renderer;
  const { floor } = game.level, half = typeof floor === 'number' ? floor : 260;
  const [FX0, FX1, FY0] = floor?.x1 !== undefined ? [floor.x0, floor.x1, floor.y0]
    : [-half, half, -half];
  const size = flyView.size(zoom), canvas = flyView.newStrip(size);
  const car = game.car, place = isRoad ? { x: car.x, y: car.y, zoom }
    : { x: (FX0 + FX1) / 2, y: FY0 - outM, zoom };
  const kept = daylight.darkness;
  daylight.darkness = dark;
  let sheet = null;
  if (!isLevel) {
    const job = flyView.startSheet(place, size.wideM * 1.2, size.highM + 8, size.artPerM);
    while (!flyView.paintSheet(job));
    sheet = job.pictures[0].overview;
  }
  // (?flyworld: the hill shading and the lying water there are made first, as a flight does)
  if (!isLevel && isOn) {
    const box = { x0: place.x - size.wideM / 2, x1: place.x + size.wideM / 2,
      y0: place.y - size.highM / 2, y1: place.y + size.highM / 2 };
    while (!flyView.warmLand(box));
  }
  // (the live tiles are painted within a budget a frame: drawn till none is missing)
  for (let round = 0; round < (isLevel ? 220 : 4); round++) {
    daylight.darkness = dark;
    flyView.paintStrip(game, place, sheet, canvas);
    if (round % 20 === 19) await new Promise((done) => setTimeout(done, 0));
  }
  daylight.darkness = kept;
  const left = Math.round((canvas.width - wide) / 2), top = Math.round((canvas.height - wide) / 2);
  const { data } = canvas.getContext('2d').getImageData(left, top, wide, wide);
  let text = '';
  for (let at = 0; at < data.length; at += 8192) {
    text += String.fromCharCode(...data.subarray(at, at + 8192));
  }
  return { rgba: btoa(text), artPx: canvas.width / (size.wideM * size.artPerM), ppm: size.artPerM };
}

/** The page of a level, standing still under the pause. */
async function open(level, kind, isOn) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const page = await context.newPage();
  page.on('pageerror', (err) => console.log('page error', String(err.stack || err)));
  await page.goto(`${server.url}/?touch=1&loadscreen=0&tapgate=0&level=${level}${FLAGS}${
    isOn ? '&flyworld=1' : ''}${kind === 'snow' || kind === 'rain' ? `&weather=${kind}` : ''}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 180000 });
  if (kind === 'snow') {
    await page.evaluate(() => Object.assign(window.__game.level, { snowy: true, venue: 'turini-1' }));
  }
  await page.waitForTimeout(5000);
  // (lying as it would after an hour of it)
  await page.evaluate((what) => {
    const { coverField } = window.__game;
    if (what === 'snow') coverField.snow = Math.max(coverField.snow, 0.6);
    if (what === 'rain') coverField.water = Math.max(coverField.water, 0.6);
  }, kind);
  return { page, context };
}

for (const entry of (env.LEVELS || 'thruston,yasmarina,dongington:snow').split(',')) {
  const [level, kind = ''] = entry.split(':'), pages = [await open(level, kind, false),
    await open(level, kind, true)];
  for (const [light, dark] of [['day', 0], ['night', 0.85]]) {
    for (const [spot, outM] of [['field', 330], ['edge', 20]]) {
      const base = { zoom: Number(env.ZOOM || 0.15), outM, dark, wide: WIDE,
        isRoad: kind === 'road' };
      const got = [await pages[0].page.evaluate(shoot, base), await pages[1].page.evaluate(shoot,
        { ...base, isOn: true }), await pages[1].page.evaluate(shoot, { ...base, isLevel: true })];
      const all = new Uint8ClampedArray((WIDE * 3 + GAP * 2) * WIDE * 4).fill(255);
      got.forEach(({ rgba }, index) => {
        const bytes = Buffer.from(rgba, 'base64'), across = WIDE * 3 + GAP * 2;
        for (let row = 0; row < WIDE; row++) all.set(bytes.subarray(row * WIDE * 4, (row + 1) * WIDE
          * 4), (row * across + index * (WIDE + GAP)) * 4);
      });
      let far = 0;
      const [, mine, real] = got.map(({ rgba }) => Buffer.from(rgba, 'base64'));
      for (let at = 0; at < mine.length; at += 4) {
        if ([0, 1, 2].some((way) => Math.abs(mine[at + way] - real[at + way]) > 8)) far++;
      }
      console.log(`mine against the level: ${(far / WIDE / WIDE * 100).toFixed(1)} % differ`);
      const name = `${OUT}/${level}${kind ? '-' + kind : ''}-${spot}-${light}.png`;
      writeFileSync(name, encodePng(WIDE * 3 + GAP * 2, WIDE, Buffer.from(all)));
      console.log(`${name}: ${got[0].artPx.toFixed(2)} screen px an art px, ${
        got[0].ppm.toFixed(2)} art px a metre`);
    }
  }
  for (const { context } of pages) await context.close();
}
await browser.close();
server.stop();
