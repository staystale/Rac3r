// et-tail.mjs - the last N lines of a file (cmd.exe has no tail): node tools/scratch/et-tail.mjs <file> [N=8]
import { readFileSync } from 'node:fs';
const [file, count = '8'] = process.argv.slice(2);
console.log(readFileSync(file, 'utf8').trim().split('\n').slice(-Number(count)).join('\n'));
process.exit(0);
