// core/fixes.ts - FIXES UNDER TEST: each behind its own ?switch for the owner's phone test. On the
// owner's OK a fix becomes the default, its flag here and the old path are deleted (one system).
// The switches that passed are listed in docs/fixes-history.md. The readers of ?name=1 and ?name=5
// are in core/atload.ts.
import { atLoad, decimalAtLoad, numberAtLoad, wordAtLoad } from './atload.ts';

export { atLoad };

/** The switches under test, all off on the plain link. */
export const FIX = {
  // ?evenpace=1 (owner 12-28, highway judder): a phone that cannot hold 60 shows 19-21 ms a
  // frame, off the refresh grid; the game clock follows the real frame time (game/pacing.ts)
  evenpace: atLoad('evenpace'),
  // ?wheelcache=1 (owner 12-28): the ground under a wheel asks only the zones near it (zones.ts)
  wheelcache: atLoad('wheelcache'),
  // ?halflight=1 (owner 12-28): the night light map is half the art buffer's size
  halflight: atLoad('halflight'),
  // ?grassovals=1 (owner 12-27): two short loose-surface ovals, by level id only
  // (grassoval-speedway, grassoval-meet), never in a menu (world/levels/grassovals-venue.ts)
  grassovals: atLoad('grassovals'),
  // ?moreclimbs=1 (owner 12-25): three more English hill climbs at full size (GURSTON FROWN,
  // HAIRWOOD HILL, LOTION PARK) and one long European one at half size (LES DANGLERS), traced
  // from OpenStreetMap, under HILL CLIMBS (world/levels/gurston.ts, harewood.ts, loton.ts,
  // rangiers.ts); off, the three the game has
  moreclimbs: atLoad('moreclimbs'),
  // ?albertpark=1: Albert Spark (Melbourne) at 1/2 length (world/levels/albertpark-venue.ts)
  albertpark: atLoad('albertpark'),
  // ?tyrewarmer=1 (owner 12-28): a tyre warmer to buy; rivals and top events have them
  // (story/warmer.ts, game/warmgrid.ts)
  tyrewarmer: atLoad('tyrewarmer'),
  // ?interlagos=1: Interlagoon, the Interlagos GP circuit (Sao Paulo) at 1/2 of real length
  // (4.309 km): Senna S down to the Juncao, hilly; with the F1 circuits (interlagos-venue.ts)
  interlagos: atLoad('interlagos'),
  // ?imola=1: Imolasses, the Imola GP circuit (Italy) at 1/2 of real length (4.909 km): pit
  // straight, Tamburello, Villeneuve, Tosa, Piratella, Acque Minerali, Variante Alta, Rivazza,
  // hilly, by the Santerno; with the F1 circuits (imola-venue.ts)
  imola: atLoad('imola'),
  // ?zandvoort=1: Zandvroom, Circuit Zandvoort (the Netherlands) at 1/2 of real length (4.259 km):
  // Tarzanbocht at the end of the start straight, banked Hugenholtzbocht and Arie Luyendykbocht,
  // in the dunes; with the F1 circuits (zandvoort-venue.ts)
  zandvoort: atLoad('zandvoort'),
  // ?montreal=1: Notre-Dam, the Circuit Gilles Villeneuve GP circuit (Ile Notre-Dame, Montreal) at
  // 1/2 of real length (4.361 km): Senna S, L'Epingle hairpin, the long back straight beside the
  // rowing basin, the final chicane and Wall of Champions; with the F1 circuits (montreal-venue.ts)
  montreal: atLoad('montreal'),
  // ?hwcards=1 (owner 12-20): the endless-road cards no longer paint a road in code first; every
  // card is its hand-made picture (art/hw-<scenery>-<road>.png), read at load, over a plain card
  // in the menu's colour that stays if the picture is missing (menu/roadpick.ts); off, as before
  hwcards: atLoad('hwcards'),
  // ?pitsall=1 (owner 12-21, EVERY CAR PITS): a car the pit box cannot hold whole (a bus longer
  // than it, a monster truck wider) opens the PIT STOP menu at 30 % of what the box can hold
  // (game/pitstop.ts inYourBox, as the AI's stop); a car longer than its box (a bus, a rig with
  // its trailer) gets a box only where the boxes it lies across are free, none going to another
  // car (world/pitpick.ts boxSpan); the menu fits a phone (menu/pitmenu.ts); off, as before
  pitsall: atLoad('pitsall'),
  // ?wideline=1 (owner 12-19, WIDE LINES): each corner of the AI racing line is solved again on
  // the speed plan's own time inside the road's limits, to a 1.2 m edge margin (ai/wideLine.ts,
  // ai/wideSolve.ts; was 1.6 m); the plan brakes by the ground's own braking grip (surface longK)
  // and a skilled driver plans up to 0.08 more of it (ai/line.ts, ai/traits.ts); off, as before
  wideline: atLoad('wideline'),
  // ?linevary=1 (owner 12-17 / 12-19): the laid tracks of the cars already through a stage (with
  // ?tracks) are laid by each driver's own live numbers - its skill's band line, its share of the
  // line's width, its corner habit (ai/laidline.ts) - with the incidents a live run has (an off, a
  // wide moment; smooth out and back); live driving is not changed; off, the old per-car wander
  linevary: atLoad('linevary'),
  // ?tracks=1 (owner 12-16, TYRE TRACKS AS ONE GLOBAL SYSTEM): every car's tyre tracks are kept as
  // lines in one store (world/trackline.ts) - the cars already through a stage are laid at load
  // with their real pass times, the cars on track write theirs live; a tile of the marks layer
  // coming into view is drawn from the store (marktrack.ts), each mark fading by its own pass time,
  // oldest first; the wear map replays a stored pass lazily within 300 m (world/trackwear.ts) so
  // ruts, swept gravel and salt turned to mud act as for a car driving it; off, as before
  tracks: atLoad('tracks'),
  // ?driftrec=1 (with ?report=1; owner 12-15, drift round 6 step 1; a DEV TOOL, not part of the
  // game, owner 12-16): your qualifying runs are recorded (game/driftrec.ts) and each posted ONCE
  // at its end as a "trace" post (ui/report.ts), for tools/drifttrace.mjs and the AI that learns
  // from you; off, nothing is sampled or posted
  driftrec: atLoad('driftrec'),
  // ?laprec=1 (with ?report=1; a DEV TOOL for a test link, not part of the game): in TEST MODE
  // each clean lap of a circuit is recorded 60 times a second (game/laprec.ts: place, speed, yaw,
  // steering, pedals, gear, wheels off the track), kept on the device (game/lapstore.ts) and
  // sent one post a lap by SEND REPORT on the pause menu; TEST MODE gets a LAP RECORDER list of
  // five tracks (menu/laprecmenu.ts); tools/laprecread.mjs reads the log; off, nothing is
  // sampled, kept, posted or listed
  laprec: atLoad('laprec'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?tcmissions2=1 (with ?tcmap=1; owner 12-16: "the missions get progressively harder", "the
  // 5th, the full test"): the Test Centre's missions in a new order - 1 pull away and stop, 2 the
  // lap, 3 the CONE SLALOM (cones only, no painted route line, weave through then stop in a box),
  // 4 PARKING, 5 THE TEST (the examiner's route: pull away, the zebra, roundabouts, a hill start,
  // a parallel park, back to the office; majors fail at once, five minors fail) (missions/
  // testcentre.ts); off, the four missions as they were
  tcmissions2: atLoad('tcmissions2'),
  // ?tcexaminer=1 (with ?tcmissions2=1; owner 12-16 night): mission 5 has an EXAMINER who speaks
  // through the walkthrough box a few seconds before each junction ("AT THE ROUNDABOUT, TAKE THE
  // SECOND EXIT") and clears it when the junction is done, instead of the blue boards (gone); the
  // Test Centre gets UK paint (lane arrows on side-road approaches, give-way triangles, ghost
  // islands with keep-left bollards at the roundabout entries); and KEEPING LEFT is tested in the
  // test (over the centre line for over 1 s is a minor, the wrong side for 3 s or the wrong way
  // round a roundabout a fail) (missions/examiner.ts, missions/keepleft.ts); off, as before
  tcexaminer: atLoad('tcexaminer'),
  // ?tclayout4=1 (with ?tcmap=1; owner 12-20, Test Centre round 4): the ring meets its four
  // roundabouts head-on (no weaving round them), the west mini roundabout is a plain give-way
  // crossroads, the turning heads in open tarmac are gone and the stub, the west road end and Oak
  // Close's cul-de-sac are hammerheads, and every marking follows the UK's diagrams (no split
  // arrows, no stray blocks; STOP line and word only with a STOP sign) (world/levels/tcroads.ts,
  // tcmarks.ts); off, the level as it was
  tclayout4: atLoad('tclayout4'),
  // ?story=1 (Story stage 1; docs/specs/story-stage1.md): STORY opens in the main menu with its own
  // save (apart from Test mode), the start (difficulty once, then name and race number), the save
  // code, RESTART STORY, TEST MODE gated (greyed until the driving test is tried or Story backed
  // out of; then the Test Centre until the licence) (story/save.ts, menu/story.ts); off, as before
  story: atLoad('story'),
  // ?storyhub=1 (needs ?story=1; docs/specs/story-hub.md): STORY opens on YOUR HOME, a real little
  // level drawn from above (a holiday park, your caravan and pitch), with the MONEY / REP / LOAN
  // strip and the hub menu (EVENTS, GARAGE, BUY & SELL, BANK, MORE) (story/hubscene.ts,
  // menu/storyhub.ts); off, the placeholder
  storyhub: atLoad('storyhub') && atLoad('story'),
  // ?flylive=1 (needs ?storyhub=1): the Story fly over the LIVE game the whole way: the camera
  // lifts off the live menu race and lands live on your home (built at start-up, so it changes in
  // an instant); where the level changes, the real last frame glides on over it and fades into the
  // new level (game/handover.ts, hubscene.ts); the trip back goes to the menu track you left
  flylive: atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flyfields=1 (owner 12-25; needs ?flylive=1; docs/specs/story-fly.md): the Story fly crosses
  // fields that never end: both levels lie on one land (world/countryside.ts frames), and pictures
  // of that land, painted by the game itself, travel over the screen on the compositor while the
  // level changes under them (game/flyfields.ts); off, the live fly as it was
  flyfields: atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flysharp=1 (needs ?flyfields=1): the fly's ground is as fine as the live tiles just before
  // they take over (a denser sheet round the climb and landing, game/flydense.ts), and the trip's
  // clock follows true time: a slow frame moves the camera as far as it took, never slow motion
  flysharp: atLoad('flysharp') && atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub')
    && atLoad('story'),
  // ?flyjoin=1 (needs ?flysharp=1): on the way to the home the weather has moved all the way
  // to the home's early in the trip and the strips are painted after that, so the ground does not
  // change shade at the join where the strips take over from the live view
  flyjoin: atLoad('flyjoin') && atLoad('flysharp') && atLoad('flyfields') && atLoad('flylive')
    && atLoad('storyhub') && atLoad('story'),
  // ?flywarm=1 (needs ?flyjoin=1; the hitches on the phone at the join and landing): the denser
  // sheet is put on the GPU early, one picture a frame in the live frames over the home's land, and
  // the strips are taken off the page one by one and freed one a frame, not all in the frame the
  // live game takes over (game/flyfields.ts, fieldlayer.ts, render/tiles.ts); off, as it was
  flywarm: atLoad('flywarm') && atLoad('flyjoin') && atLoad('flysharp') && atLoad('flyfields')
    && atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flyhand=1 (needs ?flywarm=1; the jerk at the join): the live game draws under the fields for
  // a few smooth frames before they go, the fields then moved by the game's own frame step (not
  // the compositor), eased onto the live place; live to fields starts a frame back (fly*.ts)
  flyhand: atLoad('flyhand') && atLoad('flywarm') && atLoad('flyjoin') && atLoad('flysharp')
    && atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flylook=1 (needs ?flyfields=1): the fly's sheets get a pattern a field kind (flylook.ts)
  flylook: atLoad('flylook') && atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub')
    && atLoad('story'),
  // ?stickers=1 (owner 12-22): the STICKER EDITOR - a STICKERS button beside RIMS in the paint
  // menu of both garages; any approved sponsor or maker sticker on a car's bonnet, roof, boot or
  // wing, windscreen strip and doors in the TEST garage (kept per car in the profile, worn in races
  // and on the lift), only those from sponsor deals in Story (none yet); off, nothing shows
  stickers: atLoad('stickers'),
  // ?customlock=1 (owner 12-24): PAINT needs BODY 4 (QUALITY 5 as before), STICKERS sit behind
  // the same lock as PAINT, and Flogger's worn cars come with worn BODY as well as QUALITY, so a
  // car's looks are something you upgrade to. Off, nothing changes
  customlock: atLoad('customlock'),
  // ?sponsorboards=1 (owner 12-21, batches 1-2 approved): the trackside and roadside adverts - the
  // boards named for a tyre brand, a sponsor or a fuel station - show an approved sponsor's board
  // picture (sponsors.ts approved, sponsorboards.ts picks it from the level and the board's
  // place); a board naming a sponsor with approved art keeps it; exit signs, FINISH, STOP and the
  // like keep their labels (render/props/scenery.ts); off, the boards as they were
  sponsorboards: atLoad('sponsorboards'),
  // ?stagesigns=1 (owner 12-22: stage signs upside down, in odd places, in an old style): every
  // sign board reads the right way up (turned half a circle when the road runs west, as a
  // footbridge's label), and every old-style dark label board (SPECTATORS, a place name, FINISH,
  // STOP, JUMP, RAC3R; sponsorboards.ts isOldBanner) is not drawn, lit or solid on any level - the
  // yellow crest and dip signs (world/crestsigns.ts) warn of jumps; a sponsor picture, a small
  // sign, an exit panel and a test level's kept sign stay; off, the boards as they were
  stagesigns: atLoad('stagesigns'),
  // ?trackdressing=1 (owner 12-22: sponsor dressing like a real track has): approved sponsor
  // boards on the barrier lines of circuits and rallycross tracks, a sponsor banner on every
  // start and finish gantry, banners at a stage's hairpins and crowd spots, boards on a joker
  // lane (world/trackdressing.ts); a board lying on the road is moved off it; with ?stagesigns a
  // sponsor board stands where an old label board marked a spectator area, a start or finish, a
  // corner; never on a road, never on a built jump; off, the tracks as they were
  trackdressing: atLoad('trackdressing'),
  // ?dakarvoice=1 (owner 12-21: a Dakar co-driver of general phrases, not pace notes): on a Dakar
  // stage the co-driver voice says a few phrases - gate ahead, off course (bear left / right),
  // dunes or rocks ahead, a missed gate, a big hit, the last gate, the finish - from clips in
  // assets/codriver/dakar-voice/ (game/dakarvoice.ts); the CO-DRIVER mute and timing apply and
  // nothing is drawn; off, a Dakar stage is silent as it was
  dakarvoice: atLoad('dakarvoice'),
  // ?codriverreact=1 (owner 12-22: the co-drivers react to a crash and now and then complain): on a
  // rally stage with pace notes and, with ?dakarvoice=1, on a Dakar stage the co-driver says a
  // reaction as the car starts to tip, rolls over, takes a big hit or is wrecked, and a short
  // complaint now and then (sand in his eyes; mud on the windscreen); clips in
  // assets/codriver/reactions/ (game/codriverreact.ts); a reaction cuts a routine call off; the
  // CO-DRIVER mute applies and nothing is drawn; the CO-DRIVER screen gets a VOLUME slider (every
  // co-driver clip, default 75 %); the Dakar "taking damage" phrase stays for light damage only (a
  // big hit or a roll is the crash reaction's: one voice a hit); off, the co-drivers as they were
  codriverreact: atLoad('codriverreact'),
  // ?codriverfirst=1 (needs ?codriverreact=1; owner 12-23: directions come first): a routine call
  // (or a Dakar phrase) is never cut by a crash reaction, the reaction waits for it (and is
  // dropped if it would be late); a due call goes before a waiting reaction; after the player's
  // RESET the calls for what is still ahead are said again and a short line is said first
  // ("like magic", "good as new"), from assets/codriver/reactions/ (game/codriverreact.ts); off,
  // the co-drivers as they were
  codriverfirst: atLoad('codriverfirst') && atLoad('codriverreact'),
  // ?storybank=1 (needs ?storyhub=1; docs/specs/story-requirements.md section 5): the home's BANK
  // opens BARCLUNKS, a parody bank in blues and greys: your payments, the loan you hold (PAY OFF
  // EARLY) and LOANS (the limit set by rep, three terms stated up front) (story/bank.ts,
  // menu/storybank.ts); the strip's LOAN figure shows what is owed; off, the "comes next" screen
  storybank: atLoad('storybank') && atLoad('storyhub') && atLoad('story'),
  // ?storyevents=1 (needs ?story=1; owner 12-24; docs/specs/story-events-next.md item 11): the
  // Story highway runs and street races draw their road and scenery from the rep ladder
  // (story/highwayrun.ts ROAD_REP, SCENERY_LADDER): countryside motorways first, the rest widen
  // with rep, no banner; off, every road evenly and the sceneries of SCENERY_REP. The same switch
  // also puts the fixed events in EVENTS (story/events.ts, menu/storyevents.ts; docs/specs/
  // story-events-table.md) and holds a street race to the car classes your rep has opened
  // (story/eventladder.ts); those parts need ?storymoney=1 and ?storycosts=1
  storyevents: atLoad('storyevents') && atLoad('story'),
  // ?storymoney=1 (needs ?storybank=1; owner 12-22; docs/specs/upgrades.md "Prices"): in Story
  // the garage BUYS: a part costs the agreed upgrade price (greyed with its price when you cannot
  // pay), is kept on the owned car, is a BARCLUNKS line, and sells back for half when taken off
  // (story/upgradebuy.ts, menu/upgrades.ts); the tyre shop BUYS too (no TRY): the set it replaces
  // goes on ONE rack all your cars share (its size is the home's), a rack set fits free or sells,
  // a full rack sells its oldest (story/tyrebuy.ts, menu/tyrerack.ts); the rack STANDS AT HOME:
  // a stack of 4 tyres outside for every set on it (game/hubrack.ts); the Test garage stays free;
  // EVENTS' HIGHWAY RUN offers today's version (story/highwayrun.ts, menu/storyhwrun.ts) in the
  // owned car, its tyre wear carried back (story/storyrun.ts), paid on the finish; off, the Story
  // garage tries parts and tyres for free and EVENTS shows the locked row
  storymoney: atLoad('storymoney') && atLoad('storybank') && atLoad('storyhub')
    && atLoad('story'),
  // ?storypaint=1 (needs ?storyhub=1; owner 12-24): each Story car keeps its OWN paint, trim,
  // third colour, rims and spokes on the OwnedCar (story/save.ts), apart from Test mode's
  // profile.livery, which it never reads or writes: a bought car starts in its own colours, a save
  // from before takes the shared paint once; the race number and the stickers stay as they were
  // (menu/storycars.ts storyDress, the garage's paint shop, the hub and the runs); off, Story
  // shares Test mode's paint
  storypaint: atLoad('storypaint') && atLoad('storyhub') && atLoad('story'),
  // ?storycosts=1 (owner 12-22; with ?storymoney the Story highway run's results settle on
  // ACCEPT: PAID in, REPAIRS and FINES out as BANK lines, the car whole; RETRY = the attempt never
  // happened; a car you cannot pay for keeps its owed repairs and is locked until repaired in the
  // garage; fines show in pounds; story/runcosts.ts, story/repairbill.ts). BUSTED ends the run
  // unpaid with no restart, Story and Test alike. Off: pay at the finish, fines in dollars,
  // a bust resets the car and the run goes on
  storycosts: atLoad('storycosts'),
  // ?streetraces=1 (needs ?storymoney=1 and ?storycosts=1; owner 12-23; docs/specs/
  // story-street-races.md): EVENTS gets STREET RACES, up to three offers against 3-20 rivals with
  // a once-paid entry fee, prizes by place down to a declared last paid place, rep by place; the
  // results settle through the ?storycosts screen (story/streetrace.ts, menu/storystreet.ts); the
  // AI racers also get everyday made-up names (drivernames.ts). Off, nothing changes
  streetraces: atLoad('streetraces') && atLoad('storymoney') && atLoad('storycosts'),
  // ?elusive=1 (needs ?streetraces; owner 12-25): MIDNIGHT MEETUP is on every game night from
  // 23:45 to 00:15 and always has a place in the list; higher pay, tougher rivals; races with
  // hours of their own pay more the shorter those are (story/elusive.ts); off, dealt as any race
  elusive: atLoad('elusive'),
  // ?worldweather=1 (needs ?story=1; owner 12-24, "one consistent time / weather that changes and
  // progresses"): the UK weather is one function of the game clock (world/worldweather.ts: spells
  // of six game hours from the season's odds); a Story event at home starts in it and follows it.
  // Abroad venues and Test mode keep their own; off, nothing changes
  worldweather: atLoad('worldweather') && atLoad('story'),
  // ?finerweather=1 (needs ?worldweather=1): the world's weather moves every game hour on a
  // ladder (superhot, hot, dry, drizzle, rain, heavy; winter's snow: dry, flurry, snow) a step at
  // a time, through a light rain or snow on the way to wet (world/finerweather.ts); off, as before
  finerweather: atLoad('finerweather') && atLoad('worldweather') && atLoad('story'),
  // ?eventforecast=1 (needs ?worldweather=1 and ?storyevents=1): each round of an event card and
  // the between-rounds card says the chance of rain or snow when it would start, and what the
  // rounds ahead look like (story/forecast.ts); off, nothing changes
  eventforecast: atLoad('eventforecast') && atLoad('worldweather') && atLoad('storyevents')
    && atLoad('story'),
  // ?careerramp=1 (owner 12-23 career difficulty ramp): a road driver whose pace is under its
  // difficulty's (traits.paceCeil, set by the ramp only) has its speed plan held to a share of
  // what a car reaches on the open road (ai/driverPedals.ts roadPaceCap), so a beginner field is
  // visibly slower. With it the Story street races also get the CAREER RAMP (story/careerramp.ts)
  // and the shared PAYOUT rule (story/payout.ts). Off, or without paceCeil, nothing changes
  careerramp: atLoad('careerramp'),
  // ?eventmix=1 (needs ?careerramp; owner 12-24, driver behaviour set per event): each driver of a
  // Story event's field gets a KIND from the event's mix (AMATEURS, LOCALS, AGGRESSIVE, DIRTY, ...:
  // small offsets on the ramp's dials, story/eventmix.ts); off, the mix is only the card's words
  eventmix: atLoad('eventmix') && atLoad('careerramp'),
  // ?frontrunners=1 (needs ?careerramp; Story EVENTS only; owner 12-26 "the start of the story you
  // should struggle to win"): about 1 in 5 of an event's field are FRONT RUNNERS from rep 0 - the
  // quicker models of the pool at the event's ENGINE and BODY limit, at the chosen difficulty in
  // full (story/frontrunners.ts); the rest ride a quicker ramp; off, nothing changes
  // quicker models of the pool at the event's ENGINE and BODY limit, driven at the chosen
  // difficulty in full (story/frontrunners.ts); the rest ride a quicker ramp; off, nothing changes
  frontrunners: atLoad('frontrunners') && atLoad('careerramp'),
  // ?runrep=1 (needs ?storymoney): a longer highway run gives more rep (story/highwayrun.ts)
  runrep: atLoad('runrep') && atLoad('storymoney'),
  // ?streetclimb=1: Story street races climb with your rank, field and prize (streetclimb.ts)
  streetclimb: atLoad('streetclimb') && atLoad('streetraces') && atLoad('careerramp')
    && atLoad('allblend'),
  // ?inclass=1 (Story EVENTS): no rival's build is one the player is refused in (legalbuild.ts)
  inclass: atLoad('inclass') && atLoad('careerramp') && atLoad('frontrunners'),
  // ?rivalmix2=1 (needs ?careerramp, ?frontrunners; Story EVENTS; owner 12-26): each event's field
  // is a mix of rookies, amateurs and pros by rep, aggression and defence by event type, front
  // runners in folk races too (story/rivalmix2.ts); off, nothing changes
  rivalmix2: atLoad('rivalmix2') && atLoad('careerramp') && atLoad('frontrunners'),
  // ?fieldblend=1 (needs ?rivalmix2 and what it needs; Story EVENTS; owner 12-26 "people to race
  // all the way through"): the events of BLEND_CARS (story/fieldblend.ts) run from rookies to pros
  fieldblend: atLoad('fieldblend') && atLoad('rivalmix2') && atLoad('careerramp')
    && atLoad('frontrunners'),
  // ?allblend=1 (needs ?fieldblend; owner 12-27 "all races should have gradiented driver skill and
  // car upgrade levels"): every event with rivals, and the street races, not only BLEND_CARS'
  allblend: atLoad('allblend') && atLoad('fieldblend') && atLoad('rivalmix2')
    && atLoad('careerramp') && atLoad('frontrunners'),
  // ?evenfront=1 (read by ?fieldblend only): its front runners' cars at one power to weight
  evenfront: atLoad('evenfront'),
  // ?rivallooks=1 (needs ?stickers; looks only): each rival's paint, rims and stickers, all
  // of the player's own shops, come from its driver's name, how good it is and the event - rookies
  // one dull colour, amateurs two and a sponsor, pros three and a sticker on every spot; none on
  // the road (rivallooks.ts, game/grid.ts liveriesOfField); off, the grid's liveries as they were
  rivallooks: atLoad('rivallooks') && atLoad('stickers'),
  // ?ranklooks=1 (needs ?rivallooks; owner 12-27 "sponsored rivals should get better sponsors the
  // better their rank"): the three looks become the six ranks of story/ranks.ts, at every track,
  // event, street race and track day - the rank alone sets how many sponsors and how big, the
  // scene only which brand of that size; street cars wear them too (rivallooks.ts); off, as now
  ranklooks: atLoad('ranklooks') && atLoad('rivallooks') && atLoad('stickers'),
  // ?eventramp=0.3 (needs ?careerramp; Story EVENTS only, not street races): how far from the
  // beginner floor to the chosen difficulty an event's field is at rep 100, 0.1 to 1 (default 0.1,
  // today's: rep / 1000); it then climbs in a straight line to the difficulty at rep 1000
  eventramp: Math.max(0.1, Math.min(1, decimalAtLoad('eventramp', 0.1))),
  // ?hwtraffic=1 (owner 12-22 "highway versions shape the traffic"): the TEST highway setup gets
  // TRAFFIC MIX and TRAFFIC DRIVING pickers - who is on the road and how they drive, the same
  // choices the Story highway versions use (menu/trafficrow.ts, ai/trafficStyle.ts); off, as it was
  hwtraffic: atLoad('hwtraffic'),
  // ?stylemix=1 (owner 12-24 "a lot of buses should be a lot of buses"): a traffic style that says
  // LOTS OF / MORE of a class (vans, lorries, buses, quick cars) deals that class a target share of
  // the new vehicles (ai/trafficStyle.ts STYLE_SHARE) instead of a blind weight multiplier
  stylemix: atLoad('stylemix'),
  // ?trafficlife=1 (owner 12-22 "traffic mods"): the highway traffic shifts a little with the game
  // clock's hour and the season - drifting and hesitant drivers late at night and in the early
  // hours, more lorries by day, more vans on the commute (ai/trafficLife.ts); off, as it was
  trafficlife: atLoad('trafficlife'),
  // ?bothways=1: the other way's traffic drives as ours does - past a central reservation it
  // changes lane and overtakes, with every kind of driver (speeders with no racing driver); with
  // none it keeps its lane: hesitant, quick and drunk drivers, none asleep (ai/trafficKinds.ts)
  bothways: atLoad('bothways'),
  // ?flogger=1 (needs ?storyhub=1; docs/specs/story-requirements.md section 4): the home's BUY &
  // SELL opens FLOGGER, a parody used-car site: a swiped stack of adverts (a random car, condition,
  // spec and price, each with a shelf life: it ends and a new one replaces it), a SAVED list, and a
  // BUY page that takes the money, puts the car on your pitch and writes the BARCLUNKS line
  // (story/market.ts, menu/storyflogger.ts); off, the "comes next" screen
  flogger: atLoad('flogger') && atLoad('storyhub') && atLoad('story'),
  // ?buycars=1 (needs ?flogger=1; owner 12-26): the home's BUY & SELL becomes BUY CARS and opens a
  // list of PLACES to buy: FLOGGER, three cheap dealers (some fib about the condition), four main
  // dealers (their own make, brand new, only cars still made), four big dealers (better used,
  // honest, dearer) and PISSTONHEADS (race cars, tuned cars, dear classics); every advert has
  // TEST DRIVE and says which open event it suits (story/sitedata.ts, story/market.ts,
  // menu/storyplaces.ts); off, FLOGGER alone as before
  buycars: atLoad('buycars') && atLoad('flogger') && atLoad('storyhub') && atLoad('story'),
  // ?licacc=1 (needs ?story=1; owner 12-13 / 12-21): the driving licence is kept in ACCOLADES as a
  // pixel-art photocard with the Story name, a number from the race number and the game day it
  // was earned, and a helmet the player colours (picked when the licence is handed over after the
  // driving test, changed later in ACCOLADES) (menu/licencecard.ts, story/save.ts); off, as it was
  licacc: atLoad('licacc') && atLoad('story'),
  // ?indcancel=1 (owner 12-21: "it comes off mid-roundabout"): the indicator cancels like a real
  // stalk: only when the wheel UNWINDS after a real turn (about 30 degrees) the signalled way,
  // never while still turning that way (game/indicator.ts); off, as it was
  indcancel: atLoad('indcancel'),
  // ?compassfinish=1 (owner 12-21): on a Dakar stage, once every gate is passed the compass points
  // to the finish line, as if it were the last gate (game/gates.ts nextGateHeading)
  compassfinish: atLoad('compassfinish'),
  // ?hwnonum=1 (owner 12-21): the AI wear no race number off an organised event (the highway), as
  // the player already does (game/racenumber.ts wornNumber); off, they keep theirs
  hwnonum: atLoad('hwnonum'),
  // ?buyparty=1 (owner 12-21): buying a car on FLOGGER plays the purchase moment (menu/
  // buycelebration.ts: the car lifts, confetti, the money rolls, it parks on your pitch); off, the
  // purchase goes straight home. Held back until it is polished.
  buyparty: atLoad('buyparty'),
  // ?testgrounds2=1 (owner 12-21): the two test grounds grow. THE SURFACE BOWLING ALLEY gets a lane
  // for EVERY surface and every object, prop and barrier kind a car can hit, each labelled; THE
  // ROUGH PATCH is over twice the area with steeper hills, deep hollows and a pit, crests to jump,
  // washboards, side slopes, every grass, mud, sand, gravel, dirt, salt and snow, and a sign at
  // each hill and dip with its height read from the ground (world/levels/testgrounds*.ts)
  testgrounds2: atLoad('testgrounds2'),
  // ?fluidcool=1 (owner 12-22: "oil, fuel and milk should all cool tyres like water does at their
  // own rate"): a tyre on a liquid cools toward the air - milk 0.17, fuel 0.10, oil 0.08 1/s, as
  // wet ground's 0.18 (world/wet.ts liquidSurface); off, liquids only cost grip, as before
  fluidcool: atLoad('fluidcool'),
  // ?oneliquid=1 (owner 12-22: "water, milk, fuel and oil: one system, always the same"): the four
  // liquids share one wipe rule (a chance a pass clears the cell, each liquid's own: water ~2.6
  // passes, the others ~16), one drying rule (fuel quickest, oil barely), rain thinning the spilled
  // ones slowly, spray and tyre marks for all, one look in the field's shader (world/liquids.ts)
  oneliquid: atLoad('oneliquid'),
  // ?saltsplit=1 (owner 12-22: "only ever different surfaces if they look and behave different"):
  // SALT CRUST whiter and saltier, a pass harder to break, mostly to dirt; SALT LAKE the cracked
  // playa look, a touch less grip, mostly to mud (sometimes dirt or gravel) - the alley's lane and
  // Dakar's dried salt flats are salt lake, and the small salt pans on every Dakar stage salt crust
  // (dakarfield.ts; owner 12-22) (world/surfaces.ts, wear.ts, dig.ts, dakarplaya.ts,
  // render/ground/art.ts); off, both as the salt crust was
  saltsplit: atLoad('saltsplit'),
  // ?fieldbase=1 (owner 12-22: the salt crust "drawn the same way all the other surfaces are
  // drawn"): a ground field's SALT (Dakar's salt pans) is painted as every zone is - its own base
  // colour, then its texture marks (render/ground/fieldpaint.ts); sand, gravel, dirt and mud keep
  // their look (owner); off, only the marks, over the level's base ground
  fieldbase: atLoad('fieldbase'),
  // ?bushlane=1 (owner 12-23: the alley's bush lane "basic bush issue"): a ZONE of the bush surface
  // (the Surface Bowling Alley's bush lane) has its leaves over the car as a level's bushes do -
  // a car in it is covered (render/bushtufts.ts); off, only the bushes the level plans have them
  bushlane: atLoad('bushlane'),
  // ?moredrift=1 (owner 12-25: "we needed more drift tracks"): two more drift tracks beside
  // Ebisoo Minimart, in the DRIFT category: MAYHEM SPORTSLAND, a short Japanese drift course laid
  // by hand (world/levels/meihan-drift.ts), and SLIDDEN HILL DRIFT, the tarmac of Slidden Hill
  // with scoring zones (world/levels/slidden-drift.ts); off, the track list is as it was
  moredrift: atLoad('moredrift'),
  // ?hilldrift=1 (owner 12-25: "yes to Knobhill The Hill"): KNOBHILL THE HILL, a drift track on
  // Knobhill Circuit's own road and ground, its judged section Duffus Dip, Leslie's and Scotsman
  // (world/levels/knobhill-drift.ts), in the DRIFT category; off, the track list is as it was
  hilldrift: atLoad('hilldrift'),
  // ?fudjidrift=1 (owner 12-25: "yes to the part-reversed Fuji"): FUDJI DRIFT REVERSE, a new venue,
  // a parody of Fuji Speedway's Grand Prix circuit part-reversed as the drift course, from the 300R
  // through the Hairpin and the 100R to past the Coca-Cola corner (world/levels/fudji-drift.ts), in
  // the DRIFT category; off, the track list is as it was
  fudjidrift: atLoad('fudjidrift'),
  // ?lagunaseca=1 (the must-have list: "Laguna Seca, the Corkscrew"): LAGUNA SEKA, the Laguna Seca
  // circuit (California) at 1/2 of real length (3.602 km): the real anticlockwise lap, the
  // Corkscrew from NED heights, the Rainey Curve's fall (world/levels/lagunaseca-venue.ts); listed
  // with the world circuits; off, the track list is as it was
  lagunaseca: atLoad('lagunaseca'),
  // ?harunapass=1 (the must-have list: "a Japanese mountain pass"): HAIRUNA PASS, 1,600 m of Mount
  // Haruna's road (Gunma, prefectural roads 33 / 15) DOWNHILL at full size with its linked
  // hairpins, timed as the hill climbs are (world/levels/haruna.ts); listed under HILL CLIMBS; off,
  // the list as it was
  harunapass: atLoad('harunapass'),
  // ?redbullring=1: Red Bullock Ring, the Red Bull Ring Grand Prix circuit (Spielberg, Austria) at
  // 1/2 of real length (4.318 km): the climb to Remus, the Schonberg straight, the downhill
  // Rauch and Wurth; listed with the F1 circuits (world/levels/redbullring-venue.ts)
  redbullring: atLoad('redbullring'),
  // ?raceownstats=1 (owner 12-22): a race version's stats come from its OWN race levels and
  // figures, not anchored to its road car's stock (the MacLaren 720S GT3 at ENGINE 8 is 410 kW,
  // not the road car's 517); a rally version is sold built to its class's spec, and with parts
  // taken off (ENGINE or BODY under its race level) counts in the class below until upgraded back
  // (carclass.ts buildAt); off, as it was
  raceownstats: atLoad('raceownstats'),
  // ?tyrebrand=1 (owner 12-22: "tyres should carry subtle branding"; SAMPLES ONLY, not for races
  // yet): a tyre lying on its side shows its brand's colour as a sidewall arc: a stack, a
  // loose tyre, a thrown wheel (render/tyrebrand.ts); mounted wheels stay plain; off, as it was
  tyrebrand: atLoad('tyrebrand'),
  // ?realtyres=1 (owner 12-23: a wheel that comes off looks small beside the track's tyres): every
  // tyre lying on its side - wall, stack, loose tyre - is a real 0.70 m across and its contact
  // radius is its drawn one (core/tyresize.ts); walls keep their places; a thrown wheel keeps
  // exactly its size on the car, drawn by the same painter with its rim, its spokes, its tread and
  // its fitted tyre's brand strip, and the RIMS screen shows that wheel; each kind of tyre has its
  // own tread, on mounted and lying ones (render/treadlook.ts); off, as it was
  realtyres: atLoad('realtyres'),
  // ?tyresym=1 (owner 12-24: the tyres showed on one side of the car only): the garage lift draws
  // its wheels as mirror images about the body's middle (render/wheelrows.ts), not each centre
  // rounded on its own half pixel (the bottom tyres stuck out a pixel more); off, as it was
  tyresym: atLoad('tyresym'),
  // ?aityres=1 (owner 12-22: the AI should fit tyres for the conditions): each AI driver fits the
  // tyre it judges best for the road's surfaces now (snow, ice, mud, damp, tarmac, gravel) and the
  // track temperature, from the player's own tyre list and fit rules, within a budget and with an
  // error that follow its skill (ai/tyrechoice.ts); the speed plan of every road reads the fitted
  // tyre per surface (ai/line.ts profileOf), stages as circuits do with ?wideline; off, as before
  aityres: atLoad('aityres'),
  // ?stagetiming=1 (owner 12-23, option B): a stage car home before your green gets its time from
  // the driven / plan ratio MEASURED for the stage's conditions (dry, wet, mud, snow, ice:
  // ai/stagetiming.ts), not plan x 1.05; the same ratio starts the field's own (raceflow.ts
  // fieldRatio) and gives way to it as driven cars finish; off, as before
  stagetiming: atLoad('stagetiming'),
  // ?ailongcall=1 (owner 12-23): a chained pace-note call whose later parts are more than 8 s
  // ahead at your speed (a slow car on ice) is read as its near parts now, each from its own clip
  // (notes.json `parts`), and the far parts as calls of their own when due
  // (game/codriver.ts queueCall); off, a call is read whole as before
  ailongcall: atLoad('ailongcall'),
  // ?soundvariants=1 (owner 12-22): sounds vary - every material's hit has 2 or more recordings
  // picked at random (crashmaterials.ts VARIANT_LAYER_KEYS), the car's light / medium / heavy crash
  // and the tyre thud 3 / 3 / 3 / 3, the ice's two speed bands a second recording each, an animal's
  // call is random per hit; materials that had no sound get one (concrete, plastic, paper, cloth,
  // metal) and the kinds with none are given a material; a rail's scrape sound plays only for a
  // glancing hit on a barrier, a straight hit plays the car's crash alone (crashtable.ts
  // CRASH_GLANCE); off, as it was
  soundvariants: atLoad('soundvariants'),
  // ?openedge=1 (owner 12-22): every level's edge is open - no edge kerb, gravel run-off or fence
  // (drawn or solid); the ground runs on into the generated countryside (world/countryside.ts),
  // which is real ground (fields drive as their surface, lanes as tarmac, hedges are bushes, trees
  // are solid trunks); 250 m past the floor edge the normal reset puts the car back (loose objects
  // stop there); the marks go in tiles. The tracks' own Armco, walls and traps stay. Off, the box
  // as it was (world/openedge.ts)
  openedge: atLoad('openedge'),
  // ?resetrejoin=1 (owner 12-23): back on the road after a time off it (a shortcut, a long trip
  // across the country), the reset's record follows the car again after 25 m of road, so a reset
  // goes back to where you last were on the road, not to where you left it (game/drivenspot.ts);
  // off, the record is held until the car has driven round to it
  resetrejoin: atLoad('resetrejoin'),
  // ?towing=1 (NOTES "OWNER 12-22 TOWING"; physics only so far, no menu): any car can tow a body
  // on a ball (physics/towbodies.ts, physics/trailer.ts attachTowBody); off, no body can be hitched
  // and the artic's trailer is as it was
  towing: atLoad('towing'),
  // ?rigease=1 (owner 12-23: "the rear of the trailer seemed to wiggle / jump / glitch"): a highway
  // lorry's trailer keeps its angle when the rig leaves real physics and eases it to the cab's path
  // over about 1 s (not put straight at once), is carried with its own turn rate and the speed at
  // its pin matched to the cab's, and is drawn between its steps (ai/trafficRigEase.ts); off, it is
  // lined up straight behind the cab every carried step
  rigease: atLoad('rigease'),
  // ?towtraffic=1 (owner 12-23; needs ?towing): now and then a pickup, van or 4x4 of the highway
  // traffic tows one of the towed bodies at 88 km/h (ai/trafficTow.ts); off, no one tows and no
  // extra dice are rolled
  towtraffic: atLoad('towtraffic'),
  // ?hudrig=1 (owner 12-24: "HUD / controls covering the player's car / trailer; not centred
  // horizontally"): the camera keeps the car and its hitched body - the whole rig - inside the
  // HUD's free area (render/hudclear.ts freeArea: the screen less the panels and the touch
  // controls), fits a rig's zoom and look-ahead to that area, and on the highway centres it
  // horizontally in it; off, the push clears only the car's own box and a rig is held in the screen
  hudrig: atLoad('hudrig'),
  // ?steepsheen=1 (owner 12-23): the sheen lines of standing water (a level's water, a weather
  // puddle: art.ts addPuddleLook) lie at 45 degrees, not 14: a shallow line moved four pixels
  // along a lane for each pixel of the picture's resampling, so it seemed to slide as you zoom;
  // the band width, spacing and colours as they were; off, as it was
  steepsheen: atLoad('steepsheen'),
  // ?drunk2=1 (owner 12-24): the drunk drivers' gradient rebalanced (ai/trafficQuirk.ts): a slight
  // weave 0.8-1.1 m, a very drunk one 1.5-2.0 m and more common, falling asleep rarer (5 % by day,
  // 8-12 % at night); with a hard shoulder a weave may cross its line by a metre; off, as it was
  drunk2: atLoad('drunk2'),
  // ?homeshow=flat (or terrace, semi, detached, mansion, carstle; needs ?storyhub=1): STORY shows
  // that home in place of the caravan park, to look at; off, the caravan park
  homeshow: atLoad('storyhub') && atLoad('story') ? wordAtLoad('homeshow') : '',
  // ?homebuy=1 (needs ?storyhub=1): the HOMES page shows each home; VIEW looks, BUY moves you in
  homebuy: atLoad('homebuy') && atLoad('storyhub') && atLoad('story'),
  // ?homepass=1 (needs ?storyhub=1): cars, now and then police, pass your home; off, none
  homepass: atLoad('homepass') && atLoad('storyhub') && atLoad('story'),
  // ?houseplate=1 (needs ?homebuy=1): a number plate beside each home's door (your race number)
  houseplate: atLoad('houseplate') && atLoad('homebuy') && atLoad('storyhub') && atLoad('story'),
  // ?carstle=1 (needs ?homebuy=1): the Carstle is on sale; buying it picks one of three tracks
  // round the castle (kept in the save), driven from home as free laps (home-scenes.md)
  carstle: atLoad('carstle') && atLoad('homebuy') && atLoad('storyhub') && atLoad('story'),
  // ?homeclock=1 (owner 12-24, time should pass at home): the game clock runs on the Story home
  // screens too, at the same rate (1 game day = 1 real hour) and with the same saves; the main
  // menu, Test mode and the settings stay frozen (game/loop.ts); off, it runs only in an event
  homeclock: atLoad('homeclock'),
  // ?stationfix=1 (petrol stations and garages across the road on Stockholm's single
  // lane): a station's shop and pumps face the road by the road's hand, so on a right-hand road the
  // shop stands behind the forecourt, not on the carriageway; off, turned as for a left-hand road
  stationfix: atLoad('stationfix'),
  // ?garageslip=1: the dual carriageway's roadside garages have a slip road out - a lane beside the
  // road the cars leaving build speed along before they join (highway/laybys.ts SLIP_RUN_M,
  // ai/trafficFuel.ts); off, a lay-by's taper
  garageslip: atLoad('garageslip'),
  // ?hwbonus=1 (owner 12-24: a time bonus): each solo Story highway run has a TARGET TIME (shown on
  // its panel, story/highwayrun.ts targetOf); under it adds +25 % of the pay, +50 % at 10 % under,
  // +100 % at 20 %, as its own bank line (story/hwbonus.ts); street races as they were; off, none
  hwbonus: atLoad('hwbonus'),
  // ?homecars=1 (needs ?storyhub=1; owner 12-24): every car you own is parked outside your home,
  // in its own paint and stickers, nose out, as many as the home holds (story/homes.ts); a tap on
  // one opens it in the garage; a full home refuses a new car (story/market.ts buyListing;
  // game/hubcars.ts); off, the one vehicle on the pitch as it was
  homecars: atLoad('homecars') && atLoad('storyhub') && atLoad('story'),
  // ?hitpoint=1: a car-to-car hit turns both cars from where they really touch (physics/
  // contactpoint.ts); off, from halfway between their middles, which is metres out beside a lorry
  hitpoint: atLoad('hitpoint'),
  // ?ards=1 (TEST ONLY, needs ?storyevents=1; the ARDS licence is not built yet): the events'
  // lock treats the ARDS race licence as held, so the circuit championships can be raced in a
  // normal save; the rep locks and every other lock are unchanged; off, ARDS is never held
  ards: atLoad('ards'),
  // ?moveover=1: traffic makes way for a chasing police car better (ai/trafficYield.ts; ready for
  // ambulances and fire engines): a car in its lane with no gap on its left speeds up or eases off
  // for one, whichever is sooner; a nearside lane with no hard shoulder slows and tucks in;
  // they notice it further off the faster it closes; oncoming cars on a two-way road slow and keep
  // in; aggressive drivers speed up, drunk, hesitant and sleeping ones are late; off, as before
  moveover: atLoad('moveover'),
  // ?ardstest=1 (needs ?story and ?storyhub): LICENCES > ARDS RACE LICENCE opens at rep 20 with the
  // driving licence: one clean lap under time at each of three circuits in a lent car; passing all
  // three awards the licence (missions/ardsdata.ts, story/ards.ts); off, the row stays locked
  ardstest: atLoad('ardstest'),
  // ?instructor=1 (owner 12-25, the ARDS test): an INSTRUCTOR in the teacher's box gives short
  // advice on your driving against the AI's speed plan (missions/instructor.ts); and every teacher,
  // examiner and instructor line plays a voice clip when assets/instructor lists one; advice only
  instructor: atLoad('instructor'),
  // ?advlicence=1 (owner 12-25, needs ?story, ?storyhub): LICENCES > ADVANCED LICENCE, four lessons
  advlicence: atLoad('advlicence'),
  // ?advlessons2=1 (owner 12-26, needs ?advlicence): the four lessons rebuilt: each says what to do
  // and how the car should end up, and coaches by what the car does; off, the lessons as before
  advlessons2: atLoad('advlessons2'),
  // ?licflow=1 (owner 12-26, needs ?story, ?storyhub): LICENCES has a submenu for each; RESET and
  // RESTART start the attempt again with its prompt; the end sheet is PASSED or NOT YET, ACCEPT or
  // RETRY; the licences held show as symbols, and ADVANCED as a stamp on the driving licence
  licflow: atLoad('licflow'),
  // ?rolledit=1: a car that ends on its side or roof fails a licence mission: YOU ROLLED IT; one
  // that lands on its wheels drives on (missions/rolled.ts); off, a roll fails as a hit
  rolledit: atLoad('rolledit'),
  // ?lessontips=1: drift control says to go in slowly; the ring lap allows 2 s off the road, not 1
  lessontips: atLoad('lessontips'),
  // ?opentrack=1 (owner 12-25): a Story track day on a circuit, rallycross or oval and the ARDS
  // test start in the pit lane with no lights: the class's cars are already lapping at track day
  // pace, each pits after about 3 laps and a fresh car and driver drives out (game/opentrack.ts);
  // no places, no race result; off, a track day is alone and the test starts from the grid
  opentrack: atLoad('opentrack'),
  // ?clearcards=1|2 (needs ?storyevents=1; owner 12-26): the Story pre-race cards, between-rounds
  // and final cards and the results' costs drawn clearer: a big name, a strip of rounds with
  // weather symbols and chances, your car with a tick or a cross, the fee and the win, START always
  // in view; MORE INFO only what helps a choice, with level bars; =2 also fills the screen with a
  // lighter backing (menu/clearcards.ts); off, the cards are as before
  clearcards: atLoad('storyevents') ? numberAtLoad('clearcards') : 0,
  // ?cleartests=1 (owner 12-27): Test Centre tests clear: others' cones and paint away, arrows
  cleartests: atLoad('cleartests'),
  // ?lessonpath=1 (owner 12-27, needs ?advlessons2): lesson 1 is a path of cones with 35 mph at the
  // line, brakes after it and a cone cluster to dodge; lessons 2 to 4 one step at a time (missions/
  // lessonlay.ts, lessonskid.ts); off, the lessons as they are
  lessonpath: atLoad('lessonpath'),
  // ?praise=1 (owner 12-27): a line of encouragement while it is going well in the ARDS test, the
  // driving test and the advanced lessons; none said at a pass; off, as before
  praise: atLoad('praise'),
  // ?clearlessons=1 (owner 12-27; needs ?lessonpath, ?advlessons2 and ?cleartests): the four
  // advanced lessons rebuilt as a training course: each has an area, leaving it or hitting anything
  // restarts; 1 weaves a second set of cones, 2 is one coned lane into one box with a painted
  // arrow, one turn at a go, 3 is limited by a painted ring, 4 is one lap of the south-east block
  // with calls and arrows ahead of each left turn; a headline and a short line a step; off, as is
  clearlessons: atLoad('clearlessons') && atLoad('lessonpath') && atLoad('advlessons2')
    && atLoad('cleartests'),
  // ?testprogress=1 (owner 12-27): while a lesson or a learner test runs, the lap box shows how far
  // it has got (a label, a value, a bar read from what the game judges by) and the minimap's
  // orange bar is hidden; the start cards point at it once; off, as is (missions/testprogress.ts)
  testprogress: atLoad('testprogress'),
  // ?newevents=1 (needs ?storyevents=1; owner 12-27): a blue NEW ribbon on every unlocked event
  // never opened ("2 NEW" on its type's row, NEW on EVENTS), and one card back at the home that
  // says what has unlocked since, with confetti (story/newevents.ts, menu/unlockcard.ts)
  newevents: atLoad('storyevents') && atLoad('newevents'),
  // ?mixrounds=1 (needs ?earlyevents and what it needs; owner 12-27): no championship runs one
  // race every round: other tracks, or on grass short heats and a longer final (mixrounds.ts)
  mixrounds: atLoad('mixrounds') && atLoad('earlyevents') && atLoad('moreevents')
    && atLoad('storyevents') && atLoad('morecircuits'),
  // ?ranks=1 (owner 12-27): your rank, by rep, beside the REP on the home strip (story/ranks.ts)
  ranks: atLoad('ranks'),
  // ?deals=1 (needs ?stickers; owner 12-28): the player's sponsor deals (story/dealdata.ts)
  deals: atLoad('deals') && atLoad('stickers'),
  // ?challenges=1 (needs ?streetraces; owner 12-28): challenges in every type's list, one a rank
  challenges: atLoad('challenges') && atLoad('streetraces'),
  // ?chaltalk=1 (needs ?challenges): challenges spread through each list, the challenger talks
  chaltalk: atLoad('chaltalk') && atLoad('challenges'),
  // ?evlaps=N (TEST ONLY, with ?storyevents=1): every championship circuit round runs N laps
  // (1-10) instead of the laps of story/events.ts lapsOf; 0 or off: lapsOf
  evlaps: numberAtLoad('evlaps'),
  // ?morecircuits=1 (needs ?storyevents=1; owner 12-25, docs/specs/circuit-championships.md): ten
  // more road-car circuit championships low down and five up the ladder (rep 300 to 800, greyed
  // until then; small grids, rounds of about eight minutes; story/circuitrows.ts)
  morecircuits: atLoad('morecircuits') && atLoad('storyevents'),
  // ?moreevents=1 (needs ?storyevents and ?morecircuits; owner 12-26, docs/specs/more-events.md):
  // 24 more Story events (ovals, grass track, rallies, rallycross, hill climbs, circuits) and
  // bigger grids on seven; a model may repeat on a grid in another colour and number; an event
  // whose track is off is left out (story/moreevents.ts)
  moreevents: atLoad('moreevents') && atLoad('storyevents') && atLoad('morecircuits'),
  // ?eventlimit=1 (needs ?storyevents=1; owner 12-24: "a level or two above the rivals"):
  // a car whose ENGINE or BODY is above its event's limit (story/events.ts limitOf) does not fit it
  // (TOO FAST FOR THIS ONE); off, only the class decides
  eventlimit: atLoad('eventlimit') && atLoad('storyevents'),
  // ?clearlimits=1 (needs ?clearcards and ?eventlimit): MORE INFO draws the car's ENGINE and BODY
  // blocks (allowed, blocked, how many more), the red line says which stat is too high and names
  // the car that fits (the strongest is offered); the garage warns (story/carlimits.ts)
  clearlimits: atLoad('clearlimits') && atLoad('storyevents') && atLoad('eventlimit')
    && numberAtLoad('clearcards') > 0,
  // ?onecard=1 (needs ?clearcards; owner 12-27): street races, runs and track days open on the
  // circuit card (menu/onecard.ts); every card tells its grid size and its rivals at the top
  onecard: atLoad('onecard') && numberAtLoad('clearcards') > 0,
  // ?statlimits=1 (needs ?eventlimit, ?clearlimits, ?allblend; owner 12-27): an event has one limit
  // each for ENGINE, BODY, SUSPENSION and DRIVETRAIN, the same for you and every rival, more levels
  // over the class's best stock car the later it opens (story/events.ts); QUALITY has none
  statlimits: atLoad('statlimits') && atLoad('storyevents') && atLoad('eventlimit')
    && atLoad('clearlimits') && numberAtLoad('clearcards') > 0 && atLoad('allblend')
    && atLoad('fieldblend') && atLoad('rivalmix2') && atLoad('careerramp')
    && atLoad('frontrunners'),
  // ?ownlimits=1 (needs ?statlimits; owner 12-29): each car its own four limits in an event, the
  // levels that bring it to the middle car's figure, the same for you and a rival (ownlimits.ts)
  ownlimits: atLoad('ownlimits') && atLoad('statlimits') && atLoad('onecard'),
  // ?classfit=1 (owner 12-29): 12 road cars move to the class their pace fits (carclass.ts)
  classfit: atLoad('classfit'),
  // ?repgrid=1 (owner 12-25): your start place in a Story race goes by rep (story/gridplace.ts)
  repgrid: atLoad('repgrid'),
  // ?milestones=1 (owner 12-25): a pop-up tells a step up in the career, once (story/milestones.ts)
  milestones: atLoad('milestones'),
  // ?onerun=1 (needs ?storyevents=1; owner 12-25): a championship is done in one run: between
  // rounds the series card has START ROUND, TYRES, UPGRADE, REPAIR and BAIL OUT (loses the entry
  // and bonus, keeps the prizes); the last round ends on the final card (story/eventbail.ts)
  onerun: atLoad('onerun') && atLoad('storyevents') && atLoad('story'),
  // ?cageweight=1 (owner 12-25): a race version's extra weight comes in from BODY 4, where the roll
  // cage goes in and shows, step by step to the race level, and the cage stiffens the car a little
  // (upgradevariety.ts massAt, carchassis.ts); off, all of it lands at the race level
  cageweight: atLoad('cageweight'),
  // ?tyrescreens=1 (owner 12-25; docs/specs/tyre-screens.md): ONE tyre screen for the Story TYRE
  // RACK, BUY TYRES (and USED TODAY) and Test's TYRES: stats on top, the home scene (Test: a
  // garage floor) between, buttons below (menu/tyrescreen.ts); a pick flickers; off, the old ones
  tyrescreens: atLoad('tyrescreens'),
  // ?tyresimple=1 (needs ?tyrescreens; owner 12-29): that screen made simple: ON YOUR CAR first,
  // a tap compares a set with it, one FILTER button, one main button, the tyre warmer in the rack
  // (menu/tysimple*.ts); from the detached house up the middle is the garage floor; off, as before
  tyresimple: atLoad('tyresimple') && atLoad('tyrescreens'),
  // ?tyrewarehouse=1 (with ?tyrescreens=1; owner 12-25, tyre-screens.md THE WAREHOUSE): the shop
  // and USED TODAY are one warehouse screen, every tyre sold in stacks by class and brand on a
  // scrolling floor (menu/tyrewarehouse.ts); a tyre for another car of yours can be bought for
  // the rack; off, the shop of ?tyrescreens
  tyrewarehouse: atLoad('tyrewarehouse'),
  // ?intertyres=1 (owner 12-26): three intermediate tyres for damp roads (tyreinter.ts, own wear
  // rule in physics/tyrewear.ts); off, the tyre table as it was
  intertyres: atLoad('intertyres'),
  // ?tyregaps=1 (owner 12-26): eight more tyres for the gaps: offroad road tyres, cheap track and
  // wet sets, a grippy short-lived road tyre (tyregaps.ts); off, the table as it was
  tyregaps: atLoad('tyregaps'),
  // ?tyrebalance=1 (owner 12-26): the tyre balance retunes (tyrebalance.ts); off, today's table
  tyrebalance: atLoad('tyrebalance'),
  // ?tyreladder=1 (owner 12-26; needs ?tyrebalance): the seven plain road tyres grip more and last
  // longer with every price step; off, ?tyrebalance's table
  tyreladder: atLoad('tyreladder'),
  // ?firstrun=1 (needs ?story=1; owner 12-26): after the driving licence only the FIRST HIGHWAY
  // RUN is open; finishing it gives 5 rep, and everything that opened at rep 0 (track days, grass
  // track, small hill climbs, club rallycross, street races, advanced licence) opens at 5
  // (story/eventladder.ts); a save past it, with any result or 5 rep loses nothing; off, as before
  firstrun: atLoad('firstrun') && atLoad('story'),
  // ?repladder=1 (owner 12-26): THE SLOWER LADDER - the rungs open later (ARDS at 100 rep, GT at
  // 750), street races and highway runs give half the rep, and all balanced against rep (homes,
  // loans, prizes, fees, rivals, lengths) moves with the one table (story/repscale.ts); off, as was
  repladder: atLoad('repladder'),
  // ?earlyevents=1 (needs ?moreevents=1 and ?repladder=1; owner 12-26: "a little slow to climb
  // rep / not enough street races / grass track / stock car events to pick from"): twelve more
  // grass track and stock car events for the classes that had none (six at the start, six at a
  // new rung at 50 rep, two of them for UPGRADED small hatches), five street race offers in place
  // of three (the highway runs stay at three), and a street race win gives three quarters of the
  // rep it gave before ?repladder in place of half (story/earlyevents.ts)
  earlyevents: atLoad('earlyevents') && atLoad('moreevents') && atLoad('storyevents')
    && atLoad('morecircuits') && atLoad('repladder'),
  // ?trophyset=1 (owner 12-25; with ?storyevents=1): every Story event has its own trophy for a
  // 3rd (worn), 2nd (tidy) and 1st (shiny, glinting): the small cup beside YOUR BEST, the big
  // trophy on its row, the TROPHY CABINET in SETTINGS > ACCOLADES (menu/trophyset.ts); off, one cup
  trophyset: atLoad('trophyset'),
  // ?trophyhome=1 (owner 12-26; with ?trophyset): a new best at ACCEPT, the trophy room, ACCOLADES
  trophyhome: atLoad('trophyhome'),
  // ?topthree=1 (owner 12-27; with ?trophyset): only a podium finish lights and counts a trophy
  topthree: atLoad('topthree'),
  // ?cars26=1 (owner 12-25, CARS PER MAKER chunk 1): six road cars - Jagwar E-Typo and X-Typo,
  // Lotuss Eliss and Espree, Aston Martyr DB5 and DBS V12 (newcars35.ts); off, as before
  cars26: atLoad('cars26'),
  // ?cars27=1 (owner 12-26, the must-have list): five more road cars - Freeari F40, Macaren F1,
  // Nissun Skylane GT-Arr R34, Lamburghini Countash, Porch 911 Turbo (newcars36.ts); off, as before
  cars27: atLoad('cars27'),
  // ?damagelook=1 (owner 12-26; with ?storycosts=1): a Story car that owes repairs LOOKS damaged at
  // home and in the garage (story/hurtlook.ts, hurtwear.ts) until repaired; REPAIR flickers and
  // says how much you are short (menu/shortbutton.ts); an event stays open while another whole car
  // of yours suits it (story/eventcar.ts); off, the car looks new, REPAIR greyed, events shut
  damagelook: atLoad('damagelook'),
  // ?ticketlog=1 (with ?storycosts, ?trophyhome): the last 10 fines of a Story career are kept as
  // police tickets (story/tickets.ts), on the trophy wall and listed by a tap (menu/ticketlist.ts);
  // a run the police ended shows no place, the results' REP line says what was lost
  ticketlog: atLoad('ticketlog'),
  // ?repfloor=1 (owner 12-26; with ?storycosts and ?storyhub): rep can fall below 0, a warning on
  // each drop and at -9; from -9 any loss ends the career, START AGAIN keeps the licences
  // (story/repfloor.ts, menu/repcards.ts); off, rep stops at 0 as before
  repfloor: atLoad('repfloor'),
  // ?lowstay=1: a car with its cg at 0.6 m or lower never lifts onto two wheels by grip alone
  lowstay: atLoad('lowstay'),
  // ?fairtouch=1: on an ARDS lap a touch the other car made does not fail you (touchfrom.ts)
  fairtouch: atLoad('fairtouch'),
  // ?awaypause=1: the page left during a drive pauses the game as || does (game/comeback.ts)
  awaypause: atLoad('awaypause'),
  // ?cornerpace=1 (owner 12-28; career ramp): from SEMI-PRO up the AI plans nearer its car's limit
  cornerpace: atLoad('cornerpace'),
  // ?linkedbends=1 (needs ?cornerpace, ?careerramp; owner 12-29): linked bends on the quickest line
  linkedbends: atLoad('linkedbends') && atLoad('cornerpace') && atLoad('careerramp'),
  // ?gaptest=1 (owner 12-29): an attack needs a free lane to corner 2's exit (ai/firstcorner.ts)
  gaptest: atLoad('gaptest'),
  // ?opencare=1 (needs ?firstcorner; owner 12-30): opening care; ?coldplan=1: plan counts tyre heat
  opencare: atLoad('opencare') && atLoad('firstcorner'),
  coldplan: atLoad('coldplan'),
  // ?pembank=1 (owner 12-28): Pembreezy's crowd bank stood on the road (396-417 m); set back
  pembank: atLoad('pembank'),
  // ?rankslider=1 (needs ?careerramp; owner 12-28): the Test setup's RIVALS slider under VS AI,
  // a mix of ranks from rookies to experts (menu/rankrow.ts); off, no row
  rankslider: atLoad('rankslider') && atLoad('careerramp'),
  // ?packstyle=1 (owner 12-28): an event's STYLE (NERVOUS, DIRTY, CLEAN, QUICK, +1..+3) on the pack
  packstyle: atLoad('packstyle'),
  // ?rollsense=1: the AI plans and eases corners under its car's tip point, SUSPENSION lowers the
  // car, road cars tip 10 % harder (physics/rollstance.ts, ai/tipplan.ts); off, as before
  rollsense: atLoad('rollsense'),
  // ?racereport=1 (needs ?report=1): the results post also holds the race's rolls, spins, laps
  racereport: atLoad('racereport'),
  // ?firstcorner=1 (needs ?careerramp; owner 12-28): rivals above ROOKIE take corner 1 with care
  firstcorner: atLoad('firstcorner') && atLoad('careerramp'),
  // ?testlimits=1: the Test setup's CLASS and LIMITS rows under VS AI (menu/limitrow.ts)
  testlimits: atLoad('testlimits'),
  // ?racksbycars=1: the flat's and semi's tyre stacks stand by the parked cars, the cage gone
  racksbycars: atLoad('racksbycars'),
  // ?homestreets=1 (needs ?storyhub=1): the terrace's cars and stacks off the street, the semi's
  // cul-de-sac with visitors in and out, a new car each visit at every home with traffic
  homestreets: atLoad('homestreets') && atLoad('storyhub') && atLoad('story'),
  // ?homesounds=1 (needs ?storyhub=1): each Story home's ambient sound (audiohomes.ts); off, none
  homesounds: atLoad('homesounds') && atLoad('storyhub') && atLoad('story'),
  // ?owncards=1 (needs ?newevents, ?homebuy, ?deals; owner 12-29): a new home and new sponsor
  // offers get their own cards after the events card (story/owncards.ts, menu/owncards.ts)
  owncards: atLoad('owncards') && atLoad('storyevents') && atLoad('newevents'),
  // ?raceadvice=1 (needs ?clearcards; owner 12-30): rows at the foot of the car's box on every
  // pre-race card: wrong tyres, over the limit, room to upgrade (menu/raceadvice.ts)
  raceadvice: atLoad('raceadvice') && numberAtLoad('clearcards') > 0,
  // ?homegarage=1 (needs ?homebuy; owner 12-30): garages at the detached, mansion and Carstle open
  // the tyre rack, a YOUR GARAGE card (?owncards), the Carstle holds 250 cars (home-scenes.md)
  homegarage: atLoad('homegarage') && atLoad('homebuy') && atLoad('storyhub') && atLoad('story'),
  // ?resultskept=1 (needs ?storycosts; owner 12-30): a Story run's results are kept till ACCEPT
  resultskept: atLoad('resultskept') && atLoad('storycosts'),
  // ?midrace=1 (needs ?resultskept; owner 12-31): closing the game mid-race bills the repairs and
  // fines so far when Story is opened again, no result (story/storyrun.ts, menu/keptresults.ts)
  midrace: atLoad('midrace') && atLoad('resultskept') && atLoad('storycosts'),
  // ?carflick=1 (needs ?onecard; owner 12-30): the car box steps through your cars in place
  carflick: atLoad('carflick') && atLoad('onecard') && numberAtLoad('clearcards') > 0,
  sellpics: atLoad('sellpics'), // each SELL row shows the car's own picture (menu/sellpics.ts)
  spinease: atLoad('spinease'), // wheelspin heats the tyres a quarter less (physics/tyreheat.ts)
};
