// fi-layout.mjs - the Test Centre's whole map drawn from its data, with the layout's problems
// marked (worker FI). Node + a browser page; B64=1 prints the picture as "PNG name data" for a run
// on the PC (decoded by tools/scratch/fh-unpack.mjs). OUT=dir node tools/scratch/fi-layout.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';
import { allLanes, ringPoints, ROUNDABOUTS } from '../../src/world/levels/tcroads.ts';
import { SKID_PAN } from '../../src/world/levels/tcareas.ts';
import { ALL_ROWS } from '../../src/world/levels/tcparks.ts';
import { baysOf } from '../../src/world/levels/tcbays.ts';
import { ANNOT } from './fi-layout-notes.mjs';

const out = process.env.OUT || 'fipics';
mkdirSync(out, { recursive: true });
const data = {
  lanes: allLanes().map((lane) => ({ pts: lane.pts, w: lane.width, one: !!lane.oneWay })),
  ring: ringPoints(), rounds: ROUNDABOUTS, pan: SKID_PAN,
  bays: baysOf(ALL_ROWS).map((bay) => ({ x: bay.x, y: bay.y, h: bay.heading, w: bay.len, d: bay.wid })),
  annot: ANNOT,
};
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 1900, height: 2050 } })).newPage();
await page.setContent('<body style="margin:0;background:#1d2a1d"><canvas id=c width=1900 height=2050></canvas></body>');
await page.evaluate((map) => {
  const ctx = document.getElementById('c').getContext('2d');
  const S = 3, OX = 950, OY = 750 + 20;
  const px = (x) => OX + x * S, py = (y) => OY + y * S;
  ctx.fillStyle = '#243a24'; ctx.fillRect(0, 0, 1900, 2050);
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  const stroke = (pts, w, col) => {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(px(p[0]), py(p[1])) : ctx.moveTo(px(p[0]), py(p[1]))));
    ctx.lineWidth = w * S; ctx.strokeStyle = col; ctx.stroke();
  };
  // tarmac areas and the pan
  ctx.fillStyle = '#4a4a4a';
  for (const [x, y, w, h] of [[-100, 95, 104, 104], [-145, -100, 90, 44], [-109, -47.5, 74, 49], [57, -126, 58, 44], [144, -93.5, 80, 67], [109, 117, 170, 66]]) ctx.fillRect(px(x - w / 2), py(y - h / 2), w * S, h * S);
  ctx.beginPath(); ctx.arc(px(map.pan.at[0]), py(map.pan.at[1]), map.pan.radiusM * S, 0, 7); ctx.fillStyle = '#2f4f68'; ctx.fill();
  for (const lane of map.lanes) stroke(lane.pts, lane.w, lane.one ? '#5a5560' : '#5c5c5c');
  stroke(map.ring, 8, '#666');
  for (const bay of map.bays) { ctx.save(); ctx.translate(px(bay.x), py(bay.y)); ctx.rotate(bay.h);
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1; ctx.strokeRect(-bay.w * S / 2, -bay.d * S / 2, bay.w * S, bay.d * S); ctx.restore(); }
  for (const r of map.rounds) { ctx.beginPath(); ctx.arc(px(r.at[0]), py(r.at[1]), (r.radiusM - 4) * S, 0, 7); ctx.fillStyle = '#2d5a2d'; ctx.fill(); }
  // annotations
  ctx.font = 'bold 22px sans-serif'; ctx.textBaseline = 'middle';
  const A = map.annot;
  for (const item of A.routes || []) { stroke(item.pts, 1.2, item.col); }
  for (const item of A.rings || []) { ctx.beginPath(); ctx.arc(px(item.x), py(item.y), item.r * S, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = item.col || '#ff3030'; ctx.stroke(); }
  for (const item of A.labels || []) {
    ctx.font = (item.size || 22) + 'px sans-serif'; ctx.fillStyle = item.col || '#ffffff';
    const lines = item.text.split('\n');
    const widest = Math.max(...lines.map((one) => ctx.measureText(one).width));
    const tx = px(item.x), ty = py(item.y);
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#000'; ctx.fillRect(tx - 4, ty - (item.size || 22) * 0.7, widest + 8, lines.length * (item.size || 22) * 1.25 + 4); ctx.globalAlpha = 1;
    ctx.fillStyle = item.col || '#fff';
    lines.forEach((one, i) => ctx.fillText(one, tx, ty + i * (item.size || 22) * 1.25));
  }
  for (const item of A.arrows || []) { ctx.beginPath(); ctx.moveTo(px(item.x0), py(item.y0)); ctx.lineTo(px(item.x1), py(item.y1)); ctx.lineWidth = 3; ctx.strokeStyle = item.col || '#ffd400'; ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif';
  ctx.fillText(A.title || 'TEST CENTRE', 20, 30);
  // the legend under the map
  let legendY = 1480;
  ctx.font = '26px sans-serif';
  for (const item of A.legend || []) {
    ctx.fillStyle = item.col;
    for (const line of item.text.split('\n')) { ctx.fillText(line, 30, legendY); legendY += 32; }
    legendY += 14;
  }
}, data);
const png = await page.screenshot();
const name = process.env.NAME || 'tc-layout-problems.png';
if (process.env.B64) console.log('PNG ' + name + ' ' + png.toString('base64'));
else writeFileSync(`${out}/${name}`, png);
await browser.close();
process.exit(0);
