// ct-supra.mjs - the Supra before / after pictures (scratch; never in git output)
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = process.argv[2];
const SETS = [['stock', null], ['blue/pink/yellow', { paint: '#2f6fd0', trim: '#e86fa8', third: '#f2a900' }],
  ['white/red/green', { paint: '#f0f0ea', trim: '#c8342a', third: '#9bc53d' }],
  ['green/white/orange', { paint: '#2e7d32', trim: '#f0f0ea', third: '#e0603a' }]];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const res = {};
for (const sw of ['off', 'on']) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${srv.url}/?pc=1&car=toyoter-soopra${sw === 'on' ? '&colours3=1' : ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.keyboard.press('x'); await page.waitForTimeout(2300);
  const garage = await page.evaluate(async (sets) => {
    const cars = await import('/src/cars.ts'), R = window.__game.renderer, out = [];
    for (const [, liv] of sets) {
      const s = R.pixelCar(cars.applyLivery(cars.spec('toyoter-soopra'), liv));
      const k = 8, c = document.createElement('canvas'); c.width = s.c.width * k; c.height = s.c.height * k;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#7f9f62';
      g.fillRect(0, 0, c.width, c.height); g.drawImage(s.c, 0, 0, c.width, c.height);
      out.push(c.toDataURL());
    }
    return out;
  }, SETS);
  const race = [];
  for (const [, liv] of SETS) {
    await page.evaluate(async (l) => {
      const cars = await import('/src/cars.ts'), g = window.__game, c = g.car;
      cars.applyLivery(c.spec, l);
      c.x = -20; c.y = -10; c.heading = 0.5; c.vx = c.vy = 0; g.renderer.snap(c);
    }, liv);
    await page.waitForTimeout(700);
    race.push((await page.screenshot({ clip: { x: 322, y: 145, width: 200, height: 100 } })).toString('base64'));
  }
  const full = (await page.screenshot()).toString('base64');
  res[sw] = { garage, race, full, errs };
  await ctx.close();
}
await browser.close(); srv.stop();
const html = `<body style="margin:0;background:#1b1d22;color:#e8e8ee;font:14px system-ui;padding:8px">
${['off', 'on'].map((sw) => `<h3>?colours3 ${sw === 'off' ? 'OFF (before)' : 'ON (after)'}</h3><div style="display:flex;gap:8px">${
  SETS.map(([n], i) => `<figure style="margin:0"><img src="${res[sw].garage[i]}" style="image-rendering:pixelated"><figcaption>${n}</figcaption></figure>`).join('')}</div>
<div style="display:flex;gap:8px;margin-top:6px">${SETS.map(([n], i) => `<img src="data:image/png;base64,${res[sw].race[i]}" width="400" style="image-rendering:pixelated">`).join('')}</div>`).join('')}</body>`;
const q = await (await launchBrowser()).newPage({ viewport: { width: 1800, height: 1000 } });
await q.setContent(html); await q.screenshot({ path: OUT + '/supra-sheet.png', fullPage: true });
for (const sw of ['off', 'on']) fs.writeFileSync(`${OUT}/supra-race-${sw}-844x390.png`, Buffer.from(res[sw].full, 'base64'));
console.log('errors', JSON.stringify([res.off.errs, res.on.errs]));
process.exit(0);
