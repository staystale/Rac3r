// _homegather.mjs - collects the home pictures of several shot runs into one folder (a job runs in
// one of the PC's three repo folders, so earlier runs lie in the others): the named run folders are
// looked for in this repo folder and its siblings (repo, repo2, repo3), copied in the order given
// (a later one wins a name). node tools/scratch/_homegather.mjs <out dir> <run folder> [...]
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const [outDir, ...runs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const roots = ['.', '../repo', '../repo2', '../repo3'].map((root) => resolve(root));
for (const run of runs) for (const root of roots) {
  const folder = resolve(root, 'tools/scratch', run);
  if (!existsSync(folder)) continue;
  for (const name of readdirSync(folder).filter((file) => file.endsWith('.png'))) {
    copyFileSync(resolve(folder, name), resolve(outDir, name));
  }
  console.log('gathered', folder);
}
