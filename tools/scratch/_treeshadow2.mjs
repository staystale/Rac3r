// the game's own tree drawing (render/trees.ts drawSeasonTree, with its shadow) on a plain grass
// ground, today vs ?treeshadow=1: a bare winter tree (dry, and with snow), a leafy tree in summer
// and in autumn, a fir. TODAY left, the switch right, labelled, scaled up 4x.
// node tools/scratch/_treeshadow2.mjs [outdir]   (default tools/scratch/out/treeshadow, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/treeshadow';
mkdirSync(out, { recursive: true });
// [name, weather mode, season, which tree: 'leafy' or 'fir']
const CASES = [['winter-bare-dry', 'dry', 0, 'leafy'], ['winter-bare-snow', 'snow', 0, 'leafy'],
  ['summer-leafy', 'dry', 2, 'leafy'], ['autumn-leafy', 'dry', 3, 'leafy'], ['winter-fir', 'dry', 0, 'fir']];
const srv = await startServer(); const b = await launchBrowser();
const shots = {};
for (const [label, query] of [['today', ''], ['on', '&treeshadow=1']]) {
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
  await p.mouse.click(420, 200); await p.waitForTimeout(500);
  for (const [name, mode, season, which] of CASES) {
    const png = await p.evaluate(async ([mode, season, which]) => {
      const st = await import('/src/game/state.ts'), tr = await import('/src/render/trees.ts');
      st.shared.started = true;
      window.__game.launch('thruston', 'hatch-rwd', { ai: 0, time: 12, weather: { mode, season } });
      await new Promise(r => setTimeout(r, 2500));
      // the first seed whose tree is the kind wanted (a fir or a leafy one, by its seed)
      let prop = null;
      for (let seed = 1; seed < 200 && !prop; seed++) {
        const cand = { kind: 'tree', x: 0, y: 0, s: 5, seed };
        const bare = tr.isBare(cand);
        const winterLeafy = st.shared && (() => { return bare; })();
        if (which === 'leafy' ? (season === 0 ? bare : true) : !bare) prop = cand;
      }
      const canvas = document.createElement('canvas'); canvas.width = 70; canvas.height = 70;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#7fa65a'; ctx.fillRect(0, 0, 70, 70);
      ctx.translate(30, 30);
      tr.drawSeasonTree(ctx, prop, 40);
      return canvas.toDataURL('image/png').split(',')[1];
    }, [mode, season, which]);
    (shots[name] ||= {})[label] = png;
  }
  await p.context().close();
}
const page = await (await b.newContext()).newPage();
await page.goto('about:blank');
for (const [key, pair] of Object.entries(shots)) {
  const png = await page.evaluate(async ([key, left, right]) => {
    const load = (b64) => new Promise((res) => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/png;base64,' + b64; });
    const [one, two] = await Promise.all([load(left), load(right)]);
    const scale = 4, gap = 12, top = 56, cv = document.createElement('canvas');
    cv.width = one.width * scale * 2 + gap * 3; cv.height = one.height * scale + top + gap;
    const g = cv.getContext('2d');
    g.fillStyle = '#16181d'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText(key, gap, 24);
    g.font = '20px sans-serif';
    g.fillStyle = '#9fd0ff'; g.fillText('TODAY', gap, 48);
    g.fillStyle = '#9fffb0'; g.fillText('?treeshadow=1', one.width * scale + gap * 2, 48);
    g.imageSmoothingEnabled = false;
    g.drawImage(one, gap, top, one.width * scale, one.height * scale);
    g.drawImage(two, one.width * scale + gap * 2, top, two.width * scale, two.height * scale);
    return cv.toDataURL('image/png').split(',')[1];
  }, [key, pair.today, pair.on]);
  writeFileSync(`${out}/draw-${key}.png`, Buffer.from(png, 'base64'));
}
console.log('wrote', Object.keys(shots).length, 'images to', out);
await b.close(); srv.stop();
