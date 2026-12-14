// _fmhwy.mjs - foreman: shots of a level with and without query flags, page errors and console errors
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer(); process.on('exit', srv.stop);
const [level, ...queries] = process.argv.slice(2);
const b = await launchBrowser();
for (const q of queries) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text().slice(0, 160)); });
  await p.goto(srv.url + '/?menu=0&guide=0&rules=0&loadscreen=0&level=' + level + q);
  await p.waitForFunction(() => window.__game && window.__game.level, null, { timeout: 60000 });
  await p.mouse.click(195, 420); await p.waitForTimeout(7000);
  const info = await p.evaluate(() => { const g = window.__game; return { id: g.level.id, segs: g.level.subtrack?.pts?.length, roads: (g.level.roads || g.world?.roads || []).length, car: g.car?.def?.id || g.car?.id }; });
  const name = 'tools/scratch/out/hwy-' + level + (q ? '-flags' : '-plain') + '.png';
  await p.screenshot({ path: name });
  console.log(q || '(plain)', JSON.stringify(info), name, errs.length ? '\n  ' + errs.slice(0, 8).join('\n  ') : 'no errors');
  await ctx.close();
}
await b.close();
