// er-run.mjs - worker ER's copy of eq-run.mjs (main mode only changed: --minahead N picks a seed with
// N cars started before you, and every snapshot reads the road between each pair of starts: the road
// only the cars N+ starts ahead drove). eq-run.mjs - worker EQ's copy of ep-run.mjs (worker EP's measure) with TRACKS=1 -> &tracks=1, a
// reader that makes the tiles the store would draw, the store's bytes and the replay's cost in the
// snapshots. TYRE TRACKS, STEP 1 MEASURE (worker EP, no game code changed). The real game on the
// deterministic stepped clock (tools/lib/determinism.mjs), fast-forwarded in fake time.
//   node tools/scratch/ep-run.mjs <level> main   [--ai 5] [--frames 14000] [--shots 1]
//       a stage with cars started before you, you on the demo driver: every 10 s of fake time the
//       tiles held, how much of the road ahead has marks (fraction + mean alpha) in 4 windows, each
//       AI car's own LIVE marks (past where it was placed), the wear map along the road; pictures
//       at 844x390 at the start and as you pass 2, 4 and 6 km; a teleport behind a far car.
//   node tools/scratch/ep-run.mjs <level> lines  [--ai 4]
//       you on pole, AI behind: each AI car's lateral offset from the racing line every 0.25 s.
//   node tools/scratch/ep-run.mjs <level> replay [--cars 5]
//       a naive replay of N cars' wheel passes into the wear map: ms, visits, cells, heap.
// Output: JSON lines on stdout, pictures in OUT (default tools/scratch/ep-out).
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';

const level = process.argv[2] || 'sweaty-lamb', mode = process.argv[3] || 'main';
const opt = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const OUT = process.env.OUT || 'tools/scratch/ep-out';
mkdirSync(OUT, { recursive: true });
const say = (obj) => console.log(JSON.stringify(obj));
const TRK = process.env.TRACKS === '1' ? '&tracks=1' : '';
const SKIP = ['main', 'fade', 'tele', 'cost', 'shots', 'loadms', 'prof'].includes(mode) ? '' : '&skip=world,ground,car';

// ---------------------------------------------------------------- page side
/** Marks alpha reader over the tiles (or the one layer): alphaAt(x, y) in 0..255. */
async function reader() {
  const game = window.__game;
  const { MARK_EXTENT, MARK_PPM } = await import('/src/marks.ts');
  const tiles = game.marks.tiles, cache = new Map();
  const imageOf = (tileX, tileY) => {
    const key = tileX + ',' + tileY;
    if (cache.has(key)) return cache.get(key);
    let data = null;
    let tile = tiles.byKey.get((tileX + 32768) * 65536 + tileY + 32768);
    if (!tile && game.marks.tracks) {
      game.marks.forEachTile([tileX * 256 + 1, tileY * 256 + 1, tileX * 256 + 2, tileY * 256 + 2], () => {});
      tile = tiles.byKey.get((tileX + 32768) * 65536 + tileY + 32768);
    }
    if (tile) data = tile.ctx.getImageData(0, 0, 256, 256).data;
    cache.set(key, data);
    return data;
  };
  let layerData = null;
  if (!tiles) {
    const canvas = game.marks.canvas;
    layerData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  }
  const alphaAt = (x, y) => {
    const u = Math.floor((x + MARK_EXTENT) * MARK_PPM), v = Math.floor((y + MARK_EXTENT) * MARK_PPM);
    if (layerData) {
      if (u < 0 || v < 0 || u >= layerData.width || v >= layerData.height) return 0;
      return layerData.data[(v * layerData.width + u) * 4 + 3];
    }
    const data = imageOf(Math.floor(u / 256), Math.floor(v / 256));
    return data ? data[((v & 255) * 256 + (u & 255)) * 4 + 3] : 0;
  };
  return { alphaAt, tiles };
}

/** Page side: marked share of the road between two stage distances (a window). */
async function windowCover([windows, extra]) {
  const game = window.__game;
  const { racingLine } = await import('/src/ai/line.ts');
  const line = racingLine(game.level), pts = line.pts, rd = extra || await window.__reader();
  const out = [];
  for (const [from, to] of windows) {
    let points = 0, marked = 0, alphaSum = 0;
    for (let i = 0; i < line.n; i += 2) {
      const p = pts[i];
      if (p.dist < from || p.dist > to) continue;
      points++;
      let hits = 0, best = 0;
      for (let off = -4; off <= 4; off += 0.2) {
        const a = rd.alphaAt(p.x + p.nx * off, p.y + p.ny * off);
        if (a > 12) hits++;
        if (a > best) best = a;
      }
      if (hits >= 2) { marked++; alphaSum += best; }
    }
    out.push({ from, to, points, shareMarked: points ? +(marked / points).toFixed(3) : null,
      meanAlpha: marked ? Math.round(alphaSum / marked) : 0 });
  }
  return out;
}

/** Page side: each car's stored passes: how many of its segments are still visible (alpha > 0.01), by the store's own fade. */
function perCar() {
  const tr = window.__game.marks.tracks;
  if (!tr) return null;
  const st = tr.store, now = tr.now(), cars = new Map();
  for (const entry of st.byTile.values()) for (const ch of entry.chunks) {
    let c = cars.get(ch.car);
    if (!c) cars.set(ch.car, c = { seg: 0, vis: 0, newestAge: Infinity, oldestAge: 0 });
    for (let i = 1; i < ch.n; i++) {
      const t = ch.data[i * 4 + 2], packed = ch.data[i * 4 + 3], kid = Math.floor(packed / 2);
      if (packed - kid * 2 <= 0) continue;
      const stretch = st.kinds[kid].stretch ?? 1, age = now - t;
      const steps = age < 90 * stretch ? 0 : Math.floor((age / stretch - 90) / 4) + 1;
      c.seg++;
      if (steps < 16 && (packed - kid * 2) * Math.pow(0.85, steps) >= 0.01) c.vis++;
      c.newestAge = Math.min(c.newestAge, age);
      c.oldestAge = Math.max(c.oldestAge, age);
    }
  }
  const rows = [...cars.values()].filter((c) => c.seg > 20);
  return { cars: rows.length, withHalfVisible: rows.filter((c) => c.vis / c.seg >= 0.5).length,
    withNoneVisible: rows.filter((c) => c.vis === 0).length,
    visibleShare: +(rows.reduce((a, c) => a + c.vis, 0) / Math.max(1, rows.reduce((a, c) => a + c.seg, 0))).toFixed(3),
    oldestAgeS: Math.round(Math.max(0, ...rows.map((c) => c.oldestAge))) };
}

/** Page side: one snapshot of the world for the main run. */
async function snap() {
  const extra = { p0: window.__p0 };
  const game = window.__game, car = game.car, tiles = game.marks.tiles;
  const { wearMap } = await import('/src/world/wear.ts');
  const prog = car._prog ?? 0, fin = game.level.stage.finish;
  const wins = [[prog - 400, prog - 20], [prog + 30, prog + 230], [prog + 230, prog + 700],
    [prog + 700, prog + 2000]].map(([a, b]) => [Math.max(0, a), Math.min(fin, b)])
    .filter(([a, b]) => b > a);
  const before = tiles ? new Set(tiles.byKey.keys()) : null;
  const rd = await window.__reader();
  const cover = await window.__windowCover([wins, rd]);
  const ai = [], starts = [...extra.p0.values()].filter((d) => d > 60).sort((a, b) => a - b), uniq = [];
  // (the road between two starts: only the cars started at or past it drove it)
  for (let i = 0; i < starts.length; i++) {
    const from = (i ? starts[i - 1] : 0) + 20, to = starts[i] - 20;
    if (to - from < 40) continue;
    const [c] = await window.__windowCover([[[from, to]], rd]);
    uniq.push({ carsPassed: starts.length - i, from: Math.round(from), to: Math.round(to), share: c.shareMarked, alpha: c.meanAlpha });
  }
  for (const entry of game.ai) {
    const c = entry.car, p0 = extra.p0.get(c) ?? 0, p = c._prog ?? 0;
    const live = p - 30 > p0 + 40 ? (await window.__windowCover([[[p0 + 40, p - 30]], rd]))[0] : null;
    ai.push({ num: c.num, slot: c._slot, p0: Math.round(p0), prog: Math.round(p),
      aheadOfMe: Math.round(p - prog), live });
  }
  // (the reader made tiles the real game would not have: put them back)
  if (before) for (const [key, tile] of [...tiles.byKey]) if (!before.has(key)) {
    tiles.byKey.delete(key);
    tile.ctx.clearRect(0, 0, 256, 256);
    tile.live.clear();
    tiles.pool.push(tile);
  }
  let changed = 0;
  for (const cell of wearMap.values()) if (cell.current !== cell.orig) changed++;
  return { prog: Math.round(prog), tiles: tiles ? tiles.byKey.size : null,
    pool: tiles ? tiles.pool.length : null, stamps: game.marks.stamps, perCar: window.__perCar(), uniq, wearCells: wearMap.size,
    wearChanged: changed, cover, ai, store: await window.__storeStats(), raceT: +(game.race.t || 0).toFixed(1) };
}

/** Page side: the track store's bytes and the replay's cost (?tracks). */
async function storeStats() {
  const tr = window.__game.marks.tracks;
  if (!tr) return null;
  const { replayStateOf } = await import('/src/world/trackwear.ts');
  const s = tr.store, r = replayStateOf(s).stats;
  let unreplayed = 0;
  for (const e of s.byTile.values()) for (const c of e.chunks) if (!c.replayed) unreplayed++;
  return { bytes: s.bytes, chunks: s.chunks, points: s.points, tilesIndexed: s.byTile.size, kinds: s.kinds.length,
    refused: s.refused, unreplayed, replay: { ...r, ms: +r.ms.toFixed(1), worstCallMs: +r.worstCallMs.toFixed(2) } };
}

/** Page side (?tracks): the real cost of the lazy replay with the player at a stage distance. */
async function costAt(dist) {
  const g = window.__game, tr = g.marks.tracks;
  if (!tr) return null;
  const tw = await import('/src/world/trackwear.ts');
  const { racingLine } = await import('/src/ai/line.ts');
  const line = racingLine(g.level);
  let i = 0;
  while (i < line.n - 2 && line.pts[i].dist < dist) i++;
  const p = line.pts[i], st = tw.replayStateOf(tr.store);
  st.scanClock = -Infinity;
  const before = { ...st.stats }, calls = [];
  for (let n = 0; n < 4000; n++) {
    const t0 = window.__realNow();
    tw.stepTrackWear(tr, p.x, p.y);
    calls.push(window.__realNow() - t0);
    if (st.at >= st.queue.length && n > 0) break;
  }
  calls.sort((a, b) => a - b);
  const sum = calls.reduce((a, b) => a + b, 0);
  return { dist, calls: calls.length, totalMs: +sum.toFixed(1), worstMs: +calls[calls.length - 1].toFixed(2),
    p95Ms: +calls[Math.floor(calls.length * 0.95)].toFixed(3),
    tiles: st.stats.tiles - before.tiles, cars: st.stats.cars - before.cars, points: st.stats.points - before.points };
}

/** Page side: the first stretch (>= 80 m) of a surface along the racing line: [from, to] or null. */
async function findStretch(surfaceId) {
  const g = window.__game, w = await import('/src/world/wear.ts');
  const { racingLine } = await import('/src/ai/line.ts');
  const line = racingLine(g.level);
  let from = null, last = null;
  for (let i = 0; i < line.n; i++) {
    const p = line.pts[i], id = w.groundSurfaceAt(p.x, p.y).id;
    if (id === surfaceId) { if (from === null) from = p.dist; last = p.dist; }
    else if (from !== null) { if (last - from >= 80) return [from, last]; from = null; }
  }
  return from !== null && last - from >= 80 ? [from, last] : null;
}

/** Page side: wear along stage distances: cells present/changed, mean rut, surface ids. */
async function wearAlong([from, to]) {
  const game = window.__game, w = await import('/src/world/wear.ts');
  const { racingLine } = await import('/src/ai/line.ts');
  const line = racingLine(game.level);
  let n = 0, present = 0, changed = 0, rutSum = 0, rutN = 0;
  const kinds = {};
  for (let i = 0; i < line.n; i++) {
    const p = line.pts[i];
    if (p.dist < from || p.dist > to) continue;
    for (const off of [-0.8, 0.8]) {
      const x = p.x + p.nx * off, y = p.y + p.ny * off;
      n++;
      const cell = w.wearMap.get(w.wearKey(Math.floor(x / w.WEAR_CELL), Math.floor(y / w.WEAR_CELL)));
      if (cell) present++;
      if (cell && cell.current !== cell.orig) { changed++; kinds[cell.orig + '>' + cell.current] = (kinds[cell.orig + '>' + cell.current] || 0) + 1; }
      const rut = w.rutAt(x, y);
      if (rut > 0) rutN++;
      rutSum += rut;
    }
  }
  return { from, to, samples: n, cellPresent: present, cellChanged: changed, rutPositive: rutN,
    meanRutCm: n ? +(rutSum / n * 100).toFixed(3) : 0, kinds };
}

/** Page side: the sim cost of marks calls and the draw of the tiles in view. */
function installTimers() {
  const game = window.__game, real = window.__realNow, t = { stamp: [0, 0], fade: [0, 0], draw: [0, 0], live: [0, 0], make: [0, 0] };
  const wrap = (obj, name, key) => {
    const was = obj[name];
    obj[name] = (...args) => {
      const t0 = real();
      const r = was.apply(obj, args);
      t[key][0] += real() - t0; t[key][1]++;
      return r;
    };
  };
  wrap(game.marks, 'stamp', 'stamp');
  wrap(game.marks, 'fade', 'fade');
  if (game.marks.forEachTile) wrap(game.marks, 'forEachTile', 'draw');
  if (game.marks.tracks) wrap(game.marks.tracks, 'liveMark', 'live');
  // (the tiles made from the store: made on a level's first mark, so wrapped when they are there)
  window.__wrapMake = () => {
    const tiles = game.marks.tiles;
    if (!tiles || !tiles.onMake || tiles.__wrapped) return;
    tiles.__wrapped = true;
    wrap(tiles, 'onMake', 'make');
  };
  window.__ept = t;
}

async function takeTimers() {
  const t = window.__ept, out = {};
  for (const k of Object.keys(t)) {
    out[k] = { calls: t[k][1], totalMs: +t[k][0].toFixed(2),
      usPerCall: t[k][1] ? +(t[k][0] / t[k][1] * 1000).toFixed(2) : 0 };
    t[k][0] = 0; t[k][1] = 0;
  }
  return out;
}

/** Page side: place the player on the racing line at a stage distance, facing along it. */
async function teleport([dist, behind]) {
  const game = window.__game, car = game.car;
  const { racingLine } = await import('/src/ai/line.ts');
  const line = racingLine(game.level);
  let i = 0;
  while (i < line.n - 2 && line.pts[i].dist < dist - behind) i++;
  const p = line.pts[i], q = line.pts[i + 1];
  car.x = p.x; car.y = p.y; car.heading = Math.atan2(q.y - p.y, q.x - p.x);
  car.vx = Math.cos(car.heading) * 5; car.vy = Math.sin(car.heading) * 5;
  car._p = null; car.prevWheels = null;
}

/** Page side: fresh tile numbers for the memory cost. */
async function memory() {
  if (window.gc) window.gc();
  const m = performance.memory;
  return m ? { used: m.usedJSHeapSize, total: m.totalJSHeapSize } : null;
}

// ---------------------------------------------------------------- browser side
async function openPage(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(() => { window.__realNow = performance.now.bind(performance); });
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${base}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&bundle=0&level=${level}${SKIP}${TRK}`,
    'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  return { page, errors };
}

async function launch(page, opts, seed) {
  await page.evaluate((s) => window.__rt.seed(s), seed);
  await page.evaluate(launchLevel, [level, opts]);
  await page.waitForTimeout(SETTLE_MS);
}

const injectSrc = () => `window.__reader = ${reader.toString()}; window.__windowCover = ${windowCover.toString()}; window.__snap = ${snap.toString()}; window.__perCar = ${perCar.toString()}; window.__wearAlong = ${wearAlong.toString()}; window.__storeStats = ${storeStats.toString()}; window.__costAt = ${typeof costAt === 'function' ? costAt.toString() : 'null'};`;
async function injectHelpers(page) {
  await page.evaluate(`window.__reader = ${reader.toString()}; window.__windowCover = ${windowCover.toString()}; window.__snap = ${snap.toString()}; window.__perCar = ${perCar.toString()}; window.__wearAlong = ${wearAlong.toString()}; window.__storeStats = ${storeStats.toString()}; window.__costAt = ${typeof costAt === 'function' ? costAt.toString() : 'null'};`);
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
try {
  const { page, errors } = await openPage(browser, server.url);
  const shot = (name) => page.screenshot({ path: `${OUT}/ep-${level}-${name}.png` });

  if (mode === 'main') {
    const AI = +opt('--ai', 5), FRAMES = +opt('--frames', 14000);
    let info = null;
    for (let seed = 1; seed <= 80; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      info = await page.evaluate(() => {
        const g = window.__game;
        return { ahead: g.ai.filter((e) => e.car._slot < 0).length, home: (g.aiDone || []).length,
          tracksMs: g.stageTracksMs ?? null, stamps: g.marks.stamps, finish: g.level.stage.finish,
          tiles: g.marks.tiles ? g.marks.tiles.byKey.size : null };
      });
      if (info.ahead + info.home >= +opt('--minahead', 3)) { info.seed = seed; break; }
    }
    info.tracksRealMs = await page.evaluate(async () => {
      const m = await import('/src/game/stagetracks.ts');
      if (window.__game.marks.tracks) window.__game.marks.tracks.clear();
      const t0 = window.__realNow();
      m.layStageTracks();
      return +(window.__realNow() - t0).toFixed(1);
    });
    say({ what: 'launch', level, ...info });
    await page.evaluate(installDriver);
    await injectHelpers(page);
    await page.evaluate(installTimers);
    await page.evaluate(() => {
      window.__p0 = new Map();
      for (const e of window.__game.ai) window.__p0.set(e.car, e.car._prog ?? 0);
    });
    // (fake time starts at the launch: the start countdown, then green)
    await page.evaluate(() => window.__rt.step(5));
    say({ what: 'wear-at-load', window: await page.evaluate((a) => window.__wearAlong(a), [0, 1500]) });
    say({ what: 'percar-load', perCar: await page.evaluate('window.__perCar()') });
    await shot('start');
    const fin = info.finish, shotsAt = (fin < 5000 ? [1000, 2000, 3000] : [2000, 4000, 6000]).filter((d) => d < fin - 150);
    let frame = 0;
    const doneShots = new Set();
    while (frame < FRAMES) {
      await page.evaluate((n) => { window.__rt.step(n); if (window.__wrapMake) window.__wrapMake(); }, 60);
      frame += 60;
      const prog = await page.evaluate(() => window.__game.car._prog ?? 0);
      for (const d of shotsAt) if (prog >= d - 20 && !doneShots.has(d)) {
        doneShots.add(d);
        // the camera follows: the road ahead is in view
        say({ what: 'at-km', km: d / 1000, frame, fakeS: +(frame / 60).toFixed(0),
          snap: await page.evaluate('window.__snap()') });
        say({ what: 'timers', t: await page.evaluate(takeTimers) });
        await shot(`km${d / 1000}`);
      }
      if (frame % 1800 === 0) say({ what: 'tick', frame, fakeS: frame / 60, prog: Math.round(prog),
        snap: await page.evaluate('window.__snap()') });
      if (prog >= fin - 60) break;
    }
    say({ what: 'wear-after', driven: await page.evaluate((a) => window.__wearAlong(a), [0, 1500]),
      further: await page.evaluate((a) => window.__wearAlong(a), [fin * 0.5, fin * 0.5 + 1500]) });
    say({ what: 'memory', mem: await page.evaluate(memory) });
    // teleport: stand behind the furthest-ahead AI car (if still on the road) and look
    const far = await page.evaluate(() => {
      const g = window.__game;
      const list = g.ai.map((e) => ({ num: e.car.num, prog: e.car._prog ?? 0 })).sort((a, b) => b.prog - a.prog);
      return { list, player: g.car._prog };
    });
    say({ what: 'teleport-candidates', far });
  } else if (mode === 'fade' || mode === 'tele') {
    const AI = +opt('--ai', 3);
    let info = null;
    for (let seed = 1; seed <= 60; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      info = await page.evaluate(() => {
        const g = window.__game;
        return { ahead: g.ai.filter((e) => e.car._slot < 0).length, behind: g.ai.filter((e) => e.car._slot > 0).length,
          home: (g.aiDone || []).length, finish: g.level.stage.finish };
      });
      if (info.behind === 0 && info.ahead >= 2) { info.seed = seed; break; }
    }
    say({ what: 'launch', level, mode, ...info });
    await page.evaluate(injectSrc());
    await page.evaluate(() => {
      window.__p0 = new Map();
      for (const e of window.__game.ai) window.__p0.set(e.car, e.car._prog ?? 0);
      // the player stands still: no input
      window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    });
    if (mode === 'fade') {
      const minP0 = await page.evaluate(() => Math.min(...[...window.__p0.values()]));
      const win = [[60, Math.max(120, minP0 - 60)]];
      const times = [5, 30, 60, 85, 95, 105, 115, 125, 135, 145, 155, 165];
      let t = 0;
      for (const T of times) {
        await page.evaluate((n) => window.__rt.step(n), (T - t) * 60);
        t = T;
        const rd = await page.evaluate(async (w) => window.__windowCover([w, await window.__reader()]), win);
        say({ what: 'fade', fakeS: T, window: rd[0] });
        if ([5, 95, 125].includes(T)) await shot('fade-t' + T);
      }
    } else {
      await page.evaluate((n) => window.__rt.step(n), 600);
      const list = await page.evaluate(() => window.__game.ai.map((e) => ({ num: e.car.num, prog: e.car._prog })));
      const far = list.sort((a, b) => b.prog - a.prog)[Math.min(2, list.length - 1)];
      say({ what: 'tele-target', far, player: await page.evaluate(() => window.__game.car._prog) });
      await page.evaluate(teleport, [far.prog, 60]);
      await page.evaluate((n) => window.__rt.step(n), 6);
      const cov = async () => page.evaluate(async (w) => window.__windowCover([[w], await window.__reader()]), [far.prog - 250, far.prog - 70]);
      say({ what: 'tele-behind-car', window: await cov() });
      await shot('tele-0s');
      await page.evaluate((n) => window.__rt.step(n), 360);
      say({ what: 'tele-after-6s', carProg: await page.evaluate(() => window.__game.ai.map((e) => Math.round(e.car._prog))), window: await cov() });
      await shot('tele-6s');
    }
  } else if (mode === 'cost') {
    // the replay's real cost: the player stands at stage distances, the replay is called by hand
    // (real clock), until each position's tiles are done
    const AI = +opt('--ai', 5);
    let info = null;
    for (let seed = 1; seed <= 25; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      info = await page.evaluate(() => { const g = window.__game;
        return { ahead: g.ai.filter((e) => e.car._slot < 0).length, home: (g.aiDone || []).length, finish: g.level.stage.finish }; });
      if (info.ahead + info.home >= 3) { info.seed = seed; break; }
    }
    say({ what: 'launch', level, ...info });
    await page.evaluate(injectSrc());
    for (const d of [300, 900, 1500]) {
      if (d > info.finish - 100) continue;
      say({ what: 'cost', cost: await page.evaluate((x) => window.__costAt(x), d),
        wear: await page.evaluate((a) => window.__wearAlong(a), [d - 250, d + 250]),
        store: await page.evaluate('window.__storeStats()') });
    }
  } else if (mode === 'shots') {
    // pictures at both phone sizes: the stage ahead with the earlier cars' tracks (at --at m), and
    // a stretch of --salt (a surface id) turned by the cars already through
    const AI = +opt('--ai', 5), AT = +opt('--at', 1200), SURF = opt('--surf', '');
    let info = null;
    for (let seed = 1; seed <= 25; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      info = await page.evaluate(() => { const g = window.__game;
        return { ahead: g.ai.filter((e) => e.car._slot < 0).length, home: (g.aiDone || []).length, finish: g.level.stage.finish }; });
      if (info.ahead + info.home >= 3) { info.seed = seed; break; }
    }
    say({ what: 'launch', level, ...info });
    await page.evaluate(injectSrc());
    await page.evaluate(`window.__findStretch = ${findStretch.toString()}`);
    let at = AT, stretch = null;
    if (SURF) {
      stretch = await page.evaluate((s) => window.__findStretch(s), SURF);
      say({ what: 'stretch', surf: SURF, stretch });
      if (stretch) at = Math.max(60, stretch[0] + 20);
    }
    await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false }); });
    // (the race is started first: the start holds the car until the green)
    await page.evaluate((n) => window.__rt.step(n), 600);
    await page.evaluate(teleport, [at, 70]);
    await page.evaluate((n) => window.__rt.step(n), 300);
    const w0 = stretch ? stretch[0] : at - 100, w1 = stretch ? stretch[1] : at + 400;
    say({ what: 'wear', wear: await page.evaluate((a) => window.__wearAlong(a), [w0, Math.min(w1, w0 + 400)]),
      store: await page.evaluate('window.__storeStats()') });
    await page.screenshot({ path: `${OUT}/eq-${level}-${SURF || 'ahead'}-844x390.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate((n) => window.__rt.step(n), 120);
    await page.screenshot({ path: `${OUT}/eq-${level}-${SURF || 'ahead'}-390x844.png` });
  } else if (mode === 'loadms') {
    // the load cost: layStageTracks timed on the REAL clock (the tool's fake clock reads 0), the
    // first launch of the page (cold code) and the next ones
    const out = [];
    for (let run = 0; run < 4; run++) {
      await page.evaluate(() => { window.__fakeNow = performance.now; performance.now = window.__realNow; });
      await page.evaluate((s) => window.__rt.seed(s), 5);
      await page.evaluate(launchLevel, [level, { ai: 5, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }]);
      await page.evaluate(() => { performance.now = window.__fakeNow; });
      await page.waitForTimeout(SETTLE_MS);
      out.push(await page.evaluate(() => ({ ms: +(window.__game.stageTracksMs ?? -1).toFixed(1),
        ahead: window.__game.ai.filter((e) => e.car._slot < 0).length, home: (window.__game.aiDone || []).length,
        bytes: window.__game.marks.tracks ? window.__game.marks.tracks.store.bytes : null })));
    }
    say({ what: 'loadms', level, runs: out });
  } else if (mode === 'prof') {
    // a CPU profile of the stage run on the demo driver: the top self-time functions
    const AI = +opt('--ai', 5), FRAMES = +opt('--frames', 3600);
    for (let seed = 1; seed <= 25; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      const ok = await page.evaluate(() => { const g = window.__game; return g.ai.filter((e) => e.car._slot < 0).length + (g.aiDone || []).length; });
      if (ok >= 3) break;
    }
    await page.evaluate(installDriver);
    await page.evaluate((n) => window.__rt.step(n), 600);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
    for (let frame = 0; frame < FRAMES; frame += 60) await page.evaluate((n) => window.__rt.step(n), 60);
    const { profile } = await cdp.send('Profiler.stop');
    const self = new Map(), byId = new Map(profile.nodes.map((n) => [n.id, n]));
    const dts = profile.timeDeltas;
    profile.samples.forEach((id, i) => {
      const n = byId.get(id), key = n.callFrame.functionName + ' ' + n.callFrame.url.split('/').slice(-1)[0] + ':' + n.callFrame.lineNumber;
      self.set(key, (self.get(key) || 0) + dts[i] / 1000);
    });
    const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, +v.toFixed(1)]);
    say({ what: 'prof', frames: FRAMES, totalMs: +(dts.reduce((a, b) => a + b, 0) / 1000).toFixed(0), top });
  } else if (mode === 'extra') {
    await launch(page, { ai: 3, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, 5);
    say({ what: 'at-launch', level, shift: await page.evaluate(() => ({ shiftX: window.__game.marks.shiftX, shiftY: window.__game.marks.shiftY,
      tiles: window.__game.marks.tiles ? window.__game.marks.tiles.byKey.size : null, stamps: window.__game.marks.stamps,
      start: [Math.round(window.__game.car.x), Math.round(window.__game.car.y)], bounds: window.__game.level.bounds, floor: window.__game.level.floor })) });
  } else if (mode === 'lines') {
    const AI = +opt('--ai', 4), FRAMES = +opt('--frames', 24000);
    for (let seed = 1; seed <= 40; seed++) {
      await launch(page, { ai: AI, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, seed);
      const slot = await page.evaluate(() => window.__game.ai.every((e) => e.car._slot > 0) && !(window.__game.aiDone || []).length);
      if (slot) { say({ what: 'launch', level, seed }); break; }
    }
    await page.evaluate(installDriver);
    const sampler = () => {
      const g = window.__game;
      window.__lat = new Map();
      window.__linePts = null;
    };
    await page.evaluate(sampler);
    const rows = [];
    const sample = async () => page.evaluate(async () => {
      const g = window.__game;
      const { racingLine } = await import('/src/ai/line.ts');
      const line = racingLine(g.level), pts = line.pts, out = [];
      for (const e of g.ai) {
        const c = e.car, d = c._prog;
        if (d == null || c._slot == null) continue;
        let lo = 0, hi = line.n - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].dist <= d) lo = mid; else hi = mid; }
        const p = pts[lo];
        out.push([c.num, +d.toFixed(1), +((c.x - p.x) * p.nx + (c.y - p.y) * p.ny).toFixed(2),
          +Math.hypot(c.vx, c.vy).toFixed(1)]);
      }
      return { fin: g.level.stage.finish, out, playerProg: g.car._prog };
    });
    let frame = 0, fin = 0;
    while (frame < FRAMES) {
      await page.evaluate((n) => window.__rt.step(n), 15);
      frame += 15;
      const s = await sample();
      fin = s.fin;
      for (const r of s.out) rows.push(r);
      if (frame % 3000 === 0) {
        const mx = Math.max(0, ...s.out.map((r) => r[1]));
        say({ what: 'tick', frame, maxProg: mx });
        if (s.out.length && s.out.every((r) => r[1] >= fin - 30)) break;
      }
    }
    writeFileSync(`${OUT}/ep-${level}-lines.json`, JSON.stringify({ level, fin, rows }));
    say({ what: 'lines-saved', rows: rows.length, fin });
  } else if (mode === 'replay') {
    const CARS = +opt('--cars', 5);
    await launch(page, { ai: 0, diff: 2, laps: 1, weather: { mode: 'dry', season: 2, seed: 4 } }, 1);
    await page.evaluate(() => window.__rt.step(5));
    say({ what: 'mem-before', mem: await page.evaluate(memory) });
    const res = await page.evaluate(async ([cars]) => {
      const game = window.__game, car = game.car, real = window.__realNow;
      const w = await import('/src/world/wear.ts');
      const { racingLine } = await import('/src/ai/line.ts');
      const line = racingLine(game.level), pts = line.pts;
      let visits = 0;
      const get = w.wearMap.get.bind(w.wearMap);
      w.wearMap.get = (k) => { visits++; return get(k); };
      const out = [];
      const base0 = w.wearMap.size;
      const run = (stepM, car_i) => {
        const dt = stepM / 35;
        const off = ((car_i % 5) - 2) * 0.9;   // a car's own line off the racing line
        const t0 = real();
        let steps = 0;
        let dist = 0;
        for (let i = 0; i < line.n - 1; i++) {
          const p = pts[i], q = pts[i + 1];
          const seg = Math.hypot(q.x - p.x, q.y - p.y) || 1e-6;
          for (let s = 0; s < seg; s += stepM) {
            const f = s / seg;
            car.x = p.x + (q.x - p.x) * f + p.nx * off; car.y = p.y + (q.y - p.y) * f + p.ny * off;
            car.heading = Math.atan2(q.y - p.y, q.x - p.x);
            car.vx = Math.cos(car.heading) * 35; car.vy = Math.sin(car.heading) * 35;
            w.stepWear(car, dt, 0);
            steps++;
          }
        }
        return { ms: real() - t0, steps };
      };
      for (const stepM of [0.29, 1.3]) {
        for (let c = 0; c < cars; c++) {
          if (stepM === 0.29 && c === 0) { if (window.gc) window.gc(); out.push({ heapBefore: performance.memory.usedJSHeapSize, cellsBefore: w.wearMap.size }); }
          const v0 = visits;
          car.prevWheels = null;
          const r = run(stepM, c);
          let changed = 0;
          for (const cell of w.wearMap.values()) if (cell.current !== cell.orig) changed++;
          out.push({ stepM, car: c, ms: +r.ms.toFixed(1), steps: r.steps, visits: visits - v0,
            cells: w.wearMap.size, changed });
        }
        if (stepM === 0.29) { if (window.gc) window.gc(); out.push({ heapAfter5: performance.memory.usedJSHeapSize, cells: w.wearMap.size }); }
        // (clear between the two step sizes so each starts from the new ground)
        w.clearWear();
      }
      return { out, finish: game.level.stage.finish, routeM: pts[line.n - 1].dist, base0,
        cell: w.WEAR_CELL };
    }, [CARS]);
    say({ what: 'replay', ...res });
    say({ what: 'mem-after', mem: await page.evaluate(memory) });
  }
  say({ what: 'errors', errors: errors.slice(0, 3) });
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);

