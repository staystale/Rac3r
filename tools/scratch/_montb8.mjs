import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { resolve } from 'node:path';
const ids = ['vee-dub-transporta','citrone-berlingoh','vaxhaul-vivarro','fjord-connectt','gravedigga-monsta'];
const pick = (id) => [`_crashparts-${id}-${id.split('-')[1].replace('155ts','155')}1.png`];
import { readdirSync } from 'node:fs';
const b = await chromium.launch({channel:'chromium'}); const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
for (const [n, grp] of [[1, ids]]) {
  let h = '<body style="background:#222;margin:0;color:#fff;font:12px sans-serif"><table>';
  for (const id of grp) {
    const d = resolve('shots/newcar', id); const f = readdirSync(d);
    const want = [/^sprite/, /^_crashparts/, /^_rollbody-.*-hurt\.png/, /_partsoff-.*front-close/, /lap-.*30s-844x390/];
    h += `<tr><td>${id}</td>` + want.map((r) => { const m = f.find((x) => r.test(x)); return `<td><img src="${pathToFileURL(resolve(d, m)).href}" height="180"></td>`; }).join('') + '</tr>';
  }
  fs.writeFileSync('tools/scratch/out/_m.html', h + '</table></body>'); await p.goto(pathToFileURL(resolve('tools/scratch/out/_m.html')).href); await p.waitForTimeout(800);
  await p.screenshot({ path: `tools/scratch/out/ph${n}.png`, fullPage: true });
}
await b.close();
