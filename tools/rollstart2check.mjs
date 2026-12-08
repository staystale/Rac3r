// rollstart2check.mjs - A ROLLING START AS A PLAYER SEES IT (the plain link; it passed 12-08, its old
// off rows are gone): the real loading cover, the fly-in and the countdown in real time, a lorry on an oval and on the
// highway. Per run: ms from the launch to the cover's end ("shown"), from shown to the first red and
// to GO, the fly-in's length, the longest frame and long task while the cover is up, the speed at
// shown, and whether the trailer's pin broke. With SHOTS=1 a strip at 390x844 (first shown frame,
// the countdown, GO) is saved as tools/scratch/out/rollstart2/strip-*.png.
//   [LEVELS=stock-car,highway] [CAR=scanyah-r450] [TRAILERS=curtain,tanker-fuel] [RATES=1,4] [SHOTS=1]
//   CHECK_PORT=8099 node tools/rollstart2check.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const LEVELS = (process.env.LEVELS || 'stock-car,highway').split(',');
const CAR = process.env.CAR || 'scanyah-r450';
const TRAILERS = (process.env.TRAILERS || 'curtain').split(',');
const RATES = (process.env.RATES || '1').split(',').map(Number);
const OUT = new URL('./scratch/out/rollstart2/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/** Page side: the sampler, one reading a frame. */
function install() {
  window.__rs = { rows: [], t0: 0, longs: [] };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__rs.longs.push({ at: entry.startTime, ms: entry.duration });
  }).observe({ entryTypes: ['longtask'] });
  const watch = async () => {
    const game = window.__game, st = game.start, trailer = game.car.trailer;
    const row = { now: performance.now(), cover: window.__isLoading(), flying: !!game.renderer.flying,
      t: st.t, tGreen: st.tGreen, green: !!st.green, speed: Math.hypot(game.car.vx, game.car.vy),
      pinFree: !!(trailer && trailer.pinFree), held: !!game.raceHeld };
    row.reds = window.__lights.reds;
    window.__rs.rows.push(row);
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

/** One run: its numbers. */
async function oneRun(level, trailer, rate, on, wantShots) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&cargo=1&cargomore=1`
    + '');
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const loading = await import('/src/game/loading.ts'), lamps = await import('/src/world/startlights.ts');
    window.__isLoading = loading.loadingNow;
    window.__lights = lamps.START_LIGHTS;
  });
  await page.evaluate(install);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const launchedAt = await page.evaluate((args) => {
    window.__rs.t0 = performance.now();
    window.__game.launch(args.level, args.car, { ai: 3, trailer: args.trailer === 'curtain' ? undefined : args.trailer,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    return window.__rs.t0;
  }, { level, car: CAR, trailer });
  const shots = [];
  // (a condition on the frames after the cover has been up and gone: the launch's own start, not a stale one)
  const after = (test) => `(() => { const rows = window.__rs.rows, up = rows.findIndex((row) => row.cover);
    return up >= 0 && rows.slice(up).some((row, i, list) => !row.cover && list.slice(0, i).some((r) => r.cover) && (${test.toString()})(row)); })()`;
  if (wantShots) {
    const shoot = async (name, until) => {
      await page.waitForFunction(until, null, { polling: 30, timeout: 120000 });
      await page.screenshot({ path: `${OUT}strip-${on ? 'on' : 'off'}-${level}-${name}.png` });
      shots.push(name);
    };
    await shoot('1-shown', after(() => true));
    await shoot('2-countdown', after((row) => row.reds >= 2 || row.t >= row.tGreen - 2.5));
    await shoot('3-go', after((row) => row.green && row.t > 1));
  } else {
    await page.waitForFunction(after((row) => row.green && row.t > 1), null, { polling: 100, timeout: 120000 });
  }
  await page.waitForTimeout(500);
  const rows = await page.evaluate(() => window.__rs.rows);
  const longs = await page.evaluate(() => window.__rs.longs);
  await context.close();
  const coverRows = rows.filter((row) => row.cover);
  const coverEnd = coverRows.length ? coverRows[coverRows.length - 1].now : launchedAt;
  const afterCover = rows.filter((row) => row.now > coverEnd);
  const firstRed = afterCover.find((row) => row.reds > 0 || row.t >= row.tGreen - 3), go = afterCover.find((row) => row.green);
  const flyRows = afterCover.filter((row) => row.flying);
  let worstFrame = 0;
  for (let i = 1; i < rows.length; i++) if (rows[i].cover) worstFrame = Math.max(worstFrame, rows[i].now - rows[i - 1].now);
  const coverLongs = longs.filter((entry) => entry.at >= launchedAt && entry.at <= coverEnd);
  const r0 = (v) => (Number.isFinite(v) ? Math.round(v) : null);
  return { level, trailer, rate, on, coverMs: r0(coverEnd - launchedAt), shownToRedMs: r0((firstRed?.now ?? NaN) - coverEnd),
    shownToGoMs: r0((go?.now ?? NaN) - coverEnd), flyMs: flyRows.length ? r0(flyRows[flyRows.length - 1].now - flyRows[0].now) : 0,
    speedAtShown: +(afterCover[0]?.speed ?? 0).toFixed(1), startTAtShown: +(afterCover[0]?.t ?? 0).toFixed(2),
    worstCoverFrameMs: r0(worstFrame), coverLongTasks: coverLongs.length, coverLongestTask: r0(Math.max(0, ...coverLongs.map((e) => e.ms))),
    pinFreeEver: rows.some((row) => row.pinFree), errors: errors.slice(0, 2).join(' | ') || 'none' };
}

try {
  for (const level of LEVELS) for (const trailer of TRAILERS) for (const rate of RATES) for (const on of [true]) {   // (the plain link is the one path since the pass)
    const row = await oneRun(level, trailer, rate, on, process.env.SHOTS === '1' && rate === 1);
    console.log('RUN ' + JSON.stringify(row));
  }
} finally {
  await browser.close();
  server.stop();
}
