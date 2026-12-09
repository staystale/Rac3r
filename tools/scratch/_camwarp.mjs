// _camwarp.mjs - do all the layers agree on where the world is? (scratch) Two consecutive frames A, B are read from the game
// canvas together with the camera each was drawn at (renderer.viewBounds, PPM). A is WARPED to B's view by the camera
// change alone (world point -> A's screen -> B's screen) and compared with B: the ground, the signs and the rocks are all
// still, so every one must land where it is in B; the error picture shows which layer does not (the moving cars aside).
// Reports the mean error of the whole picture, saves ERR picture. LONGCAM=1 adds ?longcam=1. node tools/scratch/_camwarp.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LONG = process.env.LONGCAM === '1', LEVEL = process.env.LEVEL || 'highway', OUT = process.env.OUT || 'shots/camwarp';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargoloose=1`
    + `${LONG ? '&longcam=1' : ''}`);
  await page.waitForTimeout(1200); await page.mouse.click(195, 400); await page.waitForTimeout(800);
  await page.evaluate(async (level) => {
    const game = window.__game;
    game.launch(level, 'scanyah-r450', { ai: 0, traffic: level === 'highway' ? 1 : undefined, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    window.__frames = [];
    const canvas = document.querySelector('canvas');
    const tick = () => {
      if (window.__grab && window.__frames.length < 40) {
        const copy = document.createElement('canvas'); copy.width = canvas.width; copy.height = canvas.height;
        copy.getContext('2d').drawImage(canvas, 0, 0);
        const [x0, y0, x1, y1] = game.renderer.viewBounds;
        window.__frames.push({ copy, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ppm: game.renderer.PPM });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, LEVEL);
  await page.keyboard.down('w'); await page.waitForTimeout(9000);
  await page.keyboard.down('a'); await page.waitForTimeout(1500);
  await page.evaluate(() => { window.__grab = true; });
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => {
    window.__grab = false;
    const frames = window.__frames, out = [];
    const canvas0 = frames[0].copy, W = canvas0.width, H = canvas0.height;
    const data = frames.map((f) => f.copy.getContext('2d').getImageData(0, 0, W, H).data);
    const dpr = W / 390;
    let best = null;
    for (let i = 1; i < frames.length; i++) {
      const A = frames[i - 1], B = frames[i], dA = data[i - 1], dB = data[i];
      const err = new Uint8ClampedArray(W * H * 4); let sum = 0, count = 0;
      for (let y = 40; y < H - 40; y += 2) for (let x = 0; x < W; x += 2) {
        // world point under B's pixel (x, y), then where A drew it
        const wx = (x / dpr - 195) / B.ppm + B.cx, wy = (y / dpr - 422) / B.ppm + B.cy;
        const ax = Math.round(((wx - A.cx) * A.ppm + 195) * dpr), ay = Math.round(((wy - A.cy) * A.ppm + 422) * dpr);
        if (ax < 0 || ay < 0 || ax >= W || ay >= H) continue;
        const bi = (y * W + x) * 4, ai = (ay * W + ax) * 4;
        const e = (Math.abs(dB[bi] - dA[ai]) + Math.abs(dB[bi + 1] - dA[ai + 1]) + Math.abs(dB[bi + 2] - dA[ai + 2])) / 3;
        err[bi] = err[bi + 1] = err[bi + 2] = Math.min(255, e * 4); err[bi + 3] = 255; sum += e; count++;
      }
      const dz = Math.abs(B.ppm / A.ppm - 1) * 100, shift = Math.hypot((B.cx - A.cx) * B.ppm, (B.cy - A.cy) * B.ppm);
      out.push({ i, mean: +(sum / count).toFixed(2), dz: +dz.toFixed(3), shift: +shift.toFixed(1) });
      if (!best || sum / count > best.mean) {
        const pic = document.createElement('canvas'); pic.width = W; pic.height = H;
        pic.getContext('2d').putImageData(new ImageData(err, W, H), 0, 0);
        best = { mean: sum / count, i, url: pic.toDataURL('image/png'),
          b: frames[i].copy.toDataURL('image/png') };
      }
    }
    return { out, best };
  });
  console.log(LEVEL, LONG ? 'ON ' : 'off', result.out.map((r) => `${r.mean}(z${r.dz}%,s${r.shift})`).join(' '));
  writeFileSync(`${OUT}/${LEVEL}-${LONG ? 'on' : 'off'}-err.png`, Buffer.from(result.best.url.split(',')[1], 'base64'));
  writeFileSync(`${OUT}/${LEVEL}-${LONG ? 'on' : 'off'}-frame.png`, Buffer.from(result.best.b.split(',')[1], 'base64'));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
