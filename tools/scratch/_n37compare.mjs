// _n37compare.mjs - the owner's laps against our AI, from the two json files the PC tools write
// (_n37owner.mjs, _n37ai.mjs). Text only; no game code.
//   node _n37compare.mjs <owner json> <ai json> [table|corners|habits] [context filter]
import fs from 'node:fs';

const [ownerFile, aiFile, part = 'table', filter = ''] = process.argv.slice(2);
const owner = JSON.parse(fs.readFileSync(ownerFile, 'utf8')), ai = JSON.parse(fs.readFileSync(aiFile, 'utf8'));
const keyOf = (row) => [row.level, row.car, row.build, JSON.stringify(row.levels), row.tyre.id,
  row.weather.kind, row.aids.abs, row.aids.tcs].join('|');
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const fx = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '-');
const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];

/** The owner's laps of one context: flying ones, with the best. */
function ownerOf(context) {
  const laps = owner.filter((row) => keyOf(row) === context.key);
  const flying = laps.filter((row) => row.flying);
  return { laps, flying, best: [...laps].sort((a, b) => a.time - b.time)[0],
    bestFlying: [...flying].sort((a, b) => a.time - b.time)[0] };
}

if (part === 'table') {
  console.log('CLEAN AIR PACE: the owner\'s car, build, levels, tyre (wear, heat), weather, aids; our AI alone at each rank\'s '
    + 'dials, flying laps (median of 3), against his best flying lap and the median of his flying laps. Difficulty 2.');
  console.log('track / car / weather'.padEnd(46) + ' his best  his med  | ' + RANKS.map((r) => r.padStart(8)).join('') + ' | EXPERT vs his best');
  for (const context of ai) {
    if (filter && !context.key.includes(filter)) continue;
    const { laps, flying, bestFlying } = ownerOf(context);
    const best = bestFlying ? bestFlying.time : NaN, med = median(flying.map((l) => l.time));
    const ranks = RANKS.map((name) => { const one = context.ranks.find((r) => r.rank === name);
      return one && one.times.length ? median(one.times) : NaN; });
    const label = `${context.level} ${context.car}${context.build ? ':' + context.build.split(':')[1] : ''} ${context.weather} (${context.tyre})`;
    console.log(label.slice(0, 45).padEnd(46) + fx(best).padStart(8) + fx(med).padStart(8) + '  | '
      + ranks.map((one) => fx(one).padStart(8)).join('') + ' | ' + (Number.isFinite(best) ? fx(100 * (ranks[5] - best) / best, 1) + ' %' : '-')
      + `   (his flying laps ${flying.length}, all ${laps.length}; ai spread EXPERT ${fx(Math.min(...context.ranks[5].times))}-${fx(Math.max(...context.ranks[5].times))})`);
  }
}

// ---------------------------------------------------------------------------- per corner
/** The units of a lap: each corner with the straight after it, from 40 m before the corner. */
function unitsOf(corners, total) {
  const out = [];
  for (let i = 0; i < corners.length; i++) {
    const c = corners[i], next = corners[i + 1];
    out.push({ ...c, from0: Math.max(0, c.from - 40), to0: next ? Math.max(0, next.from - 40) : Math.floor(total) });
  }
  return out;
}
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** What a profile did in a corner's unit. */
function cornerStats(p, c) {
  const at = (m) => Math.max(0, Math.min(p.n - 1, Math.round(m)));
  let vmin = Infinity, vminAt = c.apex;
  for (let m = c.from; m <= c.to + 10; m++) if (p.v[at(m)] < vmin) { vmin = p.v[at(m)]; vminAt = m; }
  // the brake: the first metre in the 220 m before the apex with the brake over 0.3 that is held to the corner
  let brakeAt = null;
  for (let m = c.apex - 220; m < c.apex; m++) if (p.brk[at(m)] > 0.3) { brakeAt = m; break; }
  let full = 0, count = 0;
  for (let m = c.apex; m <= c.to0Next; m++) { count++; if (p.thr[at(m)] > 0.98) full++; }
  let slide = 0, off = 0, furthest = 0, surfaces = {};
  for (let m = c.from; m <= c.to; m++) {
    if (p.slip[at(m)] > 0.1) slide++;
    if (p.edge[at(m)] > 0) { off++; furthest = Math.max(furthest, p.edge[at(m)]); surfaces[p.surf[at(m)]] = 1; }
  }
  const len = c.to - c.from + 1;
  return { vEntry: p.v[at(c.from)], vMin: vmin, vExit: p.v[at(c.to)], brakeBefore: brakeAt === null ? null : c.from - brakeAt,
    fullShare: count ? full / count : 0, lineAtApex: p.lat[at(c.apex)] * c.dir, slideShare: slide / len,
    offShare: off / len, furthest, surfaces: Object.keys(surfaces), unitTime: p.t[at(c.to0Next)] - p.t[at(c.from0)] };
}

if (part === 'corners' || part === 'habits') {
  for (const context of ai) {
    if (filter && !context.key.includes(filter)) continue;
    const { flying, bestFlying } = ownerOf(context);
    if (!bestFlying) continue;
    const expert = context.ranks.find((r) => r.rank === 'EXPERT');
    if (!expert || !expert.prof) continue;
    const total = bestFlying.total, units = unitsOf(bestFlying.corners, total);
    for (const u of units) u.to0Next = u.to0;
    const label = `${context.level} ${context.car} ${context.weather}`;
    if (part === 'corners') {
      console.log(`\n=== ${label}: his best flying lap ${bestFlying.time} s against our EXPERT median lap ${fx(median(expert.times))} s (${bestFlying.corners.length} corners, ${total.toFixed(0)} m)`);
      const rows = units.map((u) => {
        const o = cornerStats(bestFlying.prof, u), a = cornerStats(expert.prof, u);
        return { u, o, a, gain: a.unitTime - o.unitTime };
      });
      console.log('corner (R m, dir) at m  | unit time his / AI (gain s) | entry v his/AI | min v his/AI | exit v his/AI | brake m before his/AI | full-throttle share his/AI | line at apex m (inside +) his/AI | slide share his/AI | wheels off share his/AI (furthest m)');
      for (const r of rows) {
        const f = (x, y, d = 1) => `${fx(x, d)}/${fx(y, d)}`;
        console.log(`#${r.u.n} (R${r.u.minR}, ${r.u.dir > 0 ? 'L' : 'R'}) ${String(Math.round(r.u.apex)).padStart(4)} | ${f(r.o.unitTime, r.a.unitTime)} (${r.gain >= 0 ? '+' : ''}${fx(r.gain)}) | ${f(r.o.vEntry * 3.6, r.a.vEntry * 3.6, 0)} | ${f(r.o.vMin * 3.6, r.a.vMin * 3.6, 0)} | ${f(r.o.vExit * 3.6, r.a.vExit * 3.6, 0)} | ${r.o.brakeBefore ?? '-'}/${r.a.brakeBefore ?? '-'} | ${f(100 * r.o.fullShare, 100 * r.a.fullShare, 0)} % | ${f(r.o.lineAtApex, r.a.lineAtApex)} | ${f(100 * r.o.slideShare, 100 * r.a.slideShare, 0)} % | ${f(100 * r.o.offShare, 100 * r.a.offShare, 0)} % (${fx(r.o.furthest)}) ${r.o.surfaces.join(',')}`);
      }
      const byGain = [...rows].sort((a, b) => b.gain - a.gain);
      console.log('  he gains most at: ' + byGain.slice(0, 3).map((r) => `#${r.u.n} ${fx(r.gain)} s`).join(', ')
        + ' | he loses most at: ' + byGain.slice(-3).reverse().map((r) => `#${r.u.n} ${fx(r.gain)} s`).join(', '));
    } else {
      // HABITS: a habit repeats over his laps; a mistake does not
      console.log(`\n=== ${label}: ${flying.length} flying laps of his; per corner, in how many laps he is above our EXPERT line`);
      console.log('corner | laps quicker than AI in the unit | laps with the late brake (>10 m later) | laps with min speed over AI by 5 km/h | laps with a wheel off | his unit time spread (best-worst)');
      for (const u of units) {
        const a = cornerStats(expert.prof, u);
        const stats = flying.map((lap) => cornerStats(lap.prof, u));
        const n = stats.length;
        const quick = stats.filter((s) => s.unitTime < a.unitTime).length;
        const late = stats.filter((s) => s.brakeBefore !== null && a.brakeBefore !== null && s.brakeBefore < a.brakeBefore - 10).length;
        const fast = stats.filter((s) => s.vMin > a.vMin + 5 / 3.6).length;
        const off = stats.filter((s) => s.offShare > 0).length;
        const times = stats.map((s) => s.unitTime);
        console.log(`#${u.n} R${u.minR} ${u.dir > 0 ? 'L' : 'R'} | ${quick}/${n} | ${late}/${n} | ${fast}/${n} | ${off}/${n} | ${fx(Math.min(...times))}-${fx(Math.max(...times))}`);
      }
    }
  }
}

// ---------------------------------------------------------------------------- where the time goes
// phases of every corner: the approach (120 m up to the corner), the corner, the exit (60 m after)
// and the straight (the rest to the next approach), his best flying lap against a rank's median lap
if (part === 'phases') {
  const rankName = process.argv[6] || 'EXPERT';
  console.log(`WHERE THE TIME GOES: his best flying lap against our ${rankName} (positive = he is quicker), s, summed over the lap's corners`);
  console.log('context'.padEnd(44) + 'his lap  AI lap   gap |  approach corner  exit  straight | v at end of the longest straight his/AI km/h (m)');
  for (const context of ai) {
    if (filter && !context.key.includes(filter)) continue;
    const { bestFlying } = ownerOf(context);
    const rank = context.ranks.find((r) => r.rank === rankName);
    if (!bestFlying || !rank || !rank.prof) continue;
    const o = bestFlying.prof, a = rank.prof, total = Math.floor(bestFlying.total);
    const at = (m) => Math.max(0, Math.min(o.n - 1, Math.round(m)));
    const t = (p, from, to) => p.t[at(to)] - p.t[at(from)];
    const sums = { approach: 0, corner: 0, exit: 0, straight: 0 };
    const cs = bestFlying.corners;
    let longest = { len: 0, end: 0 };
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], next = cs[i + 1], nextStart = next ? next.from : total;
      const appr = Math.max(0, c.from - 120);
      sums.approach += t(a, appr, c.from) - t(o, appr, c.from);
      sums.corner += t(a, c.from, c.to) - t(o, c.from, c.to);
      const exitEnd = Math.min(c.to + 60, nextStart);
      sums.exit += t(a, c.to, exitEnd) - t(o, c.to, exitEnd);
      const straightEnd = Math.max(exitEnd, nextStart - 120);
      sums.straight += t(a, exitEnd, straightEnd) - t(o, exitEnd, straightEnd);
      if (straightEnd - exitEnd > longest.len) longest = { len: straightEnd - exitEnd, end: straightEnd };
    }
    const first = cs[0], head = first ? Math.max(0, first.from - 120) : 0;
    sums.straight += t(a, 0, head) - t(o, 0, head);
    const lapAi = a.t[at(total)], lapHis = o.t[at(total)];
    const label = `${context.level} ${context.car} ${context.weather}`.slice(0, 43);
    console.log(label.padEnd(44) + fx(lapHis).padStart(7) + fx(lapAi).padStart(8) + fx(lapAi - lapHis).padStart(7) + ' | '
      + ['approach', 'corner', 'exit', 'straight'].map((k) => fx(sums[k]).padStart(8)).join('') + ' | '
      + `${fx(o.v[at(longest.end)] * 3.6, 0)}/${fx(a.v[at(longest.end)] * 3.6, 0)} (${Math.round(longest.len)})`);
  }
}

// ---------------------------------------------------------------------------- legality
// every stretch where a wheel of his is past the track's edge: where, how far, on what, and for
// how long; and what the game counts: the recorder's clean flag is "no hit and no reset" only
if (part === 'legal') {
  const kinds = (surfs) => [...new Set(surfs)].join('+');
  for (const context of ai) {
    if (filter && !context.key.includes(filter)) continue;
    const { laps, flying } = ownerOf(context);
    console.log(`\n=== ${context.level} ${context.car} ${context.weather}: ${laps.length} laps of his (${flying.length} flying)`);
    for (const lap of [...laps].sort((a, b) => a.time - b.time)) {
      const p = lap.prof, spans = [];
      let open = null;
      for (let m = 0; m < p.n; m++) {
        if (p.edge[m] > 0) {
          if (!open) open = { from: m, to: m, far: 0, surf: [] };
          open.to = m; open.far = Math.max(open.far, p.edge[m]); open.surf.push(p.surf[m]);
        } else if (open && m - open.to > 6) { spans.push(open); open = null; }
      }
      if (open) spans.push(open);
      const long = spans.filter((s) => s.to - s.from >= 5);
      const secs = long.reduce((acc, s) => acc + (p.t[s.to] - p.t[s.from]), 0);
      const grass = long.filter((s) => s.surf.some((x) => /grass|gravel|mud|dirt|sand/.test(x)));
      console.log(`  lap ${lap.time}${lap.flying ? '' : ' (standing)'}: ${long.length} stretches past the edge, ${fx(secs, 1)} s in all, `
        + `${grass.length} on grass or looser; furthest ${fx(Math.max(0, ...long.map((s) => s.far)))} m`);
      console.log('     ' + long.map((s) => `${s.from}-${s.to} m ${fx(s.far, 1)} m out on ${kinds(s.surf)}`).join(' | '));
    }
  }
}

// ---------------------------------------------------------------------------- what a cut gives
// per corner over his laps of a context: the unit's time against how far a wheel went past the edge
if (part === 'cutgain') {
  for (const context of ai) {
    if (filter && !context.key.includes(filter)) continue;
    const { laps } = ownerOf(context);
    if (laps.length < 3) continue;
    const ref = laps[0], units = unitsOf(ref.corners, ref.total);
    for (const u of units) u.to0Next = u.to0;
    console.log(`\n=== ${context.level} ${context.car} ${context.weather}: ${laps.length} laps of his; per corner the unit time against how far out he went`);
    for (const u of units.slice(1)) {
      const rows = laps.map((lap) => { const s = cornerStats(lap.prof, u); return { time: s.unitTime, out: s.furthest, lap: lap.time }; });
      const n = rows.length, mt = sum(rows.map((r) => r.time)) / n, mo = sum(rows.map((r) => r.out)) / n;
      let cov = 0, vo = 0;
      for (const r of rows) { cov += (r.time - mt) * (r.out - mo); vo += (r.out - mo) ** 2; }
      const slope = vo > 0.01 ? cov / vo : NaN;
      console.log(`#${u.n} R${u.minR} | out per lap (m) ${rows.map((r) => fx(r.out, 1)).join(' ')} | unit time ${rows.map((r) => fx(r.time, 2)).join(' ')} | s per metre out ${fx(slope, 2)}`);
    }
  }
}
