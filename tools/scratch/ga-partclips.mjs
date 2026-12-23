// ga-partclips.mjs - the PART CLIPS ?ailongcall needs: for every stage with pace notes, every call of
// two or more parts, one line per part (the part's clip name is the call's clip + "p" + the part
// number; its own start in m from the start line; the words it is read as). tools/pacenotes.mjs is
// run for each stage with the same defaults that made the shipped notes (the same call order, so
// "n14" is the call assets/codriver/<stage>/notes.json names n14). Output on stdout:
//   <stage> <call clip> p<k> <start m> <text>
// node tools/scratch/ga-partclips.mjs > docs/specs/pacenotes-partclips.txt
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { CODRIVER_STAGES } from '../../src/core/codriver.ts';

const dir = fs.mkdtempSync('partclips-');
let calls = 0, parted = 0, partsTotal = 0;
console.log('# part clips for ?ailongcall: <stage> <call clip> p<k> <start m> <text>; a call of one part needs none');
for (const stage of [...CODRIVER_STAGES].sort()) {
  const json = `${dir}/${stage}.json`;
  const run = spawnSync(process.execPath, ['tools/pacenotes.mjs', stage, `--txt=${dir}/${stage}.txt`, `--json=${json}`],
    { encoding: 'utf8' });
  if (run.status !== 0 || !fs.existsSync(json)) { console.log(`# ${stage}: pacenotes failed: ${(run.stderr || '').slice(0, 120)}`); continue; }
  const made = JSON.parse(fs.readFileSync(json, 'utf8')).calls;
  // (the clip of call number N is nNN, as tools/pacevoice-render.py --clips names them)
  made.forEach((call, index) => {
    calls++;
    if (call.parts.length < 2) return;
    parted++;
    call.parts.forEach((part, k) => {
      partsTotal++;
      console.log(`${stage} n${String(index).padStart(2, '0')} p${k} ${Math.round(part.s)} ${part.text}`);
    });
  });
}
console.log(`# ${calls} calls, ${parted} of two or more parts, ${partsTotal} part clips`);
fs.rmSync(dir, { recursive: true, force: true });
