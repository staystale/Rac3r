# HOME SCENES - a hub scene for every Story home, and THE CARSTLE (AS BUILT: S0 and the outsides)

AS BUILT (12-26): the shared builder and the six outsides exist, seen by ?homeshow=<id> (flat,
terrace, semi, detached, mansion, carstle; needs ?story and ?storyhub; off = the caravan park).
Buying and moving home, prices, the drive-out and the Carstle's track as a race are not built.
- src/world/levels/homes/scene.ts: the HomeScene type (road loop, exit, zones, paint, props,
  barriers, lamps, neighbours' bays, hedge, where the vehicle stands, the view the hub holds, the
  yard, the rack) and the accessors the hub reads (homeScene, homeRackSpots, homeYard).
  build.ts: the one builder (buildHomeLevel). parts.ts: the shared parts (rounded road loop, rows
  of painted bays and the yard that parks cars in them, grid rack and its mesh cage, lorry bay,
  lamps, trees, hedges). caravan.ts, flat.ts, terrace.ts, semi.ts, detached.ts, mansion.ts,
  carstle.ts: one scene each, as data.
- Level ids: 'storyhub' (caravan), 'storyhub-<home id>'; story/homes.ts isHomeLevel(id),
  homeLevelId(), startHome() (the home shown); CARSTLE is a Home outside HOMES (rep 1500, 100 cars,
  150 sets: PROPOSALS) so the HOMES screen and the NEXT HOME bar do not change.
- Painters: render/props/homeroofs.ts (flats, house, shed), estate.ts (binstore, trampoline,
  fountain, water, greenhouse, pillar, portico, flowerbed, trolley, sofa, keep, roundtower,
  stonewall, drawbridge).
- Parking: story/yardpark.ts parks cars in a yard; a yard with slotM (painted bays) gives each
  car whole bays and calms its wonkiness. A rig at home stands in the scene's own lorry bay
  (isRigInRow false) and takes no place in the rows.
- Check: node tools/homecheck.mjs (capacity with mixed fleets, no overlaps, rack inside its cage).

AS BUILT (12-28): ?homebuy (HOMES page, VIEW, BUY in full or on a mortgage, story/homebuy.ts) and
?carstle (needs ?homebuy). With ?carstle the Carstle is on sale (rep 1500, 400,000 / 200,000
deposit, 100 cars, 150 sets) and buying it picks one of three tracks (menu/carstlepick.ts: PICK
YOUR TRACK, then the track's name, its outline, THIS CANNOT BE CHANGED and LOCK IT IN which pays),
written with the purchase as save.carstleTrack ('a', 'b' or 'c': story/save.ts homeFields drops a
Carstle without a valid track, and a track without the Carstle). The tracks are data in
world/levels/homes/carstletracks.ts (control points, start, gaps in the curtain wall) and become
the Carstle scene's road: kerb lines, the start line, plank decks over the moat where the road
crosses it, gaps in the wall (THROUGH THE CASTLE), trees and props off the road, floor sized to the
road. Level ids: 'storyhub-carstle' (before the pick: the grounds with the three tracks as faint
lines and no road), 'storyhub-carstle-a|b|c' (the home), and the same with '-track' (driven from
EVENTS, THE CARSTLE TRACK: the same scene with the lane out's gate shut and the car on the grid
behind the lap line; free laps, a test drive's rules: nothing is kept). Checks:
node tools/carstlecheck.mjs (road, solids, bridges, gate, grid, the card figures), the lap driver
on each '-track' level. The tracks' lap and corner figures are measured by
tools/scratch/_carstlelayouts.mjs measure(); TRACK_FACTS must equal them.

THE MOAT, THE DECKS AND WOOD (12-29, as built and run): the moat is the game's own water in a very
steep ditch. world/levels/homes/carstlemoat.ts: one terrain bump of kind 'ring' (world/terrain.ts:
the outline of a rectangle dug in, flat floor 1.6 m from the middle line, sin^2 walls up to the lip
at 3.4 m, 1.5 m deep, flat cuts where a crossing lies, easing over 2.5 m; a cut with a 5th number is
a RAMP: the floor rises to the ground over that many metres), the water as scenery water covers
(water: true, permanent like the fords', 2 m either side of the middle line) along the ring's four
sides and four rounded corners, crossings as flat strips whose ends lie on road points (so the
road's wood sectors and the deck begin and end together; distances are the road's own chord sums),
with wood zones (SURFACES.wood, ground art woodY / woodX) and wood sectors on the road, the side
beams as the 'drawbridge' prop with look 'beams'. A ramp (rampsFor) lies in each stretch of ditch
between decks and the front's corner towers: a rolling car climbs out, one from rest in the water
does not (the water drags it), RESET always works. carstlebank.ts: the ditch walls are stone
courses painted lip to water in the castle's stone colours (lit side lighter, the side away from the
props' light, which falls from the top left, a step darker, upright joints staggered), a dark line
at the water, and the bed is dark asphalt (SURFACES.tarmac zones under the water, so a tyre's wake
shows a dark bed, not grass). SURFACES.wood (world/surfaces.ts):
hard, mu 0.88, rough 0.010, plough 0, no mark, no spray; WET_MU wood damp 0.62 / puddle 0.50
(tarmac 0.72 / 0.58, concrete 0.68 / 0.56). Where a surface id is named: cars.ts SURF_GROUP (wood:
tarmac group: tyre grip, wear, heat), audioroad.ts HARD_SURFACES (hard: the roll and squeal) and
audiowood.ts (the plank knock, variants 1 and 3 of assets/sound/woodroad, matched by the knock
alone), ai/sideRoom.ts HARD, ai/lineLimits.ts isLoose (wood is not loose), world/countryband.ts
MAN_MADE, render/glfield.ts ROAD_IDS, render/ground/covers.ts puddle tints, render/ground/art.ts
(wood, woodY, woodX) and render/textures.ts 'planks'. roll.ts PCT has no wood row: it falls to
PCT_HARD (0.5) as concrete does.

BESIDE THE TRACKS (carstlerunoff.ts, 12-29): the road's edge lines are painted (not soft barriers),
cut at the moat's bank; armco only where a car leaving the road would reach the castle's stone or
the moat (8 m on a straight, 0.6 x radius + 12 m, cap 45 m, outside a bend) and along both sides of
every deck; a gravel trap (1.5 m lawn, 4 m gravel) outside each bend tighter than 45 m that has no
rail; trees keep the kerb's width and the crown's radius off the road; the lap's lamps are the
circuits' plan (world/lampplan.ts) where a lamp may stand; the castle's stone is 'rock' to hit
(build.ts solidsOf). TEST MODE (?carstle): menu/tracks.ts lists the Carstle track the Story save
holds (story/homes.ts ownedCarstleTrackLevel) as YOUR CIRCUIT; only the Story's own laps reach
the cabinet (game/carstlelap.ts needs shared.testDrive). A 20-car grid is clear of the decks, the
lane and the moat on all three tracks (carstlecheck): track C's start line is on its long straight
for that. The lake in the grounds is a scenery-water cover. Checks: tools/carstlecheck.mjs; field
runs tools/scratch/_carstlefield.mjs (19 AI, 3 laps); picture tools _carstlemoatshots,
_carstlebeside, _carstleowner.

GARAGES AND THE CARSTLE'S 250 (?homegarage, 12-30, off by default; stages 1 and 2): at the detached,
mansion and Carstle a garage stands beside the parked cars: a pitched roof in that home's own palette
(house prop, tile / stone) with doors facing the cars (Prop.doors, render/props/homeroofs.ts
drawGarageDoors: a door row on the front edge and a tyre on the roof), a short apron of the home's
own ground. HomeScene.garage is its footprint (the tap and the flicker). The outside tyre yards,
cages and stacks of these three homes are gone: the stacks stand only while a tyre screen is up
(game/hubrack.ts), at the same rack places (nothing about the rack, its limit or its sets changes).
A tap on the garage (menu/homecartaps.ts addGarageTap, cut back from the car and house taps) flickers
white and opens the same TYRE RACK; only at your own home (isOwnHome). The first time you own such a
home, a card YOUR GARAGE / TAP IT FOR YOUR TYRES (story/guides.ts, kept in save.cards.guides, shown by
menu/owncards.ts; a save without the field is told once). The Carstle holds 250 (Home.cars): the
gravel first, then Yard.overflow (story/yardpark.ts): fields of looser, wonkier rows (carstle.ts
fieldYards: west of the apron clear of the moat's bank, the strip north of it, the lawn east of the
moat), all clear of the three tracks and their run-off. The mansion's ring drive is wider and a
little larger (13.5 m, 7.2 m wide) for long vehicles. Checks: tools/homecheck.mjs,
tools/scratch/_n58fill.mjs (cars placed), _n58exit.mjs (every car can leave), _n58ring.mjs (the
ring against long vehicles), _n58shots.mjs, _n58perf.mjs.
THE PARKED CARS IN ONE PICTURE (same switch, every home; render/parkedbake.ts): the cars standing at
your home (ai/trafficParked.ts isHome, asleep) are painted once onto a screen-sized layer with the live
car's own call (render/screen.ts drawSharpCar) and blitted once a frame; 2 ms of baking a frame, after
the view has stood still 8 frames; a car that moves, wakes or changes (read in full, 16 a frame) leaves
the layer in its frame (its 128 px tiles are painted again from the cars left) and is drawn live; any
change of view or light drops the layer to live drawing. Their own pictures are freed as baked and
game/hubcars.ts paints the models' pictures a few a frame ahead (warmPictures). The sets stand out
when the garage is tapped, before the camera moves, and go back in once it is back (game/hubrack.ts
stacksOut, game/hubscene.ts zoomBack). Tools: _n58bake.mjs (layer against live), _n58perf.mjs BOTH=1.

# HOME SCENES - the PLAN as first written (the numbers below are proposals; the code wins)

Worker GHS, branch worker/homescenes, step 1 of N: read and propose. src/ is untouched. Sources:
NOTES.md OWNER 12-21 HOMES, OWNER 12-21 STORY HUB (+ MOCKUP), OWNER 12-24 CARS AT HOME;
docs/specs/story-hub.md. Every number below is a PROPOSAL to tune in the build; the code facts
are checked against this branch.

## 1. How the caravan scene is built today

One level, id 'storyhub', built once by world/levels/storyhub.ts buildStoryHub (registered in
world/levels/index.ts line 494 under FIX.storyhub; category 'test' in category.ts; hidden from track
lists by menu/tracks.ts line 198). Its files:
- world/levels/storyhubmap.ts: the layout as numbers (m, y down). SITE (road rectangle -70..76 x
  -34..34, 5.5 wide), EXIT + PUBLIC (exit road to a N-S public road at x 190), FLOOR_HALF_X_M 230 /
  FLOOR_HALF_Y_M 700, myPitch() (caravan, car spawn, hardstanding), southRowX / northRowX /
  islandRowX (neighbour statics), rackSpots(count) (tidy rows of tyre stacks, 1.5 m grid).
- storyhubdress.ts: statics, NEAR_CARS bays (real asleep cars), drawn old cars, lamps, trees, hedge.
- storyhub.ts: assembles the Level: subtrack = the site road (createSubtrack dense, closed), lanes
  (exit, public road), zones (concrete pads), kerbs (barriers), paint, bumps, covers, solids
  (solidsFromProps), bays, bushes beds, spawn, bounds, floor.
- story/homes.ts: HOMES table (id, name, caption, rep, cars, rack) + pitchRoomM() = longest buyable
  vehicle (Scanyah 6.0 + trailer 13.6 - 1 = 18.6 m, + 2 x 2 m) = 23 m. startHome() always returns
  HOMES[0]: moving home is not built.
- game/hubscene.ts: the held camera. WANT_M = 56 x 40 m, pitchMiddle() = myPitch().pad, fitZoom
  clamps to ZOOM_MIN (render.ts, 0.30). Measured: PPM at zoom 1 is 18..26 px/m (PPM_DIV 17), so on
  a 390 px phone 56 m across is zoom 0.30 = 6.9 px/m: the caravan frame already sits AT the clamp.
  A bigger frame needs a lower floor for the hub scene (the fly already goes to 0.1: FLOOR_ZOOM).
- game/hubrack.ts: wantedStacks() reads rackSpots(); only runs while LEVEL.id === 'storyhub'.
- game/menuflow.ts enterHub: loads the level, standVehicle puts the car on the pitch (ai/standing.ts
  parkCar). Leaving = menu/storyhome.ts hub.leave / flyOut; the DRIVE-OUT is not built (story-hub.md
  "Step 2"). ai/driveOut.ts is stuck-recovery, not this.
- The id 'storyhub' is tested by string in: game/loop.ts 194 (home clock), game/menuflow.ts 270, 272,
  275, 284, game/hubrack.ts 50, main.ts 318 + 335, menu/tracks.ts 198, world/levels/category.ts 51,
  index.ts 494 (nine places).

What a second home needs: a HomeScene DATA object per home and ONE shared builder (storyhub.ts
becomes buildHomeLevel(scene)); storyhubmap.ts becomes the caravan's data file. Proposed shape, new
folder world/levels/homes/ (caravan.ts moved, flat.ts, terrace.ts, semi.ts, detached.ts, mansion.ts,
carstle.ts, scene.ts for the type + builder):
  { id, floor, site road pts, lanes[] (exit, public), zones[], buildings: Prop[], plot edges
    (fences, hedges, walls: Barrier/bush beds), neighbours: Prop[], parking: ParkSpot[],
    rack: {area rects}, lorry: {x,y,heading,lenM,widM}, driveOut: Point[], frame: {x,y,w,h},
    spawn, lamps, trees, base surface }.
Level ids: keep 'storyhub' for the caravan, add 'storyhub-flat' ... 'storyhub-carstle', and replace
the nine string tests with one isHomeLevel(id) in story/homes.ts (a one-step refactor, no look change).
GH2 (?homecars) is building parking spots for the caravan; this plan assumes its spot is
{x, y, heading, tag} in the home's data and per-car wonk applied at draw time. Agree the type with GH2
before step 2 (not on this branch: no homecars in src today).

## 2. The homes (m, y down; one sketch each). Car capacity, rack and the proposal's table

| home | rep | cars (owner: ~10-12 -> ~100) | rack (HOMES.rack today) | frame m (W x H) | zoom at 390 px |
| caravan | 0 | 12 | 20 (20) | 56 x 40 | 0.30 |
| flat | 200 | 16 | 30 (30) | 56 x 40 | 0.30 |
| terraced | 400 | 24 | 40 (40) | 64 x 46 | 0.26 |
| semi | 600 | 32 | 50 (50) | 76 x 54 | 0.22 |
| detached | 800 | 48 | 75 (75) | 96 x 68 | 0.17 |
| mansion | 1000 | 72 | 100 (100) | 124 x 88 | 0.135 |
| Carstle | 1500 | 100 | 150 (new) | 160 x 114 (+ track view) | 0.105 |
Car size 4.5 x 2 m reads 31 px (caravan) .. 12 px (Carstle) tall on a 390 px phone: still a car.
HOMES.cars today (1,1,2,2,4,8) means something else (garage places) and contradicts OWNER 12-24: the
build replaces it with parking (capacity above) and the rack stays. A spot is 3.2 m x 6 m on a grid
(the car 4.5 m + gap), the nearest-to-door spots fill first so the frame always shows the newest.
Lorry bay: 23 x 4.2 m (pitchRoomM today) kept clear in every home, drawn as a hatched/marked bay,
at the edge of the frame so a Scanyah + trailer fits without covering cars. Cars beyond what the
frame shows (only detached up) sit in spots outside it: seen in the garage list and when the view
is eased out, which is the Carstle's TRACK view mechanism reused (section 3).

FLAT (200): a 1960s block of flats, the car park behind it. Building 40 x 12 m (flat roof, windows
row), a rear tarmac car park 52 x 22 m with painted bays (allowed: "some better homes may have them"),
bin store, a side lane to a one-way estate road and the public road. Parking: 16 in two rows of 8
inside the lot. Rack: a caged compound at the end of the lot (6 x 10 m, mesh fence), 5 x 6 stacks.
Lorry: the last 23 m of the lot's end row (a double-length marked bay). Neighbours: other blocks
and a tower silhouette beyond the hedge. Drive-out: spot -> lot aisle -> barrier arm -> estate road ->
public road east. Frame 56 x 40 as the caravan.

TERRACED (400): a row of 8 brick houses on a street, yours the third. Street 7 m wide with a kerb,
pavement 2 m, front gardens 6 m (low wall). Parking: ON the street and half-on-pavement, 24 cars
along 90 m of street both sides (10 each side + 4 in a dead end) - the street IS the home, wonky
cars suit it. Rack: in the front garden and on a hardstanding at the street's end (stacks 1.5 m
grid, 40 = 4 x 10). Lorry: a lay-by 23 x 4.2 m at the corner (a street with space for a lorry is the
joke: it blocks the pavement). Neighbours: the rest of the row, back-to-back streets north and south.
Drive-out: spot -> along the street -> T-junction -> main road. Frame 64 x 46.

SEMI (600): a semi on a cul-de-sac with a drive. House 9 x 8 m, drive 14 m long x 6 m wide (3 cars),
front lawn, side gate; the cul-de-sac bulb 40 m across with kerb parking round it (28 more), a
neighbour's semi attached. Parking 32: drive 3, bulb ring 20, verge strips 9. Rack: side-garden
hardstanding behind a fence, 50 = 5 x 10. Lorry: along the bulb's straight stem (a 23 m stretch kept
free), tight - the lorry blocks the neighbours: a story beat. Drive-out: ring -> stem -> estate
road -> main road. Frame 76 x 54.

DETACHED + GARAGE (800): a large house 16 x 10 m and a double garage 7 x 6 m (the garage door is
the existing 'garagerow' prop family: render/props/buildings.ts drawGarageRow), a lawn, a tall hedge
all round, a gravel drive 10 m wide sweeping out to a gate on a lane; the plot 90 x 60 m. Parking 48:
the drive's apron 24 in a block, a gravel paddock beside the house 24. Rack: a tyre shed yard beside
the garage, 75 = 5 x 15. Lorry: its own gravel bay along the garage side, 23 x 5 m under a lamp.
Neighbours: two more plots, a field, a pond. Drive-out: apron -> drive -> gate (opens) -> lane ->
public road. Frame 96 x 68.

MANSION + GATES (1000): a pale stone mansion 40 x 18 m with wings, a front fountain circle (30 m
across), a long drive from big gates (stone pillars, lamps) 60 m down to the house, lawns, formal
hedges, a tree belt. Plot 160 x 110 m. Parking 72: a cobbled forecourt 48 + a side courtyard 24
(rows with 3.2 m x 6 m spots). Rack: a walled yard behind the garages, 100 = 10 x 10. Lorry: a
service court at the east wing, 23 x 5 m, its own gate. Drive-out: forecourt -> circle -> drive ->
gates -> private road -> public road, 150 m: the longest route, tap-to-skip as ever. Frame 124 x 88.

All homes: the road outside is the existing PUBLIC road style (7 m tarmac), so the drive-out meets
the same world edge the fly uses (storyhubmap PUBLIC at x 190). The hub's time, weather and lamps
stay as today (lamps: parkLamps; lit at night by the level, weather by menuflow worldPlan).

## 3. THE CARSTLE (1500 rep) and its private test track

THE SCENE. A castle (keep 30 x 30 m with four round corner towers, curtain wall 70 x 54 m, a
gatehouse, a moat on three sides, a drawbridge as a flat plank prop) on a hill in 400 x 300 m of
parkland. Props: no castle or house prop exists, so new draw functions are needed (priority list in
section 5). Reuse: the 'tower' and 'twintower' drawers (render/props/structures.ts drawTower,
drawTwinTower) for the corner towers, 'garagerow' for the stable block, bush beds (bushes
{beds}) for hedges, tree props, lamps. Parody-style names only; no real castle copied (the real
Castle Combe circuit venue in castle-cum-venue.ts is a separate thing and is not touched).
Courtyard at the front: 100 parking spots on a gravel apron in 5 rows of 20 (a 64 x 36 m block),
the rack in the outer bailey (a walled yard, 150 = 10 x 15), the lorry bay 23 x 5 m by the gate.
Drive-out: spot -> apron -> gatehouse -> avenue (lime trees) -> estate gates -> public road, ~220 m.

THE PRIVATE TRACK. A closed circuit of about 1.3 km around the grounds, 9 m wide (a test circuit,
not a race venue), built as plain level data the way test-track.ts is built: apexes[] ->
createSubtrack(apexes, 9, sectors, curvedKerbs) (world/subtrack.ts line 377, closed loop), cones
along the edge from courseCones (world/tyrewall.ts, as TT_CONES), a chequered start line (Paint
kind 'chequered', as TT_PAINT), distance boards (TT_BOARDS), run-off zones. The Test Track already
proves the whole kit: five Sectors with different surfaces, curved kerbs, a table jump, zones.
The SURFACE FIELD: save.carstle.surface = 'tarmac' | 'dirt' | 'mix'. The builder maps it to
Sector[]: 'tarmac' = one sector SURFACES.tarmac (start straight racetarmac, as TT does); 'dirt' = one
sector SURFACES.dirt; 'mix' = two sectors split by distance (startDist..endDist) at the start line
and the far hairpin: first half tarmac, second half dirt, so one lap crosses both with a seam.
(Verified surface ids: racetarmac, tarmac, dirt, broken, gravel exist in world/surfaces.ts.)
Layout: a start straight along the gatehouse's south side, a wide right-hander round the moat's east
side, a short chicane in the orchard, a hairpin at the far (north) end of the park, a fast
sweeper back past the lake, a final tight left into the straight. Uses TT's apex style (15 apex
points). A shortcut service road links the track to the courtyard so the car reaches the line from
its spot, not by tearing across the lawn.
LEVEL EDITOR LATER: the track is just the apexes[] list plus sectors; a future editor edits that
list in the save (save.carstle.apexes optional; the default is the shipped list). The data shape is
chosen now so the editor needs no rebuild. No editor is built or designed in this plan.

SURFACE CHANGE: rebuilding the level on purchase (surface chosen once). Re-choosing later (a paid
"re-lay" option) just rebuilds; same builder.

HOW THE HUB SHOWS IT. Two views from one level: HOME view = the frame (160 x 114 m: castle, apron,
courtyard, the track's near edge) and TRACK view = the camera eases out (the hubscene ease() already
exists: zoomOnVehicle, zoomBack) to the whole grounds, 400 x 300 m, zoom about 0.05..0.07, cars 6 px
(small but legible; the circuit is a bright ribbon). A TRACK button on the home menu does the ease.
The hub floor (FLOOR_HALF_*) is already larger than this, the camera clamp must allow it
(ZOOM_MIN 0.30 -> a lower scene floor, see section 1).

HOW DRIVING IT LAUNCHES (later step). The track is also a normal Level, id 'carstle-track' (a second
id, built from the same data so the same surface): a TRACK DAY style event from the home menu
(EVENTS -> PRIVATE TRACK, no fee: it is yours) that uses the standard test-ground launch: the car
drives out of the courtyard (drive-out route above), loads 'carstle-track' as a free-practice /
time-trial level and returns home on exit. Lap timing: venueLap / _lap on the level (as the
other levels' `_lap`), a lap-time board stored per surface. Not in track select (like storyhub,
category 'test').

## 4. MOVING HOME

Flow (all reuse existing screens): the HOMES screen (menu/storyscreens.ts: it already lists homes
with REP n) shows: LOCKED (rep short, shows the NEXT HOME bar), UNLOCKED (rep reached: shows
price + BUY), OWNED. BUY opens a short sheet: price, DEPOSIT now (cash) or MORTGAGE via BARCLUNKS
(story/bank.ts has takeLoan with ONE loan at a time and three terms; a mortgage is a second kind:
long term, small share of each prize; it must coexist with the personal loan - needs a decision, a
point in section 6). Never obstructive: you can always buy with a deposit that scales with rep
(rep above the unlock = a lower deposit). Carstle: the sheet adds the SURFACE choice (TARMAC / DIRT
/ MIX 50/50). On confirm: a fade (the same fly the home uses: flyOut / flyIn in hubscene.ts) -> the
new home's level builds -> cars and rack stand in the new data's spots -> the old home is gone (no
second home; you may sell nothing). A car capacity check at purchase: NO new home is refused for
fewer cars (capacity only grows); moving DOWN is not offered.
CARS: nothing to move: owned cars are in the save; spots are assigned by order at build time (GH2's
rules, the wonk per use). RACK: same: the rack is in the save, rackSpots(count) now reads the
current home's rack area (the caravan keeps its current code path).
SAVE (story/save.ts, SAVE_VERSION 1, MIGRATIONS is empty; added fields are optional like `rack`, so
no migration, and an old save reads as the caravan):
  home?: string   (HOMES id; absent = 'caravan'; sanitised against HOMES in the loader as toRack is)
  mortgage?: {...} (a second debt: a balance, term and share), if the owner agrees (section 6)
  carstle?: { surface: 'tarmac'|'dirt'|'mix'; apexes?: Point[] }
and the save-code guard for rack sets (save.ts RACK_GUARD = 100) grows to the Carstle's 150. startHome() reads
save.home; HOMES gets `price` and `deposit` columns; nextHome() is unchanged.

## 5. BUILD ORDER (each step ends in something the owner sees; one worker each)

Common first step, both orders (S0, no look change): the HomeScene type + shared builder, caravan
moved into world/levels/homes/caravan.ts, isHomeLevel() replacing the nine tests, hubscene frame
read from data and the ZOOM_MIN floor lowered for the scene. Owner sees: the caravan park looks
the SAME (screenshots equal, measured by pixel compare). Needs GH2's spot type first (or after).

LADDER ORDER (flat first):
 L1 flat scene + a debug link ?home=flat -> owner sees the flat's car park with 16 cars and the rack.
 L2 terraced street -> L3 semi cul-de-sac -> L4 detached -> L5 mansion (each: a link, the new
   buildings, its parking and rack, the lorry bay with a lorry parked on it).
 L6 MOVING HOME: save.home, HOMES price columns, the BUY sheet (deposit only), the scene swap.
 L7 mortgage via BARCLUNKS. L8 drive-out for every home (needs the route data of all).
 L9 THE CARSTLE scene -> L10 the private track + surface choice -> L11 track view ease and
   launch. The owner sees the Carstle last (the thing they asked for in the homes work).
CARSTLE FIRST:
 C1 castle props (towers, keep, walls, moat, gatehouse) -> C2 the Carstle hub with parking/rack
   by ?home=carstle -> C3 the private track + surface field (tarmac / dirt / mix) -> C4 the
   TRACK view and the launch -> then L1..L8 ladder, then the BUY flow and the mortgage.
RECOMMEND: LADDER, with the Carstle's TRACK built early as a standalone: S0, L1, L2, then a
side step C3 (the track as a level, launchable from a debug link) while the houses continue.
Why: the ladder gives the owner the homes in the order they will play them, each a small, safe
step; every home reuses the same builder, so the first two homes prove the data shape cheaply
(a Carstle-first start would build the biggest, hardest scene on an unproven shape, and the
castle's new prop family is the largest art risk). The track is independent of the houses (it
needs only a Level and the Test Track kit), so splitting it out as a parallel worker gives the
owner the "private track" early without waiting for the mansion. The Carstle SCENE comes after the
mansion (it is the mansion's bigger sibling, and the lorry/parking/rack numbers are tuned by then).
PROP WORK (new draw functions): flat block, terraced house row, semi, detached house + garage,
mansion, castle parts, gatehouse, gates, fountain; one 'house' prop family (a body rectangle,
roof tint, window rows, door side) covers flat/terrace/semi/detached/mansion, so the art is one
painter (render/props/parkbits.ts drawStatic is the model: flat rectangles in the game's style).
A look test on the phone is needed per home (the terrain's stepped shading stays as it is).

## 6. OPEN POINTS FOR THE OWNER (max 5)

1. Capacity per home: caravan 12 / flat 16 / terraced 24 / semi 32 / detached 48 / mansion 72 /
   Carstle 100, and a Carstle rack of 150. Recommend yes; HOMES.cars (1..8) is replaced.
2. Mortgage: a separate debt alongside the one personal loan (bank.ts allows one loan only).
   Recommend a separate mortgage line with its own small share of each prize, so a mortgage never
   blocks a loan.
3. Home price scale (deposit / full price in pounds): the owner has set rep only. Recommend prices
   that a rep-matched winner can pay in 3-5 events with the deposit, mortgage for the rest (to be
   tuned against the payout table; propose numbers at the BUY step, not now).
4. Cars that do not fit the frame (detached and up show only the nearest spots): recommend the
   nearest-door spots show the newest cars and the rest sit out of frame (seen in the garage list and
   the zoom-out), rather than a panning view.
5. Order: ladder (recommended) vs Carstle first, and whether the private track gets its own early
   worker. Recommend ladder + the track in parallel after L2.

Checked against code: world/levels/{storyhubmap,storyhub,storyhubdress,test-track,castle-cum-venue}.ts,
world/subtrack.ts createSubtrack/Sector, world/surfaces.ts ids, story/{homes,save,bank}.ts,
game/{hubscene,hubrack,menuflow,transit}.ts, menu/{storyhome,storyscreens}.ts, render.ts PPM/ZOOM_MIN,
render/props.ts + props/{buildings,structures,parkbits}.ts, ai/driveOut.ts, world/levels/index.ts.
