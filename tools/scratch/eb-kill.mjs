// eb-kill.mjs - ends worker EB's own leftover node jobs on this machine: node processes running eb-shots / eb-mapdiff /
// eb-frames, then any serve.mjs whose parent process is gone (the server such a job started). Prints the pids.
import { execSync } from 'node:child_process';
const rows = execSync('wmic process get ProcessId,ParentProcessId,CommandLine /format:csv', { encoding: 'utf8', maxBuffer: 1e8 })
  .split(/\r?\n/).slice(1).map((line) => line.split(',')).filter((cols) => cols.length >= 4)
  .map((cols) => ({ cmd: cols.slice(1, cols.length - 2).join(','), parent: +cols[cols.length - 2], pid: +cols[cols.length - 1] }));
const alive = new Set(rows.map((row) => row.pid));
const mine = rows.filter((row) => /node/i.test(row.cmd) && /eb-(shots|mapdiff|frames)\.mjs/.test(row.cmd) && row.pid !== process.pid);
const orphans = rows.filter((row) => /serve\.mjs/.test(row.cmd) && !alive.has(row.parent));
for (const row of [...mine, ...orphans]) { try { process.kill(row.pid); console.log('killed', row.pid, row.cmd.slice(0, 90)); } catch (err) { console.log('could not', row.pid, err.message); } }
console.log('mine', mine.length, 'orphan servers', orphans.length);
process.exit(0);
