// _deckslope.mjs - the steepest 25 m of the road on each level (scratch): where a rig could be put to test a climb.
// node tools/scratch/_deckslope.mjs [levels,...]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LEVELS = (process.argv[2] || 'spikes-peak,slidden-hill,sweaty-lamb,killder').split(',');
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1`);
  await page.waitForTimeout(1200);
  for (const level of LEVELS) {
    const out = await page.evaluate(async (id) => {
      window.__game.launch(id, 'hatch-rwd', { ai: 0 });
      await new Promise((done) => setTimeout(done, 5000));
      const lab = await import('/src/lab.ts'), terrain = await import('/src/world/terrain.ts');
      const sub = lab.LEVEL.subtrack;
      if (!sub) return 'no subtrack';
      const spot = (dist) => lab.onTrack(sub, dist, 0, {});
      let best = { grade: 0 };
      const total = sub.length || sub.total || 3000;
      for (let dist = 0; dist < total - 30; dist += 5) {
        const near = spot(dist), far = spot(dist + 25);
        const grade = (terrain.heightAt(far.x, far.y) - terrain.heightAt(near.x, near.y)) / 25;
        if (Math.abs(grade) > Math.abs(best.grade)) best = { grade: +grade.toFixed(3), dist, x: +near.x.toFixed(0), y: +near.y.toFixed(0), rot: +near.rot.toFixed(2) };
      }
      return { total: Math.round(total), best };
    }, level);
    console.log(level, JSON.stringify(out));
  }
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
