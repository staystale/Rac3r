// _wrc2shots.mjs <outdir> [ids]: overview + driving shots of the fafe / panzer stages at 844x390 and 390x844
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [out, list] = process.argv.slice(2);
const IDS = (list || 'fafe,panzer').split(',');
mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
try {
  for (const [W, H] of [[844, 390], [390, 844]]) for (const id of IDS) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (error) => console.log('ERR', id, error.message));
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&fafe=1&panzer=1&level=${id}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv]) => window.__game.launch(lv, 'rally-4x4', { ai: 0, laps: 1 }), [id]);
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    // the whole map
    const url = await page.evaluate(() => window.__game.renderer.thumbnail(1000).toDataURL());
    writeFileSync(`${out}/${id}-overview-${W}x${H}.png`, Buffer.from(url.split(',')[1], 'base64'));
    const spots = await page.evaluate(async () => {
      const game = window.__game, sub = game.level.subtrack, fin = game.level.stage.finish;
      const tw = await import('/src/world/tyrewall.ts');
      const rocks = game.level.props.filter((p) => p.kind === 'rock' && p.s < 1.8 && p.pal === 'grey');
      const out = [{ tag: 'start', dist: 20 }, { tag: 'mid', dist: fin * 0.5 }, { tag: 'late', dist: fin * 0.8 }];
      for (const [tag, i] of [['stoneA', Math.floor(rocks.length * 0.3)], ['stoneB', Math.floor(rocks.length * 0.7)]]) {
        if (rocks[i]) out.push({ tag, dist: Math.max(0, tw.querySubtrack(sub, rocks[i].x, rocks[i].y).trackDist - 14) });
      }
      return out;
    });
    const extra = id === 'fafe' ? await page.evaluate(async () => {
      const level = window.__game.level, sub = level.subtrack, tw = await import('/src/world/tyrewall.ts');
      let best = 0, bestD = 0;
      for (let dist = 100; dist < level.stage.finish - 100; dist += 4) { const a = tw.onTrack(sub, dist - 20, 0, {}), b = tw.onTrack(sub, dist, 0, {}), c = tw.onTrack(sub, dist + 20, 0, {});
        const h = (d, p) => level.climb(d, p.x, p.y, 0); const curv = h(dist - 20, a) - 2 * h(dist, b) + h(dist + 20, c); if (-curv > best) { best = -curv; bestD = dist; } }
      return [{ tag: 'jumpApproach', dist: bestD - 30 }, { tag: 'jumpCrest', dist: bestD - 6 }, { tag: 'jumpLanding', dist: bestD + 25 }];
    }) : [];
    for (const spot of [...spots, ...extra]) {
      await page.evaluate(async ([dist]) => {
        const game = window.__game, auto = await import('/src/ai/autodrive.ts');
        const tw = await import('/src/world/tyrewall.ts');
        const driver = auto.createAutoDriver(game.level.subtrack);
        game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
        const pose = tw.onTrack(game.level.subtrack, dist, 0, {});
        Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 22 * Math.cos(pose.rot), vy: 22 * Math.sin(pose.rot), yawRate: 0 });
      }, [spot.dist]);
      await page.waitForTimeout(spot.tag === 'jumpApproach' ? 600 : spot.tag === 'jumpCrest' ? 150 : spot.tag === 'jumpLanding' ? 100 : 1200);
      await page.screenshot({ path: `${out}/${id}-${spot.tag}-${W}x${H}.png` });
      console.log(id, spot.tag, Math.round(spot.dist), W, H);
    }
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
