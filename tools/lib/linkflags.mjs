// linkflags.mjs - turns on, for a node tool, the switches the owner's links have (linkflags.json), so
// that a test runs the game the owner plays. Every AI or physics comparison starts from this set.
//   LINK=ai node --import ./tools/lib/linkflags.mjs tools/openingsuite.mjs      (LINK=normal)
// (openingsuite's own TRACKS=track:count is also the name of a switch: what is given by hand stays)
// Child processes inherit the switches. A switch given by hand wins: WIDELINE= (empty) is off.
import { readFileSync } from 'node:fs';

const sets = JSON.parse(readFileSync(new URL('./linkflags.json', import.meta.url), 'utf8'));
const link = process.env.LINK;
if (link && !sets[link]) throw new Error(`LINK=${link}: no such set (${Object.keys(sets).join(', ')})`);
for (const name of link ? sets[link] : [])
  if (process.env[name.toUpperCase()] === undefined) process.env[name.toUpperCase()] = '1';
if (link) console.log(`link set ${link}: ${sets[link].length} switches`);
