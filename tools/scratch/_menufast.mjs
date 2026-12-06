// _menufast.mjs: a cold first load of the menu: the time from the FIRST TAP to the demo car's engine, the road sounds and the AI
// engines being audible, on a warm link and on a phone-like one (the sound files only are slowed: one shared link, a queue,
// KBPS kilobits a second + 60 ms each). Real autoplay policy (no flag): the tap is what unlocks the sound. Take a browser slot first
// (sh C:/Users/Admin/Desktop/G/browser-slot.sh I timing).   CHECK_PORT=8099 node tools/scratch/_menufast.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const SCEN = [['warm link, tap at +3 s', 0, 3000], ['4 Mbps, tap at +1 s', 4000, 1000], ['4 Mbps, tap at +6 s', 4000, 6000],
  ['4 Mbps, tap at +15 s', 4000, 15000]];
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const srv = await startServer();
const browser = await launchBrowser({});
try {
  for (const [index, [label, kbps, dwell]] of SCEN.entries()) {
    if (only && !only.includes(index)) continue;
    const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
    const page = await context.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    let linkFree = 0, served = 0, afterTap = 0, tapped = false; const log = [];
    await page.route('**/assets/sound/**', async (route) => {
      const resp = await route.fetch(); const body = await resp.body();
      if (kbps) {
        const now = Date.now(), start = Math.max(now, linkFree), dur = body.length / (kbps * 1024 / 8) * 1000 + 60;
        linkFree = start + dur;
        await new Promise((r) => setTimeout(r, linkFree - now));
      }
      served += body.length; if (tapped) afterTap += body.length;
      log.push([Date.now(), route.request().url().split('/assets/sound/')[1], body.length]);
      await route.fulfill({ response: resp, body });
    });
    const t0 = Date.now();
    await page.goto(`${srv.url}/?menu=1&guide=0&menuai=8`);
    await page.waitForFunction('window.__game && window.__game.mode === "menu"', null, { timeout: 60000, polling: 50 });
    const menuAt = Date.now() - t0;
    await page.waitForTimeout(dwell);
    const bytesBeforeTap = served; tapped = true;
    await page.mouse.click(30, 30);
    const res = await page.evaluate(async () => {
      const a = window.__game.audio, start = performance.now(), out = { running: null, engine: null, road: null, ai: null };
      for (let i = 0; i < 1200; i++) {
        await new Promise((r) => setTimeout(r, 25));
        const now = Math.round(performance.now() - start);
        if (out.running === null && a.state === 'running') out.running = now;
        const ns = a.newSound; if (out.engine === null && ns && ns.sources > 0) out.engine = now;
        if (out.road === null && a.roadLevels) out.road = now;
        const ai = a.aiEngineLevels; if (out.ai === null && ai && ai.sources > 0) out.ai = now;
        if (out.running !== null && out.engine !== null && out.road !== null && out.ai !== null) break;
      }
      return out;
    });
    console.log(JSON.stringify({ scenario: label, menuShownMs: menuAt, bytesBeforeTap, bytesAfterTap: afterTap, totalBytes: served,
      msAfterTap: res, files: log.length, errs: errs.length ? errs : undefined }));
    await context.close();
  }
} finally { await browser.close(); srv.stop(); }
