// rotarypage.mjs - writes the _listen page of the rotary engine candidates, in the start-sounds page's structure
// (one .opt button per sound, #status).
//   node tools/scratch/rotary/rotarypage.mjs [dir]
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2] ?? 'C:/Users/Admin/Desktop/G/rac3r/_listen/rotary-sounds';
const REF = 'C:/Users/Admin/Desktop/G/rac3r/_listen/start-sounds/index.html';
const opt = (file, what) => [`${file.replace('.wav', '')}: ${what}`, [[file, 'Play']]];
const CARDS = [
  { code: 'A', title: 'ROTARY, TWO-ROTOR ROAD CAR (RX-7 / RX-8): three made',
    what: 'Each clip is 7.4 s in one file: idle, a throttle blip, a rev up, then a high-rev pass (Doppler). '
      + 'Made from the game\'s own engine voice with a rotary\'s firing: one firing per rotor per turn, a lumpy brappy idle that smooths out as the revs climb. '
      + 'Levelled to the engine voice as played. (No free CC0 / public-domain rotary recording could be found, so none are recorded.)',
    ask: 'Which would you pick for the RX-7?', options: [
      opt('made-1-rx7-road.wav', 'MADE: two-rotor road, meaty and brappy at idle, buzzy high rev'),
      opt('made-2-rx7-raspy.wav', 'MADE: two-rotor road, raspy open exhaust, loud bark, very brappy idle'),
      opt('made-3-rx8-smooth.wav', 'MADE: two-rotor road, smooth and high-revving (RX-8 style), little brap')] },
  { code: 'B', title: 'ROTARY, FOUR-ROTOR RACE CAR (787B): three made',
    what: 'Same layout as A: idle, blip, rev up, high-rev pass. Four rotors fire four times a turn, so the pulse rate at 9000 rpm is a scream.',
    ask: 'Which would you pick for the 787B?', options: [
      opt('made-4-787b-scream.wav', 'MADE: four-rotor race, clean high scream'),
      opt('made-5-787b-raw.wav', 'MADE: four-rotor race, raw and harsh, rotor pairs beating, hardest edge'),
      opt('made-6-787b-deep.wav', 'MADE: four-rotor race, deeper and softer, lower idle')] },
];
const ref = readFileSync(REF, 'utf8');
const html = ref.replace(/const CARDS = [\s\S]*?\n\];\n/, 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n')
  .replace('<title>RAC3R engine start-up sounds to test</title>', '<title>RAC3R rotary engine sounds to test</title>');
writeFileSync(DIR + '/index.html', html);
