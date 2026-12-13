import { fitted, sections } from './_turinirework_geo.mjs';
for (const al of [40, 60]) { const s = sections(fitted.road, 22, al, 40); console.log('minAlong', al, s.length); for (const x of s) console.log('  ', x.from.toFixed(0), '-', x.to.toFixed(0), 'len', (x.to-x.from).toFixed(0), 'min', x.min.toFixed(1), 'mates', Math.min(...x.mates).toFixed(0), '-', Math.max(...x.mates).toFixed(0)); }
