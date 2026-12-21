// transitart.mjs - THE FLY'S TRANSIT SCENERY (src/game/transit.ts): long strips of real game
// scenery seen from high up, PHOTOGRAPHED BY THE GAME ITSELF (as tools/thumbs.mjs makes the shipped
// track thumbnails): each scene's level is loaded, the camera held over it (renderer.setScene) at a
// zoom with full ground detail, every tile left to paint (renderer.standInFrame), the HUD
// skipped; the shots are scaled down to the strip's scale and stitched into columns of the level,
// the columns stacked into one strip whose joins (and its loop, end to start) are crossfaded.
// Written to assets/transit/<scene>.webp and assets/transit/index.json (game/transit.ts reads it),
// with a JPEG preview in tools/scratch/transit/. Run it on the PC (a browser): when a scene's level
// changes its look, or to add a scene.
// node tools/transitart.mjs [scene,scene...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'transit');
const PREVIEW = path.join(ROOT, 'tools', 'scratch', 'transit');
// the scenes: a name and the real level each is cut from
const SCENES = [
  { id: 'city', level: 'moanaco' },
  { id: 'motorsport', level: 'sillystone' },
  { id: 'desert', level: 'dakar-1' },
  { id: 'town', level: 'testcentre' },
  { id: 'country', level: 'sweaty-lamb' },
];
// image px a metre of a strip (the game scales it to the fly's peak, ~2.6 css px a metre; it is
// blurred there); a column's width (it covers a landscape phone at the peak), the most columns and
// the tallest column, m; the margin kept round the track, m
const STRIP_PPM = 1, COLUMN_M = 360, MAX_COLUMNS = 4, MAX_HEIGHT_M = 900, MARGIN_M = 80;
// css px a side of one shot (its tiles fit the renderer's tile cache: 200), the zoom the shots
// are taken at (over the tiles' hand-over 0.28: full ground detail), m a crossfade runs over
const SHOT_PX = 1600, SHOT_ZOOM = 0.3, BLEND_M = 70, QUALITY = 0.82;
// ms the tiles are given at the most, and checked every
const TILE_WAIT_MS = 30000, TILE_POLL_MS = 250;

/**
 * Waits until every tile in view is painted (three checks in a row), or the wait runs out.
 * @param page the game page
 * @returns whether the tiles finished
 */
async function waitForTiles(page) {
  let calm = 0;
  for (let waited = 0; waited < TILE_WAIT_MS; waited += TILE_POLL_MS) {
    await page.waitForTimeout(TILE_POLL_MS);
    const busy = await page.evaluate(() => !!window.__game.renderer.standInFrame);
    calm = busy ? 0 : calm + 1;
    if (calm >= 3) return true;
  }
  return false;
}

/**
 * The part of a level a scene covers: its track's box with a margin, cut to the strip's limits.
 * @param page the game page (the level loaded)
 * @returns { left, top, columns, height } in m, and the renderer's px a metre at the shot zoom
 */
async function areaOf(page) {
  return page.evaluate(([zoom, column, most, tallest, margin]) => {
    const game = window.__game, pts = game.level.subtrack ? game.level.subtrack.pts : [];
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const point of pts) {
      left = Math.min(left, point.x); right = Math.max(right, point.x);
      top = Math.min(top, point.y); bottom = Math.max(bottom, point.y);
    }
    const midX = (left + right) / 2, midY = (top + bottom) / 2;
    const columns = Math.max(1, Math.min(most, Math.ceil((right - left + 2 * margin) / column)));
    const height = Math.min(tallest, bottom - top + 2 * margin);
    game.renderer.setScene({ x: midX, y: midY, zoom });
    return { left: midX - columns * column / 2, top: midY - height / 2, columns, height,
      ppm: game.renderer.PPM };
  }, [SHOT_ZOOM, COLUMN_M, MAX_COLUMNS, MAX_HEIGHT_M, MARGIN_M]);
}

/**
 * Photographs a column (and BLEND_M more below it), shot by shot.
 * @param page the game page
 * @param area the scene's area
 * @param column which column
 * @returns the shots: { x, y } world top-left in m, and the PNG as base64
 */
async function shootColumn(page, area, column) {
  const shotM = SHOT_PX / area.ppm, left = area.left + column * COLUMN_M, shots = [];
  for (let y = area.top; y < area.top + area.height + BLEND_M; y += shotM) {
    for (let x = left; x < left + COLUMN_M; x += shotM) {
      await page.evaluate(([cx, cy, zoom]) => window.__game.renderer.setScene({ x: cx, y: cy,
        zoom }), [x + shotM / 2, y + shotM / 2, SHOT_ZOOM]);
      if (!await waitForTiles(page)) console.log('  tiles did not finish at', x | 0, y | 0);
      shots.push({ x, y, png: (await page.screenshot()).toString('base64') });
    }
  }
  return shots;
}

/**
 * Stitches the columns into the strip (scaled to STRIP_PPM, the joins and the loop crossfaded) and
 * encodes it, in a blank page.
 * @param page any page (its canvas does the work)
 * @param scene the scene's columns of shots, its area, the shot size in m
 * @returns { webp, jpeg } as data URLs, and the strip's size
 */
function stitch(page, scene) {
  return page.evaluate(async ({ columns, area, shotM, scale, columnM, blendM, quality }) => {
    const load = (png) => new Promise((done) => {
      const image = new Image();
      image.onload = () => done(image);
      image.src = 'data:image/png;base64,' + png;
    });
    const wide = Math.round(columnM * scale), high = Math.round(area.height * scale);
    const blend = Math.round(blendM * scale), shotPx = shotM * scale;
    // each column on its own canvas, BLEND below it too
    const canvases = [];
    for (let index = 0; index < columns.length; index++) {
      const canvas = document.createElement('canvas');
      canvas.width = wide;
      canvas.height = high + blend;
      const c2d = canvas.getContext('2d');
      c2d.imageSmoothingQuality = 'high';
      const left = area.left + index * columnM;
      for (const shot of columns[index]) {
        c2d.drawImage(await load(shot.png), (shot.x - left) * scale, (shot.y - area.top) * scale,
          shotPx, shotPx);
      }
      canvases.push(canvas);
    }
    // a copy of a column whose top BLEND fades in (it is laid over the column before's tail)
    const fadedTop = (canvas) => {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const c2d = copy.getContext('2d');
      c2d.drawImage(canvas, 0, 0);
      // (destination-out only touches where it draws: destination-in would clear the rest)
      const ramp = c2d.createLinearGradient(0, 0, 0, blend);
      ramp.addColorStop(0, 'rgba(0,0,0,1)');
      ramp.addColorStop(1, 'rgba(0,0,0,0)');
      c2d.globalCompositeOperation = 'destination-out';
      c2d.fillStyle = ramp;
      c2d.fillRect(0, 0, copy.width, blend);
      return copy;
    };
    const strip = document.createElement('canvas');
    strip.width = wide;
    strip.height = high * canvases.length;
    const s2d = strip.getContext('2d');
    // the loop: the last column's tail goes on top of the strip first, the first column fades in
    const last = canvases[canvases.length - 1];
    s2d.drawImage(last, 0, high, wide, blend, 0, 0, wide, blend);
    canvases.forEach((canvas, index) => s2d.drawImage(fadedTop(canvas), 0, index * high));
    return { webp: strip.toDataURL('image/webp', quality),
      jpeg: strip.toDataURL('image/jpeg', 0.85), width: strip.width, height: strip.height };
  }, scene);
}

const only = process.argv[2] ? new Set(process.argv[2].split(',')) : null;
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PREVIEW, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
const made = [];
try {
  for (const scene of SCENES.filter((one) => !only || only.has(one.id))) {
    const context = await browser.newContext({ viewport: { width: SHOT_PX, height: SHOT_PX },
      deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(scene.id + ': ' + err.message));
    await gotoGame(page, `${server.url}/index.html?touch=1&guide=0&menu=0&night=0&skip=hud`
      + `&level=${scene.level}&car=hatch-rwd`, 'window.__game.level');
    await page.mouse.click(SHOT_PX / 2, SHOT_PX / 2);
    await page.waitForTimeout(2500);
    await page.addStyleTag({ content: 'body *:not(canvas){visibility:hidden !important}'
      + ' canvas{visibility:visible !important}' });
    const area = await areaOf(page), columns = [];
    for (let column = 0; column < area.columns; column++) {
      columns.push(await shootColumn(page, area, column));
    }
    const result = await stitch(page, { columns, area, shotM: SHOT_PX / area.ppm,
      scale: STRIP_PPM, columnM: COLUMN_M, blendM: BLEND_M, quality: QUALITY });
    const webp = Buffer.from(result.webp.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, scene.id + '.webp'), webp);
    fs.writeFileSync(path.join(PREVIEW, 'strip-' + scene.id + '.jpg'),
      Buffer.from(result.jpeg.split(',')[1], 'base64'));
    made.push({ id: scene.id, file: scene.id + '.webp', ppm: STRIP_PPM });
    console.log(`${scene.id}: ${scene.level}, ${area.columns} columns x ${Math.round(area.height)}`
      + ` m, ${result.width}x${result.height} px, ${(webp.length / 1024).toFixed(0)} KB`);
    await context.close();
  }
  // (the list keeps the scenes not made this run)
  const listFile = path.join(OUT, 'index.json');
  const before = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')).strips : [];
  const strips = [...before.filter((old) => !made.some((one) => one.id === old.id)), ...made];
  fs.writeFileSync(listFile, JSON.stringify({ strips }, null, 1) + '\n');
} finally {
  await browser.close();
  server.stop();
}
console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
