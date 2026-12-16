// eb-pcinfo.mjs - READ ONLY: lists the node processes on this machine (pid, parent, started, command) and what listens on
// ports 8191 / 8192, then prints (as "PNG name base64") the picture files of the dirs given. Kills nothing.
// node tools/scratch/eb-pcinfo.mjs [dir ...]
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
const run = (cmd) => { try { return execSync(cmd, { encoding: 'utf8', maxBuffer: 1e8 }); } catch (err) { return String(err.stdout || err.message); } };
console.log(run('wmic process where "name=\'node.exe\'" get ProcessId,ParentProcessId,CreationDate,CommandLine /format:csv'));
console.log(run('netstat -ano | findstr "8191 8192"'));
console.log('now', new Date().toISOString());
for (const dir of process.argv.slice(2)) {
  if (!existsSync(dir)) { console.log('nodir', dir); continue; }
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.png'))) console.log('PNG', name, readFileSync(`${dir}/${name}`).toString('base64'));
}
process.exit(0);
