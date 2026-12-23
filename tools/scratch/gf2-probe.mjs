// gf2-probe.mjs - the ground ids at steps past the floor's east edge (node). OPENEDGE=1
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { countrySurfaceAt } from '../../src/world/countryground.ts';
import { zoneAt } from '../../src/world/zones.ts';
addStageLevels();
L.setLevel(process.env.LEVEL || 'dakar-1');
const y = (L.FY0 + L.FY1) / 2;
for (const dy of [-300, 0, 300, 600]) {
  const row = [];
  for (let out = -4; out <= 120; out += 6) {
    const surf = countrySurfaceAt(L.FX1 + out, y + dy);
    row.push(out + ':' + (surf ? surf.id : '-'));
  }
  console.log('dy', dy, 'floor', zoneAt(L.FX1 - 5, y + dy).id, row.join(' '));
}
process.exit(0);
