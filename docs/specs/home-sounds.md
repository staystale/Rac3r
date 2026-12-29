# HOME SOUNDS - the ambient sound of each Story home (PLAN, stage 2; nothing is in the game yet)

Stage 1 (done): tools/homesounds.mjs cuts the sounds and renders demo mixes for the owner's ear
(the sounds themselves are not in the repo until he says yes). Stage 2 below is built only after
that yes, behind `?homesounds`.

## What a home has
- Loops (steady textures, 9 to 10 s, mono 22050 Hz, cut to -23 LUFS): wind-open, wind-dark,
  breeze, hum (distant traffic), moat, fountain, crickets-a, crickets-b.
- One-shots (2 to 4 variants each, never the same one twice running): birds, dog, voice (muffled
  through a wall: low-passed to 430 Hz, 4-pole, so no word survives), car (rendered from the game's
  own baked engine loops, Doppler-bent), door, mower, gravel, crow, owl, ghost (three candidates).
- Per home and for day and night: the loops' gains and each one-shot's gain and gap (seconds) are
  DATA, `HOMES` in tools/lib/homesoundhomes.mjs, written to homes.json: `game` gaps for the game,
  `gap` for the demo. The game reads homes.json (a src/ copy as data), not code per home.
- Loudness is a gain on top of the stems, never baked in; the step from home to home is the gain
  table. Rain is not part of it: the game's own rain sounds play as they do now.

## Where it hooks in (new file src/audiohomes.ts, shaped like audiocrowdwind.ts)
1. Voices: buffers only (AudioBufferSource loops and one-shots), into the WORLD group
   (`outOf(live, 'world')`), so the sound settings, the group volume and mute, the pause-menu
   fall-away (glideRaceBus) and the loading-screen silence all apply as for the rest. No `<audio>`
   element and no silent media track is ever created; the phone's silent switch behaves as now
   (audioSession playback, a dead context rebuilt by onAudioReset).
2. Start and stop: where the hub scene is shown (menu/homeview.ts showHomeView and the home level
   start, story/homes.ts startHome / homeLevelId). The home's files load then (manifest entry
   `homesounds.<home>`, grabSound + loadWithRetry), only that home's. Fade in over about 2 s as the
   fly-in lands (menu/fly.ts: the landing, where rockIn starts), fade out over about 1 s when the
   fly-out starts or a race level loads; the buffers are dropped when another home or a race is
   entered.
3. Time of day: `CLOCK.isOn` and `calendarAt(CLOCK.globalS).hour` (the same read as
   homes/traffic.ts isQuietHour). Day and night are one blend, not a switch: loops glide between
   their day and night gain over about 20 s around dusk (19 to 21) and dawn (5 to 7); the night's
   crickets and owl come with the blend; the one-shots' gaps are those of the hour.
4. Weather: WEATHER.rain (as audio.ts feeds updateRainSound): the outdoor one-shots (birds, dog,
   crows, mower, gravel, owl) and the crickets fall to nothing as the rain rises; voices, doors,
   hum, wind and water stay. The rain loops are the game's.
5. Tyre rack and garage screens: the hub stays up behind them. Proposal: duck the home sound by
   6 dB while a garage or rack screen is open and bring it back on close (the owner decides).
6. Switch: `?homesounds` in src/core/fixes.ts (no room there: shorten long-standing comments),
   needs ?storyhub; a src/testlist.ts entry and a TODO.md note in the same commit. Off = no
   change at all, no file is requested.
7. Credits: one CREDITS.md row and one src/creditsdata.ts row per source (tools/homesounds.mjs
   writes sources.json: title, author, licence, page); Mixkit's licence needs no credit but the
   rows are kept as for the other Mixkit sounds.

## Cost
- Download per home: WAV 2.1 to 5.8 MB (detached least, semi most), as 64 kbps mp3 0.4 to 1.1 MB;
  all seven homes 11.8 MB WAV, 2.2 MB mp3 (the figures are in the stage 1 report). The game's
  loaders take mp3 through decodeAudioData, so the format is a stage 2 choice (proposal: mp3).
- Memory: decoded float32 is twice the WAV size, a few MB at most, freed on leaving the home.
- CPU: 1 to 4 loop voices and a one-shot now and then; to be measured on the phone-class device
  at stage 2 (frame time with and without), not assumed.

## ?homepass cars (src/world/levels/homes/traffic.ts)
The sound of a car follows the car the player sees: when a roaming car (ai/trafficRoam.ts) is
within about half a pass of its closest point to the view, play one `car-N` pass (the three
variants: small petrol, diesel, V8), its start timed so the loudest moment meets the car's nearest
point, at the home's pass gain, dB under the caravan's: caravan 0 (kind of loud), flat -4 (heard,
quieter), terraced -11, semi -17, detached, mansion and castle none (their roads carry no cars).
Without ?homepass the same files play on a timer at the home's `game` gap. The gap between
visits per home (traffic.ts HomeTraffic gains a number) is the second part of this job and is
reported apart. The mansion limo, when it exists, uses a quiet `car` variant at about -30 dB.

## Open choices for the owner
Which ghost candidate (A graveyard wind moan, B hollow tone, C breath of air); whether the garage
and rack screens duck the home; mp3 or WAV; the dog (one source bark is "angry", all are filtered
and echoed to sound far off); crickets at the flat (kept at the caravan's level so the climb stays
even).
