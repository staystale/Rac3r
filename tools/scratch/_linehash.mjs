// _linehash.mjs - a fingerprint of every level's racing line, branches and plan in the dry (no weather
// lying), to compare two checkouts. node tools/scratch/_linehash.mjs [level ...]
import { createHash } from 'node:crypto';
const L = await import('../../src/lab.ts'), { addStageLevels } = await import('../../src/stagegen.ts');
const { racingLine, branchesOf, profileOf, looseBandOf } = await import('../../src/ai/line.ts'), { makeCar } = await import('../../src/vehicle.ts');
addStageLevels(); const ids = process.argv.slice(2), list = ids.length ? ids : L.LEVELS.map((l) => l.id), car = makeCar('yawris-xp90');
for (const id of list) { try { L.setLevel(id); const V = L.LEVEL; if (!V.subtrack || V.endless) continue; L.clearWear(); const hash = createHash('sha1'), t = performance.now(); let ms = 0;
    for (const band of [null, looseBandOf(V, 0.3)]) { const line = racingLine(V, band); ms ||= performance.now() - t; const br = branchesOf(V, line); hash.update(JSON.stringify(line.pts.map((p) => [p.off, p.R, p.mu])));
      hash.update(JSON.stringify([...profileOf(line, car.spec, line)])); for (const k of ['joker', 'pit', 'start']) if (br?.[k]) hash.update(JSON.stringify(br[k].pts.map((p) => [p.x, p.y, p.R]))); if (looseBandOf(V, 0.3) == null) break; }
    console.log(V.id, hash.digest('hex').slice(0, 12), process.env.MS ? ms.toFixed(0) + ' ms' : ''); for (const k of ['_line', '_branches', '_bandLines']) delete V[k]; } catch (e) { console.log(id, 'ERROR', String(e).slice(0, 90)); } }
