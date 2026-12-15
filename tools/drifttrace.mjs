// drifttrace.mjs - the owner's DRIFT RUN TRACES (?driftrec, game/driftrec.ts): lists the "trace"
// posts in the phone report log and writes a chosen one out as JSON, for the AI that learns from the
// owner (drift round 6). READS the log only; it never writes it.
//   node tools/drifttrace.mjs [--log FILE]                  list the traces (number, date, level, car ...)
//   node tools/drifttrace.mjs [--log FILE] --get N --out F  write trace N (the list's number) to F
//   node tools/drifttrace.mjs [--log FILE] --get N          the same, to the screen
// --log defaults to the owner's log (GamesStudio/tools/logs/rac3r-phone-report.jsonl). The written
// JSON is { at, session, query, car, trace } where trace has the header (v, level, car, name,
// levels, run, end, points, split, lapM, durS, dtS), cols (the sample columns) and rows (samples).
import { readFile, writeFile } from 'node:fs/promises';

const DEFAULT_LOG = 'C:/Users/Admin/Desktop/G/GamesStudio/tools/logs/rac3r-phone-report.jsonl';
const args = process.argv.slice(2);
const flag = (name) => { const at = args.indexOf(name); return at < 0 ? null : args[at + 1] ?? ''; };
const logFile = flag('--log') || DEFAULT_LOG;
const wanted = flag('--get'), outFile = flag('--out');

/** @returns the trace posts of the log, oldest first (a bad line is skipped) */
async function traces() {
  const found = [];
  for (const line of (await readFile(logFile, 'utf8')).split('\n')) {
    if (!line.includes('"kind":"trace"')) continue;
    try {
      const post = JSON.parse(line);
      if (post.kind === 'trace' && post.trace) found.push({ ...post, bytes: line.length });
    } catch { /* a half-written line */ }
  }
  return found;
}

const all = await traces();
if (wanted === null) {
  console.log(`${all.length} trace post(s) in ${logFile}`);
  console.log('  #  date (UTC)           level            car              run  points  split (line/angle/style/-deduct)  ended     rows  KB');
  all.forEach((post, index) => {
    const trace = post.trace, split = trace.split;
    console.log([String(index + 1).padStart(3), String(post.at).slice(0, 19).replace('T', ' '),
      String(trace.level).padEnd(16), String(trace.car).padEnd(16), String(trace.run).padStart(3),
      String(trace.points).padStart(6),
      (split ? `${split.line}/${split.angle}/${split.style}/-${split.deduct}` : '-').padEnd(33),
      String(trace.end).padEnd(9), String(trace.rows.length).padStart(5),
      (post.bytes / 1024).toFixed(0).padStart(4)].join('  '));
  });
} else {
  const post = all[Number(wanted) - 1];
  if (!post) {
    console.error(`no trace number ${wanted} (the log has ${all.length})`);
    process.exit(1);
  }
  const json = JSON.stringify({ at: post.at, session: post.session, query: post.query,
    car: post.run?.car ?? null, trace: post.trace });
  if (outFile) {
    await writeFile(outFile, json);
    console.log(`wrote trace ${wanted} (${post.trace.rows.length} samples) to ${outFile}`);
  } else console.log(json);
}
