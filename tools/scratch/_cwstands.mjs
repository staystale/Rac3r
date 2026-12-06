// the grandstands' sizes and how near the racing line passes them: node tools/scratch/_cwstands.mjs <level>...
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const ids = process.argv.slice(2);
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
for (const id of ids) console.log(await p.evaluate(async (id) => {
  const sc = await import('/src/game/crowdscene.ts'), ws = await import('/src/world/state.ts');
  window.__game.launch(id, 'hatch-rwd', { ai: 0 });
  const stands = (ws.PROPS || []).filter(q => q.kind === 'grandstand' || q.kind === 'stadium_grandstand');
  const sizes = stands.slice(0, 6).map(q => (q.w || 36) + 'x' + (q.h || 7.5));
  const pts = ws.LEVEL.subtrack ? ws.LEVEL.subtrack.pts : [];
  let near = Infinity, nearCentre = Infinity, N = 0;
  for (let i = 0; i < pts.length; i += 2) { const q = pts[i]; const x = q.x ?? q[0], y = q.y ?? q[1];
    const d = sc.crowdDistance(x, y); if (d < near) near = d; N++; }
  return id + ' stands=' + stands.length + ' sizes ' + sizes.join(',') + ' pts=' + N + ' min edge distance from the line ' + near.toFixed(1);
}, id));
await b.close(); srv.stop();
