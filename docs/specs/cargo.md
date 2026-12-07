# Lorry cargo (plan only, nothing built) - 12-08

Owner's list (TODO.md CARS): "lorries and artics with CARGO a separate option (flatbed, box,
haulage, military, fuel, milk: fuel and milk spill), a car transporter (loaded and empty)".
This note is the plan the owner approves before any of it is built. Everything marked ASSUMED is
mine, for the owner.

## 1. The idea in plain words
A load is not a vehicle. It is a number (how heavy, how high its middle is, how it sits) plus a
picture on the deck, plus - for a tanker - a liquid that can get out. The lorry or trailer stays
what it is; the player picks what is on it, as the garage's TRAILER row already picks a curtainsider
or none.

    CARGO = { id, name, kg, cgHeight (m above the deck), spans (deck metres it covers),
              picture, looseParts?, liquid? }
    flatbed:   pipes / pallets / a container     kg 8,000-20,000, cg 1.3-2.5
    box:       a box van's load                   kg 6,000-12,000, cg 1.5   (hidden inside)
    haulage:   logs / scrap / sacks (open top)    kg 12,000-22,000, cg 1.6, loose parts
    military:  a tarp load with crates + a gun    kg 8,000-14,000, cg 1.8
    fuel:      a round tank, 30,000 L diesel      kg 25,000, cg 1.9, liquid 'fuel'
    milk:      a round tank, 25,000 L milk        kg 26,000, cg 1.9, liquid 'milk'
    transporter: 6-8 cars on two decks            kg 9,000, cg 3.2 (loaded); 0 (empty)

## 2. What exists and is reused (nothing is built twice)
- THE JOINT: physics/trailer.ts: a trailer is a second body on a point joint at the fifth wheel,
  with its own axle group, brakes on the tractor's pedal, a pin that breaks in a big crash
  (PIN_BREAK_DV), a hitch stop, jack-knife, and physics/trailroll.ts for its tip and roll. Today ONE
  trailer exists (SCANYAH_TRAILER, a half-loaded 13.6 m curtainsider, 7,000 kg + 10,000 kg) and
  ONE tractor (TRACTOR_ID scanyah-r450). The Volvoh FH 460 (a second lorry) and the rigid lorries
  (Kamass, Unimug) tow nothing yet.
- THE GARAGE ROW: TRAILER_CHOICES / chooseTrailer (curtain or none), game/menuflow.ts.
- THE LOAD ON THE AXLES: physics/loads.ts already adds the trailer's pin weight (car.hitchLoad) to
  the tractor's axles; the trailer's own mass sets its grip, its braking and its tip g.
- OIL: world/oil.ts: a cover 'oil' in the wear cells (a third of the dry grip; sand, gravel, dirt,
  mud and long grass soak it up; it spreads a generation or two when driven through or beside
  water); crashOil / rollOil spill it, wet.ts oilSurface makes the surface; liquidqueue.ts notes
  the sound (audioliquid.ts has an oil-splash sound; the owner chose it 12-06).
- LOOSE PARTS: world/debris.ts throws parts off a car in a crash (tyres, panels); a load's loose
  items use the same objects.
- THE PICTURE: render/newcarlooks3.ts paintScanyahTrailer (the curtainsider), carparts.ts draws the
  curtain, render/axlerows.ts the trailer's axle group; a car's sprite is cached by id + paint.
- THE CAR TRANSPORTER: the roster's own car sprites can be drawn on its decks (no new art).

## 3. How a lorry carries a cargo
Trailers become DATA, not one hard-coded spec:

    TRAILERS = { curtain, flatbed, box, tanker, transporter, ... }   // one row each: len, wid,
                                                  // empty kg, kingpin, axle group, painter
    spec = trailerSpec(trailerId, cargoId)        // the SAME body, with the load added:
        mass  = empty.mass + cargo.kg * fill
        cgH   = (empty.mass * empty.cgH + cargo.kg * fill * (deck + cargo.cg)) / mass
        lf/lr = the load's middle placed along the deck (a load at the front weights the pin)
        Izz   = recomputed from the mass spread over the deck length

Garage rows: TRAILER (WITHOUT / CURTAINSIDER / FLATBED / BOX / TANKER / TRANSPORTER) and, under it,
LOAD (EMPTY / HALF / FULL, or the cargo list for that trailer: flatbed -> pipes / pallets /
container; tanker -> FUEL / MILK; transporter -> LOADED / EMPTY). One tractor unit tows any trailer
(the pin is the same). A rigid lorry (Kamass, Unimug, a flatbed rigid) carries its load in its OWN
spec: the same mass / cg / lf-lr change applied to its row at launch (no second body).
ASSUMED: the Volvoh FH is made a second tractor (TRACTOR_ID becomes a set) with the same pin.

## 4. Does cargo change mass and handling? Yes, through numbers that already exist
- MASS: acceleration falls (engine force over mass), braking distance grows (brake share x grip x
  load: the trailer brakes already scale with its load), the tractor's rear axle is loaded by the
  pin (hitchLoad), so a heavy pin gives traction and a light one lets the drive axle spin.
- HEIGHT: a high load (the transporter 3.2 m, a tanker 1.9 m) tips earlier: TRAILER_TIP_G falls
  with cgH (physics/trailroll.ts trailerTipGive reads spec.cgH). Measured first, as the half-load
  curtainsider was (0.44-0.54 g tip against the tractor's ~1 g): the tip g of each cargo is printed
  by a tool before it ships.
- SLOSH (tankers only): a half-full tank sloshes. One extra number per tank, a lagged lateral
  force:

        slosh += (lateralAccel * fillSlackFactor - slosh) * dt / SLOSH_TAU      // ~1.5 s lag
        trailer.cgSideOffset = slosh * tankWidth * 0.3      // the mass moves to the outside
        // the tip balance and the rear-axle lateral load read cgSideOffset
    A FULL or EMPTY tank does not slosh (fillSlackFactor 0), a half one does most: the real
    surge hazard. ASSUMED: tankers have FULL / HALF as the only fills.
- LOAD SHIFT (open loads: flatbed / haulage / military): above a lateral g (ASSUMED 0.35) or a
  crash hit, a load item (a pipe stack, a crate) comes loose: mass falls by its share, it becomes
  a loose object on the road (debris.ts) that cars hit. Nothing invisible: the load visibly
  slides first (its picture offsets a pixel or two) for a second before it goes.
- COST: still one extra body for the trailer; the cargo adds none.

## 5. What spills
- FUEL and MILK use the oil system, extended by one small table, not a second system:

        LIQUIDS = { oil: {grip 0.33, colour purple, soaked by sand/gravel/dirt/mud/long grass},
                    fuel: {grip 0.30, colour a dark rainbow sheen, same soaking},
                    milk: {grip 0.55, colour white, same soaking; RAIN WASHES IT AWAY like
                           water (oil never washes)} }          // ASSUMED numbers, measured later
        wearCell.cover = 'oil' | 'fuel' | 'milk'        // one id per liquid, as the cells do now
        liquidSurface(base, kind)                       // oilSurface generalised

- WHEN IT SPILLS: a tanker has `litres`. A hit on the tank's side bigger than a threshold, a roll,
  or the pin breaking opens a leak at the hit point:

        on tankHit(amount, where): if amount > TANK_HIT: leakRate = amount * K  (L/s)
        each step: litres -= leakRate*dt; every ~0.3 s the leak drops one oil-like cell under the
        hole (spillOil(x, y, gen, kind)); a rolled tanker empties much faster and lays a long
        patch; the patch spreads as oil does (driven through, next to water)
  The leak can be small (a slow drip trail behind a damaged tanker) or large (a roll: a wide puddle
  the following cars drive into). The tanker's mass falls as it empties (it gets lighter and
  twitchier). Sound: the existing oil splash; a spilling tank loops a gurgle (ASSUMED: one new
  sound, to the owner to pick, as the tyre and liquid sounds were).
- NO FIRE (the game has no fire system); a fuel spill is as slippery as oil and drawn dark with
  a rainbow sheen. ASSUMED: ask the owner if fuel should ever burn.
- A TRANSPORTER sheds its CARS in a roll: each car on the deck can break loose as a loose car
  object (ASSUMED: they are drawn and thrown as dead sprites, no physics of their own beyond the
  loose-object slide).

## 6. How it looks
- The trailer's sprite is built from its painter plus the cargo's overlay, cached by
  trailer id + cargo id (the sprite cache is already by id + paint):
  flatbed: a bare deck with stacked pipes / pallets / a container in the second colour;
  box: a plain box; haulage: an open-top body full of logs or scrap; military: green with a tarp
  and crates; fuel and milk: a long round tank (a ridged top, a rear valve, the highlight band along
  it; milk white-steel, fuel the livery colour with hazard panels); transporter: two decks, each
  with the roster's real car sprites (6-8), empty = the ramps and decks bare.
- Side profile (the roll pictures, the garage) takes the cargo's silhouette on top of the deck.
- Nothing new on the HUD: the garage's rows say what is on it, the picture shows it. A tanker
  that is leaking leaves its own trail (the player sees it).

## 7. What the AI and the traffic do with it
Today the AI's and the traffic's tractors tow nothing, and the traffic has no lorries. So:
1. PHASE A (cheap, recommended first): only YOUR rig carries a cargo. AI lorries race as bare
   tractors as now. No traffic change. The cargo lives in the garage, the pit menu and the sim.
2. PHASE B: traffic lorries as ONE long sprite (no second body), each with a random cargo picture
   and a fixed mass for the contact; they never tip or spill. ASSUMED: the 'Truck' traffic share is
   a few per cent of the traffic; each is 12-17 m long, so the lane count and the AI line (gaps,
   overtakes) need a pass.
3. PHASE C (only if the owner wants a lorry race): AI tractors with a trailer each, the same
   joint (cost: one more body per AI; capped at a few). The AI would drive a trailer's wide swing
   and a longer braking distance (a per-car brake-distance scale from the loaded mass); a truck
   class (Truck: Kamass, Unimug, Scanyah, Volvoh) fills the grid.
No AI ever spills or loses a load in phase A or B: only the player's rig and a crashed AI tanker
in phase C would.

## 8. Build order (each step handed over alone, behind its own switch)
1. The trailers as data (curtain unchanged, SAME simhash with the switch off); garage TRAILER row.
2. Flatbed + box + the LOAD row; mass / cg / tip measured per cargo (a tool prints the tip g,
   0-100, braking, and a jack-knife test).
3. The tanker: fuel + milk, the spill table, the leak, the sounds picked by the owner.
4. The car transporter, loaded and empty.
5. Haulage and military with the loose loads.
6. Phase B traffic lorries; phase C only if wanted.
Each: proofs (simhash and renderhash SAME with the switch off), photos of the roll, the crash and
the spill, and a measured table of the handling change.

## Questions for the owner
1. Is the plan right: trailers as data, cargo as a row under them, a rigid lorry carrying its load
   in its own spec?
2. Fuel and milk: ASSUMED as slippery as oil (fuel 0.30, milk 0.55 of the dry grip), milk washed
   away by rain, no fire. Right? Should fuel ever burn?
3. A rolled or hit tanker empties itself over time (the tank's mass falls): wanted?
4. Phase A first (only your rig carries a cargo; AI and traffic unchanged)? Lorry traffic (phase B)
   and a lorry race (phase C) later or never?
5. The Volvoh FH as a second tractor: yes?
6. The transporter: shed its cars in a roll (ASSUMED yes), or keep them on?
