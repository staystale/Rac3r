import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const s = L.LEVEL.solids;
console.log('solids', s.length, Object.keys(s[0] || {}).join(','));
const byKind = {};
for (const o of s) (byKind[o.kind] ||= []).push(o);
for (const [k, v] of Object.entries(byKind)) console.log(k, v.length, JSON.stringify(v[0]).slice(0, 200));
