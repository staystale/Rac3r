// n44-flywarm-run.mjs - THE STORY FLY-IN: WHERE EACH BIG PICTURE IS FIRST USED, off and on (?flywarm).
// Wraps drawImage, WebGL texImage2D and the canvas size setters before the page starts; one STORY
// fly (or MAIN MENU) is run and every first use of a source over 0.5 MB is listed by phase and
// the frame of that phase. Also: SHOTS=1 (flyslow 10) saves a picture a frame-ish near the
// join and the landing, to compare off against on.
// node tools/scratch/n44-flywarm-run.mjs   env: ON=1 (adds &flywarm=1) SEEDS=3 SIZES=440x746 WAY=story|menu
//   GPU=1 EXTRA=&x=1 TAG=name SHOTS=1 OUTDIR=dir
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const { env } = process, ON = env.ON === '1', SHOTS = env.SHOTS === '1';
const SEEDS = (env.SEEDS || '3').split(',').map(Number);
const SIZES = (env.SIZES || '440x746').split(',').map((one) => one.split('x').map(Number));
const OUT = env.OUTDIR || new URL('./n44-flywarm-out/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const TAG = (env.TAG || (ON ? 'on' : 'off')) + (SHOTS ? '-shots' : '');
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const QUERY = '&story=1&storyhub=1&flylive=1&flyfields=1&flysharp=1&flyjoin=1&menu=1&loadscreen=0'
  + '&night=0&hubcar=hatch-rwd&tapgate=0' + (ON ? '&flywarm=1' : '') + (SHOTS ? '&flyslow=10' : '')
  + (env.EXTRA || '') + extraQuery();
const server = await startServer();
const browser = await launchBrowser({ args: env.GPU ? [] : ['--disable-gpu'] });
const errors = [];

/** Before the page's own scripts: the save, the seeded dice, the wrappers. */
function prepare([store, seed, levelId]) {
  // (the menu's own pick has this level alone to choose from: the highway has no fields)
  const { filter } = Array.prototype;
  Array.prototype.filter = function pick(test, self) {
    const found = filter.call(this, test, self);
    if (!found.length || !/MENU_CATS/.test(String(test))) return found;
    return filter.call(this, (level) => level.id === levelId);
  };
  localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  let state = seed;
  Math.random = () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  const MIN_BYTES = 500000, rows = [], ids = new WeakMap(), seen = new Set();
  let nextId = 1, frame = 0, phase = '', phaseFrame0 = 0, inFrame = false;
  const realRaf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (call) => realRaf((time) => {
    inFrame = true;
    try { return call(time); } finally { inFrame = false; }
  });
  window.__uses = { rows, frame: () => frame, on: false };
  const idOf = (canvas) => {
    if (!ids.has(canvas)) ids.set(canvas, nextId++);
    return ids.get(canvas);
  };
  const bytes = (src) => (src?.width || 0) * (src?.height || 0) * 4;
  const where = () => {
    const now = window.__game?.renderer?.flyView?.stats?.phase || '';
    if (now !== phase) { phase = now; phaseFrame0 = frame; }
    return [phase || '-', frame - phaseFrame0];
  };
  const note = (kind, src, extra) => {
    if (!window.__uses.on || bytes(src) < MIN_BYTES) return;
    const [ph, pf] = where();
    const key = kind + idOf(src) + (kind === 'paint' || kind === 'size' || kind === 'free' ? ph + pf : '');
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ kind, id: idOf(src), mb: +(bytes(src) / 1e6).toFixed(2), phase: ph, pf, frame,
      extra: (inFrame ? 'FRAME ' : 'timer ') + (extra || ''), at: Math.round(performance.now()) });
  };
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function wrapped(src, ...rest) {
    if (src && typeof src === 'object' && 'width' in src) {
      note('use', src, 'drawImage to ' + idOf(this.canvas) + ' ' + this.canvas.width + 'x' + this.canvas.height);
    }
    note('paint', this.canvas, 'drawn into');
    return draw.call(this, src, ...rest);
  };
  for (const name of ['fillRect', 'putImageData']) {
    const real = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function wrappedPaint(...values) {
      note('paint', this.canvas, name);
      return real.apply(this, values);
    };
  }
  const tex = WebGL2RenderingContext.prototype.texImage2D;
  WebGL2RenderingContext.prototype.texImage2D = function wrappedTex(...values) {
    const src = values[values.length - 1];
    if (src && typeof src === 'object' && 'width' in src) note('use', src, 'texImage2D');
    return tex.apply(this, values);
  };
  for (const name of ['width', 'height']) {
    const desc = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, name);
    Object.defineProperty(HTMLCanvasElement.prototype, name, { ...desc, set(value) {
      const before = bytes(this);
      desc.set.call(this, value);
      const after = bytes(this);
      if (after < MIN_BYTES && before >= MIN_BYTES) note('free', { width: before / 4, height: 1 }, '');
      else if (after >= MIN_BYTES && after !== before) note('size', this, name + '=' + value);
    } });
  }
  const loop = () => { frame++; where(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

/** Closes a fly: waits for the phase to come and go. */
const where = (page) => page.evaluate(() => ({ level: window.__game.level.id, trips:
  window.__game.renderer.flyView.stats.trips, phase: window.__game.renderer.flyView.stats.phase,
  buttons: [...document.querySelectorAll('#menu button')].map((one) => one.textContent) }));

async function runFly(page, size, seed) {
  console.log('start ' + JSON.stringify(await where(page)));
  // (the game opens on the home: fly out to the menu first, unlogged, then fly back in)
  if (env.WAY !== 'menu' && await page.locator('#menu button', { hasText: /MAIN MENU/ }).count()) {
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
      { timeout: 30000, polling: 20 });
    await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
      { timeout: 120000, polling: 100 });
    await page.waitForTimeout(5000);
    console.log('after out ' + JSON.stringify(await where(page)));
  }
  await page.evaluate(() => { window.__uses.on = true; window.__shots = []; });
  const way = env.WAY === 'menu' ? /MAIN MENU/ : /^STORY$/;
  await page.locator('#menu button', { hasText: way }).first().click();
  await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
    { timeout: 30000, polling: 20 }).catch(async () => {
    console.log('NO FLY: ' + JSON.stringify(await page.evaluate(() => ({
      stats: window.__game.renderer.flyView.stats, level: window.__game.level.id,
      buttons: [...document.querySelectorAll('#menu button')].map((one) => one.textContent) }))));
    await page.screenshot({ path: OUT + 'nofly.png' });
    throw new Error('no fly');
  });
  const shots = [], began = Date.now();
  let lastPhase = '';
  while (Date.now() - began < (SHOTS ? 400000 : 120000)) {
    const now = await page.evaluate(() => ({ ...window.__game.renderer.flyView.stats,
      zoom: window.__game.renderer.drawnZoom }));
    if (!now.phase && lastPhase === 'landing') break;
    if (!now.phase && Date.now() - began > 6000) break;
    if (now.phase !== lastPhase) lastPhase = now.phase;
    if (SHOTS && ['joining', 'over', 'landing'].includes(now.phase)) {
      const picture = await page.screenshot({ type: 'png', scale: 'css' });
      shots.push({ phase: now.phase, metres: Math.round(now.metres), picture });
    } else await page.waitForTimeout(SHOTS ? 100 : 20);
  }
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(() => window.__uses.rows);
  const label = `${TAG}-${size.join('x')}-s${seed}-${env.WAY || 'story'}`;
  writeFileSync(`${OUT}${label}.json`, JSON.stringify(rows, null, 1));
  const list = rows.filter((row) => row.kind === 'use')
    .sort((one, two) => one.at - two.at);
  console.log(`== ${label}: first uses over 0.5 MB (phase, frame of the phase, MB, source id)`);
  for (const row of list) {
    console.log(`  ${row.phase.padEnd(8)} f${String(row.pf).padStart(3)}  ${row.mb} MB  src#${row.id} ${row.extra}`);
  }
  const heavy = rows.filter((row) => row.kind !== 'use' && row.kind !== 'paint'
    && ['joining', 'over', 'landing'].includes(row.phase)
    && row.pf < 10).map((row) => `${row.phase} f${row.pf} ${row.kind} #${row.id} ${row.mb}MB ${row.extra}`);
  console.log(`  sizes and frees in joining / first 10 frames of over, landing (${heavy.length}):`);
  for (const text of heavy) console.log('    ' + text);
  shots.forEach((one, index) => writeFileSync(`${OUT}${label}-${index}-${one.phase}-${one.metres}.png`,
    one.picture));
}

for (const seed of SEEDS) for (const [width, height] of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3 });
  await context.addInitScript(prepare, [STORE, seed, env.LEVEL || 'spa']);
  const page = await context.newPage();
  page.setDefaultTimeout(150000);
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
  await page.waitForFunction(() => {
    const bar = document.getElementById('bootbar');
    return !bar || bar.className === 'gone';
  }, null, { timeout: 90000 });
  await page.waitForTimeout(8000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  await runFly(page, [width, height], seed);
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('\n') : 'page errors: 0');
await browser.close();
server.stop();
process.exit(0);
