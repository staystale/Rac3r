// _cargorollsheet.mjs - EACH TRAILER'S ROLL LOOK (scratch; ?cargo ?cargomore, ?cargoroll to switch
// on): every cargo trailer drawn by render/rollbody.ts at 0, about 45, 90 (side) and 180 degrees
// (roof) on one sheet, a row each, at phone scale. OUT=<file> (default shots/cargoroll/sheet.png)
// SW=0 draws with ?cargoroll off. node tools/scratch/_cargorollsheet.mjs [cargo,...]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/cargoroll/sheet.png';
const IDS = process.argv[2] ? process.argv[2].split(',') : ['curtain', 'flatbed-pipes',
  'flatbed-pallets', 'flatbed-container', 'box', 'tanker-fuel', 'tanker-milk', 'haulage-logs',
  'military-tarp', 'transporter-loaded', 'transporter-empty'];
mkdirSync(OUT.replace(/[^/]*$/, '') || '.', { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1`
    + `&cargomore=1${process.env.SW === '0' ? '' : '&cargoroll=1'}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  const specs = [];
  for (const id of IDS) {
    specs.push(await page.evaluate(async (which) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1800));
      const { drawnSpec } = await import('/src/render/cars.ts');
      const spec = drawnSpec(game.car.trailer.spec);
      return { id: which, cargo: spec.cargo || null };
    }, id));
  }
  console.log(JSON.stringify(specs));
  // one canvas: a row each, a column per angle
  await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'sheet'; canvas.width = 780; canvas.height = 1700;
    canvas.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:850px;z-index:99;background:#4a5058';
    document.body.appendChild(canvas);
  });
  const ANGLES = [0, Math.PI / 4, Math.PI / 2, Math.PI];
  for (let rowIdx = 0; rowIdx < IDS.length; rowIdx++) {
    await page.evaluate(async ([which, row, angles]) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1500));
      const { drawRolledBody, newBodyFrame } = await import('/src/render/rollbody.ts');
      const { drawnSpec } = await import('/src/render/cars.ts');
      const { createCarSprite } = await import('/src/render/carsprite.ts');
      const trailer = game.car.trailer, spec = drawnSpec(trailer.spec);
      const sprite = createCarSprite().pixelCar(spec);
      const ctx = document.getElementById('sheet').getContext('2d');
      for (let col = 0; col < angles.length; col++) {
        const copy = { ...trailer, vx: 0, vy: 0, heading: 0,
          roll: { phase: 'rolling', phi: angles[col], w: 0 } };
        const cx = 98 + col * 195, cy = 70 + row * 150;
        for (let tries = 0; tries < 8; tries++) {
          newBodyFrame();
          ctx.save();
          ctx.fillStyle = '#4a5058'; ctx.fillRect(cx - 96, cy - 60, 192, 120);
          ctx.translate(cx, cy);
          ctx.scale(0.62, 0.62);
          drawRolledBody(ctx, copy, spec, [sprite, sprite], 4);
          ctx.restore();
          await new Promise((done) => setTimeout(done, 60));
        }
        ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif';
        if (col === 0) ctx.fillText(which, 4, cy - 52);
      }
    }, [IDS[rowIdx], rowIdx, ANGLES]);
  }
  await page.screenshot({ path: OUT });
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
