// fm-hwsolo.mjs - foreman probe: does a highway run start behind the lights and end on its finish,
// solo vs with AI? CHECK_PORT=8193 node tools/scratch/fm-hwsolo.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const CASES = [
  ['solo endless', { ai: 0, finish: 'endless' }],
  ['solo 5 km', { ai: 0, finish: 'km5' }],
  ['solo 3 min', { ai: 0, finish: 'min3' }],
  ['ai3 5 km', { ai: 3, finish: 'km5' }],
];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const [name, opts] of CASES) {
  const errors = [];
  const page = await openPage(browser, srv.url, 'highway', errors, '&noaudio=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((o) => window.__game.launch('highway', 'hatch-rwd', o), opts);
  await page.waitForTimeout(500);
  await page.evaluate(installDriver);
  const snap = () => page.evaluate(() => {
    const g = window.__game, f = g.flow;
    return { startOn: g.start?.on, green: g.start?.green, tGreen: g.start?.tGreen, t: +(g.start?.t ?? 0).toFixed(1),
      flow: f ? f.state : null, shown: !!g.flowShown, kmh: Math.round(Math.hypot(g.car.vx, g.car.vy) * 3.6) };
  });
  const out = [await snap()];
  for (let i = 0; i < 13; i++) { await page.evaluate(() => window.__rt.step(900)); out.push(await snap()); }
  console.log(name, JSON.stringify(out[0]), '->', out.map((s) => `${s.flow}/${s.shown ? 'R' : '-'}/${s.kmh}`).join(' '), errors.length ? 'ERR ' + errors[0] : '');
  await page.context().close();
}
await browser.close(); await srv.close?.(); process.exit(0);
