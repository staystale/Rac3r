// _seasonshots.mjs: LOCAL SEASON shots (?localseason=1) and the edge-case readout. Launch each level at a UK-clock season (0 winter..3 autumn), wait,
// photograph the view, and print what the weather and the trees say: climate, forecast line, tree season, sun times.
//   node tools/scratch/_seasonshots.mjs <outdir> [off|on] [grass]     (CHECK_PORT sets the port; one browser at a time)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const [OUT = 'tools/scratch/out/season', MODE = 'on', GRASS = ''] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const FLAGS = (MODE === 'on' ? '&localseason=1' : '') + (GRASS ? '&seasongrass=1' : '') + '&safari=1&dakar=1&turini=1';
const SHOTS = JSON.parse(process.env.SHOTS || '[["goodwoody",0,"uk-jan"],["goodwoody",2,"uk-jul"],["safari",0,"safari-dec"],["safari",2,"safari-jun"],["bathurst",0,"bathurst-dec"],["bathurst",2,"bathurst-jun"]]');
const srv = await startServer(); process.on('exit', srv.stop);
const browser = await launchBrowser();
const errors = [];
for (const [level, season, name] of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}${FLAGS}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__game, null, { timeout: 30000 }); await page.waitForTimeout(1500); await page.mouse.click(422, 195); await page.waitForTimeout(600);
  const info = await page.evaluate(async ([lv, se, WMODE, LX]) => {
    const g = window.__game, car = 'hatch-rwd'; window.__WMODE = WMODE; window.__LX = LX;
    g.launch(lv, car, { weather: { mode: window.__WMODE || 'season', season: se }, ai: 0, ...(window.__LX || {}) });
    await new Promise((r) => setTimeout(r, 6000));
    // a spot with trees: the nearest tree to the start, the car beside it
    const tr = await import('/src/render/trees.ts'), sx = g.car.x, sy = g.car.y;
    let trees = (g.level.props || []).filter((p) => p.kind === 'tree');
    const bare = trees.filter((p) => tr.isBare(p));   // a bare season: stand by a bare tree
    if (bare.length) trees = bare;
    trees.sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy));
    if (window.__TREE !== false && trees.length) { g.car.x = trees[0].x + 7; g.car.y = trees[0].y; }
    await new Promise((r) => setTimeout(r, 1200));
    const w = await import('/src/world/weather.ts'), c = await import('/src/world/clock.ts');
    const WEATHER = w.WEATHER;
    return { trees: trees.length, level: g.level.id, climate: c.levelClimate(), weatherSeason: WEATHER.season, kind: WEATHER.kind, airC: Math.round(WEATHER.tempC),
      treeSeason: c.treeSeason(w.weatherSeason() ?? 0), forecast: w.seasonForecast(se, !!g.level.snowy, c.climateOf(g.level)), sun: c.sunTimes(0.125).sunrise.toFixed(2) + '-' + c.sunTimes(0.125).sunset.toFixed(2) + ' (midwinter) ' + c.sunTimes(0.625).sunrise.toFixed(2) + '-' + c.sunTimes(0.625).sunset.toFixed(2) + ' (midsummer)' };
  }, [level, season, process.env.WMODE || 'season', JSON.parse(process.env.LX || '{}')]).catch((e) => ({ err: String(e).slice(0, 120) }));
  await page.screenshot({ path: `${OUT}/${name}-${GRASS ? 'grass' : 'plain'}.png` });
  console.log(name.padEnd(14), JSON.stringify(info));
  await ctx.close();
}
await browser.close();
console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'no page errors');
process.exit(0);
