// _n50why.mjs - what stands on, in or beside each Carstle gravel trap, which bends lose a trap to a
// rail, and how much of each trap lies by a kerb (?carstle).
// STORY=1 STORYHUB=1 HOMEBUY=1 CARSTLE=1 FLYFIELDS=1 FLYLIVE=1 node tools/scratch/_n50why.mjs [a b c]
import * as L from '../../src/lab.ts';
import { TRACKS, TRACK_KEYS, trackLine, carstleTrackScene } from '../../src/world/levels/homes/carstletracks.ts';
import { bendsOf } from '../../src/world/levels/homes/carstledress.ts';
import { railsFor, trapsFor } from '../../src/world/levels/homes/carstlerunoff.ts';
import { castle } from '../../src/world/levels/homes/carstle.ts';
import { crossingsOf } from '../../src/world/levels/homes/carstlemoat.ts';
import { nearTrap } from '../../src/world/venueedge.ts';

const KEYS = process.argv.length > 2 ? process.argv.slice(2) : TRACK_KEYS;
for (const key of KEYS) {
  const layout = TRACKS[key], line = trackLine(layout.points), scene = carstleTrackScene(layout);
  const stone = castle(layout.gaps, true).filter((p) => ['keep', 'roundtower', 'stonewall'].includes(p.kind));
  const crossings = crossingsOf(line);
  const { railed } = railsFor(line, 2, stone, crossings);
  const bends = bendsOf(line, 2);
  const noRail = trapsFor(line, 2, [railed[0].map(() => false), railed[1].map(() => false)], stone, crossings);
  const traps = scene.zones().filter((z) => z.surface.id === 'gravel' && z.poly);
  console.log(`track ${key}: traps ${traps.length}, without the rail test ${noRail.length}`);
  bends.forEach((b, n) => {
    const side = b.turn > 0 ? 1 : 0;
    let r = 0; for (let i = b.start; i <= b.end; i++) if (railed[side][i % line.length]) r++;
    console.log(`  bend ${n} outside railed at ${r}/${b.end - b.start + 1} points`);
  });
  const dress = scene.track.dress, lampOk = scene.track.lampOk;
  const things = [...dress.cones.map((o) => ['cone ' + o.kind, o]), ...dress.boards.map((o) => ['board ' + o.label, o]),
    ...scene.props().filter((o) => !['castle', 'water'].includes(o.kind)).map((o) => [o.kind, o]),
    ...(scene.lamps ? scene.lamps().map((o) => ['lamp', o]) : [])];
  traps.forEach((z, n) => {
    const on = things.filter(([, o]) => nearTrap([z], o.x, o.y, 0.8)).map(([k, o]) => `${k}@${o.x.toFixed(0)},${o.y.toFixed(0)}`);
    const rails = scene.barriers().filter((b) => b.pts.some(([x, y]) => nearTrap([z], x, y, 0.5))).map((b) => b.kind);
    // the share of the trap's inner-edge vertices that lie by a kerb on its side
    let kerbed = 0;
    const chord = [0]; line.forEach(([x, y], i) => { const [nx, ny] = line[(i + 1) % line.length]; chord.push(chord[i] + Math.hypot(nx - x, ny - y)); });
    for (const [x, y] of z.poly) {
      let best = 0, gap = Infinity; line.forEach(([lx, ly], i) => { const d = Math.hypot(lx - x, ly - y); if (d < gap) [best, gap] = [i, d]; });
      const [ax, ay] = line[best], [bx, by] = line[(best + 1) % line.length];
      const side = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) > 0 ? 'right' : 'left';
      if (gap < 8 && scene.track.dress.kerbs.some((k) => k.side === side && chord[best] >= k.startDist && chord[best] <= k.endDist)) kerbed++;
    }
    console.log(`  trap ${n} (${z.x.toFixed(0)},${z.y.toFixed(0)}) ${z.poly.length} pts: on it ${JSON.stringify(on)} rails ${JSON.stringify(rails)} kerb-side vertices ${kerbed}/${z.poly.length}`);
  });
}
process.exit(0);
