// fl-sweep.mjs - FRAME-TIME SWEEP OVER EVERY LEVEL (TODO D8). One process per level (tools/framecheck.mjs with
// FLJSON=1 SPAN_S=<s> HW_DRIVE=1): 5 AI (the setup's default field), CPU x4, 844x390 unless VIEW is set, the player
// driven by the autodriver (the endless road by the highway AI driver), a fixed span after the green.
// node tools/scratch/fl-sweep.mjs [out.jsonl] [id,id,...]   env: SPAN_S (25) CPU (4) VIEW AI (5) EXTRA (query)
// Writes one JSON line per level to out.jsonl as it goes (a killed run keeps what it measured).
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';
import * as L from '../../src/lab.ts';
import { LEVELS } from '../../src/world/levels/index.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';

addStageLevels();
addHighwayLevel();
const out = process.argv[2] || 'fl-sweep.jsonl';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const ids = LEVELS.map((level) => level.id).filter((id) => !only || only.includes(id));
const ai = process.env.AI || '5';
const extra = process.env.EXTRA || '';
const PER_LEVEL_MS = 240000;
writeFileSync(out, '');
for (const id of ids) {
  const env = { ...process.env, FLJSON: '1', SPAN_S: process.env.SPAN_S || '25', HW_DRIVE: '1' };
  const child = spawn(process.execPath, ['tools/framecheck.mjs', id, `&ai=${ai}${extra}`], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let text = '';
  child.stdout.on('data', (chunk) => { text += chunk; });
  child.stderr.on('data', (chunk) => { text += chunk; });
  const timer = setTimeout(() => { spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F']); }, PER_LEVEL_MS);
  const code = await new Promise((done) => child.on('exit', done));
  clearTimeout(timer);
  const line = text.split('\n').find((row) => row.startsWith('FLJSON '));
  if (line) appendFileSync(out, line.slice(7) + '\n');
  else appendFileSync(out, JSON.stringify({ lv: id, error: text.trim().split('\n').slice(-3).join(' | ').slice(0, 300), code }) + '\n');
  console.log(id, line ? 'ok' : 'FAILED ' + code);
}
process.exit(0);
