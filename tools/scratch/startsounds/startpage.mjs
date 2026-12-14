// startpage.mjs - writes the _listen page of the engine start-up candidates, in the missing-sounds page's structure
// (one .opt button per sound, #status; the structure comes from the splash-sfx page).
//   node tools/scratch/startsounds/startpage.mjs [dir]
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2] ?? 'C:/Users/Admin/Desktop/G/rac3r/_listen/start-sounds';
const REF = 'C:/Users/Admin/Desktop/G/rac3r/_listen/splash-sfx/index.html';
const opt = (file, what) => [`${file.replace('.wav', '')}: ${what}`, [[file, 'Play']]];
const CARDS = [
  { code: 'A', title: 'ENGINE START-UP: five real recordings (downloaded, free licence)',
    what: 'Real cars, cut to the crank and the catch, about 1-2 s, levelled to the engine voice as the game plays it. '
      + 'For a car waking up: petrol station, waiting police car, Test Centre bay.',
    ask: 'Which would you pick?', options: [
      opt('dl-1-small-petrol.wav', 'DOWNLOADED: small petrol car (Citroen Saxo 1.1), quick crank and catch. BigSoundBank, Joseph Sardin, CC0'),
      opt('dl-2-old-car-long-crank.wav', 'DOWNLOADED: old car, long crank before it catches (Peugeot 106, hard start). BigSoundBank, Joseph Sardin, CC0'),
      opt('dl-3-diesel-van.wav', 'DOWNLOADED: diesel van (Kia Carnival 2.9 diesel), heavy crank and catch. BigSoundBank, Joseph Sardin, CC0'),
      opt('dl-4-quick-modern.wav', 'DOWNLOADED: quick modern start, 1 s. OpenGameArt, looneybits, CC0'),
      opt('dl-5-family-car.wav', 'DOWNLOADED: an everyday car, key turned and it fires. PDSounds via Wikimedia Commons, stephan, public domain')] },
  { code: 'B', title: 'ENGINE START-UP: five made (the game\'s own idle loops + a synthesised starter motor)',
    what: 'A starter whir with the cranking rhythm, then the game\'s own engine idle loop catching. Same level as the downloaded ones.',
    ask: 'Which would you pick?', options: [
      opt('made-1-quick-catch.wav', 'MADE: four-cylinder, quick catch after a short crank'),
      opt('made-2-long-crank.wav', 'MADE: four-cylinder, long slow crank, then it catches'),
      opt('made-3-diesel-clatter.wav', 'MADE: diesel, slow heavy crank, catches with a clatter'),
      opt('made-4-cold-stumble.wav', 'MADE: cold start, two false fires and a stumble, then it holds'),
      opt('made-5-big-v8.wav', 'MADE: big V8, heavy crank, catches with a rev blip')] },
];
const ref = readFileSync(REF, 'utf8');
const html = ref.replace(/const CARDS = [\s\S]*?\n\];\n/, 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n')
  .replace('<title>RAC3R sounds to test</title>', '<title>RAC3R engine start-up sounds to test</title>');
writeFileSync(DIR + '/index.html', html);
