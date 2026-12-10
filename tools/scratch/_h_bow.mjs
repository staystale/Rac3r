// _h_bow.mjs - PICTURE STRIPS OF A CAR GOING THROUGH WATER: 8 frames (a screenshot each, as fast as
// the browser gives them) from the first front wheel in the liquid, cropped round the car, joined
// in one PNG. SCENE=lab: the OG Lab puddle (120,60), the hatch driven through it at SPEED m/s;
// SCENE=safari: Safari's first ford (&safari=1&safariford=1), driven by the demo driver.
//   CHECK_PORT=8090 SCENE=lab node tools/scratch/_h_bow.mjs "&bowwave=1" [tag]
// Out: tools/scratch/_h_bow-<scene>-<WxH>-<tag>.png
import { startServer, launchBrowser } from '../lib/browser.mjs';
const extra = process.argv[2] ?? '', tag = process.argv[3] || (extra ? 'on' : 'off');
const scene = process.env.SCENE || 'lab', speed = Number(process.env.SPEED || 14);
const car = process.env.CAR || 'hatch-rwd';
// MODE=drive: through at speed; MODE=brake: hard brake once the front is in, to a stop in the water
const mode = process.env.MODE || 'drive', gap = Number(process.env.GAP || (mode === 'brake' ? 150 : 0));
const srv = await startServer(), browser = await launchBrowser();
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const level = scene === 'safari' ? 'safari' : 'lab';
    const flags = scene === 'safari' ? '&safari=1&safariford=1' : '';
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=${level}&seed=1${flags}${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv, id]) => window.__game.launch(lv, id, { ai: 0, laps: 1 }), [level, car]);
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    await page.evaluate(async ([sceneName, mps, brakeMode]) => {
      const game = window.__game;
      if (sceneName === 'safari') {
        const auto = await import('/src/ai/autodrive.ts');
        const driver = auto.createAutoDriver(game.level.subtrack);
        game.input.update = () => {
          const drive = driver.drive(game.car);
          const wet = brakeMode && game.marks.wheelsOf(game.car).some((w) => w.front && w.liquid);
          const slow = brakeMode && Math.hypot(game.car.vx, game.car.vy) > 6;
          return { ...drive, throttle: wet || slow ? 0 : brakeMode ? 0.4 : drive.throttle,
            brake: wet ? 1 : drive.brake,
            reverse: 0, shiftUp: false, shiftDown: false };
        };
        const sub = game.level.subtrack, finish = sub.pts[sub.pts.length - 1].dist;
        const spot = sub.pts.find((p) => p.dist >= finish * 0.38);
        const back = [...sub.pts].reverse().find((p) => p.dist <= spot.dist - (brakeMode ? 25 : 60)) || sub.pts[0];
        Object.assign(game.car, { x: back.x, y: back.y, heading: back.heading,
          vx: brakeMode ? 6 * Math.cos(back.heading) : 0, vy: brakeMode ? 6 * Math.sin(back.heading) : 0,
          yawRate: 0 });
      } else {
        Object.assign(game.car, { x: 100, y: 60, heading: 0, vx: mps, vy: 0 });
        game.input.update = () => {
          const wet = brakeMode && game.marks.wheelsOf(game.car).some((w) => w.front && w.liquid);
          return { steer: 0, throttle: wet ? 0 : game.car.vx < mps ? 0.6 : 0.2, brake: wet ? 1 : 0,
            handbrake: false, reverse: 0, shiftUp: false, shiftDown: false };
        };
      }
    }, [scene, speed, mode === 'brake']);
    await page.waitForFunction(() => window.__game.marks.wheelsOf(window.__game.car)
      .some((w) => w.front && w.liquid), null, { timeout: 60000, polling: 16 });
    const clip = { x: Math.max(0, W / 2 - 150), y: Math.max(0, H / 2 - 110), width: 300, height: 220 };
    const shots = [];
    for (let i = 0; i < 8; i++) {
      shots.push((await page.screenshot({ clip })).toString('base64'));
      if (gap) await page.waitForTimeout(gap);
    }
    const sheet = await ctx.newPage();
    await sheet.setViewportSize({ width: 1200, height: 440 });
    await sheet.setContent('<body style="margin:0;background:#000"><canvas id="c" width="1200" height="440"></canvas></body>');
    await sheet.evaluate(async (list) => {
      const target = document.getElementById('c').getContext('2d');
      for (const [i, data] of list.entries()) {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        target.drawImage(img, (i % 4) * 300, Math.floor(i / 4) * 220);
      }
    }, shots);
    await sheet.screenshot({ path: `tools/scratch/_h_bow-${scene}-${mode}-${W}x${H}-${tag}.png` });
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
