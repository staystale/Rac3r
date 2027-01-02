// n61-flyrec.mjs - A WHOLE STORY FLIGHT ON RECORD (?flyworld): both ways from a menu race on a
// chosen track, a row a frame (time, phase, camera, zoom, the layer's place, the sky, our own work),
// the long animation frames with what ran in them, and in SHOTS mode pictures all along a slowed
// flight. n61-flyread.mjs reads the rows, n61-flypics.mjs the pictures.
// node tools/scratch/n61-flyrec.mjs   env: ON=1 (&flyworld=1) LEVELS=thruston,yasmarina SIZE=440x746
//   JOLT=climb:500,over:200,landing:600 (a frame held back 24 ms, so many ms into a phase)
//   CPU=4 GPU=1 HOME_ID=caravan CLOCK=game seconds SHOTS=1 SLOW=12 RUNS=1 OUTDIR=dir EXTRA=&x=1
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const { env } = process, ON = env.ON === '1', SHOTS = env.SHOTS === '1';
const [WIDTH, HEIGHT] = (env.SIZE || '440x746').split('x').map(Number);
const OUT = env.OUTDIR || 'shots/n61', CPU = Number(env.CPU || 1), HOME = env.HOME_ID || 'caravan';
const LEVELS = (env.LEVELS || 'thruston').split(',');
const TRACE = env.TRACE === '1';
mkdirSync(OUT, { recursive: true });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true,
  ...(HOME === 'caravan' ? {} : { home: HOME }) } };
const QUERY = '&menu=1&loadscreen=0&tapgate=0&hubcar=hatch-rwd&flyhand=1&flylook=1'
  + (ON ? '&flyworld=1' : '') + (SHOTS ? `&flyslow=${env.SLOW || 12}` : '')
  + (env.EXTRA || '').replace(/,/g, '&') + extraQuery();

/** Before the page's scripts: the save, the clock, the dice, the menu race's track, the logger. */
function prepare([store, levelId, clockS, seed, asSnow, isNoted, isCast, jolts]) {
  const { find, filter } = Array.prototype;
  let state = seed;
  Array.prototype.find = function noRoad(test, self) {
    return /level\.endless/.test(String(test)) ? undefined : find.call(this, test, self);
  };
  Array.prototype.filter = function pick(test, self) {
    const found = filter.call(this, test, self);
    if (!found.length || !/MENU_CATS/.test(String(test))) return found;
    // (as=snow: the track in a snowy country, for a snow flight: no snowy track is in the menu)
    const picked = filter.call(this, (level) => level.id === levelId);
    if (asSnow) for (const level of picked) Object.assign(level, { snowy: true, venue: 'turini-1' });
    return picked;
  };
  localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  localStorage.setItem('carsim.clock.v1', String(clockS));
  // (asked just before the menu race is dealt: the same dice from there, so the same field, grid and
  // drivers on both sides)
  const { has } = URLSearchParams.prototype;
  URLSearchParams.prototype.has = function deal(...asked) {
    if (asked[0] === 'menuai') state = seed;
    return has.apply(this, asked);
  };
  Math.random = () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  window.__rows = [];
  window.__long = [];
  window.__on = false;
  let work = 0, depth = 0;
  // (our own work: every frame callback and timer, the time inside the outermost one)
  const timed = (call) => function run(...values) {
    const began = performance.now();
    depth++;
    try {
      return call.apply(this, values);
    } finally {
      depth--;
      if (!depth) work += performance.now() - began;
    }
  };
  const realFrame = window.requestAnimationFrame.bind(window), realTimer = window.setTimeout.bind(window);
  // (the camera as the frame drew it: a strip painted after it moves the renderer's camera)
  let drawn = null;
  const noteDrawn = () => {
    const view = window.__game?.renderer;
    if (view?.cam) drawn = { camX: view.cam.x, camY: view.cam.y, zoom: view.drawnZoom };
  };
  window.requestAnimationFrame = (call) => realFrame(timed((now) => {
    call(now);
    noteDrawn();
  }));
  window.setTimeout = (call, ...rest) => realTimer(typeof call === 'function' ? timed(call) : call,
    ...rest);
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!window.__on) continue;
        window.__long.push({ t: entry.startTime, ms: entry.duration, render: entry.renderStart
          ? entry.startTime + entry.duration - entry.renderStart : 0,
        scripts: entry.scripts.map((one) => [one.invoker, one.sourceFunctionName,
          Math.round(one.duration)].join(' ')) });
      }
    }).observe({ type: 'long-animation-frame', buffered: false });
  } catch { /* not this browser */ }
  // (the live camera's ground: the rectangles of the finished sheets it draws, n61-taps.mjs)
  let held = null, isHoldSeen = false;
  const sheetsNow = ({ isCovered }) => {
    const list = [];
    for (let sheet = isCovered ? null : held; sheet; sheet = sheet.under) {
      if (sheet.c.width) list.push([sheet.x0, sheet.y0, sheet.x1, sheet.y1]);
    }
    return list;
  };
  // (TRACE=1: every piece of ground painted, what for and how long: n61-ready.mjs)
  window.__pieces = [];
  let isWrapped = !isNoted;
  const wrap = (owner, name, tell) => {
    const real = owner[name];
    owner[name] = (...values) => {
      const began = performance.now(), got = real(...values);
      if (window.__on) window.__pieces.push({ name, t: began, ms: performance.now() - began,
        phase: window.__game.renderer.flyView.stats.phase, ...tell(values, got) });
      return got;
    };
  };
  const wrapAll = ({ flyView, flyPrep }) => {
    isWrapped = true;
    wrap(flyPrep, 'step', () => ({}));
    wrap(flyView, 'startSheet', () => ({}));
    wrap(flyView, 'paintSheet', ([job], isDone) => ({ isDone, rect: job.pictures[0].rect,
      px: [job.pictures[0].overview.c.width, job.pictures[0].overview.c.height] }));
  };
  // (runs before the game's frame: what it reads is the frame before, the time it kept)
  let pending = 0;
  // (CAST=1: the frame's number as 16 black and white squares on the screen's left edge, committed
  // with the frame's own picture)
  let strip = null, count = 0;
  const stamp = () => {
    if (!strip) {
      strip = document.createElement('canvas');
      strip.width = 1;
      strip.height = 16;
      strip.style.cssText = 'position:fixed;left:0;top:0;width:8px;height:128px;z-index:99999;'
        + 'image-rendering:pixelated';
      document.body.append(strip);
    }
    count++;
    const c2d = strip.getContext('2d');
    for (let bit = 0; bit < 16; bit++) {
      c2d.fillStyle = count >> bit & 1 ? '#fff' : '#000';
      c2d.fillRect(0, bit, 1, 1);
    }
    return count;
  };
  let phaseNow = '', phaseAt = 0, joltsLeft = [];
  const jolt = (phase, now) => {
    if (phase !== phaseNow) {
      phaseNow = phase;
      phaseAt = now;
      joltsLeft = jolts.filter(([name]) => name === phase).map(([, ms]) => Number(ms));
    }
    if (!joltsLeft.length || now - phaseAt < joltsLeft[0]) return;
    joltsLeft.shift();
    const until = performance.now() + 24;
    while (performance.now() < until);
  };
  const tick = (now) => {
    const game = window.__game, view = game?.renderer, stats = view?.flyView?.stats;
    jolt(stats?.phase ?? '', now);
    if (!isHoldSeen && view?.flyView) {
      isHoldSeen = true;
      const { hold } = view.flyView;
      view.flyView.hold = (place, sheets, ...rest) => {
        held = sheets;
        return hold(place, sheets, ...rest);
      };
    }
    if (!isWrapped && view?.flyPrep && view.flyView) wrapAll(view);
    if (window.__on && stats) {
      if (pending) {
        window.__rows.push({ t: pending, frame: count, phase: stats.phase, metres: stats.metres,
          covered: stats.isCovered, up: stats.handUp, ppm: stats.ppm, lead: stats.handOffsetPx,
          ...drawn, sheets: sheetsNow(stats), waits: stats.waits,
          slowed: stats.slowed, way: stats.way, veil: stats.veil, work, sheetMs: stats.sheetMs,
          landMs: stats.landMs, stripMs: stats.stripMs,
          dark: game.daylight.darkness, rain: game.weather.rain, snow: game.weather.snow,
          wet: game.weather.wetness, lying: game.coverField.snow, water: game.coverField.water,
          level: game.level.id });
      }
      pending = now;
      if (isCast) stamp();
    } else pending = 0;
    work = 0;
    realFrame(tick);
  };
  realFrame(tick);
}

const server = await startServer();
const browser = await launchBrowser({ args: env.GPU === '0' ? ['--disable-gpu'] : [] });
let failed = 0;

/** CAST=1: every picture the browser shows, with its own time (what is on the glass). */
async function startCast(page, tag) {
  const cdp = await page.context().newCDPSession(page), frames = [];
  mkdirSync(`${OUT}/${tag}-cast`, { recursive: true });
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ t: metadata.timestamp * 1000, data });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  const origin = await page.evaluate(() => performance.timeOrigin);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1,
    maxWidth: 440, maxHeight: 746 });
  return async () => {
    await cdp.send('Page.stopScreencast');
    const list = frames.map(({ t, data }, index) => {
      const name = String(index).padStart(4, '0');
      writeFileSync(`${OUT}/${tag}-cast/${name}.jpg`, Buffer.from(data, 'base64'));
      return { name, t: t - origin };
    });
    writeFileSync(`${OUT}/${tag}-cast/cast.json`, JSON.stringify(list));
  };
}

/** One way of the trip recorded (with pictures in SHOTS mode). */
async function record(page, tag, pattern, idle) {
  await page.evaluate(() => {
    window.__rows.length = window.__long.length = window.__pieces.length = 0;
    window.__on = true;
    performance.mark(`flight ${performance.now()}`);
  });
  // (how busy the machine is: ms of a fixed piece of work, the best of three)
  const load = await page.evaluate(() => Math.min(...[0, 0, 0].map(() => {
    const began = performance.now();
    let sum = 0;
    for (let step = 0; step < 2e7; step++) sum = (sum * 31 + step) | 0;
    return performance.now() - began + (sum & 0);
  })));
  await page.locator('#menu button', { hasText: pattern }).first().click();
  await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
    { timeout: 60000, polling: 20 });
  const shots = [];
  const cast = env.CAST === '1' ? await startCast(page, tag) : null;
  if (SHOTS) {
    const began = Date.now();
    mkdirSync(`${OUT}/${tag}`, { recursive: true });
    while (Date.now() - began < 400000) {
      const read = () => page.evaluate(() => {
        const { stats } = window.__game.renderer.flyView, { weather, daylight } = window.__game;
        return { phase: stats.phase, metres: stats.metres, zoom: window.__game.renderer.drawnZoom,
          ppm: stats.ppm, rain: weather.rain, wet: weather.wetness, dark: daylight.darkness };
      });
      const before = await read();
      const picture = await page.screenshot({ type: 'png', scale: 'css' });
      const after = await read(), name = String(shots.length).padStart(3, '0');
      writeFileSync(`${OUT}/${tag}/${name}.png`, picture);
      shots.push({ name, before, after });
      if (!after.phase) break;
      await page.waitForTimeout(Number(env.GAP || 200));
    }
    writeFileSync(`${OUT}/${tag}/shots.json`, JSON.stringify(shots));
  } else {
    await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
      { timeout: 200000, polling: 100 });
  }
  if (cast) await cast();
  await page.waitForTimeout(1000);
  const got = await page.evaluate(() => {
    window.__on = false;
    return { rows: window.__rows.slice(), long: window.__long.slice(),
      pieces: window.__pieces.slice(), cam: { ...window.__game.renderer.cam },
      floor: window.__game.level.bounds ?? window.__game.level.floor,
      stats: { ...window.__game.renderer.flyView.stats } };
  });
  Object.assign(got.stats, { load, idle });
  writeFileSync(`${OUT}/${tag}.json`, JSON.stringify(got));
  console.log(`${tag}: ${got.rows.length} frames, ${shots.length} pictures, `
    + JSON.stringify(got.stats));
}

/** The menu or the home left alone for some s (DWELL=6000): its frames, for what is painted there. */
async function dwell(page) {
  await page.evaluate(() => {
    window.__rows.length = 0;
    window.__on = true;
  });
  await page.waitForTimeout(Number(env.DWELL || 6000));
  return page.evaluate(() => {
    window.__on = false;
    const { __rows: rows } = window, { stats } = window.__game.renderer.flyView;
    const gaps = rows.slice(1).map((row, index) => row.t - rows[index].t).sort((one, two) => one - two);
    const over = (ms) => gaps.filter((gap) => gap > ms).length;
    return { frames: gaps.length, over25: over(25), over34: over(34), longest: gaps.at(-1),
      mean: gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length,
      work: rows.reduce((sum, row) => sum + row.work, 0) / rows.length,
      race: `${(window.__game.ai ?? []).length} rivals, you ${Math.round(window.__game.car.x)} ${
        Math.round(window.__game.car.y)}, first rival ${Math.round(window.__game.ai?.[0]?.car.x)}`,
      aheadMs: stats.aheadMs, aheadMost: stats.aheadMost };
  });
}

/**
 * Waits for the moment of a tap from the menu race: so many ms, or 'water' (the car near the level's
 * water and coming nearer).
 */
async function waitForTap(page, tap) {
  const isWet = await page.evaluate(() => (window.__game.level.covers ?? []).some(({ water }) => water));
  if (tap !== 'water' || !isWet) return page.waitForTimeout(Number(tap) || 30000);
  await page.waitForFunction(() => {
    const { car, level } = window.__game;
    const far = (x, y) => Math.min(...(level.covers ?? []).filter((cover) => cover.water)
      .map((cover) => Math.max(0, Math.hypot(cover.x - x, cover.y - y)
        - Math.hypot(cover.w, cover.h) / 2)));
    const now = far(car.x, car.y);
    return now < 40 && far(car.x + car.vx / 2, car.y + car.vy / 2) < now - 3 && car.vy > 5;
  }, null, { timeout: 120000, polling: 30 }).catch(() => console.log('(never by the water)'));
}

/** A page on a track's menu race, the home seen once, then the flights out and in. */
async function flights(level, run) {
  const errors = [];
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await context.addInitScript(prepare, [STORE, level, Number(env.CLOCK || 10 * 86400 + 50400),
    3 + run, env.AS_SNOW === '1', TRACE, env.CAST === '1',
    (env.JOLT || '').split(',').filter(Boolean).map((one) => one.split(':'))]);
  const page = await context.newPage();
  page.setDefaultTimeout(150000);
  page.on('pageerror', (err) => errors.push(String(err.stack || err)));
  // (REPORT=1 with EXTRA=,report=1: the flights' posts kept, for tools/phonereport.mjs)
  if (env.REPORT === '1') page.on('request', (asked) => {
    const body = asked.method() === 'POST' ? asked.postData() ?? '' : '';
    if (/"kind":"flight/.test(body)) {
      appendFileSync(`${OUT}/posts.jsonl`,
        JSON.stringify({ at: new Date().toISOString(), ...JSON.parse(body) }) + '\n');
    }
  });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
  await page.waitForFunction(() => {
    const bar = document.getElementById('bootbar');
    return !bar || bar.className === 'gone';
  }, null, { timeout: 90000 });
  await page.waitForTimeout(6000);
  await page.evaluate((rain) => {
    window.__game.menu.profile.name = 'RIDER';
    // (RAIN=0..1: the same rain all along, whatever the clock's sky says)
    if (rain) for (const [key, value] of [['rain', +rain], ['wetness', +rain ? 1 : 0], ['snow', 0]]) {
      Object.defineProperty(window.__game.weather, key, { get: () => value, set() {} });
    }
  }, env.RAIN || '');
  const cdp = await context.newCDPSession(page);
  if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const tag = `${ON ? 'on' : 'off'}-${level}-${HOME}${CPU > 1 ? '-x' + CPU : ''}${SHOTS ? '-shots'
    : ''}-r${run}`;
  if (env.FIRST === '1') await record(page, tag + '-first', /^STORY$/);
  else {
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
      { timeout: 8000, polling: 20 }).catch(() => console.log('(no fly the first time)'));
    await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
      { timeout: 200000, polling: 100 });
  }
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().waitFor({ timeout: 90000 });
  const home = await dwell(page);
  if (TRACE) await browser.startTracing(page, { path: `${OUT}/${tag}.trace.json`,
    categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing', 'v8.execute', 'disabled-by-default-v8.cpu_profiler'] });
  await record(page, tag + '-out', /MAIN MENU/, home);
  await record(page, tag + '-in', /^STORY$/, await dwell(page));
  if (TRACE) await browser.stopTracing();
  // (TAPS=20000,40000,water: more ways home, tapped at those moments of the menu race)
  let turn = 0;
  for (const tap of (env.TAPS || '').split(',').filter(Boolean)) {
    turn++;
    await page.waitForTimeout(3000);
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
      { timeout: 60000, polling: 20 });
    await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
      { timeout: 300000, polling: 100 });
    await waitForTap(page, tap);
    await record(page, `${tag}${turn}-in`, /^STORY$/, {});
  }
  if (errors.length) failed++;
  console.log(errors.length ? `${tag} PAGE ERRORS ${errors.slice(0, 3).join('\n')}`
    : `${tag} page errors: 0`);
  await context.close();
}

try {
  for (const level of LEVELS) {
    for (let run = 0; run < Number(env.RUNS || 1); run++) {
      await flights(level, run + Number(env.FIRST_RUN || 0)).catch((err) => {
        failed++;
        console.log(`${level} FAILED ${err}`);
      });
    }
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(failed ? 1 : 0);
