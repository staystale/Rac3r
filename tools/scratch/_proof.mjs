// the PC's reference-vs-branch proof in one process: saves a tool's reference on <base>, then runs
// it on <sha>. node tools/scratch/_proof.mjs <base> <sha> <tool> [tool args...]
import { execSync } from 'node:child_process';
const [base, sha, tool, ...rest] = process.argv.slice(2);
// (a save run compares with the folder's old reference first and may exit 1: it still saves)
const run = (cmd) => {
  try { execSync(cmd, { stdio: 'inherit' }); } catch (error) { console.log('exit', error.status); }
};
run(`git -c advice.detachedHead=false checkout -q -f ${base}`);
run(`node tools/${tool}.mjs save ${rest.join(' ')}`);
run(`git -c advice.detachedHead=false checkout -q -f ${sha}`);
run(`node tools/${tool}.mjs ${rest.join(' ')}`);
