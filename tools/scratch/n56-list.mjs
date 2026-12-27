// n56-list.mjs - what the Test Centre has standing/painted, grouped, in the link's mode (set the flags as env).
import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const lv = L.LEVEL;
const r = (v) => Math.round(v);
console.log('cones', lv.cones.length, lv.cones.map((c) => `${r(c.x)},${r(c.y)}`).join(' '));
const kinds = {};
for (const p of lv.props) (kinds[p.kind] ||= []).push(p);
for (const [k, v] of Object.entries(kinds)) if (!/building|tree|lamp|hedge/.test(k)) console.log('props', k, v.length, v.slice(0, 40).map((c) => `${r(c.x)},${r(c.y)}`).join(' '));
console.log('prop kinds:', Object.entries(kinds).map(([k, v]) => k + ':' + v.length).join(' '));
const paint = {};
for (const p of lv.paint) (paint[p.kind] ||= []).push(p);
for (const [k, v] of Object.entries(paint)) console.log('paint', k, v.length);
const { ADV_MISSIONS } = await import('../../src/missions/advancedata.ts');
const { TEST_CENTRE_MISSIONS } = await import('../../src/missions/testcentre.ts');
for (const m of [...TEST_CENTRE_MISSIONS, ...ADV_MISSIONS]) console.log(m.id, m.title, JSON.stringify(m.start), 'paint', m.paint.length, m.paint.map((p) => p.kind + '@' + r(p.x ?? p.pts?.[0]?.[0]) + ',' + r(p.y ?? p.pts?.[0]?.[1])).slice(0, 8).join(' '));
