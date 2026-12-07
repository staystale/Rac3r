// pack.mjs: listening page (one button per file, no sequences) + a source list for the surface loops
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
const spec = JSON.parse(readFileSync('surf-spec3.json', 'utf8')), src = JSON.parse(readFileSync('../raw/sources.json', 'utf8'));
const NOW = { gravel: 'gravel-1-loop (-22.3 dB RMS)', dirt: 'gravel-1-loop (-22.3 dB RMS; dirt uses the gravel loop today)', sand: 'gravel-1-loop (-22.3 dB RMS; sand uses the gravel loop today)', mud: 'grass-1-loop (-15.9 dB RMS; mud uses the grass loop today)', grass: 'grass-1-loop (-15.9 dB RMS)', snow: 'snow-r1..r3 (-29.0 dB RMS)' };
const rows = [];
for (const [surf, list] of Object.entries(spec)) list.forEach(([name], k) => {
  const id = name.split('-')[1], s = src[id], file = `roadfx-${surf}-${k + 1}.wav`;
  rows.push({ surf, file, id, title: s.title.replace(/&amp;/g, '&'), author: s.author, lic: s.licence.replace(' 1.0', '').replace('CC BY/', 'CC BY '), page: s.page });
});
const dirs = [process.argv[2], process.argv[3]];
for (const d of dirs) { mkdirSync(d, { recursive: true }); for (const r of rows) copyFileSync(`../surf/${r.file}`, `${d}/${r.file}`); }
const txt = rows.map((r) => `${r.file}  <- ${r.title} by ${r.author}, ${r.lic}, ${r.page}${/BY/.test(r.lic) ? '  [CREDIT NEEDED]' : ''}`).join('\n');
const head = 'SURFACE LOOPS (worker/i-surfaces). 6.5 s steady loops, seam crossfaded 0.5 s, 22050 Hz mono 16-bit, RMS matched to the loop the surface uses now:\n' + Object.entries(NOW).map(([k, v]) => `  ${k}: ${v}`).join('\n') + '\nPeak at most -3 dBFS (a soft limiter was used on a few peaky sources). Real recordings, Freesound previews fetched with the default client header.\nEngine-heavy sources were high-passed to take the engine out (cutoffs in tools/scratch/out/surfaces/surf-spec3.json).\n\n';
writeFileSync(`${dirs[0]}/LIST.txt`, head + txt + '\n'); writeFileSync(`${dirs[1]}/LIST.txt`, head + txt + '\n');
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RAC3R surface loops</title>
<style>body{font-family:system-ui,sans-serif;background:#17141a;color:#eee;margin:14px;max-width:760px}h1{font-size:21px;color:#ff7a1a;margin:0 0 6px}h2{font-size:17px;margin:18px 0 6px;color:#ffb36b;text-transform:uppercase}
.intro{color:#bbb;font-size:15px;margin:0 0 10px}.row{display:flex;align-items:center;gap:10px;margin:8px 0;border:2px solid #3a2a40;border-radius:10px;padding:8px;background:#1e1a22}
.row button{font-size:15px;padding:12px 14px;border-radius:8px;border:2px solid #6b3a1f;background:#2a2230;color:#eee;min-width:110px}.row button.on{border-color:#ff7a1a;background:#3a2a20}
.what{color:#ccc;font-size:13px}#bar{position:sticky;bottom:0;background:#17141a;padding:8px 0}#stop{font-size:15px;padding:12px 14px;border-radius:8px;border:2px solid #a33;background:#402020;color:#eee}</style></head><body>
<h1>Surface loops</h1><p class="intro">Each button plays one 6.5 s loop on repeat, one at a time. Tap it again or STOP to stop. Say which ones sound right for the surface and which not (e.g. "gravel 2 and 3 good, mud 2 no").</p><div id="list"></div>
<div id="bar"><button id="stop">STOP</button> <span id="st" class="what"></span></div>
<script>const ROWS=${JSON.stringify(rows.map((r) => [r.surf, r.file, `${r.title} by ${r.author} (${r.lic})`]))};
let cur=null,au=null;const list=document.getElementById('list');let last='';
for(const [surf,file,what] of ROWS){if(surf!==last){const h=document.createElement('h2');h.textContent=surf;list.appendChild(h);last=surf}
const row=document.createElement('div');row.className='row';const b=document.createElement('button');b.textContent=file.replace('roadfx-','').replace('.wav','');
const w=document.createElement('div');w.className='what';w.textContent=what;row.append(b,w);list.appendChild(row);
b.onclick=()=>{if(au){au.pause();au=null}document.querySelectorAll('button.on').forEach(x=>x.classList.remove('on'));if(cur===b){cur=null;document.getElementById('st').textContent='';return}
cur=b;b.classList.add('on');au=new Audio(file);au.loop=true;au.play();document.getElementById('st').textContent='playing '+b.textContent}}
document.getElementById('stop').onclick=()=>{if(au){au.pause();au=null}cur=null;document.querySelectorAll('button.on').forEach(x=>x.classList.remove('on'));document.getElementById('st').textContent=''}
</script></body></html>`;
writeFileSync(`${dirs[0]}/index.html`, html);
console.log(rows.length, 'files');
