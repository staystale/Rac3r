// fd-shot.mjs - the line off (red) and on (green) on a corner, 844x390: node fd-shot.mjs off.json on.json out.png
import fs from 'fs';
import { launchBrowser } from '../lib/browser.mjs';
const [offFile, onFile, out] = process.argv.slice(2);
const off = JSON.parse(fs.readFileSync(offFile)), on = JSON.parse(fs.readFileSync(onFile));
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
await page.setContent('<body style="margin:0;background:#222"><canvas id=c width=844 height=390></canvas></body>');
await page.evaluate(([a, b]) => {
  const ctx = document.getElementById('c').getContext('2d');
  const pts = [...a.left, ...a.right];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const s = Math.min(824 / (x1 - x0), 370 / (y1 - y0)), ox = 10 - x0 * s + (824 - (x1 - x0) * s) / 2, oy = 10 - y0 * s + (370 - (y1 - y0) * s) / 2;
  const T = ([x, y]) => [x * s + ox, y * s + oy];
  const poly = (p, col, w) => { ctx.beginPath(); p.forEach((q, i) => { const [x, y] = T(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  ctx.fillStyle = '#444'; ctx.beginPath(); a.left.forEach((q, i) => { const [x, y] = T(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); [...a.right].reverse().forEach((q) => { const [x, y] = T(q); ctx.lineTo(x, y); }); ctx.fill();
  poly(a.left, '#ddd', 2); poly(a.right, '#ddd', 2); poly(a.centre, '#777', 1);
  poly(a.line, '#f55', 6); poly(b.line, '#4f4', 2.5);
  ctx.fillStyle = '#f55'; ctx.font = '14px sans-serif'; ctx.fillText('?wideline off', 12, 20); ctx.fillStyle = '#5f5'; ctx.fillText('?wideline on', 12, 38);
}, [off, on]);
await page.screenshot({ path: out });
await browser.close(); process.exit(0);
