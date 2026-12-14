import { readFileSync, writeFileSync } from 'node:fs';
const f = 'TODO.md'; let s = readFileSync(f, 'utf8');
const re = /(- \[ \] Dakar "sometimes the map shifts[^\n]*?)Asked the owner when it happens\.\n/;
if (!re.test(s)) throw new Error('anchor');
s = s.replace(re, '$1OWNER 12-12: driving normally, thinks it is the detail redraw; asked if one level could be kept (no: full detail all the time was ~11x the tiles zoomed out, passed 11-15; mid all the time is half-resolution zoomed in). MEASURED (worker F, worker/stepswap, desktop dpr 3): a step swap moves NOTHING (features 0-0.4 px, props 0) but 39-52 % of Dakar pixels change (thruston 7-25 %): the same specks at the same places flip bright/dim and the ripples re-segment (row correlation 0.71), because the 17.3 px/m texture lands as alternating 4/3, 3/2, 2/1 px texels per step and the GPU minify filter (glground.ts LINEAR_MIPMAP_LINEAR, scale < 1) differs per step; the cut is one frame. Proposed ?stepfade: first the same filter at every step (cheap; measure how much it removes), then a short GPU cross-fade (~0.1 s, both steps already resident via readyStep) if still visible. Asked.\n');
writeFileSync(f, s);
