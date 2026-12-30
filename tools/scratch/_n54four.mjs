// _n54four.mjs <track> <seeds csv> <settings csv> [laps 2] - whole races of 20 cars (the opening study's field: slider full, REAL, limits
// 10/10/10/10, estates, full contact, damage), one json line a race. Settings: off | clear (?linkedbends) | gap (?gaptest) | both.
// Per race: cars off the road to corner 2's exit and whole race, hits, spins, put-backs, touches, passes, every car's rank and race time.
// PAR=2 races at once. The switches of the AI link come from LINK=ai (node --import ./tools/lib/linkflags.mjs).
import { execFile } from 'node:child_process';
const [track, seedsArg, settingsArg, lapsArg = '2'] = process.argv.slice(2);
const SETTINGS = { off: {}, clear: { LINKEDBENDS: '1' }, gap: { GAPTEST: '1' }, both: { LINKEDBENDS: '1', GAPTEST: '1' },
  // (the opening care study: every setting with ?linkedbends on, as the AI link)
  base: { LINKEDBENDS: '1' }, cold: { LINKEDBENDS: '1', COLDPLAN: '1' }, care: { LINKEDBENDS: '1', OPENCARE: '1' },
  carecold: { LINKEDBENDS: '1', OPENCARE: '1', COLDPLAN: '1' } };
const rankOf = (along) => (along >= 1.85 ? 'EXPERT' : along >= 1.45 ? 'VETERAN' : along >= 1 ? 'PRO' : along >= 0.85 ? 'SEMI-PRO' : along >= 0.72 ? 'AMATEUR' : 'ROOKIE');
const jobs = [];
for (const seed of seedsArg.split(',').map(Number)) for (const name of settingsArg.split(',')) jobs.push({ seed, name });
const run = ({ seed, name }) => new Promise((resolve) => {
  const env = { ...process.env, ...SETTINGS[name], OPENING: '1', GRID: 'new', DMG: '1', RANKSTOP: '10', UNTIL: 'finish', LIMITS: '10,10,10,10',
    CARS: 'ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r', ROLLS: '1', TRACE: '1', TRACE_T: '120', EVT: '1' };
  execFile('node', ['tools/aifieldcheck.mjs', track, 'hatch-rwd', '4', '20', String(seed), lapsArg], { env, maxBuffer: 1e8, timeout: 900000 }, (error, out) => {
    const text = String(out || '');
    const head = /contact ([\d.]+) s in (\d+) events .*PASSES (\d+).*INCIDENTS (\d+) (\{[^}]*\})/.exec(text);
    const open = text.split('\n').find((row) => row.startsWith('OPEN '));
    if (!head || !open) return resolve({ track, seed, setting: name, error: String(error).slice(0, 120) });
    const kinds = /PASSKINDS (\{[^}]*\})/.exec(text), inc = JSON.parse(head[5]), exitDist = JSON.parse(open.slice(5)).exitDist;
    const offs = text.split('\n').filter((row) => row.startsWith('TRACE OFF ')).map((row) => JSON.parse(row.slice(10)));
    // (EVT=1: the incidents by where the quick-line blend stood, and the room kept beside cars)
    const evts = text.split('\n').filter((row) => row.startsWith('TRACE EVT ')).map((row) => JSON.parse(row.slice(10))).filter((e) => e.lap >= 0);
    const evt = { total: evts.length, onQuick: evts.filter((e) => e.qw > 0.5).length, justBack: evts.filter((e) => e.qw <= 0.5 && e.qwMax > 0.5).length };
    const rows = JSON.parse(open.slice(5)).rows, sides = rows.map((row) => row.sideMin).filter((v) => Number.isFinite(v) && v < 90);
    // (the opening study: leavings to corner 1's and corner 3's exit, the time at corner 3's exit and how spread it is, places moved)
    const oc = JSON.parse(open.slice(5)), c1 = oc.corners[0].end, c3 = (oc.corners[2] || oc.corners[oc.corners.length - 1]).end;
    const spl = text.split('\n').filter((row) => row.startsWith('TRACE SPL ')).map((row) => JSON.parse(row.slice(10)));
    const at3 = spl.map((s) => s.t[Math.floor(c3 / 100)]).filter(Number.isFinite), mean3 = at3.length ? at3.reduce((x, y) => x + y, 0) / at3.length : null;
    const sd3 = at3.length ? Math.sqrt(at3.reduce((x, y) => x + (y - mean3) ** 2, 0) / at3.length) : null;
    const cars = [];
    for (const row of text.split('\n')) {
      const m = /along ([\d.]+) .*laps (\d+) \[([^\]]*)\]/.exec(row);
      if (!m) continue;
      const laps = m[3].split(',').map(Number);
      cars.push({ rank: rankOf(+m[1]), time: +m[2] >= +lapsArg ? +laps.slice(0, +lapsArg).reduce((a, b) => a + b, 0).toFixed(2) : null });
    }
    resolve({ track, seed, setting: name, openLeave: offs.filter((one) => one.prog < exitDist).length, wholeOff: inc.off, hit: inc.hit, spin: inc.spin,
      reset: inc.reset, touches: +head[2], leave1: offs.filter((one) => one.prog < c1).length, leave3: offs.filter((one) => one.prog < c3).length, t3: mean3 === null ? null : +mean3.toFixed(2), sd3: sd3 === null ? null : +sd3.toFixed(2), range3: at3.length ? +(Math.max(...at3) - Math.min(...at3)).toFixed(2) : null, passes: +head[3], passKinds: kinds ? JSON.parse(kinds[1]) : null, evt, sideMin: sides.length ? +(sides.reduce((a, b) => a + b, 0) / sides.length).toFixed(2) : null, cars });
  });
});
const pool = async () => { while (jobs.length) { const job = jobs.shift(); console.log(JSON.stringify(await run(job))); } };
await Promise.all(Array.from({ length: +(process.env.PAR || 2) }, pool));
