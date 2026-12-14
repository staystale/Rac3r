// _fmground.mjs - foreman: ASCII map of the surface ids around the player's car
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer(); process.on('exit', srv.stop);
const [level, q = ''] = process.argv.slice(2);
const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
await p.goto(srv.url + '/?menu=0&guide=0&rules=0&loadscreen=0&level=' + level + q);
await p.waitForFunction(() => window.__game && window.__game.level, null, { timeout: 60000 });
await p.mouse.click(195, 420); await p.waitForTimeout(3000);
const out = await p.evaluate(async () => {
  const m = await import('/src/world/wear.ts'); const c = window.__game.car; const ids = {}; let k = 0; const rows = [];
  const ch = (id) => (ids[id] ??= 'abcdefghijklmnopqrstuvwxyz'[k++]);
  for (let dy = -40; dy <= 40; dy += 2) { let r = ''; for (let dx = -12; dx <= 24; dx += 1) r += ch(m.groundAt(c.x + dx, c.y + dy).surface.id ?? m.groundAt(c.x + dx, c.y + dy).surface.name); rows.push(r); }
  return { car: [c.x, c.y, c.heading], ids, rows };
});
console.log(JSON.stringify(out.ids), out.car.map(v => v.toFixed(1)).join(' ')); console.log(out.rows.join('\n'));
await b.close();
