// _tc4svg.mjs - the Test Centre drawn from its level data, overhead, for the round-4 pictures:
// the whole site and a crop at each junction type (paint at its real width). One run per switch set:
//   TCMISSIONS2=1 TCEXAMINER=1 [TCLAYOUT4=1] TCMAP=1 node tools/scratch/_tc4svg.mjs <outdir> <tag>
import fs from 'node:fs';
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const [outDir, tag] = [process.argv[2], process.argv[3]];
fs.mkdirSync(outDir, { recursive: true });
const level = buildTestCentre();
const CROPS = [['ring-north', 0, -165, 42], ['ring-west', -200, 0, 42], ['ring-east', 200, 0, 42],
  ['centre-arm', -22, 0, 34], ['t-stop', -150, -2, 24], ['t-giveway', -100, 2, 24],
  ['west-knot', -255, 0, 36], ['zebra', -60, 0, 24], ['oak-t', -255, -62, 20],
  ['stub-t', -170, -14, 22], ['west-end', -280, 0, 18], ['cul-de-sac', -222, -120, 18],
  ['dual-slip', 232, 0, 34]];
function svgOf(cx, cy, half, ppm, labels) {
  const w = half * 2 * ppm, x = (px) => ((px - cx + half) * ppm).toFixed(1), y = (py) => ((py - cy + half) * ppm).toFixed(1);
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0] ?? p.x)} ${y(p[1] ?? p.y)}`).join('');
  const inView = (px, py, m = 12) => Math.abs(px - cx) < half + m && Math.abs(py - cy) < half + m;
  const out = [`<rect width="100%" height="100%" fill="#7f9a5f"/>`];
  const road = (pts, wid, col) => out.push(`<path d="${path(pts)}" fill="none" stroke="${col}" stroke-width="${(wid * ppm).toFixed(2)}" stroke-linejoin="round" stroke-linecap="butt"/>`);
  for (const zone of level.zones) {
    if (zone.poly) out.push(`<path d="${path(zone.poly)}Z" fill="${zone.surface.id === 'wet' ? '#4d6f9c' : '#454b57'}"/>`);
    else if (zone.w) out.push(`<rect x="${x(zone.x - zone.w / 2)}" y="${y(zone.y - zone.h / 2)}" width="${zone.w * ppm}" height="${zone.h * ppm}" fill="${zone.surface.id === 'wet' ? '#4d6f9c' : '#454b57'}"/>`);
  }
  for (const lane of level.lanes) road(lane.pts, lane.width, '#454b57');
  const ring = level.subtrack.pts.map((p) => [p.x, p.y]);
  road([...ring, ring[0]], level.subtrack.width, '#454b57');
  for (const mark of level.paint) {
    if (mark.kind === 'line') out.push(`<path d="${path(mark.pts)}" fill="none" stroke="#f2f2f2" stroke-opacity=".92" stroke-width="${Math.max(mark.lw * ppm, ppm > 6 ? 1 : 0.8).toFixed(2)}"/>`);
    else if (mark.kind === 'ring') out.push(`<circle cx="${x(mark.x)}" cy="${y(mark.y)}" r="${(mark.r * ppm).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${Math.max(1, mark.lw * ppm)}"/>`);
    else if (mark.kind === 'box') out.push(`<rect x="${x(mark.x - mark.w / 2)}" y="${y(mark.y - mark.h / 2)}" width="${mark.w * ppm}" height="${mark.h * ppm}" fill="none" stroke="#fff" stroke-width="${Math.max(1, mark.lw * ppm)}"/>`);
  }
  for (const prop of level.props) {
    if (prop.kind === 'block') out.push(`<rect x="${x(prop.x - prop.w / 2)}" y="${y(prop.y - prop.h / 2)}" width="${prop.w * ppm}" height="${prop.h * ppm}" fill="${prop.roof}" stroke="#2b2f36"/>`);
    if (prop.kind === 'board' && inView(prop.x, prop.y, 0)) {
      const wide = (prop.signW || 3) * ppm;
      out.push(`<rect x="${(x(prop.x) - wide / 2).toFixed(1)}" y="${(y(prop.y) - 0.6 * ppm).toFixed(1)}" width="${wide.toFixed(1)}" height="${(1.2 * ppm).toFixed(1)}" fill="${prop.blue ? '#1f4fa8' : prop.label === 'STOP' ? '#b01818' : '#14161c'}" stroke="#fff" stroke-width="1"/>`);
      if (labels && ppm > 6) out.push(`<text x="${x(prop.x)}" y="${(+y(prop.y) - 9).toFixed(1)}" font-size="11" fill="#fff" text-anchor="middle" font-family="Verdana" stroke="#000" stroke-width="2" paint-order="stroke">${prop.label}</text>`);
    }
    if (prop.kind === 'chevron' && inView(prop.x, prop.y, 0)) out.push(`<circle cx="${x(prop.x)}" cy="${y(prop.y)}" r="${1.2 * ppm}" fill="#e0b020"/>`);
    if (prop.kind === 'tree') out.push(`<circle cx="${x(prop.x)}" cy="${y(prop.y)}" r="${prop.s * ppm * 0.4}" fill="#4f7a3a" fill-opacity=".8"/>`);
  }
  for (const cone of level.cones) if (inView(cone.x, cone.y, 0)) out.push(`<circle cx="${x(cone.x)}" cy="${y(cone.y)}" r="${Math.max(2, 0.5 * ppm)}" fill="${cone.kind === 'tapepost' ? '#fff' : '#ff8a1c'}" stroke="#1f5fb4"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">${out.join('')}</svg>`;
}
fs.writeFileSync(`${outDir}/${tag}-map.svg`, svgOf(0, 0, 330, 3.2, false).replace(/width="\d+" height="\d+" viewBox="0 0 \d+ \d+"/, 'width="2112" height="2112" viewBox="0 0 2112 2112"'));
for (const [name, cx, cy, half] of CROPS) fs.writeFileSync(`${outDir}/${tag}-${name}.svg`, svgOf(cx, cy, half, 640 / (half * 2), true));
console.log('wrote', CROPS.length + 1, 'svgs', tag);
