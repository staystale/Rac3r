// upvariety/exlaunch.mjs <ref.json>: top speed and 0-100 at the series gate specs - the series natives and example cars (today vs proposed)
import fs from 'node:fs';
import { rallyBuildSpec, levelsOf, rallyLevels, stockLevels } from '../../../src/carlevels.ts';
import { measureLaunchNow } from '../../../src/carmeasure.ts';
import { modsAt, fit, profFor } from './model.mjs';
const ref = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const TIERS = { T4: [7, 7], T5: [7, 8], T6: [8, 8] };
const fig = (id, lvl, prof) => { const mods = modsAt(id, lvl, prof), b = rallyBuildSpec(id, levelsOf(id, lvl)); const f = measureLaunchNow(id, mods, b); return `${f.topKph}/${f.zeroTo100}`; };
for (const t of Object.keys(TIERS)) {
  const nat = [];
  for (const s of Object.values(ref)) if (s.tier === t) for (const m of Object.keys(s.members)) { const id = m.replace(' (build)', ''); nat.push(id + ' ' + fig(id, levelsOf(id, m.includes('build') ? rallyLevels(id) : stockLevels(id)), null)); }
  console.log(t, 'NATIVES top/0-100:', nat.join(', '));
}
const ex = ['nissun-gtarr', 'toyoter-soopra', 'wrz-awd', 'hatch-fwd', 'pugoat-205', 'seven-420r', 'muscle-rwd', 'seat-ibiza', 'fyat-126', 'transfit-van', 'lanced-evo6', 'civvic-fk8'];
for (const id of ex) {
  const p = profFor(id), out = [];
  for (const [t, [e, b]] of Object.entries(TIERS)) {
    const want = { engine: e, body: b, suspension: 10, drivetrain: 10 };
    out.push(t + ' today ' + fig(id, fit(id, want, null), null) + ' new ' + (p.eng >= e && p.body >= b ? fig(id, fit(id, want, p), p) : 'cannot reach'));
  }
  console.log(id.padEnd(16), out.join(' | '));
}
