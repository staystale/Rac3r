// fb-look.mjs - screenshots of the test's start at chosen places (worker FB). CHECK_PORT=8195
// node tools/scratch/fb-look.mjs <outdir> WxH x,y,headingDeg ...
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const size = process.argv[3].split('x').map(Number);
const spots = process.argv.slice(4).map((one) => one.split(',').map(Number));
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] },
  isMobile: size[0] < size[1], hasTouch: true })).newPage();
const query = '?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tcmissions2=1&tclicence=1&tcpark=1'
  + '&parkedsys=1&tcexaminer=1&level=testcentre';
await page.goto(srv.url + '/' + query);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const game = window.__game;
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
    shiftUp: false, shiftDown: false });
  const root = document.querySelector('#menu');
  root.className = 'gone'; root.innerHTML = '';
  game.launch('testcentre', 'kiya-pickanto', { mission: 'tc5' });
});
await page.waitForTimeout(Number(process.env.FB_PRE || 8000));
for (const [x, y, deg, waitMs, shotIt] of spots) {
  await page.evaluate(async ([px, py, ph]) => {
    (await import('/src/vehicle.ts')).reset(window.__game.car, px, py, ph * Math.PI / 180);
  }, [x, y, deg]);
  await page.waitForTimeout(waitMs || 1800);
  if (shotIt === 0) continue;
  await page.screenshot({ path: `${outDir}/fb-look-${x}_${y}-${size.join('x')}.png` });
}
await browser.close();
srv.stop();
process.exit(0);
