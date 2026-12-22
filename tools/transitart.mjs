// transitart.mjs - THE FLY'S TRANSIT SCENERY (src/game/transit.ts): long strips of real game
// scenery seen from high up, PHOTOGRAPHED BY THE GAME ITSELF (as tools/thumbs.mjs makes the shipped
// track thumbnails): a scene is a few real levels of one kind; each gives a COLUMN of its own
// ground (inside its floor, centred on its track as far as the floor allows): the level is loaded,
// the camera held over it (renderer.setScene) at a zoom with full ground detail, every tile left to
// paint (renderer.standInFrame), the HUD skipped; the shots are scaled down to the strip's scale,
// and the columns stacked into one strip whose joins (and its loop, end to start) are crossfaded.
// Written to assets/transit/<scene>.webp and assets/transit/index.json (game/transit.ts reads it),
// with a JPEG preview in tools/scratch/transit/. Run it on the PC (a browser): when a scene's level
// changes its look, or to add a scene.
// TRANSIT_PPM=3 makes the SHARP set for the cloud fly (?flyclouds): <scene>-3x.webp, listed under
// "sharp" in index.json with the places of its joins (m from the top) for the cloud banks.
// node tools/transitart.mjs [scene,scene...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'transit');
const PREVIEW = path.join(ROOT, 'tools', 'scratch', 'transit');
// the scenes: a name and the real levels its columns are cut from (a level whose floor is narrower
// than a column is left out, and said)
const SCENES = [
  { id: 'motorsport', levels: ['sillystone', 'brands-snatch', 'spa', 'monza'] },
  { id: 'desert', levels: ['dakar-1', 'dakar-2', 'dakar-3'] },
  { id: 'town', levels: ['testcentre', 'moanaco'] },
  { id: 'country', levels: ['sweaty-lamb', 'killder', 'stage-llanfairsheepdip'] },
];
// image px a metre of a strip (the game scales it to the fly's peak, ~2.6 css px a metre; the
// plain fly blurs it there: 1; the cloud fly shows it sharp: 3, TRANSIT_PPM); a column's width (it covers a landscape phone at the peak) and its most height,
// m; the margin kept inside a level's floor, m; the floor's half-side without one (world/bounds.ts)
const STRIP_PPM = Number(process.env.TRANSIT_PPM) || 1, COLUMN_M = 360, MAX_HEIGHT_M = 800, FLOOR_MARGIN_M = 15, BASE_FLOOR = 260;
// css px a side of one shot (about 16 tiles: the renderer paints 1-4 a frame, so a bigger shot
// never finishes on the PC's software renderer), the zoom the shots
// are taken at (over the tiles' hand-over 0.28: full ground detail), m a crossfade runs over
// the sharp set (the cloud fly's) is written beside the plain one, never over it
const IS_SHARP = STRIP_PPM !== 1;
const SHOT_PX = 800, SHOT_ZOOM = 0.3, BLEND_M = 70, QUALITY = 0.82;
// ms the tiles are given at the most (renderer.standInFrame says when they are all painted), and
// checked every
const TILE_WAIT_MS = 20000, TILE_POLL_MS = 250;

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
 * The column a level gives: inside its floor (level.bounds, or the square of level.floor), over the
 * stretch the most track passes through, as tall as the floor allows up to MAX_HEIGHT_M.
 * @param page the game page (the level loaded)
 * @returns { left, top, height } in m and the renderer's px a metre at the shot zoom, or null when
 *   the floor is narrower than a column
 */
function columnOf(page) {
  return page.evaluate(([zoom, column, tallest, margin, base, blend]) => {
    const game = window.__game, level = game.level, pts = level.subtrack ? level.subtrack.pts : [];
    const half = level.floor || base;
    const floor = level.bounds || { x0: -half, x1: half, y0: -half, y1: half };
    const x0 = floor.x0 + margin, x1 = floor.x1 - margin, y0 = floor.y0 + margin;
    const y1 = floor.y1 - margin;
    if (x1 - x0 < column) return null;
    const height = Math.min(tallest, y1 - y0 - blend);
    // the window (inside the floor) the most track passes through: a long stage's mean point
    // lies in empty land between its loops
    const placeAt = (point) => ({
      centre: Math.max(x0 + column / 2, Math.min(x1 - column / 2, point.x)),
      top: Math.max(y0, Math.min(y1 - height - blend, point.y - height / 2)) });
    const trackIn = (place) => pts.filter((point) => Math.abs(point.x - place.centre) < column / 2
      && point.y > place.top && point.y < place.top + height).length;
    const every = Math.max(1, Math.floor(pts.length / 200));
    let best = placeAt({ x: 0, y: 0 }), bestCount = -1;
    for (let i = 0; i < pts.length; i += every) {
      const place = placeAt(pts[i]), count = trackIn(place);
      if (count > bestCount) {
        best = place;
        bestCount = count;
      }
    }
    const { centre, top } = best;
    game.renderer.setScene({ x: centre, y: top, zoom });
    return { left: centre - column / 2, top, height };
  }, [SHOT_ZOOM, COLUMN_M, MAX_HEIGHT_M, FLOOR_MARGIN_M, BASE_FLOOR, BLEND_M]);
}

/**
 * The renderer's css px a metre once a frame has been drawn at the shot zoom (read straight after
 * setScene it is still the old zoom's).
 * @param page the game page
 * @returns px a metre
 */
async function settledPpm(page) {
  await page.waitForTimeout(800);
  return page.evaluate(() => new Promise((done) => requestAnimationFrame(() =>
    requestAnimationFrame(() => done(window.__game.renderer.PPM)))));
}

/**
 * Photographs a column (and BLEND_M more below it), shot by shot.
 * @param page the game page
 * @param area the column
 * @returns the shots: { x, y } world top-left in m, and the PNG as base64
 */
async function shootColumn(page, area) {
  const shotM = SHOT_PX / area.ppm, shots = [];
  for (let y = area.top; y < area.top + area.height + BLEND_M; y += shotM) {
    for (let x = area.left; x < area.left + COLUMN_M; x += shotM) {
      await page.evaluate(([cx, cy, zoom]) => window.__game.renderer.setScene({ x: cx, y: cy,
        zoom }), [x + shotM / 2, y + shotM / 2, SHOT_ZOOM]);
      if (!await waitForTiles(page)) console.log(`  tiles not all painted at ${x | 0}, ${y | 0}`);
      shots.push({ x, y, png: (await page.screenshot()).toString('base64') });
    }
  }
  return shots;
}

/**
 * Shrinks a column's shots to the strip's scale as one PNG (BLEND_M below it too), in a blank page
 * of its own: a whole scene's full-size shots in one page closed the browser.
 * @param browser the browser
 * @param column the column's area and shots
 * @returns the PNG as base64
 */
async function shrinkColumn(browser, column) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const png = await page.evaluate(async ({ area, shots, scale, columnM, blendM }) => {
    const load = (data) => new Promise((done) => {
      const image = new Image();
      image.onload = () => done(image);
      image.src = 'data:image/png;base64,' + data;
    });
    const canvas = document.createElement('canvas'), shotPx = area.shotM * scale;
    canvas.width = Math.round(columnM * scale);
    canvas.height = Math.round(area.height * scale) + Math.round(blendM * scale);
    const c2d = canvas.getContext('2d');
    c2d.imageSmoothingQuality = 'high';
    for (const shot of shots) {
      c2d.drawImage(await load(shot.png), (shot.x - area.left) * scale,
        (shot.y - area.top) * scale, shotPx, shotPx);
    }
    return canvas.toDataURL('image/png').split(',')[1];
  }, { ...column, scale: STRIP_PPM, columnM: COLUMN_M, blendM: BLEND_M });
  await context.close();
  return png;
}

/**
 * Stitches the shrunk columns into the strip (the joins and the loop crossfaded) and encodes it,
 * in a blank page.
 * @param page any page (its canvas does the work)
 * @param scene the scene's columns as PNGs at the strip's scale, the blend in m, the quality
 * @returns { webp, jpeg } as data URLs, the strip's size and its joins (px from the top)
 */
function stitch(page, scene) {
  return page.evaluate(async ({ columns, scale, blendM, quality }) => {
    const load = (png) => new Promise((done) => {
      const image = new Image();
      image.onload = () => done(image);
      image.src = 'data:image/png;base64,' + png;
    });
    const blend = Math.round(blendM * scale);
    const canvases = [];
    for (const png of columns) {
      const image = await load(png), canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      canvases.push(canvas);
    }
    const wide = canvases[0].width;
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
    strip.height = canvases.reduce((sum, canvas) => sum + canvas.height - blend, 0);
    const s2d = strip.getContext('2d');
    // the loop: the last column's tail goes on top of the strip first, the first column fades in
    const last = canvases[canvases.length - 1];
    s2d.drawImage(last, 0, last.height - blend, wide, blend, 0, 0, wide, blend);
    let down = 0;
    // (each join's middle, px from the top: the loop's first)
    const joins = [];
    for (const canvas of canvases) {
      s2d.drawImage(fadedTop(canvas), 0, down);
      joins.push(down + blend / 2);
      down += canvas.height - blend;
    }
    return { joins, webp: strip.toDataURL('image/webp', quality),
      jpeg: strip.toDataURL('image/jpeg', 0.85), width: strip.width, height: strip.height };
  }, scene);
}

/**
 * Loads a level and photographs its column.
 * @param browser the browser
 * @param server the game's server
 * @param levelId the level
 * @param errors the page errors so far (added to)
 * @returns { area, shots } or null when the level's floor is too narrow
 */
async function levelColumn(browser, server, levelId, errors) {
  const context = await browser.newContext({ viewport: { width: SHOT_PX, height: SHOT_PX },
    deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(levelId + ': ' + err.message));
  await gotoGame(page, `${server.url}/index.html?touch=1&guide=0&menu=0&night=0&skip=hud`
    + `&level=${levelId}&car=hatch-rwd`, 'window.__game.level');
  await page.mouse.click(SHOT_PX / 2, SHOT_PX / 2);
  await page.waitForTimeout(2500);
  // (the race start's fly-in holds the camera until it lands: on a big level it runs on a while)
  await page.waitForFunction(() => !window.__game.renderer.flying, null, { timeout: 30000 })
    .catch(() => console.log(`  ${levelId}: the fly-in did not end`));
  await page.addStyleTag({ content: 'body *:not(canvas){visibility:hidden !important}'
    + ' canvas{visibility:visible !important}' });
  const area = await columnOf(page);
  let column = null;
  if (area) {
    area.ppm = await settledPpm(page);
    area.shotM = SHOT_PX / area.ppm;
    column = { area, shots: await shootColumn(page, area) };
    console.log(`  ${levelId}: column at x ${Math.round(area.left)}, y ${Math.round(area.top)},`
      + ` ${Math.round(area.height)} m, ${area.ppm.toFixed(2)} px/m`);
  } else console.log(`  ${levelId}: floor narrower than a column - left out`);
  await context.close();
  return column;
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
    const columns = [];
    for (const levelId of scene.levels) {
      const column = await levelColumn(browser, server, levelId, errors);
      if (column) columns.push(await shrinkColumn(browser, column));
    }
    if (!columns.length) continue;
    const context = await browser.newContext();
    const result = await stitch(await context.newPage(), { columns, scale: STRIP_PPM,
      blendM: BLEND_M, quality: QUALITY });
    await context.close();
    const webp = Buffer.from(result.webp.split(',')[1], 'base64');
    const name = scene.id + (IS_SHARP ? `-${STRIP_PPM}x` : '');
    fs.writeFileSync(path.join(OUT, name + '.webp'), webp);
    fs.writeFileSync(path.join(PREVIEW, 'strip-' + name + '.jpg'),
      Buffer.from(result.jpeg.split(',')[1], 'base64'));
    const joinsM = result.joins.map((px) => Math.round(px / STRIP_PPM));
    made.push({ id: scene.id, file: name + '.webp', ppm: STRIP_PPM,
      ...(IS_SHARP ? { joinsM } : {}) });
    console.log(`${scene.id}: ${columns.length} columns, ${result.width}x${result.height} px, `
      + `${(webp.length / 1024).toFixed(0)} KB`);
  }
  // (the list keeps the scenes not made this run)
  const listFile = path.join(OUT, 'index.json');
  const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
  const key = IS_SHARP ? 'sharp' : 'strips', before = list[key] ?? [];
  list[key] = [...before.filter((old) => !made.some((one) => one.id === old.id)), ...made];
  fs.writeFileSync(listFile, JSON.stringify(list, null, 1) + '\n');
} finally {
  await browser.close();
  server.stop();
}
console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
