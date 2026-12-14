// missingpage.mjs - writes the _listen page and LIST.txt of the missing-sound candidates, in the
// splash-sfx page's structure (one .opt button per sound, #status).
//   node tools/scratch/sounds/missingpage.mjs [dir]
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2] ?? 'C:/Users/Admin/Desktop/G/rac3r/_listen/missing-sounds';
const REF = 'C:/Users/Admin/Desktop/G/rac3r/_listen/splash-sfx/index.html';
const opt = (file, what) => [`${file.replace('.wav', '')}: ${what}`, [[file, 'Play']]];
const CARDS = [
  { code: 'A', title: 'ENGINE DYING: it just stops, with a pop or two',
    what: 'Built from the game\'s own backfire pops (0.7 x, as the engine voice plays them).',
    ask: 'Which are right?', options: [
      opt('engine-death-1.wav', 'one pop'), opt('engine-death-2.wav', 'two pops'),
      opt('engine-death-3.wav', 'a pop, then the engine winds down and cuts in 0.4 s')] },
  { code: 'B', title: 'LORRY AIR BRAKE: the hiss at a stop',
    what: 'Cut from the game\'s own tyre hisses, at the level the game plays them.',
    ask: 'Which are right?', options: [
      opt('airbrake-1.wav', 'from the puncture hiss, 0.7 s'),
      opt('airbrake-2.wav', 'from the slow puncture, slowed, 0.5 s'),
      opt('airbrake-3.wav', 'from the blow-out, slowed, 0.6 s'),
      opt('airbrake-4.wav', 'NEW: the blow-out hiss at normal speed (not slowed)'),
      opt('airbrake-5.wav', 'NEW: the broadband shh, played once')] },
  { code: 'C', title: 'REVERSE BEEPER: lorries and buses reversing',
    what: 'Synthesised, two beeps each (0.5 s on, 0.5 s off), at the menu tap\'s level.',
    ask: 'Which are right?', options: [
      opt('reverse-beep-1.wav', '1000 Hz, square edge'), opt('reverse-beep-2.wav', '1250 Hz, saw edge'),
      opt('reverse-beep-3.wav', '800 Hz, square edge, lower'),
      opt('reverse-beep-4.wav', 'broadband shh-shh (noise, 1.2-5 kHz)')] },
];
const ref = readFileSync(REF, 'utf8');
const html = ref.replace(/const CARDS = [\s\S]*?\n\];\n/, 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n')
  .replace('<title>RAC3R sounds to test</title>', '<title>RAC3R missing sounds to test</title>');
writeFileSync(DIR + '/index.html', html);
writeFileSync(DIR + '/LIST.txt', `MISSING SOUND CANDIDATES (no game code yet). 22050 Hz mono, one sound per file.
A = engine death: engine-death-1/2 are the game's r2-pops-0/1 at gain 0.7 (the voice's one-shot gain); -3 is r2-pops-0 plus engine/i4-M-on-1 looped, pitch drooping 1 -> 0.55, faded to silence over 0.4 s.
B = lorry air brake: airbrake-1 <- tyreliquid/puncture.wav (from its burst, 0.7 s); -2 <- slowstart.wav (x0.7 speed); -3 <- blowout.wav (x0.8 speed). Each at its LIQUID gain, the hiss part at the hiss trim (audioliquid.ts).
C = reverse beeper (synth): 1000 Hz square, 1250 Hz saw, 800 Hz square, white noise 1.2-5 kHz. Each 0.5 s on, 0.5 s off, 0.5 s on; RMS of the on parts = the menu tap as played (-21.5 dBFS).
`);
