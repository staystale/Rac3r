// cy-pic.mjs - top-down picture of AI runs through the first bends: node cy-pic.mjs out.png a.json [b.json] (stacked, 844x390)
import { readFileSync } from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';
const [out, ...files] = process.argv.slice(2);
const runs = files.map((f) => JSON.parse(readFileSync(f, 'utf8')));
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
await page.setContent('<body style="margin:0;background:#222"><canvas id=c width=844 height=390></canvas></body>');
const labels = (process.env.LABELS || 'BEFORE,AFTER').split(',');
await page.evaluate(([runs, labels]) => {
  const c = document.getElementById('c'), g = c.getContext('2d');
  const n = runs.length, w = 844 / n;
  runs.forEach((run, k) => {
    // the view: the lap's first 190 m of road (the points near the start)
    const road = run.road, view = road.slice(0, 66);
    const xs = view.map((p) => p[0]), ys = view.map((p) => p[1]);
    const x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + 18, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + 18;
    const sc = Math.min((w - 6) / (x1 - x0), 380 / (y1 - y0)), ox = k * w + 3 - x0 * sc, oy = 6 - y0 * sc;
    const P = (x, y) => [x * sc + ox, y * sc + oy];
    g.save(); g.beginPath(); g.rect(k * w, 0, w, 390); g.clip();
    g.fillStyle = '#2f4a2a'; g.fillRect(k * w, 0, w, 390);
    g.strokeStyle = '#555'; g.lineWidth = run.width * sc; g.lineCap = 'butt'; g.beginPath();
    road.slice(0, 70).forEach((p, i) => { const [x, y] = P(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    g.strokeStyle = '#d33'; g.lineWidth = 2;
    for (const b of run.barriers) { g.beginPath(); b.forEach((q, i) => { const [x, y] = P(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    run.pts.forEach((p) => { const [x, y] = P(p[0], p[1]); const a = Math.abs(p[4]); g.fillStyle = a > 15 ? '#ffd23c' : '#7fe0ff'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; g.font = '12px sans-serif';
    g.fillText(labels[k] + ' (' + run.end + ', ' + run.t.toFixed(0) + ' s)  yellow = sliding 15 deg+', k * w + 6, 380);
    g.restore();
  });
}, [runs, labels]);
await page.screenshot({ path: out });
await browser.close();
