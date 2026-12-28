// _n32read.mjs - read the owner's phone report for ?evenpace: sessions with evenpace=1 in the
// query against sessions without it, by kind of drive. Per group: frames and minutes, frame time
// (median, p95, share over 20 and 25 ms), the GAME step (what the game moved by each frame, from
// the pacer the session used, replayed on its own frame times): share of steps 30 ms or more,
// share jumping over 8 ms from the last, p95 jerk; the time in free mode (the paceMode column
// when the post has it); sim and draw ms; sim steps a frame.
//   node _n32read.mjs <report.jsonl> <file:///.../pacing.ts> [days 3]
import fs from 'node:fs';

const [, , logPath, pacingPath, days = '3'] = process.argv;
const { createFramePacer } = await import(pacingPath);
const size = fs.statSync(logPath).size, take = Math.min(size, 300e6);
const fd = fs.openSync(logPath, 'r'), buf = Buffer.alloc(take);
fs.readSync(fd, buf, 0, take, size - take);
const since = Date.now() - Number(days) * 86400000;
const posts = [];
for (const line of buf.toString('utf8').split('\n').slice(1)) {
  if (!line) continue;
  try {
    const one = JSON.parse(line);
    if (/iPhone/.test(one.userAgent || '') && Array.isArray(one.frames) && one.frames.length >= 100
      && one.level !== 'storyhub' && Date.parse(one.at) >= since) posts.push(one);
  } catch { /* a torn line */ }
}
const kindOf = (post) => {
  const weather = post.weather || {}, wet = weather.rain > 0.05 || ['rain', 'heavy', 'drizzle'].includes(weather.kind);
  const night = weather.dark > 0.3;
  if (post.level !== 'highway') return 'other levels';
  return night && wet ? 'HIGHWAY night rain' : night ? 'highway night dry' : wet ? 'highway day rain' : 'highway day dry';
};
const quant = (list, share) => {
  const sorted = [...list].sort((one, two) => one - two);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] : 0;
};
const groups = new Map();
const bySession = new Map();
for (const post of posts) { if (!bySession.has(post.session)) bySession.set(post.session, []); bySession.get(post.session).push(post); }
for (const list of bySession.values()) {
  list.sort((one, two) => (one.at < two.at ? -1 : 1));
  const isEven = /[?&]evenpace=1/.test(list[0].query || '');
  const pacer = new Map();
  for (const post of list) {
    const key = (isEven ? 'WITH evenpace' : 'without') + ' | ' + kindOf(post);
    const group = groups.get(key) || { sessions: new Set(), frames: 0, ms: 0, dts: [], steps: [], jerks: [], free: 0, freeKnown: 0,
      sim: 0, draw: 0, stepsFrame: 0 };
    groups.set(key, group);
    group.sessions.add(post.session);
    const fields = (post.stat && post.stat.fields) || [];
    const paceAt = fields.indexOf('paceMode'), simAt = fields.indexOf('simStepMs');
    if (!pacer.has(post.session)) pacer.set(post.session, { make: createFramePacer(isEven), now: 1000, last: 1000 });
    const state = pacer.get(post.session);
    let previous = null;
    for (const row of post.frames) {
      if (row[9] === 1 || row[0] <= 0) { previous = null; continue; }
      state.now += row[0];
      const step = state.make.step(state.now, state.last);
      state.last = state.now;
      group.frames++; group.ms += row[0]; group.dts.push(row[0]); group.steps.push(step);
      if (previous !== null) group.jerks.push(Math.abs(step - previous));
      previous = step;
      group.sim += simAt >= 0 ? row[13 + simAt] : row[1]; group.draw += row[2]; group.stepsFrame += row[3];
      if (paceAt >= 0) { group.freeKnown++; if (row[13 + paceAt] === 1) group.free++; }
    }
  }
}
console.log(`phone report: ${posts.length} posts of the last ${days} days; "with" = the session's first post has evenpace=1 in its query`);
console.log('group'.padEnd(44) + ' sessions  minutes  | frame ms med/p95 | >20ms  >25ms | game step: >=30ms  jump>8ms  jerk p95 | free mode | sim ms  draw ms  steps/frame');
for (const [key, g] of [...groups].sort()) {
  if (g.frames < 600) continue;
  const n = g.frames, over = (limit) => (100 * g.dts.filter((one) => one > limit).length / n).toFixed(1) + '%';
  const jump = (100 * g.jerks.filter((one) => one > 8).length / n).toFixed(1) + '%';
  const doubled = (100 * g.steps.filter((one) => one >= 30).length / n).toFixed(2) + '%';
  console.log(key.padEnd(44), String(g.sessions.size).padStart(5), (g.ms / 60000).toFixed(1).padStart(8), ' |',
    `${quant(g.dts, .5)}/${quant(g.dts, .95)}`.padStart(10), '      |', over(20).padStart(6), over(25).padStart(6), '|',
    doubled.padStart(15), jump.padStart(9), quant(g.jerks, .95).toFixed(1).padStart(8), ' |',
    (g.freeKnown ? (100 * g.free / g.freeKnown).toFixed(0) + '%' : 'n/a').padStart(8), '|',
    (g.sim / n).toFixed(2).padStart(6), (g.draw / n).toFixed(2).padStart(8), (g.stepsFrame / n).toFixed(2).padStart(10));
}
