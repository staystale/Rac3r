// n67-wrap.mjs - wraps over-long comment lines of the given files at 100 (greedy, same prefix)
import { readFileSync, writeFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').split('\n'), out = [];
  for (const line of lines) {
    const hit = /^(\s*(?:\/\/|\*|\/\*\*) ?)(.*)$/.exec(line);
    if (line.length <= 100 || !hit) { out.push(line); continue; }
    const prefix = hit[1].replace('/**', ' *'), words = hit[2].split(' ');
    let cur = hit[1];
    for (const word of words) {
      if ((cur + word).length > 99 && cur.trim().length > prefix.trim().length) { out.push(cur.trimEnd()); cur = prefix + (prefix.endsWith(' ') ? '' : ' '); }
      cur += (cur.endsWith(' ') ? '' : ' ') + word;
    }
    out.push(cur);
  }
  writeFileSync(file, out.join('\n'));
}
