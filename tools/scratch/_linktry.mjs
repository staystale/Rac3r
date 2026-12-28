// _linktry.mjs - a link's switches with a save code, on this build's own server (bundled, as a
// player gets it). TRY=the tester, SAVE=the code file, LINKQ=a=1,b=1, then the steps to tap.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { startServer } from '../lib/browser.mjs';

const server = await startServer();
writeFileSync('_linktry.txt', `${server.url}/?${process.env.LINKQ.replaceAll(',', '&')}`);
const child = spawn(process.execPath, [process.env.TRY, '_linktry.txt', process.env.SAVE,
  ...process.argv.slice(2)], { stdio: 'inherit' });
child.on('exit', (code) => { server.stop(); process.exit(code ?? 1); });
