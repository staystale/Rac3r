// renderhash.mjs - RENDER FINGERPRINT: hashes the game's canvas pixels at fixed moments of a
// fully deterministic run, so a refactor of the drawing code (src/render.ts, src/render/*,
// src/marks.ts) can be PROVED to leave every drawn pixel identical. The drawing counterpart of
// worldhash.mjs. The game runs in the browser with a seeded Math.random, a fake clock
// (performance.now, Date.now) and a requestAnimationFrame queue that only runs when the tool
// steps a frame (1000/60 ms of fake time each). Per level the demo driver
// (src/ai/autodrive.ts) drives the player car among 3 AI cars for 20 s of fake time; the canvas
// is captured at 2, 8, 14 and 20 s, then once more with the player car damaged (src/damage.ts
// hit / hitRoll, so src/render/cardamage.ts is drawn). Levels: every circuit level, two
// generated stages and the highway (traffic and litter on).
// node tools/renderhash.mjs               one line per level + "renderhash: <all>";
//                                         SAME/DIFFERENT vs the saved reference
// node tools/renderhash.mjs save          also writes tools/.renderhash (gitignored)
// node tools/renderhash.mjs --shots <dir> also writes every capture as <dir>/<level>-<capture>.png
//                                         (compare two folders with tools/shotdiff.mjs)
// node tools/renderhash.mjs --only a,b  run only those level ids (a partial save merges into the
//                                         reference; the verdict covers just those levels)
// node tools/renderhash.mjs --shard 2/4  run every 4th level from the 2nd (a partial run as
//                                         --only): CI splits the levels over parallel machines
// It rasterises on the CPU (no GPU): GPU canvas raster is not bit-exact between builds. The WebGL2
// ground is rasterised on the CPU too (SwiftShader): ~3.5 min a level.
// RAC3R_LAUNCH=rx[,key=value...]          extra launch options (rx: an RX race - the joker's lap
//                                         panel line; a bare key is true, a number a number)
// RAC3R_VIEW=390x844                      the portrait phone (default 844x390)
// RAC3R_FLAT=1                           no driving: the ground painted FLAT by the CPU painters
//                                         (renderer.debugFlat round the start, and the thumbnail),
//                                         the paths the GPU ground does not run
// RAC3R_SHORT=1                          one capture (2 s), no damaged one
// --dump                                  also print every capture as "PNG <name> <base64>" (a PC
//                                         run's pictures come back through its output)
// RAC3R_AT=bushrun                       the car one bush's width west of it, rolling at it (14 m/s)
// RAC3R_AT=bush                          put the player car in the first big bush of the level
// RAC3R_AT=x,y                            put the player car there before the run (a test ground)
// --only also takes any other level id (a stage, a test ground): its run is as the circuits'.
// Not covered: the menu screens, the desktop (pc) input mode.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../src/lab.ts';
import { addStageLevels } from '../src/stagegen.ts';
import { addHighwayLevel } from '../src/highway.ts';
import { startServer, launchBrowser, extraQuery } from './lib/browser.mjs';
import {
  openPage, launchLevel, installDriver, sha, onlyList, SETTLE_MS,
} from './lib/determinism.mjs';

addStageLevels();
addHighwayLevel();

const SAVE_FILE = fileURLToPath(new URL('./.renderhash', import.meta.url));
const SEED = 0x5eed;
// RAC3R_SHORT=1: the first capture only, no damaged one (a standing test ground)
// RAC3R_SHOT=10,30: the frames of those captures instead (after the car is put)
const FRAMES = process.env.RAC3R_SHOT
  ? process.env.RAC3R_SHOT.split(',').map((frame) => ['f' + frame, Number(frame)])
  : process.env.RAC3R_SHORT ? [['t02', 120]]
  : [['t02', 120], ['t08', 480], ['t14', 840], ['t20', 1200]];
const STAGE_IDS = ['gen-forest-medium-mixed-1001', 'stage-sahara-sandpants'];
const HIGHWAY_OPTS = { traffic: 1, litter: 1.5 };
// RAC3R_LAUNCH: extra launch options, "key" (true) or "key=value" (a number when it is one)
const LAUNCH_OPTS = Object.fromEntries((process.env.RAC3R_LAUNCH || '').split(',').filter(Boolean)
  .map((pair) => {
    const [key, value] = pair.split('=');
    return [key, value === undefined ? true : Number.isNaN(Number(value)) ? value : Number(value)];
  }));
// --shard k/n: this machine's share of the level list (k = 1..n), or null for all
const SHARD = (() => {
  const at = process.argv.indexOf('--shard');
  if (at < 0) return null;
  const [part, parts] = process.argv[at + 1].split('/').map(Number);
  if (!(parts >= 1 && part >= 1 && part <= parts)) throw new Error('--shard wants k/n, 1 <= k <= n');
  return { part, parts };
})();
// a run of some of the levels (--only, --shard): its save merges, its verdict covers only them
const isPartial = () => !!onlyList() || !!SHARD;
const CPU_RASTER_ARGS = [
  '--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization',
];

/**
 * The CPU painters' flat pictures of a level: its ground round the player car and its thumbnail
 * (the zone, lane, ribbon, patch and cover painters the GPU ground does not run).
 * @param {import('playwright').Page} page the page
 * @param {string[]} errors the page errors
 * @param {string} id level id
 * @returns {Promise<{name: string, png: Buffer}[]>} the captures
 */
async function flatShots(page, errors, id) {
  const flat = await page.evaluate(() => {
    const game = window.__game, car = game.car, half = [60, 40];
    const out = game.renderer.debugFlat(car.x - half[0], car.y - half[1], car.x + half[0],
      car.y + half[1], 4);
    return { w: out.w, h: out.h, data: out.data };
  });
  const thumb = await page.evaluate(() => window.__game.renderer.thumbnail(512).toDataURL());
  await page.context().close();
  if (errors.length) throw new Error(`${id}: page error: ${errors[0]}`);
  return [{ name: 'flat', png: Buffer.from(Uint8Array.from(flat.data)) },
    { name: 'thumb', png: Buffer.from(thumb.split(',')[1], 'base64') }];
}

/**
 * Page side: put the player car at a spot, standing, and the camera on it.
 * @param {number[]} spot x and y, m
 * @returns {void}
 */
function placeCar(spot) {
  const game = window.__game;
  // 'bush': the middle of the first big bush of the level
  const isBush = typeof spot === 'string';
  const bush = isBush ? (game.level._bushes || []).find((patch) => patch.w >= 3) : null;
  const run = spot === 'bushrun';
  const [x, y] = bush ? [bush.x - (run ? bush.w : 0), bush.y] : spot;
  Object.assign(game.car, { x, y, vx: run ? 14 : 0, vy: 0, heading: run ? 0 : game.car.heading });
  game.renderer.snap(game.car);
}

/**
 * Page side: damage the player car the way the game's crash code does (damage.ts hit from
 * several sides, then a rollover roof hit), with a fixed puncture roll.
 * @returns {Promise<void>} resolves when the car is damaged
 */
async function damageCar() {
  const dmg = await import('/src/damage.ts');
  const car = window.__game.car;
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const hits = [[1, -0.3, 14], [0.2, 1, 10], [-1, 0.4, 12], [1, 0.5, 16]];
  for (const [fore, lateral, mag] of hits) {
    const dvx = -mag * (fore * cos - lateral * sin), dvy = -mag * (fore * sin + lateral * cos);
    dmg.hit(car, car.vx - dvx, car.vy - dvy, 1 / 120, () => 0.1);
  }
  dmg.hitRoll(car, 'roof', 1, 3);
}

/**
 * Page side: the finished frame as a PNG data URL - the GPU ground canvas (when the game uses
 * it) with the screen canvas over it, as the browser shows them.
 * @returns {string} data URL
 */
function grabCanvas() {
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  if (!ground) return screen.toDataURL('image/png');
  const out = document.createElement('canvas');
  out.width = screen.width;
  out.height = screen.height;
  const gfx = out.getContext('2d');
  gfx.drawImage(ground, 0, 0);
  gfx.drawImage(screen, 0, 0);
  return out.toDataURL('image/png');
}

/**
 * Grab the canvas of a page as PNG bytes.
 * @param {import('playwright').Page} page the page
 * @returns {Promise<Buffer>} PNG bytes
 */
async function grab(page) {
  const url = await page.evaluate(grabCanvas);
  return Buffer.from(url.split(',')[1], 'base64');
}

/**
 * Run one level: launch, drive for 20 s of fake time, capture, then capture it damaged.
 * @param {import('playwright').Browser} browser the browser
 * @param {string} base server url
 * @param {string} id level id
 * @param {boolean} endless true for the highway
 * @returns {Promise<{name: string, png: Buffer}[]>} the captures
 */
async function runLevel(browser, base, id, endless) {
  const errors = [];
  // RAC3R_QUERY adds page-link settings (e.g. "night=0.8")
  // the game under its standard switches (core/standard.ts), so a base from before them compares
  const query = '&standard=0' + extraQuery();
  const page = await openPage(browser, base, id, errors, query);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  // RAC3R_CAR: the player car (default the hatch: the saved references are the hatch's)
  const car = process.env.RAC3R_CAR ? { car: process.env.RAC3R_CAR } : {};
  await page.evaluate(launchLevel, [id, { ...(endless ? HIGHWAY_OPTS : {}), ...car,
    ...LAUNCH_OPTS }]);
  // the game's restart arms the start with a real setTimeout: let it fire before stepping
  await page.waitForTimeout(SETTLE_MS);
  if (process.env.RAC3R_AT) {
    const at = process.env.RAC3R_AT;
    // (bushrun: after the start, the car rolls into the bush from the west)
    if (at === 'bushrun') await page.evaluate(() => window.__rt.step(200));
    await page.evaluate(placeCar, at.startsWith('bush') ? at : at.split(',').map(Number));
  }
  if (process.env.RAC3R_FLAT) return flatShots(page, errors, id);
  // (a car put at a spot stays there)
  if (!process.env.RAC3R_AT) await page.evaluate(installDriver);
  const shots = [];
  let done = 0;
  for (const [name, frame] of FRAMES) {
    await page.evaluate((count) => window.__rt.step(count), frame - done);
    done = frame;
    shots.push({ name, png: await grab(page) });
  }
  if (!process.env.RAC3R_SHORT) {
    await page.evaluate(damageCar);
    await page.evaluate(() => window.__rt.step(3));
    shots.push({ name: 'damaged', png: await grab(page) });
  }
  await page.context().close();
  if (errors.length) throw new Error(`${id}: page error: ${errors[0]}`);
  return shots;
}

/**
 * The levels to run: every circuit level, two generated stages, the highway.
 * @returns {{id: string, endless: boolean}[]} the levels
 */
function levelList() {
  const only = onlyList();
  // (a venue circuit is built on first use: world/load.ts buildLevel - its _build, no stage gen)
  const circuits = L.LEVELS.filter((lv) => (lv.subtrack || (lv._build && !lv.gen)) && !lv.stage
    && !lv.endless);
  const stages = STAGE_IDS.filter((id) => L.LEVELS.some((lv) => lv.id === id));
  const ids = [...circuits.map((lv) => lv.id), ...stages];
  const all = [...ids.map((id) => ({ id, endless: false })), { id: 'highway', endless: true }];
  const known = (id) => all.some((lv) => lv.id === id) || L.LEVELS.some((lv) => lv.id === id);
  const picked = only ? only.filter(known).map((id) => all.find((lv) => lv.id === id)
    || { id, endless: false }) : all;
  return SHARD ? picked.filter((_lv, index) => index % SHARD.parts === SHARD.part - 1) : picked;
}

/**
 * Write the reference file; a partial (--only) run is merged into the existing one.
 * @param {Record<string, string>} caps capture hashes
 * @param {Record<string, string>} levels level hashes
 * @returns {void}
 */
function saveReference(caps, levels) {
  const keep = isPartial() && existsSync(SAVE_FILE);
  const old = keep ? JSON.parse(readFileSync(SAVE_FILE, 'utf8')) : null;
  const merged = { levels: { ...old?.levels, ...levels }, captures: { ...old?.captures, ...caps } };
  const rows = Object.keys(merged.levels).map((id) => id + ' ' + merged.levels[id]);
  writeFileSync(SAVE_FILE, JSON.stringify({ all: sha(rows.join('\n')), ...merged }, null, 1) + '\n');
}

/**
 * Compare with the saved reference and print the verdict.
 * @param {string} all hash of everything
 * @param {Record<string, string>} caps capture hashes by "level-capture"
 * @returns {void}
 */
function report(all, caps) {
  console.log('renderhash: ' + all);
  if (!existsSync(SAVE_FILE)) return;
  const saved = JSON.parse(readFileSync(SAVE_FILE, 'utf8'));
  const keys = new Set(Object.keys(caps));
  if (!isPartial()) for (const key of Object.keys(saved.captures)) keys.add(key);
  // a partial run only judges levels the reference already holds
  else for (const key of [...keys]) if (!(key in saved.captures)) keys.delete(key);
  const bad = [...keys].filter((key) => caps[key] !== saved.captures[key]);
  console.log(bad.length ? `renderhash: DIFFERENT (${bad.join(', ')})` : 'renderhash: SAME');
  if (bad.length) process.exitCode = 1;
}

/**
 * Run every level, print one line each, then the verdict; optionally save and write PNGs.
 * @returns {Promise<void>} resolves when done
 */
async function main() {
  const shotsAt = process.argv.indexOf('--shots');
  const shotsDir = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
  if (shotsDir) mkdirSync(shotsDir, { recursive: true });
  const server = await startServer();
  let browser;
  const caps = {}, levels = {};
  try {
    browser = await launchBrowser({ args: CPU_RASTER_ARGS });
    for (const { id, endless } of levelList()) {
      const began = Date.now();
      const shots = await runLevel(browser, server.url, id, endless);
      for (const shot of shots) {
        caps[`${id}-${shot.name}`] = sha(shot.png);
        if (shotsDir) writeFileSync(join(shotsDir, `${id}-${shot.name}.png`), shot.png);
        if (process.argv.includes('--dump')) {
          console.log(`PNG ${id}-${shot.name} ${shot.png.toString('base64')}`);
        }
      }
      levels[id] = sha(shots.map((shot) => caps[`${id}-${shot.name}`]).join('\n'));
      const secs = ((Date.now() - began) / 1000).toFixed(1);
      console.log(`${id}  ${levels[id].slice(0, 16)}  captures=${shots.length}  ${secs} s`);
    }
  } finally {
    await browser?.close();
    server.stop();
  }
  const all = sha(Object.keys(levels).map((id) => id + ' ' + levels[id]).join('\n'));
  report(all, caps);
  if (process.argv.includes('save')) saveReference(caps, levels);
}

await main();

