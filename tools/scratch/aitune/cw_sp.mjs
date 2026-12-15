// cw_sp.mjs (worker CW): line.sp (the metres the AI's planner takes between two line points) against the real spacing of the points, every level.
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { racingLine } = await import('../../../src/ai/line.ts');
addStageLevels();
const only = process.argv[2] ? process.argv[2].split(',') : null;
for (const lv of L.LEVELS.map((l) => l.id)) {
  if (only && !only.includes(lv)) continue;
  try {
    L.setLevel(lv);
    if (!L.LEVEL.subtrack) continue;
    const line = racingLine(L.LEVEL); let gap = 0;
    for (let i = 0; i < 50; i++) gap += Math.hypot(line.pts[i + 51].x - line.pts[i + 50].x, line.pts[i + 51].y - line.pts[i + 50].y);
    gap /= 50;
    console.log(lv.padEnd(34), 'sp', line.sp.toFixed(2), 'real', gap.toFixed(2), 'ratio', (line.sp / gap).toFixed(2), L.LEVEL.stage ? 'stage' : '', L.LEVEL.subtrack.ghost ? 'ghost' : '', L.LEVEL.subtrack.closed === false ? 'open' : '');
  } catch (e) { console.log(lv, 'ERR', String(e.message).slice(0, 60)); }
}
