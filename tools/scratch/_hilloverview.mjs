// _hilloverview.mjs: one SVG per Dakar stage: route, gates, landmarks, the old bumps (grey), the new
// hills (red) and pits (blue). node tools/scratch/_hilloverview.mjs  -> tools/scratch/out_i/overview-*.svg
import { readFileSync, writeFileSync } from 'node:fs';
const on = JSON.parse(readFileSync('tools/scratch/out_i/bumps_on.json', 'utf8'));
const nb = JSON.parse(readFileSync('tools/scratch/out_i/newbumps.json', 'utf8'));
for (const id of Object.keys(on)) {
  const d = on[id], b = d.bounds, W = 1400, scale = W / (b.x1 - b.x0), H = Math.round((b.y1 - b.y0) * scale);
  const X = (x) => ((x - b.x0) * scale).toFixed(1), Y = (y) => ((y - b.y0) * scale).toFixed(1);
  const fresh = new Set(nb[id].map((q) => q.kind + q.x + ',' + q.y));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#e8dcc0"/>`;
  for (const q of d.bumps) {
    if (fresh.has(q.kind + q.x + ',' + q.y)) continue;
    const r = q.r || q.R || Math.max(q.len || 0, q.wid || 0) / 2;
    s += `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${(r * scale).toFixed(1)}" fill="${q.kind === 'dip' || q.kind === 'bowl' ? '#9db7d3' : '#c9b59a'}" fill-opacity="0.45"/>`;
  }
  s += `<polyline fill="none" stroke="#333" stroke-width="2" points="${d.route.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
  for (const g of d.gates) { const nx = -Math.sin(g.heading) * g.half, ny = Math.cos(g.heading) * g.half; s += `<line x1="${X(g.x - nx)}" y1="${Y(g.y - ny)}" x2="${X(g.x + nx)}" y2="${Y(g.y + ny)}" stroke="#e0701c" stroke-width="3"/>`; }
  for (const m of d.landmarks) if (['village', 'well', 'camp', 'finish', 'oasis'].includes(m.kind)) s += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="${Math.max(4, m.size / 2 * scale).toFixed(1)}" fill="none" stroke="#1a7a2a" stroke-width="2"/><text x="${X(m.x)}" y="${Y(m.y)}" font-size="12" fill="#1a7a2a">${m.kind}</text>`;
  for (const q of nb[id]) {
    const hill = q.kind === 'hump';
    s += `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${Math.max(3, q.r * scale).toFixed(1)}" fill="${hill ? '#d12b2b' : '#1f4fd1'}" fill-opacity="0.6" stroke="#000" stroke-width="1"/><text x="${X(q.x)}" y="${Y(q.y)}" font-size="11" fill="#000">${hill ? q.h.toFixed(1) : '-' + q.d.toFixed(1)}</text>`;
  }
  s += `<text x="10" y="20" font-size="18">${id}: new hills (red, m tall) ${nb[id].filter((q) => q.kind === 'hump').length}, pits (blue, m deep) ${nb[id].filter((q) => q.kind === 'dip').length}; old bumps grey/light blue; gates orange; green rings: villages, wells, camp, finish, oasis</text></svg>`;
  writeFileSync(`tools/scratch/out_i/overview-${id}.svg`, s);
  console.log(id, W, H);
}
