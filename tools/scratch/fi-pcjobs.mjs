// fi-pcjobs.mjs - runs worker FI's browser jobs one after the other on the PC (one slot):
// node tools/scratch/fi-pcjobs.mjs pics | proof | all   (pictures come back as "PNG name data" lines,
// decoded by tools/scratch/fh-unpack.mjs)
import { execFile } from 'node:child_process';
const mode = process.argv[2] || 'all';
const run = (label, args, env = {}) => new Promise((done) => {
  console.log('=== ' + label);
  execFile('node', args, { maxBuffer: 1e9, env: { ...process.env, B64: '1', ...env } },
    (err, out, errOut) => {
      console.log(out + (err ? '\nERR ' + String(errOut).slice(0, 800) : ''));
      done();
    });
});
const proof = 'tools/scratch/fi-proof.mjs';
if (mode === 'pics' || mode === 'all') {
  await run('layout', ['tools/scratch/fi-layout.mjs']);
  for (const size of ['844x390', '390x844']) {
    await run('starts ' + size, [proof, 'out', size], { FI_MODE: 'starts' });
  }
}
if (mode === 'proof' || mode === 'all') {
  await run('zebra slow, seed 1', [proof, 'out'], { FI_MODE: 'zebra', FI_SEED: '1' });
  await run('zebra slow, seed 2', [proof, 'out'], { FI_MODE: 'zebra', FI_SEED: '2' });
  await run('zebra and roundabouts quick (9 m/s), seed 1', [proof, 'out'],
    { FI_MODE: 'zebra', FI_SEED: '1', FI_ZEBRA: '9', FI_ROUND: '9' });
  await run('over the limit', [proof, 'out'], { FI_MODE: 'speed' });
  await run('audio, cards on, seed 1', [proof, 'out'], { FI_MODE: 'audio', FI_RULES: '1', FI_SEED: '1' });
  await run('audio, cards on, seed 2', [proof, 'out'], { FI_MODE: 'audio', FI_RULES: '1', FI_SEED: '2' });
}
process.exit(0);
