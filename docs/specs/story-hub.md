# STORY HUB - YOUR HOME (?story + ?storyhub), step 1

Owner 12-21, from the claude.ai artifact "RAC3R Story Hub". With the switch off nothing changes.

## What it is
STORY (with a finished start) lands on YOUR HOME: a real little level the game's own renderer draws
from above, zoomed out. The first home is a static caravan on a cheap holiday park (Sunnyvale).
Only your current vehicle stands on your pitch (engine off, held). No vehicle owned: an empty pitch
and a hint to buy one. The scene follows the game clock and weather (dark with lamps lit at night,
rain, the season). The strip (MONEY, REP, LOAN) is always on top; the menu is below the scene in
portrait and on the left in landscape: EVENTS (big), GARAGE, BUY & SELL, BANK, MORE.

## Files
- world/levels/storyhubmap.ts (the layout, every number a place), storyhubdress.ts (caravans, old
  cars, yard things, lamps, signs, trees, hedge), storyhub.ts (the Level). Category 'test' (kept lit
  as a test ground), never listed: menu/tracks.ts inCat skips it; not in MENU_CATS.
- story/homes.ts: the HOMES table (name, caption, rep, cars; examples) and the pitch size from the
  longest buyable vehicle (tractor + trailer - kingpin overlap: Scanyah 6.0 + 13.6 trailer - 1 = 18.6
  m, + 2 m each end = 23 m: tools/scratch/_hubdata.mjs).
- game/hubscene.ts: the held camera view (CamState.scene via renderer.setScene), the garage zoom,
  the fly between the main menu and the home (flyOut / flyIn: the real camera lifts off, zooms out
  to 0.114 and slides sideways while the canvas blurs; a generic countryside (game/countryside.ts, a
  pre-made strip moved by CSS transforms on the compositor) slides in over it, covers the screen
  while the level swaps and swipes on until the new level is ready, then slides out; the camera
  lands on the held view, blur clearing; 1.0 s out, at least 0.45 s covered, 0.5 s out, 1.1 s in; menu/fly.ts moves the menu pieces), endHub. game/menuflow.ts enterHub: leaveRace, the
  level behind the loading screen, selectCar, the vehicle reset onto the pitch and parked
  (ai/standing.ts parkCar), shared.hub. game/sim.ts: while shared.hub the input is held still.
- menu/storyhome.ts (the home), storyscreens.ts (EVENTS, LICENCES, next screens, MORE, HOMES),
  storystrip.ts (the strip + the hub CSS). MenuApi.hub is the game's side (main.ts).
- render/props/parkbits.ts: bin, gas bottles, picnic table, washing line (flat rectangles).

## The park (m, y down)
Site road: a rounded rectangle x -70..76, y -34..34, 5.5 wide, the level's subtrack (clockwise).
Exit road from (66, 34) east to the public road (x 190, N-S, 7 wide). North row (11 pitches),
south row (7, west of yours), the island's two rows (11 each), caravans 12 m apart. YOUR PITCH: the
south row's east end: caravan at x 30, the vehicle's strip from x 39 for 23 m, hardstanding
concrete; the vehicle's nose 2 m short of the end. A speed hump (3 m table, 0.1 high) and two
puddles on the south road. Lamps along the roads (lit at night). Gate signs. Hedge (bushes) and
trees round it. Neighbours' cars: 5 real parked cars (Level.bays, asleep, ai/trafficParked.ts)
near your pitch, the rest drawn 'parkedcar' props.

## Camera
CamState.scene holds the view (centre m, zoom); the follow, the speed zoom and the HUD push skip
it. The centre is chosen so the pitch sits in the middle of the part of the screen the menu does not
cover (measured from the DOM), the zoom fits 56 x 40 m (never past ZOOM_MIN). GARAGE eases in on the
vehicle (0.7 s, wall clock) then opens the existing garage with the Story's owned cars only
(Menu.storyOwned).

## Transitions
STORY: the picture zooms out and blurs (0.5 s, CSS on the canvas, wall clock), the hub loads behind
it (the loading screen if on), then the picture settles in (0.5 s). MAIN MENU in the hub: the same
reversed, onto the menu race, which starts as it does now.

## EVENTS -> LICENCES
LICENCES lists the driving licence with the Test Centre missions 1-5 inside, through the existing
showMissionList (ticks, blue passed, LICENCE HELD), then ADVANCED and ARDS locked. The other groups
are locked with their reason (NEEDS LICENCE / COMING NEXT / ARDS / REP + CAR SPEC). The mission end
sheet's MISSIONS and HOME buttons return here (Menu.homeBack).

## Not yet
BUY & SELL and BANK are plain "next" screens. Owned cars come from the save (empty until BUY exists);
`&hubcar=ID` stands a car on the pitch for looking (the garage then lists it). Pause menu EXIT in a
mission still goes to the main menu. Step 2: the drive-out on launch.
