// fp-bar.mjs - WHERE THE LOADING BAR IS DRAWN, frame by frame (worker FP, ?loadall). A CDP screencast
// (compositor frames: they keep coming while the page's thread is held) is read for the bar's fill
// width; the page's own style writes and long tasks are logged for the plot. CPU throttled.
// CASES="sweaty-lamb:start:first,sillystone:start:second,sweaty-lamb:restart:second"
// CPU=4 W=844 H=390 QUERY="loadall=1" OUT=shots/fp TAG=before  node tools/scratch/fp-bar.mjs
// Prints one JSON line per case (numbers) and writes OUT/TAG-<case>.png (the plot) and .json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const env = process.env;
const RATE = +(env.CPU || 4), WIDTH = +(env.W || 844), HEIGHT = +(env.H || 390);
const QUERY = env.QUERY ? '&' + env.QUERY.replace(/,/g, '&') : '&loadall=1';
const OUT = env.OUT || 'shots/fp', TAG = env.TAG || 'run', SCALE = +(env.DSF || 3);
const CASES = (env.CASES || 'sweaty-lamb:start:first').split(',');
mkdirSync(OUT, { recursive: true });

const server = await startServer();
const browser = await launchBrowser();

/** Opens the game with the launch tools ready. */
async function openGame(ctx, url) {
  const page = await ctx.newPage();
  page.on('pageerror', (err) => console.log('PAGEERROR', String(err).slice(0, 200)));
  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 180000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  // (the page's own first level is loaded and free before anything is measured)
  await waitFree(page).catch(() => undefined);
  return page;
}

const optsFor = (level) => ({ ai: level === 'highway' ? 0 : 8, diff: 2,
  ...(level === 'highway' ? { road: 'motorway' } : {}) });

/** Waits until the race is free and the screen gone. */
async function waitFree(page) {
  await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld
    && (document.getElementById('loadscreen') || { className: 'gone' }).className === 'gone', null,
    { timeout: 400000 });
}

/** Decodes the frames' JPEGs in a clean page: the fill's width as a share of the well. */
async function readBars(frames, geo) {
  const page = await browser.newPage();
  const out = [];
  for (let from = 0; from < frames.length; from += 40) {
    const batch = frames.slice(from, from + 40).map((frame) => frame.data);
    out.push(...await page.evaluate(async ([list, spec]) => {
      const result = [];
      for (const data of list) {
        const blob = await (await fetch('data:image/jpeg;base64,' + data)).blob();
        const bitmap = await createImageBitmap(blob);
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const g2 = canvas.getContext('2d', { willReadFrequently: true });
        g2.drawImage(bitmap, 0, 0);
        const scale = bitmap.width / spec.vw;
        const rowY = Math.round(spec.y * scale), x0 = Math.round(spec.x * scale);
        const width = Math.round(spec.w * scale);
        const row = g2.getImageData(x0, rowY, width, 1).data;
        let run = 0, blueRun = 0;
        for (let px = 0; px < width; px++) {
          const red = row[px * 4], green = row[px * 4 + 1], blue = row[px * 4 + 2];
          const orange = red > 190 && green > 70 && green < 170 && blue < 100;
          const cyan = blue > 190 && green > 150 && red < 130;
          if (cyan) blueRun = px + 1;
          if (orange || cyan) run = px + 1;
          else if (px > run + 3) break;
        }
        result.push([run / width, blueRun > width * 0.5 ? 1 : 0]);
      }
      return result;
    }, [batch, geo]));
  }
  await page.close();
  return out;
}

/** The plot of one case as a PNG. */
async function plot(series, extra, file, title) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 520 } });
  await page.setContent('<canvas id="c" width="1100" height="520"></canvas>');
  await page.evaluate(([data, info, label]) => {
    const canvas = document.getElementById('c'), g2 = canvas.getContext('2d');
    const left = 60, top = 40, plotW = 1010, plotH = 420;
    const tMax = Math.max(info.endAt, info.hideAt || 0) / 1000 + 0.5;
    const px = (sec) => left + (sec / tMax) * plotW, py = (v) => top + plotH * (1 - v);
    g2.fillStyle = '#fff'; g2.fillRect(0, 0, 1100, 520);
    g2.font = '12px sans-serif'; g2.fillStyle = '#000';
    g2.fillText(label, left, 20);
    g2.strokeStyle = '#ddd';
    for (let v = 0; v <= 1.001; v += 0.25) {
      g2.beginPath(); g2.moveTo(left, py(v)); g2.lineTo(left + plotW, py(v)); g2.stroke();
      g2.fillText(String(v), 25, py(v) + 4);
    }
    for (let sec = 0; sec <= tMax; sec += 1) {
      g2.beginPath(); g2.moveTo(px(sec), top); g2.lineTo(px(sec), top + plotH); g2.stroke();
      g2.fillText(sec + 's', px(sec) - 6, top + plotH + 16);
    }
    g2.fillStyle = 'rgba(120,120,120,.25)';
    for (const [at, dur] of info.longTasks) g2.fillRect(px(at / 1000), top, Math.max(1, px(dur / 1000) - left), plotH);
    g2.strokeStyle = '#2a8'; g2.fillStyle = '#2a8';
    for (const [at, name] of info.stages) {
      g2.beginPath(); g2.moveTo(px(at / 1000), top + plotH); g2.lineTo(px(at / 1000), top + plotH - 14); g2.stroke();
      g2.save(); g2.translate(px(at / 1000) + 2, top + plotH - 16); g2.rotate(-Math.PI / 2);
      g2.fillText(name, 0, 8); g2.restore();
    }
    g2.strokeStyle = '#c33'; g2.setLineDash([4, 4]);
    for (const [at, label2] of [[info.endAt, 'end'], [info.hideAt, 'hide']]) {
      if (at == null) continue;
      g2.beginPath(); g2.moveTo(px(at / 1000), top); g2.lineTo(px(at / 1000), top + plotH); g2.stroke();
      g2.fillStyle = '#c33'; g2.fillText(label2, px(at / 1000) + 2, top + 10);
    }
    g2.setLineDash([]);
    g2.strokeStyle = '#06c'; g2.lineWidth = 1.5; g2.beginPath();
    data.forEach(([at, val], i) => { if (i) g2.lineTo(px(at / 1000), py(val)); else g2.moveTo(px(at / 1000), py(val)); });
    g2.stroke();
    g2.fillStyle = '#06c';
    for (const [at, val] of data) g2.fillRect(px(at / 1000) - 1.5, py(val) - 1.5, 3, 3);
  }, [series, extra, title]);
  await page.locator('#c').screenshot({ path: file });
  await page.close();
}

/** Stalls, jumps and the end from the series (t ms, share). */
function analyse(series, endAt) {
  const pts = series.filter(([, val]) => val >= 0);
  const full = pts.find(([, val]) => val >= 0.995);
  const fullAt = full ? full[0] : null;
  const last = (fullAt ?? pts.at(-1)[0]);
  // movement: a step of at least 1/400 of the bar since the last mark of movement
  const THRESH = 0.0025;
  let ref = pts[0], stalls = [], back = 0, jump = { size: 0, over: 0, at: 0 }, prev = pts[0];
  let firstMove = null;
  for (const point of pts) {
    if (point[1] < prev[1] - 0.004) back += prev[1] - point[1];
    if (point[1] - prev[1] > jump.size) jump = { size: point[1] - prev[1], over: point[0] - prev[0], at: prev[0] };
    prev = point;
    if (Math.abs(point[1] - ref[1]) >= THRESH) {
      if (firstMove != null) stalls.push(point[0] - ref[0]);
      else firstMove = point[0];
      ref = point;
    } else if (point[0] >= last) break;
  }
  const quiet = (mark) => Math.max(0, mark);
  stalls.sort((one, two) => two - one);
  // frames' gaps while moving (the compositor frame spacing)
  const atEnd = pts.filter(([at]) => at <= (endAt ?? last));
  const barAtEnd = atEnd.length ? atEnd.at(-1)[1] : null;
  return { firstMoveMs: firstMove == null ? null : Math.round(firstMove),
    fullAtMs: fullAt == null ? null : Math.round(fullAt),
    longestStallMs: Math.round(quiet(stalls[0] ?? 0)), stallsOver300: stalls.filter((ms) => ms > 300).length,
    stallsOver1000: stalls.filter((ms) => ms > 1000).length,
    biggestJump: +jump.size.toFixed(3), jumpOverMs: Math.round(jump.over), jumpAtMs: Math.round(jump.at),
    barAtWorkEnd: barAtEnd == null ? null : +barAtEnd.toFixed(3), backSum: +back.toFixed(3) };
}

for (const spec of CASES) {
  const [level, mode, which] = spec.split(':');
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE, isMobile: true, hasTouch: true });
  const url = `${server.url}/?touch=1&guide=0&menu=0&rules=0${QUERY}`;
  const opts = optsFor(level);
  if (which === 'second' || mode === 'restart') {
    // (a load first, in this browser: its stage times kept)
    const first = await openGame(ctx, url);
    await first.evaluate(([lv, op]) => window.__game.launch(lv, 'hatch-rwd', op), [level, opts]);
    await waitFree(first);
    await first.close();
  }
  const page = await openGame(ctx, url);
  if (mode === 'restart') {
    await page.evaluate(([lv, op]) => window.__game.launch(lv, 'hatch-rwd', op), [level, opts]);
    await waitFree(page);
    await page.waitForTimeout(1500);
  }
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', (frame) => {
    frames.push({ ts: Date.now(), data: frame.data });
    cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => undefined);
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.evaluate(() => {
    const log = window.__fp = { writes: [], longTasks: [], stages: [], hideAt: null, geo: null };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) log.longTasks.push([entry.startTime, entry.duration]);
    }).observe({ type: 'longtask', buffered: true });
    const watch = () => {
      const root = document.getElementById('loadscreen');
      const fill = root && root.querySelector('.fill');
      if (!fill) return requestAnimationFrame(watch);
      new MutationObserver(() => {
        if (root.className === '') {
          const well = root.querySelector('.well').getBoundingClientRect();
          if (well.width > 0) log.geo = { x: well.left + 2, y: well.top + well.height / 2,
            w: well.width - 4, vw: document.documentElement.clientWidth };
        }
        log.writes.push([performance.now(), fill.style.transform, fill.style.transition,
          fill.className]);
      }).observe(fill, { attributes: true, attributeFilter: ['style', 'class'] });
      new MutationObserver(() => {
        if (root.className === 'fading' && log.hideAt == null) log.hideAt = performance.now();
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
    };
    watch();
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: WIDTH,
    maxHeight: HEIGHT, everyNthFrame: 1 });
  await page.waitForTimeout(300);
  await page.evaluate(([lv, op, isRestart]) => {
    window.__fp.began = performance.now();
    if (isRestart) window.__game.restart();
    else window.__game.launch(lv, 'hatch-rwd', op);
  }, [level, opts, mode === 'restart']);
  await page.waitForTimeout(100);
  await waitFree(page);
  await page.waitForTimeout(600);
  await cdp.send('Page.stopScreencast');
  const log = await page.evaluate(() => ({ ...window.__fp,
    marks: performance.getEntriesByType('mark').filter((mark) => mark.name.startsWith('load:') && mark.startTime >= window.__fp.began)
      .map((mark) => [mark.name.slice(5), mark.startTime]) }));
  const geo = log.geo;
  const epoch = await page.evaluate(() => performance.timeOrigin);
  const bars = await readBars(frames, geo);
  const began0 = log.began;
  const flashWrite = log.writes.find((write) => /done/.test(write[3]));
  const flashT = flashWrite ? flashWrite[0] - began0 : null;
  const rawT = frames.map((frame) => frame.ts - epoch - began0);
  const blueIdx = bars.findIndex((bar) => bar[1] === 1);
  // (the frames reach this script a little after the page painted them: the first blue frame
  // against the page's own flash write gives that delay)
  const lag = flashT != null && blueIdx >= 0 ? Math.max(0, Math.min(800, rawT[blueIdx] - flashT)) : 0;
  const series = frames.map((frame, i) => [rawT[i] - lag, bars[i][0]]);
  // the page's last write to scaleX(1) is the end of the work (the fill's final target)
  const toRel = (time) => time - began0;
  const endWrite = [...log.writes].reverse().find((write) => /scaleX\(1\)/.test(write[1]) && !/none/.test(write[2]));
  const endAt = endWrite ? toRel(endWrite[0]) : null;
  const hideAt = log.hideAt == null ? null : toRel(log.hideAt);
  const showWrite = [...log.writes].reverse().find((write) => /scaleX\(0\)/.test(write[1]) && /none/.test(write[2]));
  const showAt = showWrite ? showWrite[0] - began0 : 0;
  let shown = series.filter(([at]) => at >= showAt);
  // (the fade after the flash empties the picture: cut there)
  const fadeCut = shown.findIndex(([, val], i) => i > 0 && val < 0.5 && shown[i - 1][1] > 0.9);
  if (fadeCut > 0) shown = shown.slice(0, fadeCut);
  const stats = analyse(shown, endAt);
  const tag = `${TAG}-${level}-${mode}-${which}`;
  const summary = { lagMs: Math.round(lag), case: spec, cpu: RATE, query: QUERY, endOfWorkMs: endAt == null ? null : Math.round(endAt),
    screenUpMs: hideAt == null ? null : Math.round(hideAt), frames: frames.length,
    endJump: null, ...stats,
    fullToHideMs: stats.fullAtMs == null || hideAt == null ? null : Math.round(hideAt - stats.fullAtMs),
    writes: log.writes.length };
  summary.endJump = endAt == null ? null : +(1 - (shown.filter(([at]) => at <= endAt + 5).at(-1)?.[1] ?? 0)).toFixed(3);
  summary.endFillMs = endAt == null || stats.fullAtMs == null ? null : Math.round(stats.fullAtMs - endAt);
  console.log('RESULT ' + JSON.stringify(summary));
  writeFileSync(`${OUT}/${tag}.json`, JSON.stringify({ summary, series, writes: log.writes.map((w) => [toRel(w[0]), w[1], w[2]]),
    longTasks: log.longTasks.map(([at, dur]) => [toRel(at), dur]), stages: log.marks.map(([n, t]) => [toRel(t), n]) }));
  await plot(shown, { endAt: endAt ?? hideAt ?? 1000, hideAt,
    longTasks: log.longTasks.map(([at, dur]) => [toRel(at), dur]).filter(([at]) => at > -50 && at < (hideAt ?? 1e9)),
    stages: log.marks.map(([n, t]) => [toRel(t), n]).map(([at, n]) => [at, n]) },
  `${OUT}/${tag}.png`, `${tag}: bar share (blue) against ms since the call; grey = long tasks; green = stage starts; ${stats.longestStallMs} ms longest stall, jump ${stats.biggestJump}`);
  await ctx.close();
}
await browser.close();
server.stop();
process.exit(0);
