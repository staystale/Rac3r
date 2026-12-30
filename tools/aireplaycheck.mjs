// aireplaycheck.mjs - CRASH REPLAY: replays just the moment of a recorded incident (about 6 s) from the state of the cars within
// 60 m, 4 s before it, with the same or a changed switch, and says whether it still happens. The records come from a full race
// run with CRASH_FILE=f (tools/aifieldcheck.mjs; kinds: off = WELL OFF, hit = BIG HIT, spin). A replay is the same crash when the
// same car has the same kind of incident within +-0.5 s of the recorded time and is within 2 m of where it was; with no change
// of switch that tells how exact the replay is (the drivers' memory is not in the record: see tools/lib/sectionrace.mjs).
// node tools/aireplaycheck.mjs <crash file> [--pick n|all] [--link ai|normal] [--env A=1,B=2] [--drv 0] [--level l --car id --d 2 --seed 7]
// --drv 0: the drivers' own state (their fields, not their memory) is left fresh too.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2), positional = [], opt = {};
for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) { const key = args[i].slice(2); opt[key] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : '1'; } else positional.push(args[i]); }
const file = positional[0];
if (!file) { console.log('usage: node tools/aireplaycheck.mjs <crash file> [--pick n|all] [--link ai] [--env A=1] [--drv 0]'); process.exit(1); }
const data = JSON.parse(readFileSync(file, 'utf8'));
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const envOf = (text) => Object.fromEntries((text || '').split(',').filter(Boolean).map((pair) => pair.split('=')));
const picks = !opt.pick || opt.pick === 'all' ? data.records.map((unused, index) => index) : opt.pick.split(',').map(Number);
const TIME_WINDOW_S = 0.5, PLACE_WINDOW_M = 2;
let same = 0, exact = 0, wall = 0;
for (const pick of picks) {
  const began = performance.now();
  const out = spawnSync(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aifieldcheck.mjs', opt.level || data.level, opt.car || data.carId, String(opt.d ?? data.d), '20', String(opt.seed || data.seed), '3'],
    { cwd: ROOT, env: { ...process.env, LINK: opt.link || 'normal', REPLAY_FILE: file, REPLAY_PICK: String(pick), ...(opt.drv === '0' ? { REPLAY_DRV: '0' } : {}), ...(opt.links === '0' ? { REPLAY_LINKS: '0' } : {}), ...envOf(opt.env) }, encoding: 'utf8', maxBuffer: 1 << 26 });
  wall += (performance.now() - began) / 1000;
  const line = (out.stdout || '').split('\n').find((each) => each.startsWith('REPLAY '));
  const record = data.records[pick];
  if (!line) { console.log(`#${pick} ${record.kind} car ${record.car} t ${record.t}: no replay (${(out.stderr || '').split('\n')[0]})`); continue; }
  const result = JSON.parse(line.slice(7)), expected = result.was.dt;
  const match = result.found.find((each) => each.car === record.car && each.kind === record.kind && Math.abs(each.t - expected) <= TIME_WINDOW_S);
  // (the place is read where the incident happened: the replayed car's place then against the recorded one)
  const posErr = match ? Math.hypot(match.x - record.pos.x, match.y - record.pos.y) : result.posErr;
  const placeOk = posErr !== null && posErr <= PLACE_WINDOW_M;
  if (match && placeOk) same++;
  if (match && Math.abs(match.t - expected) < 0.003 && posErr !== null && posErr < 0.01) exact++;
  console.log(`#${pick} ${record.kind.padEnd(4)} car ${String(record.car).padStart(2)} at ${record.t.toFixed(1)} s (${record.cars.length} cars): ${match ? 'HAPPENS again at +' + match.t.toFixed(2) + ' s (was +' + expected + ')' : 'does not happen'}; the incident is ${posErr === null ? '-' : (+posErr.toFixed(3))} m from where it was; incidents in the replay: ${result.found.map((each) => `${each.kind} car ${each.car} +${each.t}`).join(', ') || 'none'}`);
}
console.log(`${exact} of ${picks.length} replays EXACT (the incident within 3 ms and 1 cm); ${same} reproduce the crash (time within ${TIME_WINDOW_S} s, place within ${PLACE_WINDOW_M} m); ${(wall / picks.length).toFixed(1)} s wall each`);
