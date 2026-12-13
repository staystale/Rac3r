// _turinirework_ai.mjs (from _turiniai.mjs: ROAD=abs path of a reshaped road module, TAG=output name, the cap past the finish removed)
// _turiniai.mjs - an AI field up Col de Turini in winter: 5 AI of the player's class (a 4WD rally car), fake time stepped fast.
// CHECK_PORT=8178 GRADE=0.5 node tools/scratch/_turiniai.mjs   (GRADE absent/0: today's stage)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
import { writeFileSync, readFileSync } from 'node:fs';
const ROAD = process.env.ROAD || '', TAG = process.env.TAG || 'ai';
// NOCROWDS=1: turiniCrowds returns none (isolates the roadside crowd boxes that stand across a widened hairpin)
const GRADE = process.env.GRADE || '0', CAR = process.env.CAR || 'wrz-awd', SECS = +(process.env.SECS || 420);
const server = await startServer(), browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(installDeterminism);
  if (ROAD) { const body = readFileSync(ROAD, "utf8"); await page.route("**/levels/venues/turini.ts", (route) => route.fulfill({ contentType: "text/javascript", body })); }
  if (process.env.NOCROWDS) await page.route("**/levels/turinidress.ts", async (route) => { const r = await route.fetch(); const text = await r.text(); await route.fulfill({ response: r, contentType: "text/javascript", body: text.replace(/function turiniCrowds\(/, "function turiniCrowdsOriginal(") + "\nfunction turiniCrowds() { return []; }\n" }); });
  // NOSOLIDS=1: sponsor boards and crowd boxes are not solid (the build will keep them off the road; isolates the climb and the AI from them)
  if (process.env.NOSOLIDS) await page.route("**/levels/turini.ts", async (route) => { const r = await route.fetch(); const text = await r.text(); if (!text.includes("solids: solidsFromProps(props)")) throw new Error("patch target missing"); await route.fulfill({ response: r, contentType: "text/javascript", body: text.replace("solids: solidsFromProps(props)", "solids: solidsFromProps(props.filter((prop) => prop.kind !== \"board\" && prop.kind !== \"crowd\"))") }); });
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=turini&noaudio=1&skip=world,ground,car${GRADE !== '0' ? '&turinigrade=' + GRADE : ''}${process.env.TP1 ? '&turiniprops=1' : ''}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(11));
  await page.evaluate(([car]) => window.__game.launch('turini', car, { ai: 5, diff: 2, laps: 1, aiCars: 'same', traffic: 0, weather: { mode: 'snow', season: 0, seed: 1 } }), [CAR]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { const game = window.__game; game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); });
  const snap = () => page.evaluate(async () => { const { querySubtrack } = await import('/src/world/tyrewall.ts'); const game = window.__game, sub = game.level.subtrack;
    return game.ai.map((a) => { const q = querySubtrack(sub, a.car.x, a.car.y); return { d: q.trackDist, v: Math.hypot(a.car.vx, a.car.vy) * 3.6, surf: a.car.surface && a.car.surface.id, fin: !!a.finished }; }); });
  const ids = await page.evaluate(() => window.__game.ai.map((a) => String(a.car.spec.id)));
  const best = ids.map(() => 0), lastGain = ids.map(() => 0), rows = [];
  for (let t = 0; t < SECS; t += 10) {
    await page.evaluate(() => window.__rt.step(600));
    const s2 = await snap(); s2.forEach((p, i) => { if (p.d > best[i] + 1 && p.d < 1e9) { best[i] = p.d; lastGain[i] = t + 10; } });
    rows.push([t + 10, ...s2.map((p) => Math.round(p.d) + '@' + Math.round(p.v))]);
  }
  const probe = await page.evaluate(async () => { const { querySubtrack } = await import('/src/world/tyrewall.ts'); const g = window.__game, sub = g.level.subtrack; return { crowds: g.level.props.filter((p) => p.kind === 'crowd').length, cars: g.ai.map((a) => { const c = a.car, q = querySubtrack(sub, c.x, c.y); const near = (g.level.solids || []).filter((s) => Math.hypot(s.x - c.x, s.y - c.y) < 9).map((s) => s.kind + ':' + Math.round(Math.hypot(s.x - c.x, s.y - c.y))); return { x: Math.round(c.x), y: Math.round(c.y), head: Math.round(c.heading * 57.3), road: Math.round(q.trackDist), off: +q.dist.toFixed(1), v: Math.round(Math.hypot(c.vx, c.vy) * 3.6), near }; }) }; });
  console.log('PROBE', JSON.stringify(probe));
  const final = await snap(), finish = await page.evaluate(() => window.__game.level.stage && window.__game.level.stage.finish);
  const out = { ids, best: best.map(Math.round), lastGain, final: final.map((p) => ({ d: Math.round(p.d), v: Math.round(p.v), surf: p.surf })), rows, finish };
  writeFileSync(`tools/scratch/turini/rework/out/${TAG}-g${GRADE}.json`, JSON.stringify({ ...out, errs }, null, 1));
  console.log('grade', GRADE, 'ids', out.ids.join(','), '\nbest road m', out.best.join(' '), '\nlast gain at s', out.lastGain.join(' '), '\nfinal', JSON.stringify(out.final), '\nfinish', out.finish, errs.length ? 'ERRS ' + errs.join('|') : 'no page errors');
  console.log(out.rows.filter((_, i) => i % 3 === 2).map((r) => r.join(' ')).join('\n'));
} finally { await browser.close(); server.stop(); }
