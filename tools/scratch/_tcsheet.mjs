// tools/scratch/_tcsheet.mjs - the TEST CENTRE's whole-map overview (drawn from the level data)
// and the owner's SHEET: the overview plus six labelled spots from the game pictures.
// node tools/scratch/_tcsheet.mjs <shotsdir> <outdir>   (needs the browser: take a slot first)
import fs from 'node:fs';
import { chromium } from 'playwright';

process.env.TCMAP = '1';
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const [shotsDir, outDir] = [process.argv[2], process.argv[3]];
const level = buildTestCentre();
const SCALE = 2.4, HALF_X = 300, HALF_Y = 225;
const mapX = (x) => ((x + HALF_X) * SCALE).toFixed(1), mapY = (y) => ((y + HALF_Y) * SCALE).toFixed(1);
const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${mapX(x)} ${mapY(y)}`).join('');
const stroke = (pts, width, colour, extra = '') =>
  `<path d="${path(pts)}" fill="none" stroke="${colour}" stroke-width="${(width * SCALE).toFixed(2)}" ${extra}/>`;
const out = [];
out.push(`<rect width="100%" height="100%" fill="#a8bd78"/>`);
for (const zone of level.zones) {
  const fill = zone.surface.id === 'wet' ? '#4d6f9c' : '#454b57';
  if (zone.poly) out.push(`<path d="${path(zone.poly)}Z" fill="${fill}"/>`);
  else out.push(`<rect x="${mapX(zone.x - zone.w / 2)}" y="${mapY(zone.y - zone.h / 2)}" width="${zone.w * SCALE}" height="${zone.h * SCALE}" fill="${fill}"/>`);
}
for (const lane of level.lanes) out.push(stroke(lane.pts, lane.width, '#454b57', 'stroke-linejoin="round"'));
const ring = level.subtrack.pts.map((point) => [point.x, point.y]);
out.push(stroke([...ring, ring[0]], level.subtrack.width, '#454b57', 'stroke-linejoin="round"'));
out.push(stroke([...ring, ring[0]], level.subtrack.width + 0.5, 'none'));
// the hill
const bump = level.bumps[0];
out.push(`<rect x="${mapX(bump.x - bump.len / 2)}" y="${mapY(bump.y - bump.wid / 2)}" width="${bump.len * SCALE}" height="${bump.wid * SCALE}" fill="#ffffff" fill-opacity="0.12"/>`);
for (const mark of level.paint) {
  if (mark.kind === 'line') out.push(stroke(mark.pts, Math.max(mark.lw, 0.3), '#f2f2f2', 'stroke-opacity=".9"'));
  else if (mark.kind === 'ring') out.push(`<circle cx="${mapX(mark.x)}" cy="${mapY(mark.y)}" r="${mark.r * SCALE}" fill="none" stroke="#fff" stroke-width="1"/>`);
  else if (mark.kind === 'box') out.push(`<rect x="${mapX(mark.x - mark.w / 2)}" y="${mapY(mark.y - mark.h / 2)}" width="${mark.w * SCALE}" height="${mark.h * SCALE}" fill="none" stroke="#fff" stroke-width="1"/>`);
}
for (const barrier of level.barriers) {
  const colour = barrier.kind === 'fence' ? '#262a30' : barrier.kind === 'jersey' ? '#9aa0a8' : '#c4c7cc';
  out.push(stroke(barrier.pts, barrier.kind === 'line' ? 0.4 : 0.7, colour));
}
for (const prop of level.props) {
  if (prop.kind === 'block') out.push(`<rect x="${mapX(prop.x - prop.w / 2)}" y="${mapY(prop.y - prop.h / 2)}" width="${prop.w * SCALE}" height="${prop.h * SCALE}" fill="${prop.roof}" stroke="#2b2f36"/>`);
  if (prop.kind === 'parkedcar') out.push(`<rect x="${mapX(prop.x - 2.1)}" y="${mapY(prop.y - 0.9)}" width="${4.2 * SCALE}" height="${1.8 * SCALE}" fill="${prop.col}" transform="rotate(${(prop.rot * 180 / Math.PI).toFixed(1)} ${mapX(prop.x)} ${mapY(prop.y)})"/>`);
  if (prop.kind === 'tree') out.push(`<circle cx="${mapX(prop.x)}" cy="${mapY(prop.y)}" r="${prop.s * SCALE * 0.4}" fill="#4f7a3a" fill-opacity=".85"/>`);
  if (prop.kind === 'board') out.push(`<rect x="${mapX(prop.x - (prop.signW || 4) / 2)}" y="${mapY(prop.y - 0.6)}" width="${(prop.signW || 4) * SCALE}" height="${1.2 * SCALE}" fill="${prop.blue ? '#1f4fa8' : '#14161c'}"/>`);
}
for (const lamp of level.lamps) out.push(`<circle cx="${mapX(lamp.x)}" cy="${mapY(lamp.y)}" r="2" fill="#ffe27a"/>`);
for (const cone of level.cones) out.push(`<circle cx="${mapX(cone.x)}" cy="${mapY(cone.y)}" r="2.4" fill="#ff8a1c"/>`);
const labels = [['LEARNER\'S OFFICE', -150, -139], ['FORECOURT', -145, -100], ['CAR PARK A (forward)', -109, -72],
  ['CAR PARK B (reverse)', 57, -152], ['SUPERMARKET', 146, -141], ['SHOP CAR PARK', 144, -58],
  ['PARK STREET (parallel)', 100, 84], ['CONED COURSE', 109, 117], ['SKID PAN', -100, 95],
  ['HILL START 8%', 110, -16], ['ZEBRA', -60, -14], ['OAK CLOSE', -256, -190], ['ELM ROAD', -255, 182],
  ['DUAL CARRIAGEWAY', 252, 0], ['SLIP', 226, 22], ['R1', 0, -190], ['R2', 0, 190], ['R3', 0, -24], ['R4', 215, -20], ['R5', -215, -20]];
for (const [text, x, y] of labels) out.push(`<text x="${mapX(x)}" y="${mapY(y)}" font-family="Verdana" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${text}</text>`);
const width = HALF_X * 2 * SCALE, height = HALF_Y * 2 * SCALE;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${out.join('')}</svg>`;
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(`${outDir}/overview-map.svg`, svg);

const img = (name) => `data:image/png;base64,${fs.readFileSync(`${shotsDir}/${name}.png`).toString('base64')}`;
const SPOTS = [['LEARNER\'S OFFICE and forecourt', 'office-wide'], ['ROUNDABOUT (centre, R3)', 'roundabout-centre-wide'],
  ['CAR PARK B (reverse bays)', 'carpark-b-wide'], ['SKID PAN (wet, painted rings)', 'skidpan-wide'],
  ['HILL START (8% at the box)', 'hill-wide'], ['CONED COURSE', 'cones-wide']];
const cells = SPOTS.map(([label, name]) => `<div class="cell"><img src="${img(name)}"><div>${label}</div></div>`).join('');
const html = `<html><body style="margin:0;background:#14151b;color:#fff;font-family:Verdana;width:1500px">
<div style="padding:10px 14px;font-size:26px;font-weight:700;color:#ff7a3c">TEST CENTRE (?tcmap=1): 600 x 450 m, level only</div>
<div style="padding:0 14px;font-size:14px;color:#ccc">the whole map (drawn from the level data), then six spots from the game</div>
<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:1500px;display:block;margin-top:8px">
<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px">${cells}</div>
<style>.cell{width:480px;font-size:15px}.cell img{width:480px;display:block}</style></body></html>`;
fs.writeFileSync(`${outDir}/sheet.html`, html);
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
await page.setContent(html);
await page.waitForTimeout(800);
await page.screenshot({ path: `${outDir}/sheet.png`, fullPage: true });
await page.setViewportSize({ width: width, height: height });
await page.setContent(`<body style="margin:0">${svg}</body>`);
await page.screenshot({ path: `${outDir}/overview.png` });
await browser.close();
console.log('wrote', outDir);
