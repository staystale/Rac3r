// _n36walk.mjs: A CAREER WALK, one race after another on the same ladder (a ten-car street/event-style race, fee 10 %
// of the first prize, nothing spent): a STRONG player wins every race (rep +8), a MIDDLING one finishes 5th (rep +3,
// paid if the place is paid). Prints races and game-minutes (a race = its kind's minutes at that rep) when each rep
// mark, each home's deposit (half the price) and full price are first held. The homes: n27-homes' proposed prices.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const P = await im('src/story/payout.ts'), H = await im('src/story/highwayrun.ts');
const minutes = (rep) => H.targetOf({ km: rep < 700 ? 4.5 : 6, traffic: 0.3, road: 'motorway', isNight: false }) / 60 + 1;   // + a minute of menus
const HOMES = [['flat', 500, 9500], ['terrace', 700, 18000], ['semi', 800, 45000], ['detached', 900, 65000], ['mansion', 1000, 165000]];
for (const [who, place, repGain] of [['STRONG', 1, 8], ['MIDDLING', 5, 3]]) {
  let rep = 5, money = 0, races = 0, mins = 0; const hit = {}, mark = (key) => { if (!(key in hit)) hit[key] = races + ' races, ' + Math.round(mins) + ' min'; };
  while (rep < 1400 && races < 20000) {
    const ladder = P.payoutOf(rep, 10).ladder, first = ladder[0];
    money += (place <= ladder.length ? ladder[place - 1] : 0) - Math.round(first * 0.1); races++; mins += minutes(rep); rep += repGain;
    for (const m of [150, 400, 534, 700, 900, 1100, 1350]) if (rep >= m) mark('rep ' + m);
    for (const [name, gate, price] of HOMES) { if (rep >= gate && money >= price / 2) mark(name + ' deposit'); if (rep >= gate && money >= price) mark(name + ' full'); }
  }
  console.log(who, JSON.stringify(hit), 'money at rep 1400', Math.round(money));
}
