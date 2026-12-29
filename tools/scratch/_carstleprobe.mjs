// _carstleprobe.mjs - WHAT THE RUNNING PAGE HAS NEAR A PLACE (?carstle): every array the level
// holds, filtered to entries with x,y within R m of the place; plus bushes (level._bushes). 
// node tools/scratch/_carstleprobe.mjs b -69.5 -11.5 6
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [key, px, py, reach] = [process.argv[2] || 'b', Number(process.argv[3]), Number(process.argv[4]),
  Number(process.argv[5] || 6)];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${key}-track`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(3000);
console.log(JSON.stringify(await page.evaluate(([x, y, r]) => {
  const level = window.__game.level, out = {};
  const near = (item) => item && typeof item.x === 'number' && typeof item.y === 'number'
    && Math.hypot(item.x - x, item.y - y) < r;
  for (const [name, value] of Object.entries(level)) {
    if (Array.isArray(value) && value.length < 200000) {
      const hits = value.filter((item) => near(item) || (Array.isArray(item) && near({ x: item[0], y: item[1] })));
      if (hits.length) out[name] = hits.slice(0, 6).map((item) => JSON.stringify(item).slice(0, 140));
    }
  }
  const bushes = level._bushes;
  if (bushes && bushes.list) out._bushList = bushes.list.filter(near).slice(0, 6).map((item) => JSON.stringify(item).slice(0, 140));
  out.bushKeys = level._bushes ? Object.keys(level._bushes).join(' ') : null;
  out.levelBushes = JSON.stringify(level.bushes).slice(0, 200);
  return out;
}, [px, py, reach]), null, 1));
await browser.close();
server.stop?.();
process.exit(0);
