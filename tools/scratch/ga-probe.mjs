// ga-probe.mjs - the start of a staggered stage as the game sets it up: the weather, the field's
// cars with the tyre each runs and the grip it gives on snow and ice, each car's slot against the
// player's, its plan and whether it is home before your green. Nothing is changed in the game.
//   node tools/scratch/ga-probe.mjs <level> <slot> [car] [diff] [ai]
//   env: WX=season|snow|... SEASON=0 HOUR=4.59 BURN=<Math.random calls to skip: another weather seed>
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';
const [level = 'stage-ikeaflatpack', slot = '10', car = 'pugoat-206', diff = '2', ai = '20'] =
  process.argv.slice(2);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  const page = await openPage(browser, srv.url, level, errors, '&skip=world,ground,car' + (process.env.QUERY || ''));
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([want, burn]) => {
    const orig = Math.random;
    for (let i = 0; i < burn; i++) orig();
    // the player's grid slot: the first draw inside drawGridSlot is the pick
    Math.random = () => {
      if (new Error().stack.includes('drawGridSlot')) return (want0 + 0.5) / 21;
      return orig();
    };
    const want0 = want;
    window.__want = want0;
  }, [Number(slot), Number(process.env.BURN || 0)]);
  await page.evaluate(launchLevel, [level, { ai: Number(ai), diff: Number(diff), car, aiCars: 'class',
    time: process.env.HOUR ? Number(process.env.HOUR) : undefined,
    weather: { mode: process.env.WX || 'season', season: Number(process.env.SEASON || 0) } }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate(async () => {
    const g = window.__game, f = g.flow, W = (await import('/src/world/weather.ts')).WEATHER;
    const cars = await import('/src/cars.ts');
    const rows = [...g.ai.map((e) => ({ c: e.car, road: true })), ...g.aiDone.map((c) => ({ c, road: false }))];
    return {
      gridSlot: (await import('/src/game/state.ts')).shared.gridSlot,
      weather: { kind: W.kind, trackC: W.trackC, airC: W.tempC, snow: W.snow, wet: W.wetness, season: W.season },
      level: g.level.id, finish: g.level.stage && g.level.stage.finish, snowy: !!g.level.snowy,
      rows: rows.map(({ c, road }) => {
        const row = cars.ROSTER.find((r) => r.id === String(c.spec.id).split('#')[0]) || {};
        const t = c.spec.tyre;
        return { id: c.spec.id, name: c.spec.name, rel: c._slot, road, tyre: t ? t.id : 'pre-spun',
          stock: row.stockTyre || null, snow: t ? t.grip.snow : 1, ice: t ? t.grip.ice : 1, gravel: t ? t.grip.gravel : 1,
          tarmac: t ? t.grip.tarmac : 1, plan: c._predRaw && +c._predRaw.toFixed(1), k: c._projK && +c._projK.toFixed(3),
          home: c._stageTime != null ? +c._stageTime.toFixed(1) : null, skill: c._traits && +c._traits.skill.toFixed(2),
          pace: c._traits && +c._traits.pace.toFixed(3), planGrip: c.spec.planGrip || null };
      }).sort((a, b) => a.rel - b.rel),
    };
  });
  console.log('level', out.level, 'finish', out.finish, 'snowy', out.snowy, 'gridSlot', out.gridSlot, 'weather', JSON.stringify(out.weather), 'errors', errors.length, errors[0] || '');
  for (const r of out.rows) console.log(JSON.stringify(r));
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
