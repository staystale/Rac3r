// enginelevelclips.mjs - the LISTENING PAGE of ?enginelevel (HEY-CLAUDE: one button per sound):
// six cars' engines, a 3 s rev sweep each, rendered through the game's own voice BEFORE (the
// plain link) and AFTER (?enginelevel=1), mixed down to one wav each, and an index.html in the
// _listen page's look. On the PC: node tools/enginelevelclips.mjs render > log; on the laptop:
// node tools/enginelevelclips.mjs page <log> <out folder> <template index.html>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { runRender } from './lib/enginelevelrender.mjs';

const CARS = [['fyat-500f', 'A', 'The Nova (fyat-500f), the quietest today'],
  ['novice-gte', 'B', 'novice-gte'], ['naffcar', 'C', 'A V8: the naffcar'],
  ['transfit-van', 'D', 'A diesel: the transfit-van'], ['hatch-fwd', 'E', 'An i4 hatch: hatch-fwd'],
  ['volvoh-c30rx', 'F', 'The five: volvoh-c30rx']];

/**
 * A 16-bit mono wav.
 * @param {string} base64 the samples
 * @param {number} rate Hz
 * @returns {Buffer} the file
 */
function wavOf(base64, rate) {
  const pcm = Buffer.from(base64, 'base64'), head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([head, pcm]);
}

const mode = process.argv[2];
if (mode === 'render') {
  // on the PC (the browser): prints one line a clip, "CLIP name base64-of-the-wav"
  const ids = CARS.map((car) => car[0]);
  const before = await runRender({ kind: 'clip', ids }, false);
  const after = await runRender({ kind: 'clip', ids }, true);
  for (const id of ids) {
    console.log('CLIP', id + '-1-before.wav', wavOf(before[id].base64, before[id].rate)
      .toString('base64'));
    console.log('CLIP', id + '-2-after.wav', wavOf(after[id].base64, after[id].rate)
      .toString('base64'));
  }
} else {
  // on the laptop: the log of the render -> the wavs and the page in outDir
  const [log, outDir, template] = process.argv.slice(3);
  mkdirSync(outDir + '/engine', { recursive: true });
  for (const line of readFileSync(log, 'utf8').split('\n')) {
    const parts = line.trim().split(' ');
    if (parts[0] === 'CLIP') writeFileSync(outDir + '/engine/' + parts[1], Buffer.from(parts[2], 'base64'));
  }
  const cards = CARS.map(([id, code, title]) => ({ code, title,
    what: 'A 3 s rev sweep, idle to near the redline, throttle flat.',
    ask: 'Is AFTER about as loud as the others, with no dip?',
    options: [['Before', [['engine/' + id + '-1-before.wav', 'Play']]],
      ['After', [['engine/' + id + '-2-after.wav', 'Play']]]] }));
  const html = readFileSync(template, 'utf8')
    .replace(/const CARDS = \[[\s\S]*?\n\];/, 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';')
    .replace('<title>RAC3R sounds to test</title>', '<title>Engine loudness: before and after</title>')
    .replace('<h1>Sounds to test</h1>', '<h1>Engine loudness: before and after</h1>');
  writeFileSync(outDir + '/index.html', html);
  console.log('wrote', cards.length, 'cards to', outDir);
}
process.exit(0);
