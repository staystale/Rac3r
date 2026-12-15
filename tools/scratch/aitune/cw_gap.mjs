// cw_gap.mjs (worker CW, AI tuning step 4): the pace-gap selection, two processes at a time.
//   node tools/scratch/aitune/cw_gap.mjs <outdir> [only,level,list]   (env passes through: CKSTAG, ?aiwide via CKFIX=aiwide)
// Stages run as a staggered field (CKSTAG 30 s, single file 9 m apart, each timed from its own release).
import { spawn } from 'node:child_process';
import { mkdirSync, createWriteStream } from 'node:fs';
const DIR = process.argv[2].replace(/\/?$/, '/'); mkdirSync(DIR, { recursive: true });
const only = process.argv[3] ? process.argv[3].split(',') : null;
const JOBS = [
  ['croatia', 'mikra-r1', 'dry', 30], ['corsica', 'rally-4x4', 'dry', 30], ['japan', 'rally-4x4', 'dry', 30],
  ['fafe', 'rally-4x4', 'dry', 30], ['sardinia', 'rally-4x4', 'dry', 30], ['estonia', 'rally-4x4', 'dry', 30],
  ['dakar-3', 'rally-4x4', 'dry', 30], ['croughedrx', 'rx-super', 'dry', 0],
  ['monza', 'porch-gt3r', 'dry', 0], ['castle-cum', 'civvic-btcc', 'dry', 0],
].filter((j) => !only || only.includes(j[0]));
const MAXP = +(process.env.CWPAR || 2);
let running = 0, next = 0;
function launch() {
  while (running < MAXP && next < JOBS.length) {
    const [lv, car, wx, stag] = JOBS[next++]; running++;
    const log = createWriteStream(`${DIR}${lv}_${wx}.log`);
    const child = spawn(process.execPath, ['tools/scratch/aitune/ck_run.mjs', lv, car, wx, process.env.CWSEEDS || '1,2', '3'],
      { env: { ...process.env, CKOUT: DIR, CKSTAG: String(stag) }, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.pipe(log); child.stderr.pipe(log);
    child.on('exit', (code) => { running--; console.log('finished', lv, wx, 'code', code); if (next >= JOBS.length && !running) console.log('ALL DONE'); launch(); });
  }
}
launch();
