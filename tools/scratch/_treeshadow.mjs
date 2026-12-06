// a bare winter tree's shadow, today vs ?treeshadow=1, at 844x390 and 390x844: the nearest leafy tree
// on the first level that has one, in winter at noon and at a sunset hour, and the same tree in
// summer (it must not change). One image per case, TODAY left and the switch right, labelled.
// node tools/scratch/_treeshadow.mjs [outdir]   (default tools/scratch/out/treeshadow, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/treeshadow';
mkdirSync(out, { recursive: true });
const LEVELS = ['killder', 'knobhill', 'holyjeez', 'pembreezy', 'blighty'];
// [name, season (0 winter .. 3 autumn), hour]
const CASES = [['winter-noon', 0, 12], ['winter-sunset', 0, 17.5], ['summer-noon', 2, 12]];
const srv = await startServer(); const b = await launchBrowser();
const shots = {};
for (const [W, H] of [[844, 390], [390, 844]]) {
  for (const [label, query] of [['today', ''], ['on', '&treeshadow=1']]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
    await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
    for (const [name, season, hour] of CASES) {
      const at = await p.evaluate(async ([season, hour, W, H, levels]) => {
        const st = await import('/src/game/state.ts'), ws = await import('/src/world/state.ts');
        const tr = await import('/src/render/trees.ts');
        st.shared.started = true;
        let pick = null;
        for (const id of levels) {
          window.__game.launch(id, 'hatch-rwd', { ai: 0, time: hour, weather: { mode: 'season', season: 0 } });
          await new Promise(r => setTimeout(r, 3500));
          // (winter first to find a LEAFY tree: bare only in winter)
          const car = st.game.car;
          let best = null;
          for (const prop of ws.PROPS) {
            if (prop.kind !== 'tree' || !tr.isBare(prop)) continue;
            const d = Math.hypot(prop.x - car.x, prop.y - car.y);
            if (!best || d < best.d) best = { prop, d };
          }
          if (best) { pick = { id, prop: best.prop }; break; }
        }
        if (!pick) return null;
        window.__game.launch(pick.id, 'hatch-rwd', { ai: 0, time: hour, weather: { mode: 'season', season } });
        await new Promise(r => setTimeout(r, 3500));
        st.shared.paused = true;
        const car = st.game.car, tree = pick.prop, side = tree.s || 4;
        // the car parked off the tree's side, the camera on it, the tree about a third of the screen
        car.x = tree.x - side * 1.5; car.y = tree.y; car.vx = car.vy = 0; car.heading = 0;
        const target = (W > H ? W : H) * 0.34 / side;
        for (let i = 0; i < 4; i++) {
          const bounds = window.__game.renderer.viewBounds, ppm = W / (bounds[2] - bounds[0]);
          const zoom = (window.__game.renderer.pinnedZoom ?? 4) * target / ppm;
          window.__game.renderer.debugZoom(zoom); window.__game.renderer.pinnedZoom = zoom;
          await new Promise(r => setTimeout(r, 300));
        }
        const bounds = window.__game.renderer.viewBounds, ppm = W / (bounds[2] - bounds[0]);
        return { id: pick.id, side, ppm, dx: (tree.x - car.x) * ppm, dy: (tree.y - car.y) * ppm };
      }, [season, hour, W, H, LEVELS]);
      if (!at) { console.log('no leafy tree on', LEVELS.join()); continue; }
      await p.waitForTimeout(600);
      const cx = W / 2 + at.dx, cy = H / 2 + at.dy, box = Math.round(at.side * at.ppm * 2.2);
      const clip = { x: Math.max(0, Math.round(cx - box / 2)), y: Math.max(0, Math.round(cy - box / 2)), width: box, height: box };
      clip.width = Math.min(clip.width, W - clip.x); clip.height = Math.min(clip.height, H - clip.y);
      const buf = await p.screenshot({ clip });
      (shots[`${name}-${W}x${H}-${at.id}`] ||= {})[label] = buf.toString('base64');
    }
    await p.context().close();
  }
}
const page = await (await b.newContext()).newPage();
await page.goto('about:blank');
for (const [key, pair] of Object.entries(shots)) {
  if (!pair.today || !pair.on) continue;
  const png = await page.evaluate(async ([key, left, right]) => {
    const load = (b64) => new Promise((res) => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/png;base64,' + b64; });
    const [one, two] = await Promise.all([load(left), load(right)]);
    const cv = document.createElement('canvas'), gap = 12, top = 56;
    cv.width = one.width + two.width + gap * 3; cv.height = Math.max(one.height, two.height) + top + gap;
    const g = cv.getContext('2d');
    g.fillStyle = '#16181d'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText(key, gap, 24);
    g.font = '20px sans-serif';
    g.fillStyle = '#9fd0ff'; g.fillText('TODAY', gap, 48);
    g.fillStyle = '#9fffb0'; g.fillText('?treeshadow=1', one.width + gap * 2, 48);
    g.imageSmoothingEnabled = false;
    g.drawImage(one, gap, top); g.drawImage(two, one.width + gap * 2, top);
    return cv.toDataURL('image/png').split(',')[1];
  }, [key, pair.today, pair.on]);
  writeFileSync(`${out}/${key}.png`, Buffer.from(png, 'base64'));
}
console.log('wrote', Object.keys(shots).length, 'images to', out);
await b.close(); srv.stop();
