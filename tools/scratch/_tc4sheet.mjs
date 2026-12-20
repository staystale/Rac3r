// _tc4sheet.mjs - round-4 sheets from the SVGs of _tc4svg.mjs (tags before / after): the whole-site
// map before | after, and the marking sheet (a row per junction type, before | after).
//   node tools/scratch/_tc4sheet.mjs <svgdir> <outdir>      (needs the browser: PC)
import fs from 'node:fs';
import { chromium } from 'playwright';
const [dir, outDir] = [process.argv[2], process.argv[3]];
fs.mkdirSync(outDir, { recursive: true });
const img = (name) => `data:image/svg+xml;base64,${fs.readFileSync(`${dir}/${name}.svg`).toString('base64')}`;
const ROWS = [['ring-north', 'RING ROUNDABOUT (north): the ring meets it'], ['ring-west', 'RING ROUNDABOUT (west)'],
  ['ring-east', 'RING ROUNDABOUT (east)'], ['centre-arm', 'ROUNDABOUT ARM (centre, west arm)'],
  ['t-stop', 'T-JUNCTION WITH A STOP SIGN'], ['t-giveway', 'T-JUNCTION, GIVE WAY'], ['west-knot', 'THE WEST KNOT'],
  ['zebra', 'ZEBRA CROSSING'], ['oak-t', 'OAK CLOSE T'], ['stub-t', 'THE STUB T-HEAD'], ['west-end', 'THE WEST ROAD END'],
  ['cul-de-sac', "OAK CLOSE'S CUL-DE-SAC"], ['dual-slip', 'DUAL CARRIAGEWAY SLIP']];
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1700, height: 900 } });
const sheet = (title, body, width) => `<html><body style="margin:0;background:#14151b;color:#fff;font-family:Verdana;width:${width}px"><div style="padding:10px 14px;font-size:24px;font-weight:700;color:#ff7a3c">${title}</div>${body}</body></html>`;
await page.setContent(sheet('TEST CENTRE: the whole site, overhead. BEFORE (left) and AFTER ?tclayout4 (right)',
  `<div style="display:flex;gap:8px;padding:8px"><div><div style="font-size:18px">BEFORE</div><img src="${img('before-map')}" width="830"></div><div><div style="font-size:18px">AFTER</div><img src="${img('after-map')}" width="830"></div></div>`, 1700));
await page.waitForTimeout(600);
await page.screenshot({ path: `${outDir}/site-before-after.png`, fullPage: true });
const rows = ROWS.map(([name, label]) => `<div style="display:flex;gap:8px;padding:6px 8px;align-items:center"><div style="width:150px;font-size:15px">${label}</div><div><div style="font-size:12px">BEFORE</div><img src="${img('before-' + name)}" width="440"></div><div><div style="font-size:12px">AFTER</div><img src="${img('after-' + name)}" width="440"></div></div>`);
for (let part = 0; part < 2; part++) {
  await page.setContent(sheet('TEST CENTRE: marking sheet, overhead, paint to scale (part ' + (part + 1) + ')',
    rows.slice(part * 7, part * 7 + 7).join(''), 1100));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/markings-${part + 1}.png`, fullPage: true });
}
await browser.close();
console.log('wrote', outDir);
