# Frame drops - what is in the phone's slow frames (owner 12-20)

Measure and plan only. No game code changed. Worker FM, branch worker/frames. Tool: `tools/phoneslow.mjs`
(new, re-runnable, streams the log line by line). Data: the owner's phone log `rac3r-phone-report.jsonl`
(291 MB, read only; copied to the PC and streamed there; only aggregated numbers are in this file).
Re-run: `node tools/phoneslow.mjs <report.jsonl>` (about 70 s for 291 MB on the PC; options `--since`,
`--start-s`, `--json`).

## 1. The question and the method

The phone's median frame is 17 ms; 0.6-1.3 % of frames on the worst levels are over 25 ms. Those are
spikes. Each RACE frame over 25 ms (the menu frames are left out, and 2 runs capped at 30 fps all through) is
given ONE class, the first that fits in this order. A frame's gap is paid for by the work BEFORE it, so
warm / upload / js look at the frame before; this frame's own work is mostly a result of the gap (the
sim runs catch-up steps for a long gap).

| class | meaning |
|---|---|
| stall | gap 250 ms or more (the app was left, the phone locked) |
| fence | the report's own fence (ui/gpustat.ts, every 60 frames) is in this frame or the one before |
| start | the first 6 s of a stretch of race frames (the load / fly-in) |
| post | the first frame after a report post (every 300 frames) |
| warm | the frame before had texture warm-up of 5 ms or more |
| upload | the frame before uploaded GPU tiles (each upload also builds its mipmaps) |
| js | the frame before had our JS (sim + draw) over 12 ms |
| chain | the frame before was slow too (the second frame of a streak) |
| late | our callback began over 5 ms late (the main thread was busy before it) |
| low | none of those: our JS was low, nothing of ours explains it (browser / GPU / pacing) |

Data: 343 runs, 2,368,961 race frames; 1,964,924 of them (7,066 slow) are in rows with the GPU stats
(11-28 on, all one iPhone, iOS 18, Safari tab). Rows before 11-28 are shorter (no layer times): they are
in the first table as "old" only. "Newest" = 12-12 to 12-16 (1,052,263 frames, 4,507 slow). The log ends
12-16: nothing merged on 12-17 to 12-20 (incl. ?loadall) is in it.

Not reproduced: the D8 report's estonia figure of 1.31 % slow. I get 0.51 % (35,188 frames, 3 runs) for
estonia; turini 1.22 and most other levels match D8.

## 2. What the slow frames are (answer)

- They are SPIKES: 92.7 % of the slow streaks are one frame (93.4 % in the newest weeks); 76 % of slow gaps
  are 26-40 ms (one missed refresh), 15 % 41-70, 6 % 71-150, 2 % 151-249.
- They are spread over the whole race (0.27-0.48 % per time band after the first 3 s), but the first 3 s
  are worst: 1.54 % (1.64 % newest).
- Whole-run spread: the median run (3000+ frames) has 0.28 % slow, the 90th percentile 0.70 %, the 99th
  1.32 %; the 5 worst runs hold 18.7 % of all slow frames.
- Our JS is NOT the reason for most of them. By the JS of the frame before: under 10 ms gives 0.17-0.24 %
  slow (flat), 10-12 ms 0.35 %, 12-16 ms 1.62 %, 16-25 ms 35 %, over 25 ms 100 %.
- The callback is never late (late class 0.0 %: our callback starts on time), so the main thread is not
  blocked before it.

## 3. Results

### 3.1 Classes by cohort (columns: % of the group's slow frames)

CLASSES by cohort
| group | race frames | slow | slow % | stall | fence | start | post | warm | upload | js | chain | late | low |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| old | 404037 | 1839 | 0.46 | 2.8 | 0.0 | 22.7 | 0.2 | 0.1 | 11.1 | 15.0 | 2.1 | 0.0 | 46.1 |
| 11-28..12-04 | 714462 | 2014 | 0.28 | 2.8 | 3.3 | 13.2 | 0.3 | 0.0 | 9.7 | 14.9 | 2.8 | 0.0 | 53.0 |
| 12-05..12-11 | 198199 | 545 | 0.27 | 3.3 | 2.6 | 12.5 | 0.0 | 0.0 | 12.7 | 12.7 | 3.5 | 0.0 | 52.8 |
| 12-12..12-16 (newest) | 1052263 | 4507 | 0.43 | 1.2 | 4.3 | 12.4 | 0.2 | 0.2 | 22.5 | 17.2 | 4.4 | 0.0 | 37.6 |
| ALL with GPU stats (11-28 on) | 1964924 | 7066 | 0.36 | 1.8 | 3.9 | 12.6 | 0.2 | 0.1 | 18.1 | 16.2 | 3.9 | 0.0 | 43.1 |
(class columns: % of that group's slow frames)

### 3.2 Which causes repeat on every level

REPEATS: levels (of 45 listed) where a class is 10 % or more of the level's slow frames, and where it is 5 % or more
- stall: 2 levels at 10 %, 4 at 5 %
- fence: 2 levels at 10 %, 13 at 5 %
- start: 30 levels at 10 %, 43 at 5 %
- post: 0 levels at 10 %, 0 at 5 %
- warm: 0 levels at 10 %, 0 at 5 %
- upload: 20 levels at 10 %, 33 at 5 %
- js: 17 levels at 10 %, 26 at 5 %
- chain: 3 levels at 10 %, 5 at 5 %
- late: 0 levels at 10 %, 0 at 5 %
- low: 44 levels at 10 %, 45 at 5 %

low is on all 45 listed levels; start on 43; upload on 33; js on 26.

### 3.3 The js class per level

JS-CLASS slow frames per level: catch-up after a slow gap / tiles / sim / draw; biggest layer
- turini: 48 frames: 10 / 1 / 37 / 0; still 15, ground 12, hud 9
- whaanga: 200 frames: 11 / 25 / 164 / 0; ground 63, still 49, hud 32
- spikes-peak: 123 frames: 62 / 8 / 4 / 49; ground 74, hud 18, still 16
- knobhill-circuit: 70 frames: 16 / 2 / 1 / 51; cars 65, ground 2, hud 2
- estonia: 54 frames: 31 / 4 / 6 / 13; ground 15, still 15, deck 10
- highway: 426 frames: 112 / 33 / 122 / 159; cars 220, ground 62, hud 44
- mexico: 16 frames: 0 / 0 / 16 / 0; ground 6, hud 5, still 4
- sardinia: 16 frames: 2 / 3 / 11 / 0; still 6, ground 3, deck 2
- snotterton: 20 frames: 8 / 1 / 1 / 10; cars 11, hud 4, ground 2
- croatia: 31 frames: 5 / 0 / 6 / 20; cars 15, still 8, hud 5
- snotterton-100: 17 frames: 13 / 0 / 0 / 4; hud 8, cars 3, deck 2

### 3.4 Classes per level, 11-28 on (levels over 1500 race frames)

CLASSES per level, 11-28 on (levels over 1500 race frames)
| group | race frames | slow | slow % | stall | fence | start | post | warm | upload | js | chain | late | low |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| turini (3 runs) | 46225 | 562 | 1.22 | 0.9 | 3.2 | 6.9 | 0.5 | 0.0 | 71.9 | 8.5 | 0.4 | 0.0 | 7.7 |
| whaanga (2 runs) | 34511 | 314 | 0.91 | 0.0 | 6.4 | 3.8 | 0.0 | 0.3 | 9.6 | 63.7 | 2.2 | 0.0 | 14.0 |
| crossovercross (3 runs) | 7604 | 67 | 0.88 | 1.5 | 0.0 | 19.4 | 0.0 | 0.0 | 7.5 | 3.0 | 1.5 | 0.0 | 67.2 |
| ebisoo (6 runs) | 108313 | 874 | 0.81 | 0.8 | 3.0 | 12.9 | 0.2 | 0.0 | 7.9 | 1.6 | 18.1 | 0.0 | 55.5 |
| bowling-alley (5 runs) | 39399 | 315 | 0.80 | 2.2 | 2.2 | 7.0 | 0.0 | 0.0 | 5.4 | 1.6 | 2.5 | 0.0 | 79.0 |
| dieatona-road (2 runs) | 8948 | 71 | 0.79 | 0.0 | 7.0 | 11.3 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 81.7 |
| dakar-4 (1 runs) | 2915 | 20 | 0.69 | 0.0 | 15.0 | 15.0 | 0.0 | 0.0 | 5.0 | 5.0 | 0.0 | 0.0 | 60.0 |
| spikes-peak (4 runs) | 42328 | 274 | 0.65 | 3.3 | 1.8 | 5.5 | 1.1 | 0.0 | 14.2 | 44.9 | 1.1 | 0.0 | 28.1 |
| sst-lalively (2 runs) | 1592 | 10 | 0.63 | 10.0 | 0.0 | 30.0 | 0.0 | 0.0 | 10.0 | 10.0 | 10.0 | 0.0 | 30.0 |
| dakar-6 (1 runs) | 8728 | 53 | 0.61 | 0.0 | 3.8 | 5.7 | 0.0 | 0.0 | 15.1 | 3.8 | 0.0 | 0.0 | 71.7 |
| turini-1 (1 runs) | 31581 | 189 | 0.60 | 0.0 | 2.6 | 11.6 | 0.0 | 0.0 | 60.3 | 2.1 | 0.5 | 0.0 | 22.8 |
| prescot-free (4 runs) | 21576 | 125 | 0.58 | 0.0 | 3.2 | 20.8 | 0.0 | 0.0 | 3.2 | 0.8 | 0.0 | 0.0 | 72.0 |
| shelsley-squalls (6 runs) | 29594 | 153 | 0.52 | 3.3 | 2.0 | 14.4 | 0.0 | 0.0 | 3.9 | 5.2 | 7.8 | 0.0 | 63.4 |
| knobhill-circuit (3 runs) | 21924 | 112 | 0.51 | 1.8 | 2.7 | 6.3 | 0.0 | 0.0 | 9.8 | 62.5 | 0.9 | 0.0 | 16.1 |
| estonia (3 runs) | 35188 | 179 | 0.51 | 0.0 | 5.0 | 6.7 | 0.0 | 0.0 | 33.0 | 30.2 | 1.1 | 0.0 | 24.0 |
| birdsmess (4 runs) | 6221 | 29 | 0.47 | 0.0 | 0.0 | 20.7 | 0.0 | 0.0 | 3.4 | 3.4 | 0.0 | 0.0 | 72.4 |
| cadwallop (2 runs) | 2595 | 12 | 0.46 | 0.0 | 0.0 | 50.0 | 0.0 | 0.0 | 0.0 | 25.0 | 0.0 | 0.0 | 25.0 |
| oldwobbly (4 runs) | 6191 | 28 | 0.45 | 3.6 | 0.0 | 39.3 | 0.0 | 0.0 | 3.6 | 35.7 | 3.6 | 0.0 | 14.3 |
| moanaco (2 runs) | 6298 | 26 | 0.41 | 3.8 | 0.0 | 23.1 | 0.0 | 0.0 | 7.7 | 0.0 | 0.0 | 0.0 | 65.4 |
| nitrousnook (3 runs) | 22221 | 88 | 0.40 | 0.0 | 0.0 | 5.7 | 0.0 | 0.0 | 2.3 | 0.0 | 0.0 | 0.0 | 92.0 |
| testcentre (7 runs) | 52414 | 196 | 0.37 | 0.5 | 3.1 | 11.7 | 0.5 | 0.0 | 9.2 | 3.6 | 1.5 | 0.0 | 69.9 |
| pembreezyrx (2 runs) | 7782 | 28 | 0.36 | 0.0 | 7.1 | 10.7 | 0.0 | 0.0 | 60.7 | 0.0 | 0.0 | 0.0 | 21.4 |
| ouninpohja (1 runs) | 15987 | 57 | 0.36 | 0.0 | 7.0 | 7.0 | 0.0 | 0.0 | 50.9 | 10.5 | 0.0 | 0.0 | 24.6 |
| croughed (2 runs) | 45632 | 162 | 0.36 | 1.2 | 4.9 | 3.1 | 0.6 | 0.0 | 5.6 | 1.9 | 2.5 | 0.0 | 80.2 |
| dakar-3 (3 runs) | 29530 | 89 | 0.30 | 3.4 | 4.5 | 7.9 | 1.1 | 0.0 | 14.6 | 10.1 | 0.0 | 0.0 | 58.4 |
| condor (1 runs) | 3714 | 11 | 0.30 | 0.0 | 0.0 | 36.4 | 0.0 | 0.0 | 9.1 | 9.1 | 0.0 | 0.0 | 45.5 |
| highway (43 runs) | 510362 | 1507 | 0.30 | 3.0 | 4.8 | 11.3 | 0.2 | 0.5 | 14.0 | 28.3 | 2.3 | 0.0 | 35.7 |
| mexico (1 runs) | 12634 | 37 | 0.29 | 0.0 | 0.0 | 8.1 | 0.0 | 0.0 | 8.1 | 43.2 | 0.0 | 0.0 | 40.5 |
| dakar-2 (1 runs) | 5152 | 15 | 0.29 | 13.3 | 6.7 | 20.0 | 0.0 | 0.0 | 0.0 | 20.0 | 0.0 | 0.0 | 40.0 |
| sardinia (3 runs) | 46507 | 121 | 0.26 | 0.8 | 5.0 | 8.3 | 0.0 | 0.0 | 28.1 | 13.2 | 5.8 | 0.0 | 38.8 |
| thruston (2 runs) | 7552 | 17 | 0.23 | 0.0 | 0.0 | 29.4 | 0.0 | 0.0 | 11.8 | 35.3 | 0.0 | 0.0 | 23.5 |
| corsica (1 runs) | 10924 | 23 | 0.21 | 0.0 | 8.7 | 30.4 | 0.0 | 0.0 | 4.3 | 0.0 | 0.0 | 0.0 | 56.5 |
| snotterton (9 runs) | 131189 | 257 | 0.20 | 2.3 | 4.3 | 10.9 | 0.8 | 0.0 | 14.0 | 7.8 | 3.5 | 0.0 | 56.4 |
| dakar-1 (3 runs) | 44783 | 87 | 0.19 | 0.0 | 5.7 | 6.9 | 1.1 | 0.0 | 26.4 | 12.6 | 0.0 | 0.0 | 47.1 |
| croatia (5 runs) | 122273 | 237 | 0.19 | 1.7 | 4.2 | 11.8 | 0.0 | 0.0 | 12.2 | 13.1 | 1.3 | 0.0 | 55.7 |
| sst-brands-indy (3 runs) | 14495 | 26 | 0.18 | 3.8 | 7.7 | 34.6 | 0.0 | 0.0 | 3.8 | 3.8 | 11.5 | 0.0 | 34.6 |
| stock-car (5 runs) | 21037 | 36 | 0.17 | 5.6 | 5.6 | 16.7 | 0.0 | 0.0 | 8.3 | 11.1 | 2.8 | 0.0 | 50.0 |
| slidden-hill (4 runs) | 13872 | 22 | 0.16 | 0.0 | 9.1 | 31.8 | 0.0 | 0.0 | 4.5 | 9.1 | 0.0 | 0.0 | 45.5 |
| suzuka (6 runs) | 89623 | 135 | 0.15 | 5.2 | 3.0 | 8.9 | 0.0 | 0.7 | 15.6 | 8.1 | 3.0 | 0.0 | 55.6 |
| stage-llanfairsheepdip (2 runs) | 10674 | 16 | 0.15 | 0.0 | 0.0 | 37.5 | 0.0 | 0.0 | 12.5 | 0.0 | 0.0 | 0.0 | 50.0 |
| snotterton-100 (12 runs) | 117350 | 171 | 0.15 | 4.7 | 4.1 | 17.0 | 0.0 | 0.0 | 12.9 | 9.9 | 4.7 | 0.0 | 46.8 |
| stage-col-de-fromage (1 runs) | 11828 | 15 | 0.13 | 0.0 | 26.7 | 13.3 | 0.0 | 0.0 | 6.7 | 0.0 | 0.0 | 0.0 | 53.3 |
| castle-cum (3 runs) | 29645 | 37 | 0.12 | 0.0 | 0.0 | 29.7 | 0.0 | 0.0 | 10.8 | 0.0 | 0.0 | 0.0 | 59.5 |
| dongington (6 runs) | 107465 | 118 | 0.11 | 3.4 | 3.4 | 14.4 | 0.0 | 0.0 | 19.5 | 8.5 | 2.5 | 0.0 | 48.3 |
| killder (1 runs) | 9056 | 8 | 0.09 | 0.0 | 0.0 | 37.5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 62.5 |
(class columns: % of that group's slow frames)

### 3.5 Classes per level, newest weeks (12-12 on, over 600 race frames)

CLASSES per level, NEWEST 12-12 on (over 600 race frames)
| group | race frames | slow | slow % | stall | fence | start | post | warm | upload | js | chain | late | low |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| turini | 46225 | 562 | 1.22 | 0.9 | 3.2 | 6.9 | 0.5 | 0.0 | 71.9 | 8.5 | 0.4 | 0.0 | 7.7 |
| whaanga | 34511 | 314 | 0.91 | 0.0 | 6.4 | 3.8 | 0.0 | 0.3 | 9.6 | 63.7 | 2.2 | 0.0 | 14.0 |
| ebisoo | 108313 | 874 | 0.81 | 0.8 | 3.0 | 12.9 | 0.2 | 0.0 | 7.9 | 1.6 | 18.1 | 0.0 | 55.5 |
| bowling-alley | 20199 | 147 | 0.73 | 1.4 | 3.4 | 5.4 | 0.0 | 0.0 | 6.8 | 1.4 | 0.7 | 0.0 | 81.0 |
| dakar-4 | 2915 | 20 | 0.69 | 0.0 | 15.0 | 15.0 | 0.0 | 0.0 | 5.0 | 5.0 | 0.0 | 0.0 | 60.0 |
| spikes-peak | 7049 | 24 | 0.34 | 12.5 | 0.0 | 29.2 | 0.0 | 0.0 | 8.3 | 20.8 | 0.0 | 0.0 | 29.2 |
| dakar-6 | 8728 | 53 | 0.61 | 0.0 | 3.8 | 5.7 | 0.0 | 0.0 | 15.1 | 3.8 | 0.0 | 0.0 | 71.7 |
| turini-1 | 31581 | 189 | 0.60 | 0.0 | 2.6 | 11.6 | 0.0 | 0.0 | 60.3 | 2.1 | 0.5 | 0.0 | 22.8 |
| knobhill-circuit | 21739 | 109 | 0.50 | 1.8 | 2.8 | 3.7 | 0.0 | 0.0 | 10.1 | 64.2 | 0.9 | 0.0 | 16.5 |
| estonia | 35188 | 179 | 0.51 | 0.0 | 5.0 | 6.7 | 0.0 | 0.0 | 33.0 | 30.2 | 1.1 | 0.0 | 24.0 |
| oldwobbly | 6191 | 28 | 0.45 | 3.6 | 0.0 | 39.3 | 0.0 | 0.0 | 3.6 | 35.7 | 3.6 | 0.0 | 14.3 |
| testcentre | 52414 | 196 | 0.37 | 0.5 | 3.1 | 11.7 | 0.5 | 0.0 | 9.2 | 3.6 | 1.5 | 0.0 | 69.9 |
| ouninpohja | 15987 | 57 | 0.36 | 0.0 | 7.0 | 7.0 | 0.0 | 0.0 | 50.9 | 10.5 | 0.0 | 0.0 | 24.6 |
| dakar-3 | 29530 | 89 | 0.30 | 3.4 | 4.5 | 7.9 | 1.1 | 0.0 | 14.6 | 10.1 | 0.0 | 0.0 | 58.4 |
| condor | 3714 | 11 | 0.30 | 0.0 | 0.0 | 36.4 | 0.0 | 0.0 | 9.1 | 9.1 | 0.0 | 0.0 | 45.5 |
| highway | 229811 | 775 | 0.34 | 1.9 | 5.4 | 11.7 | 0.1 | 0.9 | 15.2 | 31.4 | 1.0 | 0.0 | 32.3 |
| mexico | 12634 | 37 | 0.29 | 0.0 | 0.0 | 8.1 | 0.0 | 0.0 | 8.1 | 43.2 | 0.0 | 0.0 | 40.5 |
| dakar-2 | 5152 | 15 | 0.29 | 13.3 | 6.7 | 20.0 | 0.0 | 0.0 | 0.0 | 20.0 | 0.0 | 0.0 | 40.0 |
| sardinia | 46507 | 121 | 0.26 | 0.8 | 5.0 | 8.3 | 0.0 | 0.0 | 28.1 | 13.2 | 5.8 | 0.0 | 38.8 |
| thruston | 7314 | 15 | 0.21 | 0.0 | 0.0 | 20.0 | 0.0 | 0.0 | 13.3 | 40.0 | 0.0 | 0.0 | 26.7 |
| corsica | 10924 | 23 | 0.21 | 0.0 | 8.7 | 30.4 | 0.0 | 0.0 | 4.3 | 0.0 | 0.0 | 0.0 | 56.5 |
| snotterton | 27969 | 74 | 0.26 | 1.4 | 4.1 | 16.2 | 2.7 | 0.0 | 21.6 | 12.2 | 2.7 | 0.0 | 39.2 |
| dakar-1 | 44783 | 87 | 0.19 | 0.0 | 5.7 | 6.9 | 1.1 | 0.0 | 26.4 | 12.6 | 0.0 | 0.0 | 47.1 |
| croatia | 122273 | 237 | 0.19 | 1.7 | 4.2 | 11.8 | 0.0 | 0.0 | 12.2 | 13.1 | 1.3 | 0.0 | 55.7 |
| stock-car | 20968 | 35 | 0.17 | 5.7 | 5.7 | 14.3 | 0.0 | 0.0 | 8.6 | 11.4 | 2.9 | 0.0 | 51.4 |
| slidden-hill | 13775 | 21 | 0.15 | 0.0 | 9.5 | 28.6 | 0.0 | 0.0 | 4.8 | 9.5 | 0.0 | 0.0 | 47.6 |
| snotterton-100 | 65863 | 98 | 0.15 | 2.0 | 4.1 | 17.3 | 0.0 | 0.0 | 13.3 | 3.1 | 3.1 | 0.0 | 57.1 |
| stage-col-de-fromage | 11828 | 15 | 0.13 | 0.0 | 26.7 | 13.3 | 0.0 | 0.0 | 6.7 | 0.0 | 0.0 | 0.0 | 53.3 |
(class columns: % of that group's slow frames)

### 3.6 Time in the race, and the JS of the frame before

```
SLOW by time in the race, ALL 11-28 on
| seconds into race | frames | slow | slow % |
|---|---|---|---|
| 0-3 | 48531 | 749 | 1.54 |
| 3-6 | 37778 | 180 | 0.48 |
| 6-10 | 46223 | 179 | 0.39 |
| 10-20 | 110942 | 430 | 0.39 |
| 20-40 | 199679 | 612 | 0.31 |
| 40-90 | 421434 | 1143 | 0.27 |
| 90+ | 1100337 | 3773 | 0.34 |

SLOW by the frame before's JS, ALL 11-28 on
| JS ms of the frame before (sim + draw) | frames | slow next | slow % |
|---|---|---|---|
| 0-4 | 952804 | 2269 | 0.24 |
| 4-6 | 611569 | 1201 | 0.20 |
| 6-8 | 251853 | 476 | 0.19 |
| 8-10 | 101598 | 177 | 0.17 |
| 10-12 | 30123 | 105 | 0.35 |
| 12-16 | 12022 | 195 | 1.62 |
| 16-25 | 3578 | 1266 | 35.38 |
| 25+ | 1377 | 1377 | 100.00 |
```

Newest weeks:

```
SLOW by time in the race, NEWEST 12-12 on
| seconds into race | frames | slow | slow % |
|---|---|---|---|
| 0-3 | 28544 | 467 | 1.64 |
| 3-6 | 21545 | 123 | 0.57 |
| 6-10 | 26374 | 108 | 0.41 |
| 10-20 | 63158 | 296 | 0.47 |
| 20-40 | 112455 | 416 | 0.37 |
| 40-90 | 240788 | 716 | 0.30 |
| 90+ | 559399 | 2381 | 0.43 |

SLOW by the frame before's JS, NEWEST 12-12 on
| JS ms of the frame before (sim + draw) | frames | slow next | slow % |
|---|---|---|---|
| 0-4 | 516684 | 1394 | 0.27 |
| 4-6 | 292249 | 631 | 0.22 |
| 6-8 | 144206 | 273 | 0.19 |
| 8-10 | 65736 | 98 | 0.15 |
| 10-12 | 20796 | 74 | 0.36 |
| 12-16 | 8956 | 121 | 1.35 |
| 16-25 | 2747 | 1027 | 37.39 |
| 25+ | 889 | 889 | 100.00 |
```

### 3.7 Shapes, all weeks and newest

```
SHAPES, ALL 11-28 on (7066 slow frames)
- gap 26-40 / 41-70 / 71-150 / 151-249 ms: 76.3 / 15.2 / 6.2 / 2.3 %
- slow streaks (6010): 1 frame / 2 / 3 / 4-9 / 10+ in a row: 92.7 / 3.3 / 2.4 / 1.3 / 0.2 % of streaks
- flag tiles: in 30.4 % of slow frames, 15.5 % of all frames
- flag upload: in 22.8 % of slow frames, 8.2 % of all frames
- flag late: in 0.1 % of slow frames, 0.0 % of all frames
- flag js: in 39.6 % of slow frames, 0.6 % of all frames
- class js split: the heavy frame itself followed a slow gap (catch-up steps) 325, else tiles painted 88, else sim bigger 384, draw bigger 350; of the sim-bigger ones 371 ran 2 steps or fewer, 13 ran 3 or more
- slow % by frame position in a 300-frame post: 0: 0.98, 1: 1.45, 2: 1.40, 3-9: 0.35, 10-149: 0.33, 150-289: 0.32, 290-299: 0.35
- slow % by uploads + mipmaps in the frame before: 0: 0.30 (1803851), 1: - (0), 2: 0.34 (86097), 3-5: 0.67 (32425), 6+: 2.58 (42551)
- after a slow 'low' frame the next gap is under 10 / 10-20 / 21-25 / over 25 ms: 46.5 / 47.0 / 2.0 / 4.5 %
- frames between slow 'low' frames: under 10 / 10-60 / 61-300 / 301-1000 / more: 3.4 / 25.4 / 27.7 / 25.9 / 17.7 %
- frames after 3+ tiles uploaded, by seconds into the race: 0-3 s: 610 (216 slow), 3-6 s: 369 (4 slow), 6-10 s: 1342 (23 slow), 10-20 s: 3074 (41 slow), 20-40 s: 4899 (51 slow), 40-90 s: 9824 (99 slow), 90-end s: 22433 (665 slow)
- slow % after a frame that had (frames, slow %):
    tiles uploaded, none painted that frame: 26410, 0.36
    tiles uploaded, 1 painted: 92386, 0.33
    tiles uploaded, 2 or more painted: 42277, 2.86
    tiles painted, none uploaded: 170433, 0.37
    1 tile uploaded: 86097, 0.34
    2 tiles uploaded: 32425, 0.67
    3 or more tiles uploaded: 42551, 2.58
    3 or more uploaded, zoom moving: 13100, 2.42
    3 or more uploaded, zoom steady: 29451, 2.66
    1 ground tile painted: 262818, 0.36
    2 ground tiles painted: 27860, 0.74
    3 or more ground tiles painted: 14418, 6.94
    zoom changed (px per metre moved over 0.2 %): 401626, 0.36
    highway slide: 584, 37.50
    sim over 6 ms: 13817, 8.93
    draw over 6 ms: 39486, 5.46
    nothing of these: 1345801, 0.22

SHAPES, NEWEST 12-12 on (4507 slow frames)
- gap 26-40 / 41-70 / 71-150 / 151-249 ms: 77.3 / 16.7 / 4.5 / 1.5 %
- slow streaks (3824): 1 frame / 2 / 3 / 4-9 / 10+ in a row: 93.4 / 3.3 / 1.8 / 1.2 / 0.4 % of streaks
- flag tiles: in 35.2 % of slow frames, 16.4 % of all frames
- flag upload: in 27.1 % of slow frames, 8.9 % of all frames
- flag late: in 0.1 % of slow frames, 0.0 % of all frames
- flag js: in 44.8 % of slow frames, 0.8 % of all frames
- class js split: the heavy frame itself followed a slow gap (catch-up steps) 167, else tiles painted 57, else sim bigger 309, draw bigger 244; of the sim-bigger ones 298 ran 2 steps or fewer, 11 ran 3 or more
- slow % by frame position in a 300-frame post: 0: 0.86, 1: 1.48, 2: 1.57, 3-9: 0.42, 10-149: 0.40, 150-289: 0.38, 290-299: 0.44
- slow % by uploads + mipmaps in the frame before: 0: 0.34 (958206), 1: - (0), 2: 0.44 (50176), 3-5: 0.80 (20216), 6+: 3.55 (23665)
- after a slow 'low' frame the next gap is under 10 / 10-20 / 21-25 / over 25 ms: 41.8 / 50.7 / 2.6 / 5.0 %
- frames between slow 'low' frames: under 10 / 10-60 / 61-300 / 301-1000 / more: 4.2 / 23.5 / 25.5 / 28.0 / 18.7 %
- frames after 3+ tiles uploaded, by seconds into the race: 0-3 s: 421 (120 slow), 3-6 s: 252 (1 slow), 6-10 s: 856 (17 slow), 10-20 s: 1820 (22 slow), 20-40 s: 2647 (35 slow), 40-90 s: 5652 (61 slow), 90-end s: 12017 (583 slow)
- slow % after a frame that had (frames, slow %):
    tiles uploaded, none painted that frame: 14378, 0.41
    tiles uploaded, 1 painted: 53083, 0.43
    tiles uploaded, 2 or more painted: 26596, 3.51
    tiles painted, none uploaded: 92437, 0.46
    1 tile uploaded: 50176, 0.44
    2 tiles uploaded: 20216, 0.80
    3 or more tiles uploaded: 23665, 3.55
    3 or more uploaded, zoom moving: 7058, 3.16
    3 or more uploaded, zoom steady: 16607, 3.71
    1 ground tile painted: 145520, 0.45
    2 ground tiles painted: 17894, 0.86
    3 or more ground tiles painted: 8702, 8.97
    zoom changed (px per metre moved over 0.2 %): 213689, 0.42
    highway slide: 274, 39.78
    sim over 6 ms: 10776, 8.19
    draw over 6 ms: 29932, 5.16
    nothing of these: 709688, 0.23
```

### 3.8 Layers (mean ms of the frame before a slow frame, by class, against normal frames)

LAYERS, ALL 11-28 on
| frame before | n | ground | shade | deck | still | props | overhead | fx | rain | night | blit | cars | hud |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| normal frames (gap 20 ms or less) | 1938662 | 0.34 | 0.02 | 0.08 | 0.20 | 0.05 | 0.04 | 0.17 | 0.01 | 0.04 | 0.03 | 0.15 | 0.37 |
| before a slow 'start' frame | 890 | 1.90 | 0.01 | 0.11 | 0.47 | 0.18 | 0.16 | 0.23 | 0.01 | 0.19 | 0.02 | 4.21 | 5.68 |
| before a slow 'post' frame | 17 | 3.65 | 0.00 | 0.00 | 0.53 | 0.12 | 0.00 | 0.12 | 0.00 | 0.18 | 0.06 | 1.00 | 0.29 |
| before a slow 'warm' frame | 9 | 11.22 | 0.00 | 0.00 | 0.44 | 0.00 | 1.78 | 0.22 | 0.00 | 0.11 | 0.00 | 0.89 | 0.56 |
| before a slow 'upload' frame | 1278 | 8.97 | 0.02 | 0.10 | 1.00 | 0.14 | 0.08 | 0.21 | 0.01 | 0.17 | 0.04 | 2.74 | 0.90 |
| before a slow 'js' frame | 1147 | 0.56 | 0.02 | 0.13 | 1.13 | 0.12 | 0.08 | 0.27 | 0.01 | 0.08 | 0.04 | 6.16 | 2.89 |
| before a slow 'chain' frame | 276 | 0.11 | 0.01 | 0.13 | 0.09 | 0.05 | 0.05 | 0.05 | 0.00 | 0.05 | 0.03 | 0.14 | 0.25 |
| before a slow 'low' frame | 3048 | 0.20 | 0.03 | 0.14 | 0.25 | 0.07 | 0.06 | 0.16 | 0.01 | 0.06 | 0.05 | 0.18 | 0.54 |
- biggest layer of heavy-JS frames (slow / all heavy): ground 253/7672, shade 5/20, deck 37/121, still 166/749, props 31/116, overhead 15/88, fx 59/333, rain 2/5, night 6/88, blit 13/54, cars 387/1678, hud 173/573

Newest weeks:

LAYERS, NEWEST 12-12 on
| frame before | n | ground | shade | deck | still | props | overhead | fx | rain | night | blit | cars | hud |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| normal frames (gap 20 ms or less) | 1036633 | 0.36 | 0.02 | 0.08 | 0.22 | 0.05 | 0.03 | 0.13 | 0.01 | 0.05 | 0.03 | 0.16 | 0.36 |
| before a slow 'start' frame | 557 | 1.21 | 0.01 | 0.11 | 0.41 | 0.15 | 0.19 | 0.20 | 0.01 | 0.21 | 0.03 | 4.05 | 4.69 |
| before a slow 'post' frame | 11 | 4.64 | 0.00 | 0.00 | 0.73 | 0.09 | 0.00 | 0.00 | 0.00 | 0.27 | 0.09 | 1.45 | 0.27 |
| before a slow 'warm' frame | 8 | 6.50 | 0.00 | 0.00 | 0.50 | 0.00 | 2.00 | 0.25 | 0.00 | 0.13 | 0.00 | 1.00 | 0.50 |
| before a slow 'upload' frame | 1014 | 9.85 | 0.03 | 0.09 | 1.03 | 0.13 | 0.07 | 0.18 | 0.01 | 0.19 | 0.04 | 2.03 | 0.70 |
| before a slow 'js' frame | 777 | 0.50 | 0.02 | 0.13 | 1.43 | 0.11 | 0.09 | 0.22 | 0.01 | 0.08 | 0.04 | 7.23 | 1.97 |
| before a slow 'chain' frame | 200 | 0.13 | 0.01 | 0.14 | 0.08 | 0.05 | 0.05 | 0.01 | 0.01 | 0.04 | 0.03 | 0.13 | 0.21 |
| before a slow 'low' frame | 1693 | 0.20 | 0.03 | 0.14 | 0.25 | 0.07 | 0.04 | 0.12 | 0.01 | 0.08 | 0.05 | 0.17 | 0.49 |
- biggest layer of heavy-JS frames (slow / all heavy): ground 133/5946, shade 3/14, deck 28/89, still 136/561, props 23/92, overhead 11/72, fx 29/185, rain 1/2, night 4/76, blit 9/37, cars 307/1161, hud 93/337

### 3.9 Runs, days, phones, and the GPU waits per level

RUNS of 3000+ race frames (134): slow % at the 10th / 50th / 90th / 99th percentile: 0.11 / 0.28 / 0.70 / 1.32
the 5 worst runs hold 18.7 % of the slow frames
| level | day | device | race frames | slow % | classes % (stall fence start post warm upload js chain late low) |
|---|---|---|---|---|---|
| turini | 2026-12-13 | iPhone iOS18 738x440@3 tab | 19365 | 2.40 | 0.2 3.2 4.7 0.6 0.0 84.1 3.2 0.0 0.0 3.9 |
| bowling-alley | 2026-12-10 | iPhone iOS18 738x440@3 tab | 7421 | 1.32 | 2.0 1.0 6.1 0.0 0.0 4.1 1.0 0.0 0.0 85.7 |
| ebisoo | 2026-12-15 | iPhone iOS18 738x440@3 tab | 20137 | 1.26 | 0.0 2.8 13.0 0.0 0.0 9.1 1.2 15.8 0.0 58.1 |
| crossovercross | 2026-11-29 | iPhone iOS18 738x440@3 tab | 3058 | 1.11 | 2.9 0.0 5.9 0.0 0.0 5.9 5.9 2.9 0.0 76.5 |
| ebisoo | 2026-12-15 | iPhone iOS18 738x440@3 tab | 37612 | 1.00 | 0.0 4.0 15.3 0.5 0.0 6.6 1.1 20.6 0.0 51.9 |
| whaanga | 2026-12-15 | iPhone iOS18 738x440@3 tab | 29866 | 1.00 | 0.0 6.7 2.3 0.0 0.3 9.7 67.1 2.3 0.0 11.4 |
| testcentre | 2026-12-14 | iPhone iOS18 738x440@3 tab | 7278 | 0.92 | 1.5 1.5 4.5 0.0 0.0 9.0 3.0 3.0 0.0 77.6 |
| bowling-alley | 2026-12-15 | iPhone iOS18 738x440@3 tab | 6007 | 0.83 | 0.0 4.0 6.0 0.0 0.0 6.0 0.0 0.0 0.0 84.0 |
| bowling-alley | 2026-12-08 | iPhone iOS18 738x440@3 tab | 4128 | 0.80 | 6.1 3.0 9.1 0.0 0.0 0.0 6.1 15.2 0.0 60.6 |
| spikes-peak | 2026-11-29 | iPhone iOS18 738x440@3 tab | 24296 | 0.79 | 1.6 1.6 1.6 0.5 0.0 16.6 60.1 0.0 0.0 18.1 |
| dieatona-road | 2026-11-29 | iPhone iOS18 738x440@3 tab | 8849 | 0.78 | 0.0 7.2 8.7 0.0 0.0 0.0 0.0 0.0 0.0 84.1 |
| ebisoo | 2026-12-15 | iPhone iOS18 738x440@3 tab | 9248 | 0.72 | 6.0 0.0 10.4 0.0 0.0 14.9 6.0 9.0 0.0 53.7 |

DAYS (11-28 on)
| day | runs | race frames | slow % | low % of frames | js class % of frames |
|---|---|---|---|---|---|
| 2026-11-28 | 5 | 55032 | 0.19 | 0.10 | 0.01 |
| 2026-11-29 | 53 | 435350 | 0.32 | 0.18 | 0.05 |
| 2026-11-30 | 9 | 107687 | 0.17 | 0.09 | 0.02 |
| 2026-12-01 | 7 | 56948 | 0.35 | 0.18 | 0.03 |
| 2026-12-02 | 8 | 59445 | 0.19 | 0.05 | 0.04 |
| 2026-12-05 | 8 | 89784 | 0.23 | 0.11 | 0.03 |
| 2026-12-06 | 2 | 29543 | 0.10 | 0.07 | 0.00 |
| 2026-12-08 | 9 | 34181 | 0.35 | 0.13 | 0.06 |
| 2026-12-10 | 7 | 44691 | 0.43 | 0.28 | 0.04 |
| 2026-12-12 | 36 | 208254 | 0.27 | 0.10 | 0.05 |
| 2026-12-13 | 36 | 329119 | 0.51 | 0.13 | 0.10 |
| 2026-12-14 | 26 | 145395 | 0.31 | 0.18 | 0.03 |
| 2026-12-15 | 25 | 256289 | 0.60 | 0.25 | 0.11 |
| 2026-12-16 | 14 | 113206 | 0.25 | 0.14 | 0.02 |

DEVICES (11-28 on): iPhone iOS18 738x440@3 tab: 236 runs, 1934437 frames; iPhone iOS18 716x427@3 tab: 3 runs, 12476 frames; iPhone iOS18 708x422@3 tab: 6 runs, 18011 frames

GPU WAIT AND WORK per level, 11-28 on, by low-class rate
| level | race frames | low % of frames | work ms mean | canvas fence wait ms mean | GL fence wait ms mean | fences |
|---|---|---|---|---|---|---|
| dieatona-road | 8948 | 0.65 | 2.9 | 1.59 | 2.87 | 148 |
| bowling-alley | 39399 | 0.63 | 3.6 | 1.65 | 3.98 | 654 |
| crossovercross | 7604 | 0.59 | 3.7 | 1.70 | 2.76 | 127 |
| ebisoo | 108313 | 0.45 | 3.8 | 1.79 | 3.25 | 1777 |
| dakar-6 | 8728 | 0.44 | 4.4 | 1.32 | 2.57 | 145 |
| prescot-free | 21576 | 0.42 | 3.2 | 1.61 | 3.04 | 349 |
| dakar-4 | 2915 | 0.41 | 4.2 | 1.31 | 2.38 | 48 |
| nitrousnook | 22221 | 0.36 | 3.3 | 1.35 | 3.67 | 370 |
| birdsmess | 6221 | 0.34 | 3.4 | 1.97 | 3.12 | 104 |
| shelsley-squalls | 29594 | 0.33 | 3.5 | 1.82 | 2.58 | 484 |
| croughed | 45632 | 0.28 | 3.5 | 1.99 | 3.86 | 760 |
| moanaco | 6298 | 0.27 | 3.2 | 1.93 | 2.55 | 105 |
| testcentre | 52414 | 0.26 | 3.5 | 1.63 | 3.28 | 870 |
| sst-lalively | 1592 | 0.19 | 3.8 | 1.73 | 3.15 | 26 |
| spikes-peak | 42328 | 0.18 | 3.8 | 1.63 | 2.94 | 701 |
| dakar-3 | 29530 | 0.18 | 3.7 | 1.90 | 2.55 | 489 |
| turini-1 | 31581 | 0.14 | 6.0 | 1.32 | 3.49 | 520 |
| condor | 3714 | 0.13 | 3.9 | 0.95 | 2.69 | 62 |
| whaanga | 34511 | 0.13 | 5.5 | 1.67 | 2.88 | 570 |
| estonia | 35188 | 0.12 | 4.4 | 1.65 | 2.60 | 584 |
| corsica | 10924 | 0.12 | 3.8 | 1.08 | 2.81 | 181 |
| mexico | 12634 | 0.12 | 4.0 | 1.01 | 2.83 | 210 |
| dakar-2 | 5152 | 0.12 | 3.6 | 1.83 | 3.92 | 86 |
| cadwallop | 2595 | 0.12 | 5.4 | 1.89 | 2.75 | 44 |
| snotterton | 131189 | 0.11 | 3.8 | 1.62 | 3.01 | 2163 |
| croatia | 122273 | 0.11 | 4.4 | 1.47 | 2.74 | 2018 |
| highway | 510362 | 0.11 | 5.0 | 1.80 | 2.75 | 8453 |
| sardinia | 46507 | 0.10 | 5.9 | 1.59 | 2.54 | 763 |
| turini | 46225 | 0.09 | 5.8 | 1.35 | 3.44 | 767 |
| dakar-1 | 44783 | 0.09 | 4.2 | 1.72 | 2.47 | 734 |
| ouninpohja | 15987 | 0.09 | 7.4 | 1.45 | 2.58 | 265 |
| stock-car | 21037 | 0.09 | 3.5 | 1.77 | 2.61 | 351 |
| suzuka | 89623 | 0.08 | 5.0 | 1.35 | 2.85 | 1472 |
| knobhill-circuit | 21924 | 0.08 | 5.9 | 1.48 | 3.06 | 364 |
| pembreezyrx | 7782 | 0.08 | 6.1 | 1.65 | 2.39 | 130 |
| stage-llanfairsheepdip | 10674 | 0.07 | 4.2 | 1.66 | 2.46 | 177 |
| castle-cum | 29645 | 0.07 | 4.0 | 1.31 | 3.02 | 482 |
| slidden-hill | 13872 | 0.07 | 6.1 | 1.33 | 2.56 | 227 |
| snotterton-100 | 117350 | 0.07 | 4.5 | 1.59 | 3.09 | 1941 |
| stage-col-de-fromage | 11828 | 0.07 | 3.3 | 1.58 | 2.81 | 187 |
| oldwobbly | 6191 | 0.06 | 4.4 | 1.16 | 3.28 | 104 |
| sst-brands-indy | 14495 | 0.06 | 3.2 | 2.05 | 2.53 | 242 |
| killder | 9056 | 0.06 | 3.7 | 1.59 | 3.03 | 151 |
| dongington | 107465 | 0.05 | 4.6 | 1.68 | 3.30 | 1787 |
| thruston | 7552 | 0.05 | 3.5 | 1.67 | 3.44 | 126 |

### 3.10 Slow % per level, all data against 11-28 on only

SLOW % per level: all data (10-15 on) / 11-28 on only
- turini: 1.22 (46225 frames) / 1.22 (46225)
- whaanga: 0.91 (34511 frames) / 0.91 (34511)
- straight-outta: 0.90 (13195 frames) / - (0)
- crossovercross: 0.88 (7604 frames) / 0.88 (7604)
- ebisoo: 0.81 (108313 frames) / 0.81 (108313)
- dieatona-road: 0.79 (8948 frames) / 0.79 (8948)
- bowling-alley: 0.73 (50793 frames) / 0.80 (39399)
- dakar-4: 0.69 (2915 frames) / 0.69 (2915)
- spikes-peak: 0.65 (42328 frames) / 0.65 (42328)
- sst-lalively: 0.63 (1592 frames) / 0.63 (1592)
- dakar-6: 0.61 (8728 frames) / 0.61 (8728)
- turini-1: 0.60 (31581 frames) / 0.60 (31581)
- prescot-free: 0.58 (21576 frames) / 0.58 (21576)
- stage-mont-brakefade: 0.55 (5999 frames) / - (0)
- lab: 0.55 (48889 frames) / - (0)
- rough-patch: 0.52 (2099 frames) / - (0)
- shelsley-squalls: 0.52 (29594 frames) / 0.52 (29594)
- knobhill-circuit: 0.51 (21924 frames) / 0.51 (21924)
- estonia: 0.51 (35188 frames) / 0.51 (35188)
- birdsmess: 0.47 (6221 frames) / 0.47 (6221)
- cadwallop: 0.46 (2595 frames) / 0.46 (2595)
- oldwobbly: 0.45 (6191 frames) / 0.45 (6191)
- moanaco: 0.41 (6298 frames) / 0.41 (6298)
- nitrousnook: 0.40 (22221 frames) / 0.40 (22221)
- testcentre: 0.37 (52414 frames) / 0.37 (52414)
- highway: 0.36 (613996 frames) / 0.30 (510362)
- thruston: 0.36 (18619 frames) / 0.23 (7552)
- pembreezyrx: 0.36 (7782 frames) / 0.36 (7782)
- ouninpohja: 0.36 (15987 frames) / 0.36 (15987)
- croughed: 0.36 (45632 frames) / 0.36 (45632)
- dakar-3: 0.30 (29530 frames) / 0.30 (29530)
- condor: 0.30 (3714 frames) / 0.30 (3714)
- mexico: 0.29 (12634 frames) / 0.29 (12634)
- dakar-2: 0.29 (5152 frames) / 0.29 (5152)
- castle-cum: 0.28 (184087 frames) / 0.12 (29645)
- stage-col-de-fromage: 0.28 (22027 frames) / 0.13 (11828)
- sardinia: 0.26 (46507 frames) / 0.26 (46507)
- corsica: 0.21 (10924 frames) / 0.21 (10924)
- snotterton: 0.20 (131189 frames) / 0.20 (131189)
- dakar-1: 0.19 (44783 frames) / 0.19 (44783)
- croatia: 0.19 (122273 frames) / 0.19 (122273)
- sst-brands-indy: 0.18 (14495 frames) / 0.18 (14495)
- stage-brrrmeatballen: 0.18 (5699 frames) / - (0)
- stock-car: 0.17 (21037 frames) / 0.17 (21037)
- slidden-hill: 0.16 (13872 frames) / 0.16 (13872)
- suzuka: 0.15 (89623 frames) / 0.15 (89623)
- stage-llanfairsheepdip: 0.15 (10674 frames) / 0.15 (10674)
- knobhill: 0.15 (27972 frames) / 1.35 (74)
- snotterton-100: 0.15 (117350 frames) / 0.15 (117350)
- stage-pen-y-cowpatt: 0.13 (9522 frames) / - (0)
- dongington: 0.11 (107465 frames) / 0.11 (107465)
- killder: 0.09 (9056 frames) / 0.09 (9056)

## 4. PC check of the tile reading

`tools/tilecost.mjs` on the PC (sha 74128d72, CPU x4, 844x390, autodrive lap, 600 frames) for
estonia, turini, croatia. Only estonia finished; I stopped the job (my own PIDs only) after 40 minutes with
no output from turini, so turini and croatia are NOT measured. estonia: 39 tiles painted in 600 frames:
new 1, wear repaints 0, prefetch 38, 4.4 ms of painting per tile. So in a 10 s lap the tiles that enter the
view are painted ahead by `prefetch` (one a frame) and are NOT uploaded ahead: their upload and mipmap build
come in the first draw frame, which is the reading in Fix 1. The wear-repaint cause (a tile made stale
by wear, repainted and uploaded again in a late-race frame) is NOT confirmed: 0 wear repaints in 600 frames
says nothing about frame 5000 of a race. To test it: tilecost over 5-10 minutes of autodrive on turini
(its counters `staleRepaints` against `newTiles` per 600 frames).

## 5. Plan: tidy fixes that leave the game exactly the same

Nothing here is built. Every fix is behind a `?switch` (src/core/fixes.ts) with a testlist entry when
built. The numbers are upper bounds read from the tables above ("if the burst frames fell to the
baseline slow rate"); the A/B decides what is kept. Excluded as asked: anything that changes how the
AI drives or decides.

Proof for every fix (all exist): `tools/simhash.mjs` TOTAL unchanged, `tools/worldhash.mjs` unchanged,
`tools/renderhash.mjs` SAME for every level (it hashes the canvas at 2 / 8 / 14 / 20 s and with a damaged
car), `tools/tilediff.mjs` for tiles, then the A/B for speed: `tools/framecheck.mjs` (CPU x4, autodrive,
SPAN_S) on the PC, switch off then switch on, back to back, same level, same slot idle, plus
`tools/tilecost.mjs` for tiles painted and uploaded per frame. The phone's own answer is a new
`?report=1` run of the same levels (this tool re-run on it).

### Fix 1 - tile uploads in bursts (class upload: 18.1 % of slow, 22.5 % in the newest weeks)

Evidence. One tile uploaded in a frame costs nothing measurable (0.34 % slow after it, the same as no
upload 0.30 %). Bursts do: 3 or more tiles uploaded in one frame 2.58 % slow (42,551 frames, 2.2 % of all
frames); 2 or more tiles painted in a frame 2.86 % (3+ painted 6.94 %). It is not the zoom: 3+ uploads with
the zoom steady 2.66 %, with the zoom moving 2.42 %. The frame before a slow upload frame has a ground
layer of 9.0 ms (normal 0.34 ms). It grows through the race: after 3+ uploads 1.0-1.7 % slow at 3-90 s but
665 of 22,433 frames (3.0 %) after 90 s. Levels: turini 72-75 % of its slow frames, turini-1 65 %,
ouninpohja 54 %, estonia 33-47 %, dakar-1 40 %, sardinia 36 %.
Upper bound: about 1,090 of 7,066 slow frames (15 %) overall, about 850 of 4,507 (19 %) in the newest
weeks; turini's 1.22 % would fall to near the 0.3 % floor.

Code (read). `src/render/tiles.ts` blitStep paints a missing or stale tile inline in the frame (budget
TILE_BUDGET 4 tiles / 6 ms, tilesBudget.ts) and `src/render/glground.ts` textureOf uploads it and builds
its mipmaps on its first draw, in the same frame (counts.uploads, counts.mipmaps: always together).
`prefetch` (tiles.ts) paints one tile ahead per frame but never uploads it. A tile that wear marked stale
(tilesWear.ts) is repainted into a NEW canvas, so it uploads again: this MAY be the late-race growth
(not confirmed, section 4).

Change (pictures identical: the same canvas is the same texture, only earlier):
```ts
// tiles.ts prefetch(): after the paint, upload the tile into the GPU the frame it is made, one a frame
const tile = { c: paintTile(tcx, step, i, j), used: state.tileFrame };
tiles.set(key, tile);
if (uploadsLeft-- > 0) sink.preload(tile.c, true);   // existing call, glground.ts
// the ring's already painted tiles not on the GPU yet: the same, one a frame, and refresh the rest
// with sink.preload(tile.c, false) so the 90-frame expiry (TEX_IDLE_FRAMES) never takes them
```
and for a stale tile: paint the replacement canvas and upload it in a frame of its own, then swap
`tile.c` the next frame (the old picture keeps showing now too: "a STALE tile keeps showing until the
budget lets it be repainted"), so the repaint and the upload never meet in a draw frame. The swap frame
may differ by one or two frames from today; the picture after it is identical (renderhash at quiet
moments; tilediff). Proof of gain: tilecost (uploads per frame: expect no frame above 1-2) and framecheck
on turini / estonia at x4, and the phone's own report.

### Fix 2 - car pictures: lazy builds at the first sight (class js: 16.2 %; cars = the biggest layer of 1,678 heavy frames, 387 slow; highway 220 of 426; knobhill 65 of 70; also 4.2 ms in the start window)

Evidence. The cars layer averages 0.15 ms in a normal frame but 6.2 ms in the frame before a slow js
frame, 7.2 ms in the newest weeks. So it is not the steady cost of drawing cars (heavy-levels.md) but
single frames.
Code (read). `src/render/cars.ts` paintCarPicture: every frame each car is cleared and repainted into its
own canvas; `canvas.width = ...` reallocates it whenever its size changes (a roll, the pad, a new
whole-number enlarge) and `pixelCar(spec)` (carsprite.ts spriteCache) builds a sprite the first time a
spec is drawn; the damaged sprites too. What the report cannot say is which of the three it is.
Step 1 (measure, report only, no change to the game): a counter per frame for sprite builds, picture
reallocations and the ms of each, added to the `?report=1` layer clock (ui/gpustat.ts); read by this tool.
Step 2 (after step 1, the part that shows): (a) build every field car's sprites during the loading
(`firstframe` stage of game/loading.ts, in range of the ?loadall warm frame) so no AI car is first-seen
in the race; (b) give each car picture a grow-only canvas (never reallocate for a smaller size): the
extra margin is transparent and the origin offsets are unchanged, so the pixels are the same. renderhash
decides.

### Fix 3 - the start window (class start: 12.6 % of slow; 1.54 % of the first 3 s is slow)

Evidence. In the frame before a slow start frame the HUD layer is 5.7 ms (normal 0.37) and the cars 4.2
ms (normal 0.15), ground 1.9 ms. 749 slow frames in 48,531 frames of the first 3 s; 30 of 45 levels have
it at 10 % or more of their slow frames. After 3+ uploads at 0-3 s, 216 of 610 frames are slow
(the fly-in hand-over).
Code (read). game/loading.ts `firstframe` runs `warmFrame` (a renderFrame behind the loading screen);
merged 12-20 behind `?loadall` and not in this log (it ends 12-16). So: no new work; re-run this tool on
the first phone reports with ?loadall, and look only at the 0-6 s rows. If the HUD is still 5 ms, look for
what the HUD builds lazily (its layout/text caches) and build it in the same warm frame.

### Fix 4 - one single-step sim spike (class js, sim bigger: 384 of the heavy frames, whaanga 164 of 200)

Evidence. In 371 of the 384 sim-heavy frames the sim ran 2 steps or fewer: it is one expensive step, not
a catch-up. whaanga: 164 of its 200 js frames are sim; turini 37 of 48; mexico 16 of 16; highway 122.
After a frame with sim over 6 ms, 8.9 % of frames are slow (13,817 frames).
What cannot be said. The report has no split of the sim. The suspects in heavy-levels.md are stepAI and
querySubtrackInto (world/tyrewall.ts:180, called per ground tile from render/glfield.ts edgeOf and
render/roadheight.ts; 4.8 % of crossovercross busy time).
Step 1 (measure): a per-section sim clock in the report row (physics, stepAI, collisions, world step), like
the layer clock; on whaanga first. Step 2: whatever it names. The identical-result candidates that need
no AI change: memoise querySubtrackInto per ground tile (a pure function of the tile; the result is
the same by construction; renderhash proves it) and the reach field built at load (reachfield.ts, about 0.8 s
once on suzuka). Anything that decides the AI at a lower rate or sleeps far cars is OUT unless
simhash TOTAL is identical.

### Not fixable from our code (class low: 43.1 % of slow, 37.6 % newest)

The frame before has JS under 4 ms and the layers are normal (0.2 ms ground, 0.18 cars); slow rate after
a 0-4 ms frame is still 0.24 %; the callback is never late; the GPU fence waits are the same on every
level (canvas 1.0-2.0 ms, GL 2.4-4.0 ms). 46.5 % of these frames are followed by a frame under 10 ms
(timer jitter, the pair adds to about one frame: not a visible drop) and 47.0 % by a normal frame (a real
one-frame stutter: about 0.08 % of all frames). It differs by DAY (0.05-0.28 % of frames are low) and by
level (dieatona-road 0.65, bowling-alley 0.63, ebisoo 0.45 against dongington 0.05, thruston 0.05) but those
levels are the LIGHTEST in our work (2.9-3.8 ms against 5-7 ms), so it is not our load, and level and day are
mixed (ebisoo's 6 runs are all 12-15, a bad day). I could not separate level from day. To separate them:
the owner plays one high level (dieatona-road) and one low one (dongington) in the same session, twice.
One thing of ours that touches this class: the report itself (fences 3.9 % of slow, posts: frames 0-2
after a post 1.0-1.5 % slow against 0.33 %): not in the game without ?report=1.

## 6. What I could not measure

- Which of the three cars-layer causes (sprite build, canvas reallocation, paint) makes the 6 ms frames,
  and what inside the sim makes the single-step spikes: the report does not split them (steps 1 above).
- The GPU: iOS gives no timer (`timer: none`), so GPU time is only seen by the fences (1 frame in 60).
- Level against day for the low class (above).
- Whether the late-race upload burst is wear repaints, and turini / croatia on tilecost (section 4: the
  job did not finish).
- The effect of anything: all gains here are bounds from the tables, nothing was built or A/B timed.

## 7. Results, 12-21 (worker FV: sim clock, Fix 3 data)

### 7.1 The sim clock (report only)

`ui/simclock.ts`: 16 numbers at the END of each `?report=1` row (after the 35; names in each post's
`stat.fields`; older rows are shorter and still read). Sections of one sim step, summed over the frame's
steps: `simPhysics` (the player car), `simAi` (all of stepAI; holds `simAiPhysics`, `simAiThink`,
`simAiRest`), `simClamp` and `simGround` (nested in physics and ai: clampWorld, applyGround), `simTraffic`,
`simContacts`, `simCones`, `simMarks`, `simLamps`, `simWorld`, `simFlow`, then `simStepMs` (all steps) and
`simStepMax` (the slowest single step). `tools/phoneslow.mjs` prints a SIM CLOCK table (all frames / steps over
6 ms); `SIMCLOCK=1 node tools/framecheck.mjs <level> "&report=1&ai=5"` prints it for a PC run.
Without `?report=1` there is no clock read and no allocation (one `if` per section).

PC, CPU x4, 844x390, autodrive, `&ai=5`, 45 s after the green (framecheck SPAN_S=45), mean ms per frame
(the sum of that frame's steps), over the frames whose steps took over 6 ms together (the last PC job
of three; whaanga and mexico read alike in the one before, the highway differs most):

| level | frames with steps > 6 ms | steps | ai | of it think / physics / rest | ground | clamp | player phys | cones | flow | marks | contacts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| whaanga | 723 of 775 | 13.30 | 8.16 | 2.76 / 1.84 / 0.52 | 2.35 | 1.14 | 1.34 | 1.49 | 0.92 | 0.70 | 0.37 |
| mexico | 629 of 689 | 13.53 | 8.18 | 3.09 / 2.11 / 0.34 | 2.34 | 0.75 | 1.40 | 1.73 | 0.83 | 0.72 | 0.32 |
| highway | 577 of 1340 | 12.29 | 8.21 | 3.03 / 1.55 / 0.38 | 2.28 | 1.52 | 1.32 | 0.25 | 0.74 | 0.51 | 0.59 |
| turini (solo stage, no AI moving) | 99 of 1350 | 7.94 | 0.05 | - | - | 0.43 | 4.89 | 0.65 | 0.34 | 0.70 | 0 |

(ground and clamp are inside physics and ai, not extra. The highway's earlier run had steps 17.2 in its
heavy frames and 9.5 over all frames, this one 12.3 and 5.3: the PC was busier. Read the shares, not the ms.)

What a sim step over 6 ms spends its time on: the AI cars, 61-67 % of the step on the three AI levels, and
inside the AI the driver's decision (`aiWant`, about a third), `applyGround` (about a quarter; it is also the
player's ground), the AI cars' own physics step (about a fifth) and clampWorld (about a tenth); then the loose
cones step (1.5-1.7 ms, 11-13 % on whaanga and mexico), the player's physics 1.3-1.4 ms and the race flow
0.7-0.9 ms. Traffic and its contacts are small except on the highway (contacts 0.59). The step is heavy in
every step, not one spike in a frame: the frame's slowest step has a median of 6.2 ms on whaanga and 6.5 on
mexico (p99 12-14 ms); so "one expensive step" is the normal AI step on these levels at x4, not a rare event.
Rare long steps exist too (max single step 300 ms whaanga, 270 ms mexico, 50-230 ms highway: loading or a
GC, not named). turini has no AI moving here: its 99 heavy frames are the player's physics (4.9 ms).

### 7.2 Fix 3, the start window: the phone log

Copied the log first (read only). It ends 12-20 22:xx UTC; loading-all became the default at 23:01, so it holds
NO run made with the default. It does hold 12-20 17:00-22:00 runs with `?loadall=1`: 23 runs, 267,830 race
frames (8,199 in the first 6 s), against 12-12..12-16 runs without it: 137 runs, 1,052,263 frames (50,089 in
the first 6 s). `node tools/phoneslow.mjs <copy> --since 2026-12-20` against `--since 2026-12-12 --until
2026-12-17` (new `--until`), first 6 s: slow frames 0-3 s 1.64 % -> 1.23 %, 3-6 s 0.57 % -> 1.08 %,
0-6 s together 590 of 50,089 (1.18 %) -> 96 of 8,199 (1.17 %). The 'start' class share of all slow frames
12.4 % -> 7.2 %. The frame before a slow 'start' frame: HUD layer 4.69 -> 1.90 ms, cars 4.05 -> 2.80 ms,
ground 1.21 -> 1.59 ms (88 slow start frames against 557). The levels differ between the two sets (the 12-20
runs are a few levels), so these are indications from a small sample: 96 slow frames. The owner's morning
`?report=1` runs on the default will be the first of the new loading; rerun the same two commands on them.

### 7.3 Candidates the clock names (not built)

- applyGround is about a quarter of the AI part and 2.2-2.4 ms of a heavy step on the AI levels; the ground
  lookups under it (zones, surface by the subtrack) are the sim's own calls: a per-car cache needs simhash
  TOTAL identical to be allowed.
- The loose-cone step (`stepLooseCones`, 1.5-1.7 ms on whaanga / mexico) builds `looseField`, `startVel` and
  closures every step even when nothing is loose near a car: an identical-result skip when no cone is awake
  is possible; simhash decides.
- `aiWant` (about a third of the AI time) is the AI's decision: out of scope (the AI is not to run at a lower
  rate).

### 7.4 ?coneskip and applyGround (12-21, after the first report)

?coneskip (`game/loosefield.ts`; KEPT 12-21 by the owner and made the default, the switch and the old path deleted): the loose-cone step keeps its list of cars and their start
velocities between steps instead of making four arrays a step. Same cars, same order, same calls (the cones'
own step, hit() for every car, the torn-off wheels and parts are untouched), so the result is the same by
construction. I did NOT skip the cone step itself in a step "with nothing near": stepCones already sleeps
resting objects (coneSleep.ts), and hit() has side effects (it clears what the car struck) that must still run.
Proof: simhash TOTAL 0bac57ad687ebd25859eebcb637001526f04f281902e2024d8f1897e9d8629c9 with &coneskip=1 (per
run hashes equal to the off run, e.g. thruston 8f6082817f4a3b2c); renderhash SAME with it on, crossovercross
340dc91c5fa86727 and whaanga 6eaef312eddf87ef (the same as off).
Sim clock A/B, PC, CPU x4, 5 AI, 30 s, three back-to-back pairs (order swapped), mean ms a frame, all frames:

| level | simCones off | simCones on | simStepMs off | simStepMs on |
|---|---|---|---|---|
| whaanga | 1.64 / 1.15 / 1.22 | 1.19 / 0.86 / 1.06 | 15.30 / 13.20 / 12.62 | 13.31 / 12.69 / 11.22 |
| mexico | 2.05 / 1.80 / 2.70 | 1.68 / 2.17 / 2.21 | 15.04 / 18.16 / 17.60 | 14.65 / 15.59 / 16.39 |

whaanga: cones lower in all three pairs (-0.45, -0.29, -0.16 ms; -27, -25, -13 %); the whole step differs by
-1.99, -0.51, -1.40 ms but the AI part moved by about as much in the same runs (ai 10.06 against 8.56 in
pair 1), so the step's total is noise-bound; the cones figure is the one this change touches. mexico: cones
lower in two pairs (-0.37, -0.49 ms), higher in one (+0.37, the pair run second-to-first), the PC was busier
there: not a clear result. Per step it is 0.1-0.4 ms a frame at x4, under the 1 ms noise line the project
uses: reported, the keep or drop is the owner's.

applyGround (wear.ts) - REPORT ONLY. CPU profile, PC, whaanga, 5 AI, 20 s, x4 (tools/profile.mjs, cpuprof.mjs):
the loop is 11,041 ms, stepWorld 3,916 (35 %), stepAI 2,556, applyGround 625 ms (16 % of stepWorld, 5.7 %
of the loop). scanSegments is the biggest single function of the whole profile (1,114 ms self, 10 % of the
loop), reached from querySubtrackInto (1,283 ms total) by bumpAt (1,010 total, the sim's and the draw's),
zoneAt (674), the snow edge band's edgeOf (646: what ?subtrackmemo narrows) and applyGround's own lookup.
Per car and step applyGround makes: one querySubtrack (a fresh hit object each time), 2 groundAt, 12 bumpAt
(3 per wheel: the height and two forward differences), 4 bankHeightAt, 4 wheelSurfaceAt in stepWear, bellyDepth.
Identical-result savings, by size:
- the fresh hit object of querySubtrack per car and step becomes a reused one: identical by construction,
  tiny (a garbage object a car a step).
- a car that has not moved (held on the grid before the green, or stopped): its heights and slopes are the
  same, but wear (ruts, water, ice) can change under it, so it needs a wear-version check: identical if the
  check is right; saves only in those moments.
- the three bumpAt samples of a wheel (0.3 m apart) each search the road again; using the first sample's
  segment as the start of the next two (as the near-hint search already does for the car) would cut most of
  that scanning, but the answer is the same by test (simhash), not by construction. A rough bound: if the
  lookups are two thirds of applyGround, two thirds of those save, about 0.4 of 625 ms, i.e. 2-3 % of the loop.
Nothing built.
