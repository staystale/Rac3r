// _n82measure.mjs - ?behaviour: each RACER BEHAVIOUR kind against TODAY'S on the AI link's switches,
// paired seeds, one circuit (tools/aifieldcheck.mjs KIND=..): crashes (incidents: off, spin, hit,
// reset), seconds off the road, contact events, order changes, the field's mean lap time.
//   node tools/scratch/_n82measure.mjs <level> <seeds> [kinds] [laps]      (numbers only)
import { spawnSync } from 'node:child_process';

const [level = 'thruston', seedCount = '10', kindArg = '', lapArg = '3'] = process.argv.slice(2);
const kinds = kindArg ? kindArg.split(',') : ['', 'LOCALS', 'AMATEURS', 'AGGRESSIVE', 'DIRTY', 'PROS',
  'HOTHEADS', 'VETERANS', 'MIXED'];
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
for (const kind of kinds) {
  const rows = [];
  for (let seed = 1; seed <= +seedCount; seed++) {
    const run = spawnSync(process.execPath, ['--import', './tools/lib/linkflags.mjs',
      'tools/aifieldcheck.mjs', level, 'hatch-rwd', '2', '5', String(seed), lapArg],
    { env: { ...process.env, LINK: 'ai', KIND: kind === 'TODAYS' ? '' : kind }, encoding: 'utf8', maxBuffer: 1 << 28,
      timeout: 300000 });
    console.log(`  race ${kind || 'TODAYS'} seed ${seed} done (status ${run.status}, ${run.signal ?? 'ok'})`);
    const text = run.stdout || '';
    const head = text.split('\n').find((line) => line.includes('INCIDENTS'));
    if (!head) { console.log(`${kind || 'TODAYS'} seed ${seed}: no result ${run.stderr?.slice(-200)}`);
      continue; }
    const inc = JSON.parse(head.match(/INCIDENTS \d+ (\{.*?\})/)[1]);
    const laps = [...text.matchAll(/laps \d+ \[([^\]]*)\]/g)].flatMap((found) => found[1]
      .split(',').map(Number).filter((lap) => lap > 0)).slice(0);
    rows.push({ crashes: inc.off + inc.spin + inc.hit + inc.reset, off: inc.off, spin: inc.spin,
      hit: inc.hit, reset: inc.reset,
      offS: [...text.matchAll(/\| off ([\d.]+) s/g)].reduce((sum, found) => sum + +found[1], 0),
      events: +head.match(/in (\d+) events/)[1], overtakes: +head.match(/order changes (\d+)/)[1],
      lap: mean(laps) });
  }
  const sd = (key) => { const m = mean(rows.map((row) => row[key]));
    return Math.sqrt(mean(rows.map((row) => (row[key] - m) ** 2))); };
  const one = (key) => mean(rows.map((row) => row[key])).toFixed(1) + '+-' + sd(key).toFixed(1);
  console.log(`${(kind || 'TODAYS').padEnd(10)} n ${rows.length} crashes ${one('crashes')} (off ${one('off')} spin ${one('spin')} hit ${one('hit')} reset ${one('reset')}) | off-road s ${one('offS')} | contacts ${one('events')} | overtakes ${one('overtakes')} | mean lap ${one('lap')} s`);
  console.log('   per seed crashes ' + rows.map((row) => row.crashes).join(' ') + ' | laps '
    + rows.map((row) => row.lap.toFixed(1)).join(' '));
}
