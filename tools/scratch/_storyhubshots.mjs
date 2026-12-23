// _storyhubshots.mjs - ?story&storyhub: real-game pictures of YOUR HOME (day, night, rain, a car, an
// empty pitch), the fly between the main menu and the home (a frame strip and contact sheet each way, the frame
// times), the hub's load time (x4 CPU) and the text
// overlap check on every hub screen at several sizes. node tools/scratch/_storyhubshots.mjs [part]
// part: shots | strip | frames | zoom | motion | cover | time | overlap (default: all). Pictures go to tools/scratch/storyhub-shots/.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./storyhub-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
// TRANSIT=ID: the fly's transit strip (game/transit.ts ?transit=)
const TRANSIT = process.env.TRANSIT || '';
// EXTRA=&x=1: more switches (e.g. &flyclouds=1); FLYMS: the fly's length at real speed to film, ms
const EXTRA = process.env.EXTRA || '', FLY_MS = Number(process.env.FLYMS) || 2600;
const want = (name) => part === 'all' || part === name;
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
// SIZES=WxH,WxH: the screen sizes (default a portrait and a landscape phone)
const SIZES = process.env.SIZES ? process.env.SIZES.split(',').map((one) => one.split('x').map(Number))
  : [[390, 844], [844, 390]];
const base = '&story=1&storyhub=1&menu=1&loadscreen=0';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game at a size with a Story save, the player named; returns the page. */
async function open(width, height, query, throttle = 0) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height} ${query}: ${err}`));
  if (throttle) {
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  }
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  return { page, context };
}

/** Taps STORY (the click time is returned). */
async function tapStory(page) {
  await page.evaluate(() => { window.__t0 = performance.now(); });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
}

const atHome = (page) => page.waitForFunction(
  "window.__game.level && window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
  null, { timeout: 120000 });

if (want('shots')) {
  const cases = [['day', '&night=0', ''], ['night', '&night=0.9', ''], ['rain', '&night=0&rain=0.8', ''],
    ['car-day', '&night=0&hubcar=hatch-rwd', ''], ['car-night', '&night=0.9&hubcar=hatch-rwd', ''],
    ['car-rain', '&night=0&rain=0.8&hubcar=hatch-rwd', ''],
    ['artic', '&night=0&hubcar=scanyah-r450', '']];
  for (const [width, height] of SIZES) for (const [name, query] of cases) {
    const { page, context } = await open(width, height, base + query);
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    console.log('shot', name, width, height);
    await context.close();
  }
}

/** Starts logging every animation frame's time in the page (read back with frameStats). */
const logFrames = (page) => page.evaluate(() => {
  window.__ft = [];
  if (window.__ftOn) return;
  window.__ftOn = true;
  let last = performance.now();
  const loop = (now) => {
    window.__ft.push([now, now - last]);
    last = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});

/** The frames logged between two page times: how many, the longest, the counts over 33 / 50 ms. */
const frameStats = (page, from, until) => page.evaluate(([t0, t1]) => {
  const rows = window.__ft.filter(([now]) => now >= t0 && now <= t1).map(([, gap]) => gap);
  return { frames: rows.length, median: Math.round([...rows].sort((a, b) => a - b)[rows.length >> 1]),
    longest3: [...rows].sort((a, b) => b - a).slice(0, 3).map(Math.round),
    over50: rows.filter((gap) => gap > 50).length, over33: rows.filter((gap) => gap > 33).length };
}, [from, until]);

/** Takes screenshots back to back for a length of time; returns [label (ms, zoom), picture]. */
async function strip(page, lengthMs) {
  const shots = [], began = Date.now();
  while (Date.now() - began < lengthMs) {
    const at = Date.now() - began;
    const [zoom, cover] = await page.evaluate(() => {
      const root = document.querySelector('body > div[style*="z-index: 15"]');
      const matrix = root ? new DOMMatrix(getComputedStyle(root.firstChild).transform) : null;
      return [window.__game.renderer.drawnZoom, !root ? ''
        : '  c ' + Math.round(matrix.m41)];
    });
    shots.push([at + '  z ' + (zoom === undefined ? '?' : zoom.toFixed(2)) + cover,
      await page.screenshot({ type: 'jpeg', quality: 70 })]);
  }
  return shots;
}

/** Lays the frames out in a contact sheet (one picture, 6 across) made in a page of the browser. */
async function sheet(shots, path, label) {
  const context = await browser.newContext({ viewport: { width: 400, height: 300 } });
  const page = await context.newPage();
  const urls = shots.map(([at, png]) => [at, 'data:image/jpeg;base64,' + png.toString('base64')]);
  const data = await page.evaluate(async ([list, title]) => {
    const images = await Promise.all(list.map(([, url]) => new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.src = url;
    })));
    const across = 6, cell = 0.5, pad = 6, head = 22;
    const wide = Math.round(images[0].width * cell), high = Math.round(images[0].height * cell);
    const rows = Math.ceil(images.length / across);
    const canvas = document.createElement('canvas');
    canvas.width = across * (wide + pad) + pad;
    canvas.height = rows * (high + pad + 14) + pad + head;
    const c2d = canvas.getContext('2d');
    c2d.fillStyle = '#222';
    c2d.fillRect(0, 0, canvas.width, canvas.height);
    c2d.fillStyle = '#fff';
    c2d.font = '14px monospace';
    c2d.fillText(title, pad, 16);
    images.forEach((img, index) => {
      const left = pad + (index % across) * (wide + pad);
      const top = head + pad + Math.floor(index / across) * (high + pad + 14);
      c2d.drawImage(img, left, top, wide, high);
      c2d.fillStyle = '#fc0';
      c2d.fillText(list[index][0], left, top + high + 12);
    });
    return canvas.toDataURL('image/png');
  }, [urls, label]);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path, Buffer.from(data.split(',')[1], 'base64'));
  await context.close();
}

if (want('strip')) {
  // the fly each way, 10x slower (?flyslow=10: a screenshot takes ~1 s here), screenshot after screenshot
  for (const slow of [10]) for (const [width, height] of SIZES) {
    const query = base + '&night=0&hubcar=hatch-rwd' + (slow > 1 ? '&flyslow=' + slow : '')
      + (TRANSIT ? '&transit=' + TRANSIT : '') + EXTRA;
    const { page, context } = await open(width, height, query);
    await tapStory(page);
    const inShots = await strip(page, FLY_MS * slow);
    await atHome(page);
    await page.waitForTimeout(1500 * slow);
    await page.evaluate(() => { window.__t0 = performance.now(); });
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    const backShots = await strip(page, FLY_MS * slow);
    await page.waitForTimeout(1500 * slow);
    const tag = `${TRANSIT || 'slow'}${EXTRA ? '-x' : ''}-${width}x${height}`;
    await sheet(inShots, `${OUT}sheet-story-${tag}.png`, `STORY -> home ${tag}`);
    await sheet(backShots, `${OUT}sheet-back-${tag}.png`, `MAIN MENU -> menu race ${tag}`);
    console.log('strip', tag, inShots.length, 'frames in,', backShots.length, 'back');
    await context.close();
  }
}

if (want('frames')) {
  // frame times through the fly, no screenshots (they slow the page); real speed
  for (const rate of [1, 4]) for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd'
      + (TRANSIT ? '&transit=' + TRANSIT : '') + EXTRA, rate);
    await logFrames(page);
    // (the same page idle first: what a frame costs here with nothing moving)
    await page.waitForTimeout(3000);
    const idleEnd = await page.evaluate(() => performance.now());
    const idle = await frameStats(page, idleEnd - 3000, idleEnd);
    const goIn = await page.evaluate(() => performance.now());
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await atHome(page);
    await page.waitForTimeout(FLY_MS);
    const inStats = await frameStats(page, goIn, goIn + FLY_MS + 900);
    await logFrames(page);
    const goBack = await page.evaluate(() => performance.now());
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
      { timeout: 120000 });
    await page.waitForTimeout(FLY_MS);
    const backStats = await frameStats(page, goBack, goBack + FLY_MS + 900);
    console.log(`frames x${rate} CPU ${width}x${height}: IDLE ${JSON.stringify(idle)}\n  STORY`
      + ` ${JSON.stringify(inStats)}\n  MAIN MENU ${JSON.stringify(backStats)}`);
    await context.close();
  }
}

if (want('zoom')) {
  // the zoom the frames are DRAWN at through the move, each way and size: start, peak (the
  // smallest, furthest out) and landed, with px per metre (view.PPM x zoom)
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd');
    await page.evaluate(() => {
      window.__zl = [];
      const loop = (now) => {
        const game = window.__game.renderer;
        const ppm = Math.max(18, Math.min(26, Math.min(game.W, game.H) / 17));
        window.__zl.push([Math.round(now), game.drawnZoom, ppm * game.drawnZoom, window.__game.level.id]);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    const summary = async (label) => {
      const rows = await page.evaluate(() => window.__zl.splice(0));
      const live = rows.filter((row) => row[1] !== undefined);
      const zooms = live.map((row) => row[1]);
      const low = Math.min(...zooms), at = live.find((row) => row[1] === low);
      console.log(`zoom ${width}x${height} ${label}: start ${zooms[0].toFixed(3)} `
        + `(${live[0][2].toFixed(2)} px/m) peak ${low.toFixed(3)} (${at[2].toFixed(2)} px/m, `
        + `${at[3]}, frame ${live.indexOf(at)} of ${live.length}) landed `
        + `${zooms[zooms.length - 1].toFixed(3)} (${live[live.length - 1][2].toFixed(2)} px/m)`);
      console.log('  trace ' + live.map((row) => row[1].toFixed(2)).join(' '));
    };
    await page.evaluate(() => window.__zl.splice(0));
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.__zl.splice(0));
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await atHome(page);
    await page.waitForTimeout(2500);
    await summary('STORY');
    await page.evaluate(() => window.__zl.splice(0));
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
      { timeout: 120000 });
    await page.waitForTimeout(2500);
    await summary('MAIN MENU');
    await context.close();
  }
}

if (want('motion')) {
  // the countryside's motion through the level swap, at real speed: the animation clock of its
  // layer and the screen's own frames (a CDP screencast: a frame whenever the compositor
  // changed the picture) against the main thread's frames (requestAnimationFrame)
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd');
    const client = await context.newCDPSession(page);
    const screen = [];
    client.on('Page.screencastFrame', (event) => {
      screen.push(Date.now());
      client.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {});
    });
    await page.evaluate(() => {
      window.__mo = [];
      const loop = (now) => {
        const layer = document.querySelector('body > div[style*="z-index: 15"]');
        const piece = layer && layer.querySelector('canvas');
        const anim = piece ? piece.getAnimations()[0] : null;
        window.__mo.push([performance.timeOrigin + now, layer ? 'visible' : '-',
          anim ? Math.round(anim.currentTime) : -1]);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    const report = async (label) => {
      const rows = await page.evaluate(() => window.__mo.splice(0));
      const covered = rows.filter((row) => row[1] === 'visible');
      const frames = rows.map((row) => row[0]);
      const gaps = (list) => list.slice(1).map((time, index) => time - list[index]);
      const worst = (list) => Math.round(Math.max(...gaps(list)));
      const from = covered.length ? covered[0][0] : 0, until = covered.length
        ? covered[covered.length - 1][0] : 0;
      const inside = (list) => list.filter((time) => time >= from && time <= until);
      const clock = covered.filter((row) => row[2] >= 0);
      const gapAt = gaps(frames).indexOf(Math.max(...gaps(frames.filter((time) => time >= from))));
      console.log(`motion ${width}x${height} ${label}: countryside up ${Math.round(until - from)} ms;`
        + ` longest main-thread frame ${worst(inside(frames))} ms (${gaps(inside(frames))
          .filter((gap) => gap > 50).length} over 50);`
        + ` longest gap between screen frames ${worst(inside(screen))} ms over`
        + ` ${inside(screen).length} screen frames; layer clock first ${clock[0]?.[2]}`
        + ` last ${clock[clock.length - 1]?.[2]} ms (${gapAt >= 0 ? 'ok' : ''})`);
    };
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 20, everyNthFrame: 1 });
    await page.evaluate(() => window.__mo.splice(0));
    screen.length = 0;
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await atHome(page);
    await page.waitForTimeout(3500);
    await report('STORY');
    screen.length = 0;
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
      { timeout: 120000 });
    await page.waitForTimeout(3500);
    await report('MAIN MENU');
    await client.send('Page.stopScreencast');
    await context.close();
  }
}

if (want('cover')) {
  // the countryside covering the screen at its resting place, three moves in a row (STORY, MAIN
  // MENU, STORY again): what is on top of the screen's middle, and a picture of it
  const { page, context } = await open(844, 390, base + '&night=0&hubcar=hatch-rwd&flyslow=3');
  const covered = () => page.waitForFunction(() => {
    const root = document.querySelector('body > div[style*="z-index: 15"]');
    return root && new DOMMatrix(getComputedStyle(root.firstChild).transform).m41 === 0;
  }, null, { timeout: 120000, polling: 50 });
  const look = async (name) => {
    await covered();
    await page.waitForTimeout(300);
    const top = await page.evaluate(() => {
      const spot = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      const root = document.querySelector('body > div[style*="z-index: 15"]');
      const canvases = [...root.querySelectorAll('canvas')].map((one) => {
        const c2d = one.getContext('2d');
        const data = c2d.getImageData(0, 0, one.width, one.height).data;
        let lit = 0;
        for (let index = 3; index < data.length; index += 4 * 97) if (data[index]) lit++;
        return one.width + 'x' + one.height + ' lit ' + lit;
      });
      return `${spot.tagName} ${spot.id || spot.className} | ${canvases.join(' ; ')}`;
    });
    console.log('cover', name, top);
    await page.screenshot({ path: `${OUT}cover-${name}.png` });
  };
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await look('1-story');
  await atHome(page);
  await page.waitForTimeout(8000);
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
  await look('2-back');
  await page.waitForFunction("document.querySelector('#menu .mainmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(8000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await look('3-story-again');
  await context.close();
}

if (want('taps')) {
  // the tap on the scene: the vehicle opens the garage
  const { page, context } = await open(390, 844, base + '&night=0&hubcar=hatch-rwd');
  await tapStory(page);
  await atHome(page);
  await page.waitForTimeout(1500);
  const zones = await page.evaluate(() => [...document.querySelectorAll('#menu .htap')].map((el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, w: rect.width, h: rect.height };
  }));
  console.log('tap zones (car):', JSON.stringify(zones.map((z) => [Math.round(z.x), Math.round(z.y), z.w, z.h])));
  await page.screenshot({ path: `${OUT}taps-home.png` });
  await page.touchscreen.tap(zones[0].x, zones[0].y);
  await page.waitForTimeout(1500);
  console.log('car tap opens the garage:', await page.evaluate(() => !!document.querySelector('#menu canvas')), await page.evaluate(() => document.querySelector('#menu h2')?.textContent));
  await page.screenshot({ path: `${OUT}taps-car.png` });
  await context.close();
}

if (want('homes')) {
  // the home screen (plain caption, no bar, no arrow) and MORE > HOMES (the NEXT HOME bar)
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd');
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}hub-${width}x${height}.png` });
    console.log('caption bar on the home screen:', await page.evaluate(
      () => document.querySelectorAll('#menu .hcap .hbar').length));
    await page.locator('#menu button', { hasText: /^MORE/ }).first().click();
    await page.locator('#menu button', { hasText: /^HOMES/ }).first().click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}homes-${width}x${height}.png` });
    console.log('homes rows:', await page.evaluate(() => [...document.querySelectorAll(
      '#menu .hcap span, #menu button')].map((el) => el.textContent.replace(/\s+/g, ' ').trim())
      .join(' | ')));
    await context.close();
  }
}

if (want('sheet')) {
  // a lesson's end sheet in Story: RETRY and HOME only; HOME goes straight back (no fly)
  const { page, context } = await open(390, 844, base + '&night=0&tcmissions=1&tcmap=1');
  await tapStory(page);
  await atHome(page);
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.locator('#menu button', { hasText: /LICENCES/ }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}licences.png` });
  await page.locator('#menu button', { hasText: /1 ·/ }).first().click();
  await page.waitForTimeout(8000);
  console.log('in lesson:', await page.evaluate(() => window.__game.level.id));
  await page.evaluate(() => window.__game.restart && 0);
  await context.close();
}

if (want('time')) {
  for (const rate of [1, 4]) {
    const { page, context } = await open(390, 844, base + '&night=0', rate);
    await tapStory(page);
    await atHome(page);
    const first = await page.evaluate(() => performance.now() - window.__t0);
    // back to the menu and in again: the hub level is built already
    await page.waitForTimeout(1500);
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
      { timeout: 120000 });
    await page.waitForTimeout(1500);
    await tapStory(page);
    await atHome(page);
    const again = await page.evaluate(() => performance.now() - window.__t0);
    console.log(`hub load x${rate} CPU: first ${Math.round(first)} ms, again ${Math.round(again)} ms`
      + ' (incl. the fly out)');
    await context.close();
  }
}

if (want('overlap')) {
  const sizes = [[390, 844], [844, 390], [360, 640], [412, 915], [667, 375], [1280, 720]];
  const screens = [['home', null], ['events', 'EVENTS'], ['licences', 'LICENCES'], ['more', 'MORE'],
    ['buy', 'BUY & SELL'], ['bank', 'BANK']];
  let bad = 0;
  for (const [width, height] of sizes) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd');
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(1500);
    for (const [name, label] of screens) {
      if (label) {
        const exact = label === 'BUY & SELL' || label === 'BANK' || label === 'MORE';
        await page.locator('#menu button', { hasText: exact ? new RegExp('^' + label.replace('&', '&') + '|' + label) : label }).first().click().catch(() => {});
        await page.waitForTimeout(500);
      }
      const found = await page.evaluate(() => {
        const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu .nm, #menu .k, '
          + '#menu .hv, #menu .hk, #menu .hrow span, #menu .hhint, #menu .hcap > div:first-child, '
          + '#menu .tag')].map((el) => ({ el, r: el.getBoundingClientRect(),
          t: (el.textContent || '').trim().slice(0, 24) })).filter((e) => e.r.width > 0 && e.t);
        const out = [];
        for (const e of rects) {
          const scrolls = !!e.el.closest('.pane');   // (a pane scrolls down: only sideways counts)
          if (e.r.left < -1 || e.r.right > innerWidth + 1 || (!scrolls && (e.r.top < -1
            || e.r.bottom > innerHeight + 1))) out.push(`off-screen: ${e.t}`);
        }
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const wide = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const high = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (wide > 2 && high > 2) out.push(`${a.t} / ${b.t}`);
        }
        return out;
      });
      if (found.length) {
        bad += found.length;
        console.log(`OVERLAP ${width}x${height} ${name}: ${found.join(' | ')}`);
      }
      if (label) {
        // (back to the home: the strip's BACK on the screen)
        await page.locator('#menu button', { hasText: /BACK/ }).last().click().catch(() => {});
        await page.waitForTimeout(500);
      }
    }
    await context.close();
  }
  console.log(bad ? `text overlap: ${bad} problem(s)` : 'text overlap: none at 6 sizes, 6 screens');
}

console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(errors.length ? 1 : 0);
