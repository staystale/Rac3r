// cr-rotarypage.mjs - the _listen page of the IN-GAME rotary voices (one button per sound), in the
// rotary candidates' page structure. node tools/scratch/cr-rotarypage.mjs <dir>
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2];
const REF = 'C:/Users/Admin/Desktop/G/rac3r/_listen/rotary-sounds/index.html';
const opt = (file, what) => [`${file.replace('.wav', '')}: ${what}`, [[file, 'Play']]];
const CARDS = [{ code: 'A', title: 'ROTARY, AS THE GAME PLAYS IT: does it match the A1 you picked?',
  what: 'Each clip is 7.4 s in one file, the same script as the candidates: idle, a throttle blip, '
    + 'a rev up, then a high-rev pass (Doppler). The first two are the game\'s own engine voice '
    + '(the rotary family, rendered through the game\'s sound code); the third is the A1 candidate '
    + 'you picked, for comparison. The 787B has no candidate to compare: it is the same A1 recipe '
    + 'with four rotors.',
  ask: 'Does the in-game RX-7 sound like A1? Does the 787B sound right?', options: [
    opt('ingame-rx7.wav', 'IN-GAME RX-7 (two rotors, 850 to 7500 rpm)'),
    opt('ingame-787b.wav', 'IN-GAME 787B (four rotors, 2500 to 9500 rpm)'),
    opt('candidate-a1-rx7.wav', 'the A1 candidate you picked (made-1-rx7-road), for comparison')] }];
const ref = readFileSync(REF, 'utf8');
const html = ref.replace(/const CARDS = [\s\S]*?\n\];\n/, 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n')
  .replace(/<title>[^<]*<\/title>/, '<title>RAC3R in-game rotary engine sounds to check</title>');
writeFileSync(DIR + '/index.html', html);
