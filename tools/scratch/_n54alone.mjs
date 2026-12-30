// _n54alone.mjs <track> <seeds csv> [laps 2] - whole races of the AI link's field (linkedbends on) with the incident traces kept: one json line a seed with
// every incident (kind, place on the lap, speed, speed over its plan, quick-line blend, nearest car m, tyre C, damage, rank by skill) for _n54alone-read.mjs
import { execFile } from 'node:child_process';
const [track, seedsArg, lapsArg = '2'] = process.argv.slice(2);
const jobs = seedsArg.split(',').map(Number);
const run = (seed) => new Promise((resolve) => {
  const env = { ...process.env, LINKEDBENDS: '1', OPENING: '1', GRID: 'new', DMG: '1', RANKSTOP: '10', UNTIL: 'finish', LIMITS: '10,10,10,10',
    CARS: 'ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r', ROLLS: '1', TRACE: '1', EVT: '1' };
  execFile('node', ['tools/aifieldcheck.mjs', track, 'hatch-rwd', '4', '20', String(seed), lapsArg], { env, maxBuffer: 1e8, timeout: 900000 }, (error, out) => {
    const text = String(out || '');
    const open = text.split('\n').find((row) => row.startsWith('OPEN '));
    const evt = text.split('\n').filter((row) => row.startsWith('TRACE EVT ')).map((row) => JSON.parse(row.slice(10)));
    resolve({ track, seed, exitDist: open ? JSON.parse(open.slice(5)).exitDist : null, corners: open ? JSON.parse(open.slice(5)).corners : null, evt });
  });
});
const pool = async () => { while (jobs.length) console.log(JSON.stringify(await run(jobs.shift()))); };
await Promise.all(Array.from({ length: +(process.env.PAR || 2) }, pool));
