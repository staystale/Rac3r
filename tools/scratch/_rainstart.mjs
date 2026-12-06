// _rainstart.mjs: how long after a wet level appears until the rain sound is at 90% of its level.
// The rain loops' real gain is a setTargetAtTime glide, so the audio calls are logged (init script)
// and the glide worked out: gain(t) = target * (1 - exp(-(t - tCall) / tc)) from 0.
//   CHECK_PORT=8099 node tools/scratch/_rainstart.mjs [weather=heavy] [cold|warm]
import { openSync, closeSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LOCK = 'C:/Users/Admin/Desktop/G/.browser-busy';
let fd = -1;
for (let t = 0; t < 1800 && fd < 0; t++) { try { fd = openSync(LOCK, 'wx'); } catch { await new Promise((r) => setTimeout(r, 1000)); } }
if (fd < 0) throw new Error('lock busy');
writeFileSync(LOCK, 'I'); closeSync(fd);
const mode = process.argv[2] || 'heavy';
let srv, browser;
try {
  srv = await startServer();
  browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => {
    window.__ev = [];
    const orig = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (target, time, tc) {
      if ((tc === 0.3 || tc === 0.12) && target > 0.05) window.__ev.push({ perf: performance.now(), ctxT: time, target, tc });
      return orig.call(this, target, time, tc);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&noai=1`);
  // THROTTLE_KBPS=500: a phone-like link for the sound files (set after the page itself loaded)
  if (process.env.THROTTLE_KBPS) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: +process.env.THROTTLE_KBPS * 1024 / 8, uploadThroughput: 100000 });
  }
  // (the page's own first level is dry; this is what a tap on a wet level does)
  const measure = (label) => page.evaluate(async ([lab, w]) => {
    const g = window.__game, { loadingNow } = await import('/src/game/loading.ts');
    window.__ev.length = 0;
    const t0 = performance.now();
    g.launch('test-track', 'hatch-rwd', { ai: 0, weather: w });
    let tShown = null, tBank = null;
    for (let i = 0; i < 400 && (tShown === null || tBank === null || performance.now() - t0 < 5000); i++) {
      await new Promise((r) => setTimeout(r, 20));
      const now = performance.now() - t0;
      if (tShown === null && !loadingNow() && i > 2) tShown = now;
      if (tBank === null && g.audio.roadLevels) tBank = now;
    }
    const first = window.__ev[0];
    return { label: lab, levelShownMs: tShown && Math.round(tShown), bankReadyMs: tBank && Math.round(tBank),
      firstRainCallMs: first ? Math.round(first.perf - t0) : null, target: first && first.target, tc: first && first.tc, calls: window.__ev.length };
  }, [label, { mode, season: 2 }]);
  // PRIME=1: the audio was started (a tap in the menu) 4 s before the level, as the menu's first tap now does
  if (process.env.PRIME) { await page.evaluate(() => window.__game.audio.init()); await page.waitForTimeout(4000); }
  const cold = await measure('cold: first level after load, ' + mode);
  const sum = (r) => { if (r.firstRainCallMs === null) return r; const t90 = r.firstRainCallMs + Math.round(-Math.log(0.1) * (r.tc || 0.3) * 1000); return { ...r, t90FromLaunchMs: t90, t90AfterShownMs: r.levelShownMs === null ? null : t90 - r.levelShownMs }; };
  console.log(JSON.stringify(sum(cold)));
  await page.evaluate(() => window.__game.launch('test-track', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2 } }));
  await page.waitForTimeout(3000);
  console.log(JSON.stringify(sum(await measure('warm: next level, ' + mode))));
  console.log(errs.length ? 'ERRS ' + errs.join('|') : 'no page errors');
} finally { if (browser) await browser.close(); if (srv) srv.stop(); try { if (readFileSync(LOCK, 'utf8').trim() === 'I') unlinkSync(LOCK); } catch {} }
