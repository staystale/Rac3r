// tools/scratch/_tclorry.mjs - does the game hang with a lorry (scanyah-r450) in the Test Centre (and
// elsewhere, switches off)? Loads each, drives it, samples every second: page errors, rAF frames
// per second, whether the page still answers. node ... [car]   (CHECK_PORT=..; a browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const car = process.argv[2] || 'scanyah-r450';
const CONFIGS = [['testcentre', '&tcmap=1'], ['testcentre', '&tcmap=1&tclicence=1'],
  ['test-track', ''], ['sandbox', '']];
const srv = await startServer();
const browser = await launchBrowser();
for (const [level, extra] of CONFIGS) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message.slice(0, 120)));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); window.__frames = 0;
    window.requestAnimationFrame = (cb) => raf((t) => { window.__frames++; cb(t); });
  });
  const t0 = Date.now();
  await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&level=${level}&car=${car}${extra}`);
  const loaded = await page.waitForFunction('window.__game', null, { timeout: 40000 }).then(() => true, () => false);
  console.log(`${level}${extra} car ${car}: game object ${loaded ? 'after ' + (Date.now() - t0) + ' ms' : 'NEVER'}`);
  if (loaded) {
    await page.mouse.click(400, 200);
    await page.waitForTimeout(2500);
    await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false }); });
    let last = 0;
    for (let sec = 1; sec <= 8; sec++) {
      await page.waitForTimeout(1000);
      const sample = await Promise.race([
        page.evaluate(() => ({ x: window.__game.car.x, y: window.__game.car.y, v: Math.hypot(window.__game.car.vx, window.__game.car.vy), frames: window.__frames, id: window.__game.car.spec.id })),
        new Promise((resolve) => setTimeout(() => resolve(null), 8000))]);
      if (!sample) { console.log(`  t${sec}: PAGE DID NOT ANSWER in 8 s`); break; }
      console.log(`  t${sec}: ${sample.id} at ${sample.x.toFixed(0)},${sample.y.toFixed(0)} ${(sample.v * 3.6).toFixed(0)} km/h, frames this second ${sample.frames - last}`);
      last = sample.frames;
    }
  }
  console.log('  page errors:', errors.length ? errors.join(' | ') : 'none');
  await ctx.close();
}
await browser.close();
srv.stop();
