// _flyfieldsshots.mjs - THE STORY FLY OVER ENDLESS FIELDS (?flyfields) LOOKED AT AND COMPARED.
// Where the live game hands over to the strips, and back, the strips as they lie then are put
// together at the live frame's place and compared with it pixel by pixel (join pictures: live,
// strips, difference). film: screenshots of the whole fly, every one near a change of phase, some
// between. track: every frame's place and phase at real speed (steps between frames).
// node tools/scratch/_flyfieldsshots.mjs [compare|film|track|all]
// CLOCK=n: the game clock runs from n game s (no ?night=, so the world's weather and sky run)
// env: SIZES  SEEDS  SLOW (film) 10  CPU 1  EXTRA  WAYS=1,-1  TAG  LEVEL (the menu's track)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = new URL('./flyfields-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all', want = (name) => part === 'all' || part === name;
const { env } = process, SLOW = Number(env.SLOW) || 10, CPU = Number(env.CPU) || 1;
const SIZES = (env.SIZES || '390x844,844x390').split(',').map((one) => one.split('x').map(Number));
const SEEDS = (env.SEEDS || '3').split(',').map(Number), EXTRA = (env.EXTRA || '') + extraQuery(), TAG = env.TAG || '';
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const QUERY = '&story=1&storyhub=1&flylive=1&flyfields=1&menu=1&loadscreen=0&hubcar=hatch-rwd'
  + (EXTRA.includes('night=') || env.CLOCK ? '' : '&night=0') + EXTRA;
const server = await startServer();
const browser = await launchBrowser({ args: env.GPU ? [] : ['--disable-gpu'] });
const errors = [];

/** Before the page's own scripts: the save, the seeded dice. */
function prepare([store, seed, levelId, clock]) {
  // (CLOCK=n: the game clock starts at n game seconds, to choose the home's weather)
  if (clock) localStorage.setItem('carsim.clock.v1', String(clock));
  // (LEVEL: the menu's own pick, menuflow.ts menuLevel, has that level alone to choose from, so
  // the fly back lands on it too)
  const { filter } = Array.prototype;
  if (levelId) Array.prototype.filter = function pick(test, self) {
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
}

/** In the page: keeps the last live frame, compares it with the strips at each hand-over. */
function arm() {
  const { renderer } = window.__game, { stats } = renderer.flyView, real = renderer.frame;
  const screen = renderer.ctx.canvas, ground = document.getElementById('glground');
  const live = document.createElement('canvas'), c2d = live.getContext('2d');
  const kept = window.__kept = { joins: [], rows: [] };
  let metres = 0, phase = '', wasPhase = '';
  const layer = () => document.querySelector('body > div[style*="z-index: 15"]');
  /** The strips on the layer, put together at a place, against the live frame. */
  const compare = (name) => {
    const root = layer();
    if (!root) return;
    const strips = document.createElement('canvas');
    strips.width = live.width;
    strips.height = live.height;
    const s2d = strips.getContext('2d'), scale = live.height / renderer.H;
    const looks = [...root.firstChild.children];
    for (const strip of looks[looks.length - 1].children) {
      const top = parseFloat(strip.style.top) + stats.way * metres * stats.ppm;
      s2d.drawImage(strip, 0, top * scale);
    }
    const { width, height } = live, one = c2d.getImageData(0, 0, width, height).data;
    const two = s2d.getImageData(0, 0, width, height).data;
    let off = 0, far = 0, sum = 0, bare = 0;
    const diff = s2d.createImageData(width, height);
    for (let at = 0; at < one.length; at += 4) {
      // (live to strips: the live frame is the one before, the strips begin a little further on)
      if (!two[at + 3]) {
        bare++;
        continue;
      }
      const gap = Math.max(Math.abs(one[at] - two[at]), Math.abs(one[at + 1] - two[at + 1]),
        Math.abs(one[at + 2] - two[at + 2]));
      sum += gap;
      if (gap > 0) off++;
      if (gap > 24) far++;
      diff.data[at] = diff.data[at + 1] = diff.data[at + 2] = Math.min(255, gap * 4);
      diff.data[at + 3] = 255;
    }
    // (the best whole-row shift of the strips against the live frame, device px)
    const rowsOf = (data) => Array.from({ length: height }, (unused, row) => {
      let total = 0;
      for (let col = 0; col < width; col += 3) total += data[(row * width + col) * 4 + 1];
      return total;
    });
    const rowsA = rowsOf(one), rowsB = rowsOf(two);
    let best = 0, least = Infinity;
    for (let shift = -12; shift <= 12; shift++) {
      let total = 0;
      for (let row = 120; row < height - 120; row++) total += Math.abs(rowsA[row] - rowsB[row + shift]);
      if (total < least) [least, best] = [total, shift];
    }
    const sheet = document.createElement('canvas');
    sheet.width = width * 3 + 20;
    sheet.height = height;
    const sheet2d = sheet.getContext('2d');
    sheet2d.drawImage(live, 0, 0);
    sheet2d.drawImage(strips, width + 10, 0);
    sheet2d.putImageData(diff, 2 * width + 20, 0);
    const pixels = width * height - bare;
    kept.joins.push({ name, metres: Math.round(metres), differ: +(100 * off / pixels).toFixed(2),
      over24: +(100 * far / pixels).toFixed(2), mean: +(sum / pixels).toFixed(2), shiftPx: best,
      barePercent: +(100 * bare / (width * height)).toFixed(2),
      picture: sheet.toDataURL('image/png') });
  };
  renderer.frame = (...values) => {
    real(...values);
    if (!stats.phase || stats.isCovered) return;
    if (stats.phase !== 'cruise' && !layer()) return;
    metres = stats.metres;
    live.width = screen.width;
    live.height = screen.height;
    c2d.drawImage(ground, 0, 0, live.width, live.height);
    c2d.drawImage(screen, 0, 0);
    if (layer()) compare('strips to live');
  };
  /** css px of the screen no strip covers now, at the layer's real transform. */
  const bareNow = () => {
    const root = layer();
    if (!root) return renderer.H;
    const shift = new DOMMatrix(getComputedStyle(root.firstChild).transform).m42;
    const look = [...root.firstChild.children].filter((box) => box.children.length)[0];
    const spans = [...look.children].map((strip) => [parseFloat(strip.style.top) + shift,
      parseFloat(strip.style.top) + shift + parseFloat(strip.style.height)])
      .sort((one, two) => one[0] - two[0]);
    let to = 0, bare = 0;
    for (const [top, bottom] of spans) {
      if (top > to) bare += Math.min(renderer.H, top) - to;
      to = Math.max(to, Math.min(renderer.H, bottom));
      if (to >= renderer.H) break;
    }
    return bare + renderer.H - to;
  };
  const watch = (now) => {
    if (stats.isCovered) {
      const bare = bareNow();
      kept.covered = (kept.covered || 0) + 1;
      if (bare > 0.5) kept.bare = [...kept.bare || [], [stats.phase, Math.round(bare)]];
    }
    if (stats.phase !== wasPhase) {
      if (stats.phase === 'leaving') compare('live to strips');
      wasPhase = stats.phase;
    }
    phase = stats.phase;
    // (columns 6..: the sky as the game holds it: rain, snow, wetness, darkness, level)
    const sky = window.__game.weather, dark = window.__game.daylight;
    if (phase) kept.rows.push([now, phase, stats.metres, stats.y, renderer.drawnZoom,
      stats.isCovered ? 1 : 0, +sky.rain.toFixed(3), +sky.snow.toFixed(3),
      +sky.wetness.toFixed(3), +dark.darkness.toFixed(3), window.__game.level.id,
      renderer.shadeStats.chunks, +renderer.shadeStats.ms.toFixed(1),
      renderer.gpuCounts.uploads, renderer.groundRenders]);
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

/** PROF=1: the time under each function over the frames' gaps that were longest (a fly's worst frames). */
function printWorst(profile, origin, rows, count) {
  const nodes = new Map(profile.nodes.map((node) => [node.id, node])), parents = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parents.set(child, node.id);
  const gaps = rows.slice(1).map((row, at) => [row[0] - rows[at][0], rows[at][0], row[0], row[1]])
    .sort((one, two) => two[0] - one[0]).slice(0, count);
  for (const [gap, from, to, phase] of gaps) {
    const own = new Map(), chains = new Map();
    let now = 0;
    profile.samples.forEach((id, index) => {
      now += profile.timeDeltas[index] / 1000;
      const at = origin + now;
      if (at < from || at > to) return;
      const took = profile.timeDeltas[index] / 1000, path = [];
      for (let each = id; each && path.length < 8; each = parents.get(each)) {
        path.push(nodes.get(each).callFrame.functionName || '?');
      }
      own.set(path[0], (own.get(path[0]) || 0) + took);
      const key = path.join(' < ');
      chains.set(key, (chains.get(key) || 0) + took);
    });
    const top = (map, many) => [...map].sort((one, two) => two[1] - one[1]).slice(0, many)
      .map(([name, ms]) => name + ' ' + Math.round(ms)).join(' | ');
    console.log(`  worst gap ${Math.round(gap)} ms into ${phase}: own ${top(own, 6)}\n    by callers ${top(chains, 6)}`);
  }
}

/** Opens the game with a Story save on the menu race. */
async function open(size, seed, query) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] },
    isMobile: true, hasTouch: true, deviceScaleFactor: Number(env.DPR) || 2 });
  await context.addInitScript(prepare, [STORE, seed, env.LEVEL || '', Number(env.CLOCK) || 0]);
  const page = await context.newPage();
  page.setDefaultTimeout(150000);   // (a busy PC)
  page.on('pageerror', (err) => errors.push(`${size}: ${err.stack || err}`));
  if (CPU > 1) {
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  }
  await page.goto(`${server.url}/?touch=1${QUERY}${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
  await page.waitForTimeout(6000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  await page.evaluate(arm);
  return { page, context };
}

const tap = (page, way) => page.locator('#menu button', { hasText: way > 0 ? /^STORY$/ : /MAIN MENU/ })
  .first().click();
const stats = (page) => page.evaluate(() => ({ ...window.__game.renderer.flyView.stats,
  zoom: window.__game.renderer.drawnZoom, level: window.__game.level.id }));
const over = async (page) => {
  try {
    await page.waitForFunction(() => window.__kept.rows.length
      && !window.__game.renderer.flyView.stats.phase, null, { timeout: 60000, polling: 100 });
  } catch {
    console.log('NOT OVER ' + JSON.stringify(await stats(page)) + ' frames '
      + await page.evaluate(() => window.__kept.rows.length));
    await page.screenshot({ path: OUT + 'stuck.png' });
  }
};

/** Prints a fly's phases and the steps between frames; empties the log. */
async function report(page, label) {
  const { rows, joins, covered, bare } = await page.evaluate(() => {
    const { rows: rowsNow, joins: joinsNow, covered, bare } = window.__kept;
    const kept = { rows: rowsNow, joins: joinsNow, covered, bare };
    window.__kept.covered = 0;
    window.__kept.bare = undefined;
    window.__kept.rows = [];
    window.__kept.joins = [];
    return kept;
  });
  if (!rows.length) return;
  // (ROWS=dir: every frame's row [ms, phase, m, y, zoom, covered] kept, for the numbers)
  if (env.ROWS) writeFileSync(`${env.ROWS}/${TAG}rows-${label.replace(/[^\w-]+/g, '_')}.json`,
    JSON.stringify(rows));
  const phases = [];
  for (const row of rows) {
    const last = phases[phases.length - 1];
    if (last?.name === row[1]) Object.assign(last, { until: row[0], metres: Math.round(row[2]) });
    else phases.push({ name: row[1], from: row[0], until: row[0], metres: Math.round(row[2]) });
  }
  // (at the peak the speed is one: the metres a ms of every frame there)
  const peak = rows.map((row, index) => (index && row[1] !== 'climb' && row[1] !== 'ready'
    && row[1] !== 'landing' && rows[index - 1][1] !== 'climb'
    ? [(row[2] - rows[index - 1][2]) / (row[0] - rows[index - 1][0]) * 1000, rows[index - 1][1],
      row[1], Math.round(row[0] - rows[index - 1][0])] : null)).filter(Boolean);
  const speeds = peak.map((one) => one[0]).sort((one, two) => one - two);
  const middle = speeds[speeds.length >> 1];
  const odd = peak.filter((one) => Math.abs(one[0] - middle) > middle * 0.05)
    .map((one) => `${one[0].toFixed(0)} m/s ${one[1]}>${one[2]} ${one[3]}ms`);
  const gaps = rows.slice(1).map((row, index) => row[0] - rows[index][0]).sort((one, two) => two - one);
  console.log(`${label}: ${Math.round(rows[rows.length - 1][0] - rows[0][0])} ms, ${rows.length} `
    + `frames, longest ${gaps.slice(0, 4).map(Math.round)}\n  phases `
    + phases.map((one) => `${one.name} ${Math.round(one.until - one.from)}ms to ${one.metres}m`).join(', ')
    + `\n  peak speed ${middle?.toFixed(1)} m/s (${speeds[0]?.toFixed(1)}..`
    + `${speeds[speeds.length - 1]?.toFixed(1)}), off by over 5%: ${odd.length} ${odd.slice(0, 12).join('; ')}`
    + `\n  frames under the layer ${covered}, with a gap in it ${bare?.length || 0} ${JSON.stringify((bare || []).slice(0, 5))}`
    + `\n  stats ${JSON.stringify(await stats(page))}`);
  for (const { picture, ...numbers } of joins) {
    const file = `${TAG}join-${label.replace(/[^\w-]+/g, '_')}-${numbers.name.replace(/ /g, '-')}.png`;
    writeFileSync(OUT + file, Buffer.from(picture.split(',')[1], 'base64'));
    console.log(`  ${JSON.stringify(numbers)} ${file}`);
  }
}

/** Screenshots back to back until the fly is over; those far from a change of phase thinned out. */
async function film(page) {
  const shots = [], began = Date.now(), most = (Number(env.FILM_S) || 240) * 1000;
  let last = '';
  for (let isOn = true; isOn;) {
    const now = await stats(page);
    if (now.phase !== last) {
      last = now.phase;
      console.log(`  film ${Date.now() - began} ms, ${shots.length} shots: ${last} ${Math.round(now.metres)} m`);
    }
    if (Date.now() - began > most) {
      console.log('FILM NOT OVER ' + JSON.stringify(now));
      break;
    }
    shots.push({ ...now, picture: await page.screenshot({ type: 'jpeg', quality: 80 }) });
    isOn = !!now.phase || shots.length < 5;
  }
  for (let more = 0; more < 6; more++) {
    shots.push({ ...await stats(page), picture: await page.screenshot({ type: 'jpeg', quality: 80 }) });
  }
  return shots.filter((shot, index) => index % 6 === 0 || [-2, -1, 0, 1, 2].some((by) =>
    shots[index + by] && shots[index + by].phase !== shot.phase));
}

/** @returns six frames of the landing, evenly spread from zoom 0.26 to the end of it */
function fadeFrames(shots) {
  const landing = shots.filter((shot) => shot.phase === 'landing' && shot.zoom >= 0.26);
  if (!landing.length) return [];
  // (the veil's own value when there is one: the frames nearest 1, .8 .. 0 of it)
  const veiled = landing.filter((shot) => shot.veil > 0);
  if (veiled.length > 5) {
    return [1, 0.8, 0.6, 0.4, 0.2, 0.02].map((want) => veiled.reduce((best, shot) =>
      (Math.abs(shot.veil - want) < Math.abs(best.veil - want) ? shot : best)));
  }
  return Array.from({ length: 6 }, (unused, at) =>
    landing[Math.min(landing.length - 1, Math.round(at * (landing.length - 1) / 5))]);
}

/** Contact sheets of a film, 24 pictures each. */
async function sheets(shots, name) {
  const context = await browser.newContext({ viewport: { width: 400, height: 300 } });
  const page = await context.newPage();
  for (let from = 0; from < shots.length; from += 24) {
    const list = shots.slice(from, from + 24).map((one) => [`${one.phase} ${Math.round(one.metres)}m z`
      + `${(one.zoom || 0).toFixed(2)}`, 'data:image/jpeg;base64,' + one.picture.toString('base64')]);
    const data = await page.evaluate(async (rows) => {
      const images = await Promise.all(rows.map(([, url]) => new Promise((done) => {
        const img = new Image();
        img.onload = () => done(img);
        img.src = url;
      })));
      const isWide = images[0].width > images[0].height, across = isWide ? 4 : 8;
      const wide = isWide ? 480 : 240, high = Math.round(wide * images[0].height / images[0].width);
      const canvas = document.createElement('canvas');
      canvas.width = across * (wide + 6);
      canvas.height = Math.ceil(images.length / across) * (high + 20);
      const c2d = canvas.getContext('2d');
      c2d.font = '13px monospace';
      images.forEach((img, index) => {
        const left = (index % across) * (wide + 6), top = Math.floor(index / across) * (high + 20);
        c2d.drawImage(img, left, top, wide, high);
        c2d.fillStyle = '#fc0';
        c2d.fillText(rows[index][0], left + 2, top + high + 14);
      });
      return canvas.toDataURL('image/jpeg', 0.85);
    }, list);
    writeFileSync(`${OUT}${TAG}film-${name}-${from / 24}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
  }
  await context.close();
}

const phaseIs = (page, name) => page.waitForFunction((wanted) =>
  window.__game.renderer.flyView.stats.phase === wanted, name, { timeout: 60000, polling: 'raf' });

/**
 * TAPWALK (env TAPS=EVENTS,MAIN MENU  DELAYS=0,100,350 ms after the landing's end): one fresh
 * game and one fly to the home for each; a tap on the home menu that long after arrival; what
 * the menu showed before and after (did the tap work), the fly's state, the layer left over.
 */
async function tapwalk(size, seed, label) {
  for (const target of (env.TAPS || 'EVENTS,MAIN MENU').split(',')) {
    for (const delay of (env.DELAYS || '0,100,350').split(',').map(Number)) {
      const { page, context } = await open(size, seed, '');
      await tap(page, 1);
      await phaseIs(page, 'landing');
      await page.waitForFunction(() => window.__game.renderer.drawnZoom >= 0.299, null,
        { timeout: 60000, polling: 'raf' });
      await page.waitForTimeout(delay);
      const menuText = () => page.evaluate(() => document.getElementById('menu').innerText
        .replace(/\s+/g, ' ').slice(0, 90));
      const before = await menuText(), began = Date.now();
      const clicked = await page.locator('#menu button', { hasText: new RegExp(target) }).first()
        .click({ timeout: 3000 }).then(() => true, () => false);
      await page.waitForTimeout(800);
      if (target === 'MAIN MENU') await over(page);
      const after = await menuText(), now = await stats(page);
      const layer = await page.evaluate(() => !!document.querySelector(
        'body > div[style*="z-index: 15"]'));
      console.log(`${label} tap ${target} ${delay} ms after arrival: clicked ${clicked}, menu changed `
        + `${before !== after}, phase "${now.phase}", level ${now.level}, layer left ${layer}, `
        + `zoom ${now.zoom?.toFixed(2)}, took ${Date.now() - began} ms`);
      await page.screenshot({ path: `${OUT}${TAG}tap-${target.replace(' ', '')}-${delay}.png` });
      await context.close();
    }
  }
}

/**
 * HOMESKY: one fly to the home at real speed, then screenshots back to back from the landing's
 * end for HOLD ms (default 1500), each with the weather, the cover field's levels, the veil and
 * what the HUD's clock card says: what the home shows and says a moment after landing.
 */
async function homesky(size, seed, label) {
  const { page, context } = await open(size, seed, '');
  await tap(page, 1);
  await phaseIs(page, 'landing');
  await page.waitForFunction(() => window.__game.renderer.drawnZoom >= 0.299, null,
    { timeout: 60000, polling: 'raf' });
  const began = Date.now();
  for (let shot = 0; Date.now() - began < (Number(env.HOLD) || 1500); shot++) {
    const state = await page.evaluate(() => {
      const sky = window.__game.weather, field = window.__game.coverField;
      const fly = window.__game.renderer.flyView.stats;
      return { veil: +fly.veil.toFixed(2), chunksMissing: fly.fieldMissing,
        missingAtVeil: fly.fieldMissingAtVeil, kind: sky.kind,
        rain: +sky.rain.toFixed(2), snow: +sky.snow.toFixed(2), wet: +sky.wetness.toFixed(2),
        airC: +sky.tempC.toFixed(1), trackC: +sky.trackC.toFixed(1),
        field: Object.values(field).map((one) => +one.toFixed(2)).join('/'),
        hud: [...document.querySelectorAll('div,span')].map((one) => one.innerText || '')
          .filter((text) => /\d\d:\d\d/.test(text) && text.length < 60).slice(0, 1) };
    });
    console.log(`${label} +${Date.now() - began} ms ${JSON.stringify(state)}`);
    writeFileSync(`${OUT}${TAG}home-${shot}.jpg`, await page.screenshot({ type: 'jpeg', quality: 85, scale: 'css' }));
  }
  await context.close();
}

/** Taps in the middle of the fly; the page hidden and back; the phone turned: each ends landed. */
async function safety(size, seed, label) {
  const { page, context } = await open(size, seed, '');
  await tap(page, 1);
  for (const name of ['cruise', 'joining', 'over']) {
    await phaseIs(page, name);
    for (const part2 of [0.35, 0.6, 0.8]) await page.touchscreen.tap(size[0] / 2, size[1] * part2);
  }
  await over(page);
  await page.waitForTimeout(1500);
  console.log('taps on the way: at', (await stats(page)).level, 'home menu up',
    await page.evaluate(() => !!document.querySelector('.hmenu')));
  await report(page, label + '-taps');
  await tap(page, -1);
  await phaseIs(page, 'joining');
  const hide = (isHidden) => page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
    document.dispatchEvent(new Event('visibilitychange'));
    return window.__game.renderer.flyView.stats.metres;
  }, isHidden);
  const before = await hide(true);
  await page.waitForTimeout(3000);
  const after = await hide(false);
  console.log('hidden for 3 s: moved', Math.round(after - before), 'm');
  await over(page);
  await report(page, label + '-hidden');
  await page.waitForTimeout(2500);
  for (const name of ['cruise', 'joining']) for (const way of [1, -1]) {
    await page.setViewportSize({ width: size[0], height: size[1] });
    await page.waitForTimeout(1500);
    await tap(page, way);
    await phaseIs(page, name);
    await page.setViewportSize({ width: size[1], height: size[0] });
    const turnedAt = Date.now();
    await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase
      && !document.querySelector('body > div[style*="z-index: 15"]')
      && window.__game.renderer.drawnZoom > 0.25, null, { timeout: 40000 })
      .then(() => console.log('landed', Date.now() - turnedAt, 'ms after the turn'),
        () => console.log('NOT LANDED 40 s after the turn'));
    await page.waitForTimeout(1500);
    const now = await stats(page);
    console.log(`turned in ${name}, way ${way}: at ${now.level}, phase "${now.phase}", broken off `
      + `${now.dropped}, zoom ${now.zoom?.toFixed(2)}, layer left ${await page.evaluate(() =>
        !!document.querySelector('body > div[style*="z-index: 15"]'))}, menu shown `
      + await page.evaluate(() => getComputedStyle(document.getElementById('menu')).visibility
        + ' ' + document.getElementById('menu').style.pointerEvents));
    await page.screenshot({ path: `${OUT}${TAG}turned-${name}-${way}.png` });
    await page.evaluate(() => Object.assign(window.__kept, { rows: [], joins: [] }));
  }
  await context.close();
}

if (part === 'seeds') for (const seed of SEEDS) {
  const { page, context } = await open(SIZES[0], seed, '');
  console.log('seed', seed, (await stats(page)).level);
  await context.close();
}
if (part !== 'seeds') for (const seed of SEEDS) for (const size of SIZES) {
  const label = `${size.join('x')}-s${seed}`;
  if (want('compare') || want('track')) {
    const { page, context } = await open(size, seed, '');
    const track = (await stats(page)).level;
    console.log(label, track);
    const client = env.PROF ? await context.newCDPSession(page) : null;
    for (const way of [1, -1]) {
      let origin = 0;
      if (client) {
        await client.send('Profiler.enable');
        await client.send('Profiler.setSamplingInterval', { interval: 250 });
        await client.send('Profiler.start');
        origin = await page.evaluate(() => performance.now());
      }
      await tap(page, way);
      await over(page);
      if (client) {
        const { profile } = await client.send('Profiler.stop');
        const rows = await page.evaluate(() => window.__kept.rows);
        printWorst(profile, origin, rows, 4);
      }
      await report(page, `${label}-${track}-${way > 0 ? 'story' : 'menu'}`);
      await page.waitForTimeout(2500);
    }
    await context.close();
  }
  if (want('safety')) await safety(size, seed, label);
  if (part === 'tapwalk') await tapwalk(size, seed, label);
  if (part === 'homesky') await homesky(size, seed, label);
  if (want('film')) {
    const { page, context } = await open(size, seed, '&flyslow=' + SLOW);
    for (const way of [1, -1]) {
      await tap(page, way);
      const shots = await film(page);
      // (FULL=1: whole frames through the landing's fade, 6 from the tiles' hand-over zoom 0.26 to
      // the level's own zoom: FADE=1; else the frames where the sheets give way to the tiles)
      if (env.FULL) {
        const kept = env.FADE ? fadeFrames(shots) : shots.filter((shot) => shot.zoom > 0.15
          && shot.zoom < 0.32);
        kept.forEach((shot, at) => writeFileSync(`${OUT}${TAG}full-${label}-${way > 0 ? 'story'
          : 'menu'}-${shot.phase}-${(shot.zoom).toFixed(3)}-${at}.jpg`, shot.picture));
      }
      await report(page, `film-${label}-${way > 0 ? 'story' : 'menu'}`);
      await sheets(shots, `${label}-${way > 0 ? 'story' : 'menu'}`);
      await page.waitForTimeout(3000);
    }
    await context.close();
  }
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('\n') : 'page errors: 0');
await browser.close();
server.stop();
process.exit(0);
