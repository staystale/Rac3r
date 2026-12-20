# Heavy levels - frame-time sweep and profiles (TODO D8)

Measure and report only. No game code changed. Worker FL, branch worker/heavy. Tools: `tools/framecheck.mjs`
(new env flags SPAN_S, FLJSON, VIEW, HW_DRIVE), `tools/scratch/fl-sweep.mjs`, `tools/profile.mjs` (new RACE,
VIEW, SECONDS, HW_DRIVE), `tools/scratch/fl-profall.mjs`, `tools/scratch/fl-profsum.mjs`. Raw output:
`tools/scratch/fl-sweep-result.txt`, `tools/scratch/fl-prof-result.txt`.

## 1. What the owner's phone says (tools/phonereport.mjs over rac3r-phone-report.jsonl, read only)

284 of 287 runs have a 17 ms median frame (iPhone, 60 Hz). Share of frames over 25 ms, summed per level (levels
with more than 1500 frames): estonia 1.31, turini 1.21, castle-cum 1.00, whaanga 0.91, crossovercross 0.84,
dieatona-road 0.76, bowling-alley 0.71, dakar-4 0.65, spikes-peak 0.64, straight-outta 0.62, turini-1 0.60,
dakar-6 0.60, highway 0.34 (60 runs); best 0.1-0.2 (snotterton, suzuka, dongington, killder, thruston).
No level on the phone is worse than about 1.3 % slow frames.

## 2. Method

PC (second machine, headless Edge, NO GPU: canvas and WebGL are software), CDP CPU throttle x4, 844x390, car
track-rwd, 5 AI (the setup's default field), the player driven by the autodriver (the highway by the highway AI
driver, 5 AI, default traffic 0.6), 6 s after the start key (the lights), then 25 s measured. One process per
level. The sweep was measured while the other PC slot was busy (lock FJ seen at its start; I did not re-check
during the run); the profile job's other slot was not checked, so treat it as busy too. One run per level: differences of a few ms between levels are inside the noise.
"gap" = ms between animation frames (steps of 16.7 ms: 50, 66.7, 83.3, 100); "work" = ms the game's own
frame callback takes. The PC at x4 is about 40 ms of work for a race frame against 17 ms frames on the phone:
use the numbers to rank levels and costs, not as phone milliseconds.

## 3. All-levels table (15 levels, worst work median first)

Levels measured: the phone log's worst, the contrast levels (suzuka, thruston), the highway, the Test Centre and
two test grounds. The other ~89 levels were NOT swept (owner direction: targeted sweep).

| level | frames | gap med / p95 / p99 ms | gap>33 % | work med / p95 / p99 / max ms | work>16.7 % | work>33 % | AI moving | km/h | ground tile ms |
|---|---|---|---|---|---|---|---|---|---|
| dieatona-road | 270 | 83.4 / 100.1 / 133.3 | 100 | 44.3 / 60.3 / 92.3 / 257.8 | 97.14 | 96.43 | 5 of 5 | 101 | 6.66 |
| crossovercross | 274 | 83.3 / 100 / 116.6 | 100 | 43.7 / 58.9 / 63.9 / 73 | 100 | 93.07 | 5 of 5 | 94 | 4.36 |
| highway | 282 | 83.3 / 100 / 100.1 | 100 | 40.2 / 48.9 / 54 / 91 | 99.65 | 89.72 | 5 of 5 | 110 | 2.99 |
| suzuka | 278 | 83.3 / 100 / 100.1 | 100 | 40.1 / 54 / 59 / 85.2 | 100 | 93.53 | 5 of 5 | 63 | 8.98 |
| whaanga | 288 | 83.3 / 100.1 / 116.7 | 100 | 39.7 / 61.4 / 72.8 / 83.3 | 100 | 85.07 | 0 of 5 | 76 | 7.41 |
| estonia | 293 | 83.3 / 100.1 / 116.7 | 100 | 39.4 / 69.6 / 77.9 / 92.6 | 100 | 75.43 | 3 of 3 | 51 | 5.09 |
| castle-cum | 278 | 83.3 / 100 / 100.1 | 100 | 39.2 / 50.7 / 58.7 / 92 | 100 | 89.93 | 5 of 5 | 73 | 4.47 |
| turini-1 | 298 | 83.2 / 83.4 / 100 | 100 | 39 / 50.8 / 56.4 / 60.3 | 100 | 83.22 | 5 of 5 | 44 | 6.32 |
| thruston | 288 | 83.3 / 100 / 100.1 | 100 | 38.3 / 52.5 / 60.4 / 71.3 | 100 | 86.11 | 5 of 5 | 85 | 4.63 |
| dakar-6 | 307 | 66.7 / 83.4 / 100 | 100 | 35.9 / 50.1 / 57.9 / 115.4 | 100 | 67.43 | 1 of 5 | 49 | 3.46 |
| testcentre | 312 | 66.7 / 100 / 100.1 | 100 | 33.9 / 50.2 / 60.9 / 76.2 | 99.68 | 55.77 | 0 of 0 | 106 | 3.18 |
| dakar-4 | 322 | 66.7 / 83.4 / 100.1 | 100 | 32.7 / 54 / 67.6 / 95.4 | 100 | 47.2 | 4 of 5 | 76 | 4.88 |
| spikes-peak | 339 | 66.7 / 83.4 / 100 | 100 | 32.4 / 47.7 / 55.6 / 77.1 | 100 | 45.13 | 5 of 5 | 77 | 9.74 |
| lab | 583 | 49.9 / 50.1 / 50.1 | 93.65 | 10 / 13.4 / 14.4 / 17.1 | 0.17 | 0 | 0 of 0 | 0 | 1.94 |
| bowling-alley | 643 | 33.4 / 50 / 50.1 | 94.87 | 9.3 / 12.6 / 14.3 / 16.8 | 0.16 | 0 | 0 of 0 | 0 | 1.54 |

Notes on the table:
- lab and bowling-alley: autodrive has no racing line there (error in the log: "reading 'pts'"), 0 AI, car
  standing: they measure an idle test ground (10 ms work), not a race. Not comparable with the rest.
- whaanga: 0 of 5 AI moving at the end; dakar-6 1 of 5; estonia 3 of 5; dakar-4 4 of 5 (staggered stage
  starts or cars held back). A level with fewer moving AI costs less (dakar-4, spikes-peak, dakar-6 are the
  cheapest races at 32-36 ms). dieatona-road had one 258 ms frame (a hitch).
- Every race level has gap > 33 ms for 100 % of frames and work > 16.7 ms for 97-100 %: at x4 on this PC
  every race level is "heavy". The spread between levels is 32-44 ms of work (a 36 % span), a field of 5 AI
  costs about 22-34 ms more than the empty test ground. There is NO outlier level in this sweep.

## 4. Profiles (CDP sampling, 15 s, 200 us interval, RACE=1, 5 AI, x4; % of busy time)

| level | (program) | native | world | render | ai | sim | GC |
|---|---|---|---|---|---|---|---|
| dieatona-road | 51.7 | 15.6 | 10.3 | 10.0 | 3.7 | 2.1 | 0.1 |
| crossovercross | 53.1 | 15.0 | 9.1 | 7.5 | 3.9 | 4.5 | 0.2 |
| highway | 40.8 | 15.2 | 12.8 | 9.8 | 8.1 | 4.1 | - |
| suzuka | 49.2 | 13.8 | 14.1 | 7.6 | 3.9 | 5.0 | - |
| thruston (contrast) | 56.2 | 12.7 | 8.3 | 6.8 | 4.2 | 4.9 | - |
| dieatona-road 390x844 | 40.6 | 28.8 | 11.0 | 10.6 | 2.9 | 1.3 | - |

(Area = self time by the function's file; "world" = src/world; "program" = the browser's own work outside JS,
"native" = built-in calls such as drawImage.) Audio is 1.2-1.5 %, hud about 1.9 %, GC 0.1-0.2 %: neither is a
cost. Inclusive: loop 44-50 % of busy (the rest is the browser), of which renderFrame 24-31 %, the sim steps
12-20 % (stepAI 8-14 %).

Caveats on the profiles:
- 40-56 % of the time is "(program)", the browser's own raster / composite / GL work. On this PC it is
  software (no GPU), so it says nothing about the phone's GPU. It cannot be split by this tool; it needs a
  Chrome trace on a GPU machine or the phone.
- The highway and the 390x844 profiles include level-load work (highway: loading.ts prerollSlice 15.5 %;
  390x844: readyFlyIn / glground textureOf 13 %, texImage2D 12.9 %): they are not clean steady state.
- One profile per level, other slot busy.

## 5. Top costs, what they grow with, fix kind, backed gain

Gain = the function's share of busy time in the profile; ms at the level's work median. An upper bound until
the fix is built and A/B measured; nothing here was built or tested.

| cost | share | grows with | fix kind | gain bound |
|---|---|---|---|---|
| drawImage in drawSharpCarLayers / drawSharpCar (render/screen.ts) | drawImage 6.4-10.2 % self, drawSharpCarLayers 9.3-11.8 % inclusive | cars on screen x layers per car | fewer draws: one composed sprite per car and angle, cull off screen | up to about 4-5 ms of 40 ms |
| stepAI / stepAICar (game/ai.ts) incl. drive (ai/reaction.ts 7.2 % highway) | 8.2-13.7 % inclusive | AI count (not varied here) | cheaper path: decide at a lower rate than the 120 Hz step, sleep far cars | up to 3-6 ms |
| querySubtrackInto (world/tyrewall.ts:180), called per ground tile from render/glfield.ts edgeOf and render/roadheight.ts | 4.8 % crossovercross, 3.1 % dieatona-road, 1.8 % highway, under 0.5 % elsewhere | ground tiles painted x subtrack segments | spatial index or per-tile cache | up to about 1.5-2 ms on those two levels |
| reachfield.ts (stamp + anon, suzuka) | about 4.4 % of the 19 s sample, about 0.8 s once | barriers + solids x 2 m grid cells | build at load, not on the first car (a start hitch, not steady state) | removes a one-off hitch of about 0.8 s |
| GPU ground paint (render.ts beginGpuGround, updateGpuShade) | 6-7 % inclusive | tiles repainted | fewer repaints | not judgeable: software GL on this PC |
| texture upload on load (glground textureOf/preload, texImage2D) | 13 % of the 390x844 profile | level size, screen size | spread over frames at load | load only |

Not a cost in any profile: audio, GC, HUD text (hud about 2 %).

## 6. Open

- The PC at x4 shows every race level about 2x too slow while the phone shows none, so which part of this
  matters on the phone is an owner question (a phone trace with `?report=1` per level would tell).
- Repeat with the other PC slot idle, and with AI count 0 / 5 / 10 on one level, to say what grows with the
  AI count (not done).
