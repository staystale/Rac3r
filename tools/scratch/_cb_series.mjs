// _cb_series.mjs (scratch, worker CB) - ?racegrip: the gap table per series, one line per car:
// the purpose-built cars (P), each build's own old race row (R) and the build at its race levels (B).
//   node tools/scratch/_cb_series.mjs <out file> [series,...]     (RACEGRIP=1 in the environment: the switch on;
//   the builds then carry their series tyre, TYRES below)
import { spawnSync } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
const ON = process.env.RACEGRIP === '1';
// series: track, purpose-built cars, builds, the tyre a build carries with the switch on
const SERIES = {
  gt3: { track: 'thruston', P: ['porch-gt3r', 'bmv-m4gt3'], B: ['nissun-gtarr', 'lambo-awd', 'aston-vantage'], tyre: 'gt3-slick' },
  btcc: { track: 'thruston', P: ['civvic-btcc', 'toyoter-corolla'], B: ['ashtray-j', 'hiyundai-i30n'], tyre: 'btcc-slick' },
  groupb: { track: 'sweaty-lamb', P: ['rally-4x4'], B: ['lunchia-037', 'vaxhaul-manta400', 'fjord-rs200', 'renolt-cinqt2'], tyre: 'gravel' },
  kit16: { track: 'sweaty-lamb', P: ['saxo-kit'], B: ['pumah-s1600', 'swiff-s1600', 'pugoat-206'], tyre: 'gravel' },
  kit20: { track: 'sweaty-lamb', P: ['kit-2l'], B: ['meggarn-maxi', 'coupay-kit', 'citrone-xsarah'], tyre: 'gravel' },
  r12: { track: 'sweaty-lamb', P: ['mikra-r1'], B: ['sixcento-kit', 'sharade-gtti'], tyre: 'gravel' },
  rally4: { track: 'sweaty-lamb', P: [], B: ['adumb-r2', 'pugoat-208r4'], tyre: 'gravel' },
  turbo4wd: { track: 'sweaty-lamb', P: [], B: ['flabia-r5', 'delta-integrale', 'hiyundai-i20n', 'citrone-see3'], tyre: 'gravel' },
  rxsuper: { track: 'croughedrx', P: ['rx-super', 'olsbugs-rxlite'], B: ['ordi-s1rx', 'citrone-ds3rx', 'volvoh-c30rx', 'pollo-6r'], tyre: 'rx-tyre' },
  s1600: { track: 'croughedrx', P: [], B: ['citrone-c2s16', 'larder-kalina', 'fyat-puntos16', 'coarsa-c'], tyre: 'rx-tyre' },
  folk: { track: 'croughedrx', P: [], B: ['volvoh-240folk', 'sarb-900folk', 'volvoh-740folk'], tyre: null },
};
const [out, only] = process.argv.slice(2);
writeFileSync(out, `# racegrip ${ON ? 'ON' : 'OFF'}\n`);
for (const [name, s] of Object.entries(SERIES)) {
  if (only && !only.split(',').includes(name)) continue;
  const items = [...s.P.map((id) => ({ label: `${name} P ${id}`, id, kind: 'P' })),
    ...s.B.flatMap((id) => [{ label: `${name} R ${id}`, id, kind: 'R' },
      { label: `${name} B ${id}`, id, kind: 'B', ...(ON ? { tyre: s.tyre } : {}) }])];
  const run = spawnSync(process.execPath, ['tools/scratch/_cb_gap.mjs', s.track, '3'],
    { env: { ...process.env, ITEMS: JSON.stringify(items) }, encoding: 'utf8', maxBuffer: 1 << 26 });
  appendFileSync(out, `## ${name} on ${s.track}\n` + run.stdout.split('\n').filter((l) => l.startsWith('{')).join('\n') + '\n'
    + (run.status ? `ERR ${run.stderr.slice(-400)}\n` : ''));
}
