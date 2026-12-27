// n28-ardstyres.mjs - every tyre each ARDS car can carry by the game's fit rule, with the owner's switches, tarmac grip first
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { ROSTER, TYRES, tyreFits, tyreOf } = await import('../../src/cars.ts');
const { classMates, canBeRival } = await import('../../src/carclass.ts');
const { chooseTyre } = await import('../../src/ai/tyrechoice.ts');
const { SURFACES } = await import('../../src/lab.ts');
const conditions = { surfaces: [SURFACES.tarmac], trackC: 18 };
for (const id of ['wrz-awd', 'bmv-em5', 'porch-911-992']) {
  const row = ROSTER.find((r) => r.id === id);
  console.log(id, 'mu', row.mu, 'rim', row.rimIn, '|', TYRES.filter((t) => tyreFits(t, row)).sort((a, b) => b.grip.tarmac - a.grip.tarmac).slice(0, 6).map((t) => `${t.id} ${t.grip.tarmac} wear ${t.wearK ?? 1} opt ${t.opt} cold ${t.cold ?? '-'}`).join(' ; '));
  const got = {};
  for (const mate of classMates(id).filter(canBeRival)) for (let seed = 1; seed < 40; seed++) { const t = chooseTyre(mate, 'pre-spun', 0.3 + (seed % 7) / 10, seed, conditions); got[t] = (got[t] || 0) + 1; }
  const n = Object.values(got).reduce((a, b) => a + b, 0);
  console.log('   traffic chooses (skill .3-.9):', Object.entries(got).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, c]) => `${t} ${(c / n * 100).toFixed(0)}% (${tyreOf(t).grip.tarmac})`).join(', '), 'mean', (Object.entries(got).reduce((s, [t, c]) => s + tyreOf(t).grip.tarmac * c, 0) / n).toFixed(3));
}
console.log('mu of the GT3 cars', ROSTER.filter((r) => /gt3/.test(r.id)).map((r) => r.id + ' ' + r.mu).join(', '));
