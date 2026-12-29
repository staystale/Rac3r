# Tyre screens (?tyrescreens): one screen for the rack, the shop and Test

Approved by the owner 12-25 from the mock-up `tools/scratch/tyremock/mockup.html` (open it with the
data line filled by hand or read its code: the layout, sizes, words and the flicker are the spec).

## The screen
- Uses the whole screen in three bands, portrait and landscape. TOP: information. MIDDLE: the scene,
  nothing over it. BOTTOM: the buttons.
- TOP: the screen's name, the car, the money (Story only); the brand on its colour and the tyre's
  name; what it is FOR; its note (portrait); nine grip bars marked 0 to 100, blue on the surfaces
  the tyre is made for (no comparing: owner 12-25, "the clear stats are enough"); then WEARS, PUNCTURES, BEST HEAT and PRICE (shop) or
  WORN (rack).
- BOTTOM: MY RACK n/size and SHOP (Story only); the conditions ALL DRY WET GRAVEL MUD SAND SNOW
  MIXED (a condition with nothing in it is greyed); the brand stepper (only brands with something in
  that condition); the tyre stepper; the action; BACK.
- Rack: FIT (NO FIT greyed) and SELL. Shop: BUY, TOO DEAR, ON THE CAR; USED TODAY opens SPUM's four
  sets in this same screen. No trying in Story. Test: TRY; no buying and no money.
- Tyres that do not fit the car are left out of the shop and of Test. The rack shows them.
- A worn set's bars show the grip it has now (physics/tyrewear.ts setHealth: dryLoss, wetLoss on WET).

## The middle
- Story: the home scene as today's rack frames it (cars parked, tyre stacks in rows), centred in the
  band. Rack: your sets. Shop: the tyres of the choice made. Test: a plain garage floor, the car and
  the tyres in a row.
- A tap on a car switches the car; a tap on a stack picks that tyre. Nothing is drawn over a car or a
  stack at rest or while pressed (no blue press face on the tap zone, no yellow ring).
- THE FLICKER when a car or a tyre is picked: a chunky white pixel outline (the car's own outline at
  its own angle; a ring round the stack), nothing inside it, five hard on / off blinks that speed up,
  34 25 25 17 17 17 17 17 17 ms (lit, dark, lit ...), about 0.2 s, then gone. Never a fade, also with
  the phone's Reduce Motion on. Only what has just been picked blinks.

- After the flicker the picked stack rises a little (bigger, its shadow further off) and turns in
  steps until another is picked. The stacks' shadows are the parked cars' own: colour, darkness, way.
- To come (owner 12-25): the SHOP in its own warehouse, not on your drive (pictures first).

## What a tyre is for
One data table beside the tyres (more than one is allowed), as the mock-up's FOR table; a check
fails when a tyre in TYRES has no entry.

## The home hub
- With the switch on, the home hub's tap zones show nothing at rest, hovered, focused or pressed (a thin white outline for keyboard focus only); a tap on a car plays the flicker and then does what it did (the garage), a tap on the tyre stacks standing in the yard (one zone over the group, at least 44 px each way, under the car zones) plays a ring flicker round them and opens the TYRE RACK; BACK from it returns to the home hub.

## The warehouse (?tyrewarehouse, with ?tyrescreens)
- The shop and SPUM's USED TODAY are one warehouse screen (menu/tyrewarehouse.ts): a top-down
  tyre warehouse on a floor you scroll by thumb. Every tyre sold stands once, as a stack, in a bay
  by class (DRY, WET, GRAVEL + DIRT, MUD, SAND, SNOW, MIXED; a tyre made for several classes
  stands in the first of snow, wet, mixed, gravel, mud, sand, dirt, dry; menu/whdata.ts), brands
  side by side on pallets with their brand-coloured tape and name. The class buttons (eight, one
  row) jump to their bay and the one in view is lit; GRAVEL and DIRT both go to GRAVEL + DIRT.
- SPUM's four sets stand in a wire cage by the door (the real todaysStock, SOLD, wear); the USED
  TODAY button goes there.
- Top band: the tyre's figures as ever (nine grip bars 0 to 100, no comparison), and a button for
  the car the tyres are for (the cars you own, in turn). Nothing picked: a short line only.
- Buying: fits the car looked at - BUY as before. Does not fit it but fits another car you own -
  no mark, the band says DOES NOT FIT <CAR> · FITS YOUR <OTHER>, BUY asks
  "THESE WON'T FIT YOUR <CAR>. THEY FIT YOUR <OTHER>. BUY THEM FOR THE RACK?" (BUY / CANCEL) and
  the set goes to the rack. Fits none of your cars - greyed with a red cross, the band says FITS
  NONE OF YOUR CARS, BUY asks "THESE FIT NONE OF YOUR CARS. BUY THEM FOR THE RACK?"
  (story/tyrefit.ts).
- A pick flickers, then the stack rises and turns as the rack's do (render/rackstack.ts).
- SHOP and USED in the rack screen and BUY TYRES in the garage open it; BACK returns where you came
  from. The driveway never shows shop tyres.

## The simple screen (?tyresimple, with ?tyrescreens)

- One layout for the Story rack (from the garage and from an event card's TYRES) and Test's TYRES.
  The old layout is untouched with the switch off; the shop warehouse keeps its own bands.
- Top: ON YOUR CAR (the car, its tyre, how worn, what it is for), then LOOKING AT: the set picked
  against it on five things (dry grip, wet grip, loose ground, wear rate, best heat), better blue and
  worse red as the garage colours upgrades (menu/tycompare.ts, tysimple.ts). Upright the five are
  chips and the count and money lie in the scene's corner; on its side the top is a column down the
  left with the table, and the scene fills the rest.
- Bottom: the arrows (a backup for tapping the stacks), FILTER (a sheet: the nine conditions and the
  brand), MORE INFO (a sheet: all nine grounds with the car's figure as a tick), the tyre warmer's
  row (COOL, WARM, HOT; one line to its page when for sale or locked: menu/warmerrack.ts), FIT THESE
  (orange), SELL, SHOP, BACK. The garage's own TYRE WARMER button goes.
- From the detached house up (detached, mansion, carstle) and in Test the middle is the garage floor
  (menu/tyrefloor.ts): your cars, the one at home with headlights and exhaust, this page of sets,
  the one picked raised and turning (menu/tyrefloorfx.ts); tap a car or a set to pick it.
- Check: node tools/tysimplecheck.mjs (a browser job); pictures: tools/scratch/_n48shots.mjs.
