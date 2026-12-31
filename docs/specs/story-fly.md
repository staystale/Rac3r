# The Story fly over endless fields: the build plan

Owner 12-25 (NOTES, STORY FLY): from the menu race the camera flies over fields built as it goes, for
as long as the home takes to load, then the home joins on ahead and the camera swings in; the same on
the way back. No road, no clouds, no visible change of scene. Perhaps a car now and then on the public
road outside the park. Behind a new switch (`?flyfields`, needs `?flylive`) until passed.

## Why it shows today
- Each level's countryside is a lattice of fields seeded by its OWN id (world/countryside.ts `seed`),
  so the hand-over (game/handover.ts) fades between two different lands.
- The land ends 700 m past the floor (`COUNTRY_MARGIN_M`); at the peak the ground is the level's one
  overview picture (render/overviewjob.ts), so it cannot run on.
- The level change itself is short: 5 ms at CPU x1, 20 at x4 (main.ts, the home is built at start-up).
  The wait is the new level's overview and landing tiles, painted in 30 ms slices for up to 3 s
  (hubscene.ts readyViews). To be measured again on the phone bundle before building.

## The land: one function of place
1. A LAND FRAME: `{ seed, offX, offY }`. countryside.ts lays its lattice at world + offset with that
   seed. With no trip on, seed and offset are today's, so nothing changes.
2. A trip starts: its frame is the leaving level's own. At the swap the arriving level is given the same
   seed and the offset that puts it further along the trip: land under the camera is the same land.
   The arriving level keeps that frame while it is up (its fields only show off its own floor).
3. Biome levels (desert, dry, mountain, snow): their biome already fades to green fields with distance;
   the trip is over the green part.

## The fields strip: what covers the change
4. Once only countryside is on screen, a layer over the game shows strips of that land, one screen high,
   painted by the game's own ground, hedge and tree painters at the peak's scale (about 2.6 css px a
   metre: a phone screen is a small picture). It scrolls on the compositor, so a busy page never stops it.
5. Strips are painted ahead, at least 3 screens in hand before the swap, more in slices after it, and a
   strip is reused once it has left the screen: no end, and a fixed amount of memory.
6. Under it the level changes and is readied as now (readyViews). When it is ready, the trip's length is
   known: the arriving level's offset is set so the home lies a whole number of screens ahead.
7. The live camera then moves with the strip, on the same land, and the strip goes: nothing to see. The
   camera slows and lands as today.

## Order of work, each step checked before the next
A. Measure (phone bundle, CPU x4): swap, overview, landing tiles, longest single pause, both ways.
B. The land frame (1-3), with a check that the two levels' cells match across the swap, and that with
   the switch off every cell is as before.
C. The strip painter: one strip beside the live game's picture of the same place, pixel difference.
D. The endless layer, the swap and the join, both ways, both phone shapes; frame-by-frame film, looked
   at by the foreman before the owner sees anything.
E. The pauses longer than the strips in hand cannot happen: cap, and hold the cruise until ready.
F. Afterwards, if wanted: a few cars on the road outside the park.

## Sharper ground and an even clock (?flysharp, needs ?flyfields)
- The sheets are painted at the peak's scale (zoom about 0.115), the live tiles take over under
  zoom 0.28: for the end of the climb and the start of the landing the sheet is shown up to 2.4 x
  larger than painted, and the swap to tiles shows. A DENSER SHEET (`game/flydense.ts`,
  `createDenseSheet`) is painted as finely as the tiles are at 0.28 over the ground the camera
  shows between 0.28 and 0.19 (`DENSE_FROM_ZOOM`; the sheets are stretched at most 1.65 x below
  that), drawn over the ordinary sheets in those frames only (`FieldPath.ground(look)`: it must
  hold the whole screen's ground, else the ordinary sheets show). No blend, no fade: it is the same
  density as the tiles, so there is nothing to blend.
- It is painted in the work slices after the sheets the camera needs (climb: after the first
  sheets, in the climb's own slices; landing: after the strips and sheets of the join, and while
  live over the new land). If it is not whole in time the ordinary sheet shows (`stats.denseMissed`);
  the trip is never held for it. One at a time: the climb's goes when the camera is under 0.19 or
  the leg changes (`FieldPath.enter`), the landing's when the tiles take over. Memory:
  `stats.denseMb` (about 2.3 MB measured at 390x844 and 844x390), refused over `DENSE_MOST_MB`.
- The trip's clock: with the switch on a slow frame moves the camera as far as the time it took
  (the step is cut only at `PAUSE_MAX_MS`, a hidden page), where it was cut at 100 ms (slow motion,
  then a jump to the layer's speed). Only `step()` reads that step. The camera is still held back
  when the ground ahead is not painted (`liveMetres`), so a machine that paints slower than the
  camera flies waits, as before.
- THE SKY on the way to the home (game/flysky.ts): the rain, snow, wetness, air and track
  temperature and the field's levels (the water and snow lying) move from the menu race's to the
  home's by the trip's progress and are the home's by the earliest metres the level can be changed
  at; they are applied again after the change, over what the home's start dealt. The home's are the
  world weather at the game clock and the levels as a start deals them with the dice at the middle
  of each range (`world/coverfield.ts startLevels`, the rule a real start uses). The layer's rain
  follows the weather at once (no easing). The way back is not moved: the menu race's weather is
  dealt after the change.
- MEASURED AND NOT KEPT: keeping the GPU field (the water and snow lying) and the hill shading
  over the sheets. Their cells are CPU chunks: about 1.5 to 2 s of CPU a sheet for the field alone
  (a trip of 67 s that never reached the change, 0 strips, the camera held 108 times) against about
  1.1 s of flight a sheet at the cruise. So the water, snow and shading still arrive with the live
  tiles at the hand-over zoom 0.28.
- THE VEIL (render/flyveil.ts): from the zoom the tiles take over at (0.28) the denser sheet stays
  drawn over the live ground, over the tiles AND their shading and field, and fades 1 to 0 over
  `VEIL_MS` 500 ms, so the stripes, water, ice and snow come up as it fades; the cars, props and
  HUD are on the 2D canvas above it and never doubled. It fades by time because the home's own zoom
  is only 0.304 (the landing has about 80 ms left past 0.28): the trip stays up about 0.42 s after
  the landing. It is drawn only when the denser sheet holds the whole screen. A tap in the tail
  takes it off in 100 ms; a new fly ends the tail at once (`settleFlyTail`). Not mirrored on the
  way out (the denser sheet is rarely ready at the start).
- THE HOME'S COVER FIELD ahead of the landing (`warmHome`, `FlyView.warmField`): the field's
  chunks (the water, snow and ice lying) over the home's view at 0.28 are made in the covered phases
  at the field's own 2 ms a frame budget, so they do not fill in over the second after the landing.
  Chunks made: 0 missing at the veil's start (`stats.fieldMissingAtVeil`).
- The sky on the way moves 4 a second (`moveSky`), the field's levels and the light only at the
  home's: moving the levels every step cost the cruise a frame in two (measured: median 50 to 67 ms,
  p95 100 to 150), and nothing draws them before the tiles.

## What would count as wrong
A line between two lands, a jump in speed or position, trees or hedges popping, a freeze, a blur or a
fade that shows, the home arriving before it is drawn.

## The hand-over (?flyhand, game/flyhand.ts)
The fields move by a CSS animation on the compositor, which shows their place at display time; the
live canvas shows the place read at the start of its frame. The land therefore stepped by the speed
times the lag at the switch (back at the fields' going, forward at their coming). With ?flyhand the
live game draws under the fields from the frame the take-over place is reached; the fields' motion
is cancelled and set by the frame step (the canvas's pipeline), starting where the animation would
show them one frame on (the lag is the frame length, guessed from the frames seen, 1 frame at
first), the lead eased to 0 over 0.4 s by a slightly slower speed. The fields go after 15 frames
at least with the lead gone and 4 calm frames in a row, never later than 0.9 s or past the strips
in hand (`stats.handCapped`). The strips are painted 0.9 s of flight further for it. The other way
the fields start one frame back. Work in those frames is the live slice (6 ms).

## One world, one flight (?flyworld; needs ?flyhand, ?flylook, ?openedge)
- ONE WORLD (game/menuworld.ts): with a Story save and its clock on, the menu race has the home's
  sun (`setLevelClimate(climate, sunClimate)`) and, at a track in the home's climate, the world's
  weather plan, as a Story race does. Its water and snow lying start at the middle of their ranges
  (`WeatherPlan.isEven`), as `homeSky` deals them. A track abroad keeps its climate's weather: the
  sky then moves over the trip both ways (`carrySky` on the way back).
- ONE PAINTING: there is no second look. The strips go on from the last one in hand
  (phase `joining` straight from the change) and nothing on the screen is painted again. A field's
  crop, bands, hedge gaps, bushes and tone are dealt from its place on the LAND (`CellLand`), so
  they are the same wherever the land is laid; within 150 m of a floor the fields show their real
  kind, as the live tiles do, the fly's own crops coming in up to 500 m (`cropsShare`).
- A LAND GIVES WAY BIT BY BIT (world/countryblend.ts): from 300 to 1100 m past the floor each piece
  is dealt the level's land, a land between (desert - dry - green, snow - mountain - green) or the
  green one by its distance; each tree its climate and kind the same way (a green level's trees
  from 30 to 230 m).
- ONE MOTION: the compositor moves the fields while the level changes; 1.2 s before the take-over
  the frame step takes them (`settleLayer`) and eases their lead away, so at the take-over there is
  none left; the live camera goes by the paced frame time; the speed on the screen and the zoom
  start and stop smoothly (`speedShare`, `easeFly`). The menu's pieces are set to rock in while the
  fields still cover the screen.
- THE JOIN is laid as soon as the new level is up, in strips still 0.7 to 1.8 s ahead of the
  screen by how fast the device paints (`firstUnseen`); strips already painted past it are dropped and painted again, unseen. The last
  200 m of a land's way, nearly all green, count as farmland to join to.
- WORK UNDER THE FIELDS (`readyLand`, game/racewarm.ts): the landing's tiles, the walls' reach field
  and the race drivers' speed plans are made while the fields cover the screen; the fields stay till
  they are. These calls only fill caches: no step, no dice, no time, so the race is the same one.
- THE CLIMB'S OWN HAND-OVER (`climbVeil`): the first sheet comes up over the live tiles from the
  climb's start to the zoom the sheets take over at (0.2 s), as the landing's veil goes the other way.
- GROUND SHEETS: once all that is needed is painted, the sheets on to the landing are painted too,
  still under the fields (up to 11 kept); over the level come to a sheet grows 40 rows at a time,
  not 96 (before the change the strips wait for the sheets: thin bands there made the flight longer).
- ONE PAINTER: a fly sheet is one big ground tile, painted by the tiles' own painter
  (`drawTileLayers`, `view.fillsOnGpu`), and the fields, the lying water and snow and the hill
  shading over it are the GPU's, as in a level (`isShaded` lift, `warmLand`). So a field from up
  high is the same picture as in the level.
  Land with nothing of the level in it (render/farland.ts `isFarLand`) is shaded and watered in
  32 m blocks (render/farshade.ts, render/farfield.ts): the same bytes as chunk by chunk (checked
  when it was built). The strips' shading has grids of its own (`inFarLand`), which
  become the live view's when it comes to that land (`enterFarLand`).
- PAINTED AHEAD (game/flyahead.ts): sheets lie on a grid that starts at the floor's edge, so they are
  the same from one fly to the next. While the home idles, those a climb from here
  shows, the first three past the floor and the climb's shading are made in what is left of a frame;
  a fly takes what is there and paints the rest itself. Not over the menu race: measured, it had no
  frame time to spare, so the way in paints all its own from the tap on.
- THE HIGHWAY MENU RACE (about 1 in 5) keeps the old way with its cross-fade in this version.
- THE RACE BEHIND THE CLIMB: from the zoom of the sheets on its drivers think every 4th step
  (`thinkSteps`), and it is held once none of its cars is in view (`isRacePast`).
- A SLOW DEVICE (mean frame over 50 ms) paints in 40 ms pieces, so that the fields cover the screen
  before the cruise's 8 s are up; a sheet's bands are cut by how long the last one took.
- THE SKY MOVES FOR THE EYE ONLY over a race (`applySky` isShowOnly, `holdWeather`): its drivers are
  not told of each step of the wetness (every one would plan the whole track again in one frame).
  The race come to has its own true weather before its first step.
- The climb waits only for the ground its frames show (`climbSouthY`, `cutSouth`): a sheet that
  reaches further back ends there. tools/scratch/n61-taps.mjs looks for ground without a sheet in
  every live frame, for taps from several places of the menu race (n61-flyrec.mjs TAPS).
- The level's own shade, water and wet chunks are made under the fields before the live flight and
  kept as bytes (`makeLandAhead`, render/chunkstore.ts); dropped when the landing starts.
- Checked by tools/scratch/n61-flyrec.mjs with n61-flyread.mjs (the motion) and n61-flypics.mjs (the pictures).
