# HOME SOUNDS - the ambient sound of each Story home (PLAN for stage 2; nothing is in the game yet)

Stage 1 and round 2 (done): tools/homesounds.mjs cuts the sounds and renders demo mixes with the
SAME rules the game will use (seeded), so what the owner hears is what the game will do. The sounds
are not in the repo until he says yes. Stage 2 below is built only after that, behind `?homesounds`.

## The mixing plan (src/audiohomes.ts will do this live; tools/lib/homesoundmix.mjs is the model)
Data: `homes.json` (HOMES: per home and for day and night, the bed rows {pool, dB} and the
one-shot rows {kind, dB, game gap in seconds}; KINDS: the takes of each kind and its ranges;
MASTER_DB: one gain on all of it, now +8 dB over the table). Every file is a mono clip or take;
nothing is a single loop.

BEDS (one place per home and time, built from real recordings of that kind of place):
- A pool is 2 to 4 seamless clips of different lengths (17 to 46 s), cut from one or more
  recordings of the place. All clips are looped on their own length; two or three clips never
  line up.
- Every 8 to 25 s (random) one clip not playing fades in over 4 to 8 s (equal power) while the
  playing one fades out; the clip that comes in starts at a RANDOM place in its length, so no
  length ever repeats. At most two clips sound at once.
- A home's bed is a few pools summed: its place, the game's own wind.wav (three pitches, so the
  caravan and castle winds share the game's wind), crickets at night, the fountain or the moat.

ONE-SHOTS (birds, dogs, voices, doors, mower, gravel, crows, owl, ghosts, water laps and
trickles, passing cars, police): per kind a gap range in seconds (the game's gap) drawn at random;
some kinds sometimes cluster (a 1.2 to 4.5 s repeat 25 to 40 % of the time, the same dog), others
leave a long silence. Every play draws:
- a take at random from the kind's group, never the same twice running (dogs: a group of a small
  yappy puppy and a group of a bigger dog, picked at random; ghosts: A, B, C in turn);
- a level about 8 dB wide (+-4 dB), a pitch +-3 %, a place left or right (+-0.5 to 0.9; a car or
  the police sweeps across), and a "how far" setting from 0 to 1: low-pass from 14 kHz down to
  2.8 kHz, up to 6 dB quieter, an echo of 0.15 to 0.35 s up to 30 % (dogs, crows, birds, mower:
  far; voices, doors, cars: near).
- Voices are grains of crowd and room talk (90 ms, half reversed, shuffled) kept between 300 and
  1500 Hz in a small room: no word is understandable; two adults behind a wall at the caravan,
  quieter at the flat, terraced, semi, none above.

LEVELS: the table is balanced as bed lowest, then birds and insects, then dogs, doors, voices,
cars on top at the caravan, measured both full range and through a phone speaker filter (high-pass
450 Hz, 24 dB/oct, top roll-off 9 kHz); the day steps go down or stay level from the caravan to the
mansion; nights are quieter than days; crickets grow from the caravan to the castle. Rain is the
game's rain, not part of this.

## Where it hooks in (new file src/audiohomes.ts, shaped like audiocrowdwind.ts)
1. Voices: buffers only (AudioBufferSource clips with gain nodes, one-shots on a few spare
   voices) into the WORLD group (`outOf(live, 'world')`), so the sound settings, group volume and
   mute, the pause-menu fall-away (glideRaceBus) and the loading-screen silence apply as for the
   rest. No `<audio>` element and no silent media track is created; the silent switch behaves as
   now (audioSession playback, a dead context rebuilt by onAudioReset).
2. Start and stop: where the hub scene is shown (menu/homeview.ts showHomeView and the home level
   start, story/homes.ts startHome / homeLevelId). The home's files load then (manifest entry
   `homesounds.<home>`, grabSound + loadWithRetry), only that home's (and only the hour's pools,
   the other time's loaded as dusk or dawn nears). Fade in over about 2 s as the fly-in lands
   (menu/fly.ts), out over about 1 s when the fly-out starts or a race level loads; buffers are
   dropped on leaving.
3. Time of day: `CLOCK.isOn` and `calendarAt(CLOCK.globalS).hour` (as homes/traffic.ts
   isQuietHour). Day and night are one blend, not a switch: pools glide between their day and night
   gain over about 20 s around dusk (19 to 21) and dawn (5 to 7).
4. Weather: WEATHER.rain: the outdoor one-shots (birds, dog, crows, mower, gravel, owl) and
   the crickets fall to nothing as the rain rises; voices, doors, hum, wind and water stay. The
   rain loops are the game's.
5. Tyre rack and garage screens: proposal: duck the home sound by 6 dB while one is open (owner
   decides).
6. Switch `?homesounds` in src/core/fixes.ts (no room there: shorten long-standing comments),
   needs ?storyhub; a src/testlist.ts entry and a TODO.md note in the same commit. Off = no
   change, no file requested.
7. Credits: a CREDITS.md and src/creditsdata.ts row per source (tools/homesounds.mjs writes
   sources.json: title, author, licence, page).

## Cost (measured by the tool, report2.json)
- Files: 59 pool clips and takes shared by all homes; a home loads between 16 and 38 of them
  (day and night pools plus every take of its kinds).
- Size per home as 22.05 kHz WAV 16 to 23 MB (the whole set 89 MB; 44.1 kHz is exactly twice),
  as mp3 at 64 kbps (22.05 kHz) 2.9 to 4.2 MB, at 96 kbps (44.1 kHz) 4.4 to 6.3 MB. The 20 to
  40 s clips are the cost. Proposals: mp3 (the loaders decode through decodeAudioData), and load
  the current hour's pools first.
- Sounds playing at once: at most 2 clips per pool (during a 4 to 8 s crossfade), 2 to 4 pools
  in a home, so 3 to 8 streaming clips, plus 1 to 3 one-shots: at most about 11. Memory: decoded
  float32 is 4 bytes a sample, so about 0.09 MB per second at 22.05 kHz mono (twice at 44.1); a
  home is some 32 to 46 MB decoded at 22.05 kHz if every clip is kept, so keep only the hour's
  pools (about half) and drop the long takes after use. To be measured on the phone-class device at stage 2.
- CPU: one gain node per clip; the one-shot "how far" filter is one low-pass (a BiquadFilter) and a
  short delay per voice.

## ?homepass cars (src/world/levels/homes/traffic.ts)
The sound of a car follows the car the player sees: when a roaming car (ai/trafficRoam.ts) is
within about half a pass of its closest point to the view, play one `car-N` pass (small petrol,
diesel, V8: the game's own engine loops, Doppler-bent), its start timed so the loudest moment meets
the car's nearest point, at the home's gain: caravan the loudest, flat 4 dB under, terraced 11,
semi 19, detached, mansion and castle none. Without ?homepass the same files play on a timer at
the home's gap. The police car (the first three homes, rare, never two in a row) plays the game's
siren (assets/sound/rec-siren.wav) through the same Doppler pass, a little under a car's level.
The mansion limo, when it exists, uses a quiet car take.

## Open choices for the owner
Which owl (A one clean call, "hoo ... hu-hu-hooo"; B isolated single hoots, several takes) and
which ghost (A graveyard wind moan, B stretched tomb ambience, C stretched slow orchestra); the
MASTER_DB; whether the garage and rack screens duck the home; mp3 or WAV and the size above.
