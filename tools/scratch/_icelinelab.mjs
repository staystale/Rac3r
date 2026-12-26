// _icelinelab.mjs - the racing line built while weather snow / ice lies, against the dry one, and what
// a later dry race on the same loaded level gets. node tools/scratch/_icelinelab.mjs [level] [ice] [snow]
import { SWITCHES } from './_ovalswitches.mjs';
for (const n of SWITCHES.split(' ')) if (n !== 'tracks') process.env[n.toUpperCase()] = '1';
const L = await import('../../src/lab.ts'), { FIELD, fieldCoverAt } = await import('../../src/world/coverfield.ts'), { addStageLevels } = await import('../../src/stagegen.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts'), { makeCar } = await import('../../src/vehicle.ts');
const [lv = 'stock-car', ice = '0.32', snow = '0'] = process.argv.slice(2); addStageLevels(); L.setLevel(lv); L.clearWear(); const V = L.LEVEL, car = makeCar('yawris-xp90');
const fresh = () => { delete V._line; delete V._branches; delete V._bandLines; return racingLine(V); };
const speeds = (line) => { line.prof = {}; line.wetEpoch = -1; return profileOf(line, car.spec, line); };
const lapS = (line, prof) => prof.reduce((a, v) => a + line.sp / v, 0);
const dry = fresh(), vDry = [...speeds(dry)]; FIELD.ice = +ice; FIELD.snow = +snow; const iced = fresh(), vIced = [...speeds(iced)];
FIELD.ice = FIELD.snow = 0; const later = racingLine(V), vLater = [...speeds(later)];
const n = dry.n, zones = lv === 'stock-car' ? { BR: [41, 135], TR: [134.4, 259.4], TL: [316, 410], BL: [410, 535] } : { lap: [0, 1e9] };
console.log(lv, 'ice', ice, 'snow', snow, '| same line kept for the dry race:', later === iced, '| plan lap s dry', lapS(dry, vDry).toFixed(2), 'iced', lapS(iced, vIced).toFixed(2), 'dry race on the kept line', lapS(later, vLater).toFixed(2));
for (const [k, [a, b]] of Object.entries(zones)) { let far = 0, r0 = 1e9, r1 = 1e9, v0 = 1e9, v1 = 1e9, cov = 0, m = 0, sw = 0, last = 0; for (let i = 0; i < n; i++) { const p = dry.pts[i]; if (p.dist < a || p.dist >= b) continue; const d = iced.pts[i].off - p.off; if (Math.abs(d) > Math.abs(far)) far = d; r0 = Math.min(r0, p.R); r1 = Math.min(r1, iced.pts[i].R); v0 = Math.min(v0, vDry[i]); v1 = Math.min(v1, vLater[i]); m++;
    FIELD.ice = +ice; FIELD.snow = +snow; if (fieldCoverAt(p.x, p.y)) cov++; FIELD.ice = FIELD.snow = 0; const q = iced.pts[(i + 1) % n].off - iced.pts[i].off; if (Math.abs(q) > 0.15 && Math.sign(q) !== last) { sw++; last = Math.sign(q); } }
  console.log('  ' + k, 'moved aside at most', far.toFixed(1), 'm | tightest R', r0.toFixed(0), '->', r1.toFixed(0), 'm | slowest planned on a DRY track', v0.toFixed(1), '->', v1.toFixed(1), 'm/s | dry line under cover', (100 * cov / m).toFixed(0) + '% | changes of side', sw); }
if (process.env.DUMP) for (let i = 0; i < n; i += 2) if (dry.pts[i].dist > 400 && dry.pts[i].dist < 500) console.log(dry.pts[i].dist.toFixed(0), dry.pts[i].off.toFixed(1), iced.pts[i].off.toFixed(1), iced.pts[i].R.toFixed(0));
