// tools/scratch/_tcfixsheet.mjs - the owner's before / after SHEET (pairs of 390x844 pictures).
// node tools/scratch/_tcfixsheet.mjs <shotsdir> <outfile.png>   (needs the browser: a slot)
import fs from 'node:fs';
import { chromium } from 'playwright';
const [dir, outFile] = [process.argv[2], process.argv[3]];
const PAIRS = [['roundabout-top', 'ROUNDABOUT, ring top'], ['roundabout-east', 'ROUNDABOUT, ring east'],
  ['roundabout-bottom', 'ROUNDABOUT, ring bottom'], ['roundabout-west', 'ROUNDABOUT, ring west'],
  ['roundabout-centre', 'ROUNDABOUT, centre, from the west'], ['roundabout-centre-n', 'ROUNDABOUT, centre, from the north'],
  ['mini', 'MINI roundabout'], ['junction-forecourt', 'T-JUNCTION, forecourt road on the ring'],
  ['junction-parkstreet', 'T-JUNCTION, Park Street at the spine'], ['junction-skidpan', 'T-JUNCTION, skid pan road'],
  ['zebra', 'ZEBRA'], ['dual-slip', 'DUAL CARRIAGEWAY slip road']];
const img = (name) => `data:image/png;base64,${fs.readFileSync(`${dir}/${name}.png`).toString('base64')}`;
const cells = PAIRS.map(([name, label]) => `<div class="pair"><div class="t">${label}</div>
<div class="row"><div><img src="${img('before-' + name)}"><div>BEFORE</div></div>
<div><img src="${img('after-' + name)}"><div>AFTER</div></div></div></div>`).join('');
const html = `<html><body style="margin:0;background:#14151b;color:#fff;font-family:Verdana;width:1640px">
<div style="padding:10px 14px;font-size:24px;font-weight:700;color:#ff7a3c">TEST CENTRE markings and chevrons: before and after, 390x844 (phone, portrait)</div>
<div style="padding:0 14px 8px;font-size:13px;color:#ccc">chevrons across the way in with arrows to the left, double dashed give-way lines on the approach lane, hazard dashes, a white disc on the mini roundabout, no ring edge lines across junctions, stop and give-way lines at the T-junctions</div>
<div style="display:flex;flex-wrap:wrap;gap:10px;padding:8px">${cells}</div>
<style>.pair{width:400px}.t{font-size:13px;font-weight:700;color:#ffd27a;padding:2px 0}.row{display:flex;gap:6px}.row div{font-size:11px;text-align:center}img{width:197px;display:block}</style></body></html>`;
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1640, height: 900 } });
await page.setContent(html);
await page.waitForTimeout(800);
await page.screenshot({ path: outFile, fullPage: true });
await browser.close();
console.log('wrote', outFile);
