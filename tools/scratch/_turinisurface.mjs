// _turinisurface.mjs - what lies on Turini's road line at an event's start, per season and weather (the game's own
// weather plan + cover field start: startWeather + resetCoverField), and its grip: shares of each surface on the
// whole road and on the >15 % stretches, over 30 seeds. node tools/scratch/_turinisurface.mjs
import * as K from './turini/climblib.mjs';
import { startWeather, WEATHER } from '../../src/world/weather.ts';
import { resetCoverField, FIELD } from '../../src/world/coverfield.ts';
import { readFileSync, writeFileSync } from 'node:fs';
const L = K.L; K.loadTurini(); const sub = L.LEVEL.subtrack;
const gr = JSON.parse(readFileSync('tools/scratch/turini/grade.json', 'utf8')).game;
const steep = (d) => { const i = Math.min(gr.length - 1, Math.max(0, Math.round((d - 5) / 5))); return gr[i].g > 15; };
const pts = []; for (let d = 0; d < 5970; d += 2) { const p = L.onTrack(sub, d, 0, {}); pts.push({ d, steep: steep(d), p, off: [-1.1, 0, 1.1].map((o) => ({ x: p.x - Math.sin(p.rot) * o, y: p.y + Math.cos(p.rot) * o })) }); }
function tally(sel) { const c = {}; let n = 0, mu = 0; for (const q of pts) { if (sel && !sel(q)) continue; for (const o of q.off) { const s = L.groundAt(o.x, o.y).surface; const id = s.id; c[id] = (c[id] || 0) + 1; n++; mu += s.mu; } } return { c, n, mu: mu / n }; }
const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
const rows = [];
for (const [mode, label] of [['season', 'SEASON (dealt)'], ['snow', 'snow'], ['dry', 'dry'], ['rain', 'rain']]) for (let season = 0; season < 4; season++) {
  const agg = { all: {}, steep: {}, kinds: {}, track: 0, snowLevel: 0, muAll: 0, muSteep: 0 }, N = mode === 'season' ? 30 : 8;
  for (let seed = 1; seed <= N; seed++) {
    K.L.clearWear(); startWeather({ mode, season, seed, snowy: true }); resetCoverField();
    agg.kinds[WEATHER.kind] = (agg.kinds[WEATHER.kind] || 0) + 1; agg.track += WEATHER.trackC / N; agg.snowLevel += FIELD.snow / N;
    const a = tally(null), s = tally((q) => q.steep);
    for (const [id, n] of Object.entries(a.c)) agg.all[id] = (agg.all[id] || 0) + n / a.n / N * 100;
    for (const [id, n] of Object.entries(s.c)) agg.steep[id] = (agg.steep[id] || 0) + n / s.n / N * 100;
    agg.muAll += a.mu / N; agg.muSteep += s.mu / N;
  }
  const r2 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(0)]));
  const row = { mode, season: SEASONS[season], kinds: agg.kinds, trackC: +agg.track.toFixed(1), snowStartLevel: +agg.snowLevel.toFixed(2), allRoad: r2(agg.all), steepRoad: r2(agg.steep), meanSurfMuAll: +agg.muAll.toFixed(2), meanSurfMuSteep: +agg.muSteep.toFixed(2) };
  console.log(JSON.stringify(row)); rows.push(row);
}
writeFileSync('tools/scratch/turini/surface.json', JSON.stringify(rows, null, 1));
