// _h_strip.mjs - a screenshot strip of a tyre-smoke trail ageing out (OG Lab, muscle-rwd): a hand-brake
// slide, then the throttle is lifted and the car coasts while 8 frames are taken 0.4 s apart,
// cropped round the car and joined in one PNG per screen size. Out: tools/scratch/_h_strip-WxH.png
import { startServer, launchBrowser } from '../lib/browser.mjs';
const extra = process.argv[2] ?? '';
const srv = await startServer(), browser = await launchBrowser();
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=lab&seed=1${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(() => window.__game.launch('lab', 'muscle-rwd'));
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      const game = window.__game, start = performance.now();
      Object.assign(game.car, { x: 30, y: 70, heading: 0, vx: 16, vy: 0 });
      game.input.update = () => {
        const t = (performance.now() - start) / 1000;
        if (t < 4) return { steer: Math.floor(t / 0.9) % 2 ? 1 : -1, throttle: 1, brake: 0,
          handbrake: t % 1.4 < 0.5, reverse: 0, shiftUp: false, shiftDown: false };
        return { steer: 0, throttle: 0, brake: 1, handbrake: false, reverse: 0, shiftUp: false,
          shiftDown: false };
      };
    });
    await page.waitForTimeout(3800);
    const shots = [];
    const clip = { x: Math.max(0, W / 2 - 150), y: Math.max(0, H / 2 - 110), width: 300, height: 220 };
    for (let i = 0; i < 8; i++) {
      shots.push((await page.screenshot({ clip })).toString('base64'));
      await page.waitForTimeout(400);
    }
    const sheet = await ctx.newPage();
    await sheet.setViewportSize({ width: 300 * 4, height: 220 * 2 });
    await sheet.setContent('<body style="margin:0;background:#000"><canvas id="c" width="1200" height="440"></canvas></body>');
    await sheet.evaluate(async (list) => {
      const ctx2 = document.getElementById('c').getContext('2d');
      for (const [i, data] of list.entries()) {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        ctx2.drawImage(img, (i % 4) * 300, Math.floor(i / 4) * 220);
      }
    }, shots);
    await sheet.screenshot({ path: `tools/scratch/_h_strip-${W}x${H}${extra ? '-on' : ''}.png` });
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
