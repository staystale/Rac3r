import * as L from '../../src/lab.ts';
L.setLevel('turini'); const st = L.LEVEL.subtrack, hw = st.width / 2; let n = 0;
for (const b of L.LEVEL.props) { if (b.kind !== 'board') continue; n++; if (n < 3) console.log(JSON.stringify(b)); }
const sol = (L.LEVEL.solids || []).filter((s) => s.kind === 'board'); console.log('boards', n, 'solid boards', sol.length, JSON.stringify(sol[0]));
