// _stepdrive.mjs - frames across density swaps, ?stepfade off vs on in ONE page (FIX toggled live).
//   CHECK_PORT=8092 node tools/scratch/_stepdrive.mjs <outdir> <tag> <level> <W> <H> <ramp|drive> [nopix]
// Per rAF frame: interval, drawn step, and (unless nopix) the change against the previous frame on
// a 1/3 size composite of both canvases. Six frames round the first swap of each pass are saved.
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [outDir, tag, id, W, H, mode, nopix, ONLY] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const OWNER = 'dakar=1&dakarhills=1&morestones=1&pebblefix=1&wrcshade=1&sardinia=1';
// [name, zoom to start from, zoom stepped to, zoom stepped to again at the first swap (or null)]
const SEQS = [['s47down', 0.55, 0.44], ['s47up', 0.40, 0.50], ['s33down', 0.40, 0.30],
  ['s33up', 0.30, 0.36], ['base', 0.62, 0.60], ['rev47', 0.55, 0.44, 0.50]];
const server = await startServer(), browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (error) => console.log('ERR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&level=${id}&${OWNER}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(([lv]) => window.__game.launch(lv, 'hatch-rwd', { ai: 0, laps: 1 }), [id]);
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    let driver = null;
    try { driver = auto.createAutoDriver(game.level.subtrack); } catch { /* no driver: the car stands */ }
    window.__hold = false;
    game.input.update = () => { const d = driver ? driver.drive(game.car) : { throttle: 0, brake: 0, steer: 0 }; if (window.__hold) { d.throttle = 0; d.brake = 1; } return { ...d, reverse: 0, shiftUp: false, shiftDown: false }; };
  });
  await page.waitForTimeout(1500);
  await page.mouse.click(+W / 2, +H / 2);
  await page.waitForTimeout(6000);
  await page.evaluate(() => { window.__hold = true; });
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(500);
    if (await page.evaluate(() => Math.hypot(window.__game.car.vx, window.__game.car.vy)) < 0.02) break;
  }
  await page.evaluate(([m, skip]) => {
    const game = window.__game, renderer = game.renderer;
    const cw = Math.round(window.innerWidth), ch = Math.round(window.innerHeight);
    const off = document.createElement('canvas'); off.width = cw; off.height = ch;
    const octx = off.getContext('2d', { willReadFrequently: true });
    window.__rec = { frames: [], saved: [] };
    let prev = null, last = performance.now();
    window.__frame = () => {
      const now = performance.now();
      const rec = { dt: now - last, step: renderer.tileStats.lastStep, zoom: renderer.view ? renderer.view.zoom : null };
      last = now;
      if (!skip) {
        octx.drawImage(document.getElementById('glground'), 0, 0, cw, ch);
        for (const c of document.querySelectorAll('canvas')) if (c.id !== 'glground' && c.parentNode === document.getElementById('glground').parentNode) octx.drawImage(c, 0, 0, cw, ch);
        const data = octx.getImageData(0, 0, cw, ch).data;
        if (prev) {
          let sum = 0, many = 0;
          for (let i = 0; i < data.length; i += 4) { const d = Math.abs(data[i] - prev[i]) + Math.abs(data[i + 1] - prev[i + 1]) + Math.abs(data[i + 2] - prev[i + 2]); sum += d; if (d > 24) many++; }
          rec.mad = sum / (data.length / 4) / 3; rec.frac = many / (data.length / 4);
        }
        prev = data.slice();
        window.__ring = window.__ring || []; window.__ring.push([rec, off.toDataURL('image/png')]); if (window.__ring.length > 3) window.__ring.shift();
        if (window.__pending > 0) { window.__pending--; window.__rec.saved.push([window.__label + '-' + (window.__rec.frames.length), off.toDataURL('image/png')]); }
      }
      const before = window.__rec.frames.length ? window.__rec.frames[window.__rec.frames.length - 1].step : rec.step;
      window.__rec.frames.push(rec);
      if (!skip && rec.step !== before && window.__swapsSaved < 2) { window.__swapsSaved++; window.__pending = 8; window.__rec.saved.push([window.__label + '-' + (window.__rec.frames.length - 1) + '-swap', off.toDataURL('image/png')]); if (window.__ring.length > 1) window.__rec.saved.push([window.__label + '-prev', window.__ring[0][1]]); }
      if (window.__back && rec.step !== before) {
        renderer.debugZoom(window.__back);
        window.__back = null;
      }
      if (window.__run) requestAnimationFrame(window.__frame);
    };
    window.__swapsSaved = 0; window.__pending = 0; window.__label = 'x';
  }, [mode, !!nopix]);
  const runPass = async (label, on) => {
    await page.evaluate(async ([flag, lb]) => { (await import('/src/core/fixes.ts')).FIX.stepfade = flag; window.__label = lb; window.__swapsSaved = 0; window.__rec.frames = []; window.__run = true; requestAnimationFrame(window.__frame); }, [on, label]);
    if (mode === 'ramp' || mode === 'rampdrive') {
      if (mode === 'rampdrive') await page.evaluate(() => { window.__hold = false; });
      // zoom pinned: 0.62 -> 0.28 in 3 s, then back; the car stands still (rampdrive: it drives)
      await page.evaluate(() => new Promise((resolve) => {
        const t0 = performance.now(), renderer = window.__game.renderer;
        const tick = () => { const t = (performance.now() - t0) / 1000; const u = t < 3 ? t / 3 : 1 - (t - 3) / 3; renderer.debugZoom(0.62 - 0.34 * u); if (t < 6) requestAnimationFrame(tick); else resolve(); };
        requestAnimationFrame(tick);
      }));
    } else if (mode === 'hold') {
      // the zoom stands still apart from one step on the first frame: what changes after it is the swap
      for (const [name, from, to, back] of SEQS.filter((seq) => !ONLY || seq[0] === ONLY)) {
        await page.evaluate(([z, lb]) => { window.__game.renderer.debugZoom(z); window.__label = lb; }, [from, `${label}-${name}`]);
        await page.waitForTimeout(3000);
        await page.evaluate(([z, zBack]) => {
          window.__rec.frames = []; window.__swapsSaved = 0; window.__back = zBack;
          window.__game.renderer.debugZoom(z);
        }, [to, back ?? null]);
        await page.waitForTimeout(2500);
        const frames = await page.evaluate(() => window.__rec.frames);
        writeFileSync(`${outDir}/${tag}-${name}-${label}.json`, JSON.stringify(frames));
        console.log(label, name, 'frames', frames.length);
      }
    } else {
      await page.evaluate(() => { window.__hold = false; });
      for (let c = 0; c < 6; c++) {
        await page.evaluate(() => { window.__hold = false; }); await page.waitForTimeout(5000);
        await page.evaluate(() => { window.__hold = true; }); await page.waitForTimeout(4000);
      }
    }
    await page.evaluate(() => { window.__run = false; window.__game.renderer.debugZoom(null); });
    await page.waitForTimeout(300);
    const out = await page.evaluate(() => ({ frames: window.__rec.frames, saved: window.__rec.saved }));
    writeFileSync(`${outDir}/${tag}-${label}.json`, JSON.stringify(out.frames));
    out.saved.forEach(([name, url]) => writeFileSync(`${outDir}/${tag}-${name.replace(/\.\d+$/, '')}.png`, Buffer.from(url.split(',')[1], 'base64')));
    console.log(label, 'frames', out.frames.length, 'saved', out.saved.map((s) => s[0]).join(' '));
    await page.evaluate(() => { window.__rec.saved = []; });
  };
  await runPass(`${mode}-off`, false);
  await runPass(`${mode}-on`, true);
  await ctx.close();
} finally { await browser.close(); server.stop?.(); }
