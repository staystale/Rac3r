// cm-figs17.mjs - one-shot: appends car batch 17's real figures to tools/lib/realfigures.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const file = 'tools/lib/realfigures.mjs';
const rows = [
  ['renolt-twingo', 'Renault Twingo II RS 133 (2008-12, K4M 1.6 16V, 5MT, FWD); R2 build: 1.6 NA ~135 kW, ~1,030 kg', 200, 8.7,
    'the brief: 98 kW, ~1,050 kg, ~200 km/h, 0-100 ~8.7 s; R2 135 kW / 1,030 kg the brief (EST for a real car); every other figure EST (no page opened)'],
  ['fiester-mk7', 'Ford Fiesta Mk7 1.25 (road) / Fiesta Rally4 (1.0 EcoBoost three, turbo, ~153 kW, ~1,090 kg build)', 168, 12.9,
    'the road car as before; the Rally4 build (car batch 17, ?fiestar4): the brief ~153 kW, ~1,090 kg, FWD, EST for the real car; every other figure EST (no page opened)'],
  ['porch-962c', 'Porsche 962C (1985-94 Group C, 3.0 flat-six twin turbo, 5MT, RWD)', 360, 3.1,
    'the brief: ~530 kW, ~850 kg (the brief\'s, ESTs for the real car); top speed, 0-100 and every other figure EST (no page opened)'],
  ['madza-787b', 'Mazda 787B (1991 Group C, R26B 2.6 four-rotor, 5MT, RWD)', 340, 3.2,
    'the brief: ~515 kW, 830 kg (ESTs for the real car); top speed, 0-100 and every other figure EST (no page opened); no rotary sound: the four-cylinder note'],
  ['ordi-r10', 'Audi R10 TDI (2006-08 LMP1, 5.5 V12 twin-turbo diesel, 6-speed sequential, RWD)', 330, 2.9,
    'the brief: ~480 kW, ~900 kg (ESTs for the real car); top speed, 0-100 and every other figure EST (no page opened)'],
  ['toyoter-tundratt', 'Toyota Tundra trophy truck (open class, spaceframe, RWD)', 220, null,
    'the brief: ~6.5 L V8 ~560 kW, ~2,500 kg (ESTs for the real car); top speed and every other figure EST (no page opened)'],
  ['torro-locko', 'a Monster Jam-spec monster truck with a bull-horn livery (a parody)', 124, 4.1,
    'the brief: 9.5 L supercharged V8 ~1,100 kW, ~4,500 kg (ESTs); top speed and 0-100 EST (as the Bigfut)'],
  ['jondear-8r410', 'John Deere 8R 410 (2020-, 9.0 L PowerTech six, 4WD)', 50, null,
    'the brief: ~300 kW, ~12,000 kg, ~50 km/h (ESTs for the real tractor); every other figure EST (no page opened)'],
  ['folks-idr', 'Volkswagen I.D. R (2018, two motors, 4WD, one reduction)', 270, 2.3,
    'the brief: 500 kW, 1,100 kg, 0-100 ~2.3 s (the maker quotes 2.25); top speed and every other figure EST (no page opened)'],
  ['honder-s800', 'Honda S800 (1966-70, 791 cc DOHC four, 4MT, RWD)', 160, 14,
    'the brief: 51 kW, 770 kg, 0-100 ~14 s, ~160 km/h (ESTs: period figures vary); every other figure EST (no page opened)'],
  ['folks-passatt20', 'Volkswagen Passat B5.5 Variant 2.0 (road) / folkrace build (2.0 NA ~120 kW, ~1,100 kg, FWD)', 204, 10.2,
    'the road car as before; the folkrace build (car batch 17, ?passattfr): the brief ~120 kW, ~1,100 kg, EST for the real car; every other figure EST'],
];
let text = readFileSync(file, 'utf8');
const q = (s) => "'" + s.replace(/'/g, "\\'") + "'";
const add = rows.filter(([id]) => !['fiester-mk7', 'folks-passatt20'].includes(id)).map(([id, real, top, zero, note]) =>
  `  '${id}': { real: ${q(real)}, topKph: ${top},\n    zeroTo100: ${zero}, note: ${q(note)} },\n`).join('');
const i = text.lastIndexOf('};');
text = text.slice(0, i) + add + text.slice(i);
// the two roster cars' race builds: noted on their existing entries
for (const [id, , , , note] of rows.filter(([rid]) => ['fiester-mk7', 'folks-passatt20'].includes(rid))) {
  const at = text.indexOf(`  '${id}': {`);
  if (at < 0) throw new Error('no entry ' + id);
  const end = text.indexOf(' },\n', at);
  text = text.slice(0, end) + ` /* ${note} */` + text.slice(end);
}
writeFileSync(file, text);
console.log('figures added');
