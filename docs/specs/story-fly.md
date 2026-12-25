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

## What would count as wrong
A line between two lands, a jump in speed or position, trees or hedges popping, a freeze, a blur or a
fade that shows, the home arriving before it is drawn.
