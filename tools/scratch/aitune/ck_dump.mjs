// ck_dump.mjs (worker CK) - print a worst-excursion dump: node ck_dump.mjs <level_wx> <mode> <d> <seed> [every]
import { readFileSync } from 'node:fs';
const DIR = (process.env.CKDIR ? process.env.CKDIR + '/' : '') || new URL('./results/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const [tag, mode, d, seed, every = '2'] = process.argv.slice(2);
const dumps = JSON.parse(readFileSync(DIR + tag + '.dumps.json', 'utf8'));
const w = dumps.find((x) => x.mode === mode && x.d === +d && x.seed === +seed);
if (!w) { console.log('none; have', dumps.map((x) => x.mode + x.d + 's' + x.seed).join(' ')); process.exit(); }
console.log(`${tag} ${mode} d${d} seed${seed} persona ${w.persona} exc max ${w.dump.max} m at s=${w.dump.sMax} cause ${w.dump.cause} vIn ${w.dump.vIn} hits ${w.dump.hits}`);
console.log('t s over v(kmh) vT(kmh) thr brk str slipF slipR mu surf felt air');
for (const r of w.dump.ring.filter((_, i) => i % +every === 0)) console.log([r.t, r.s, r.over, r.v, r.vT, r.thr, r.brk, r.str, r.slipF, r.slipR, r.mu, r.surf, r.felt, r.air, r.mist || '', r.edge ? 'E' : ''].join(' '));
