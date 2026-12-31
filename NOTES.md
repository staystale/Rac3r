# RAC3R - working notes

The standing notes for whoever works on RAC3R: the owner's rules, his decisions, how parts of the
game work, the measured lessons and the routine. Read after `CLAUDE.md` and before `TODO.md`.

- KEEP IT SHORT AND CURRENT: edit an entry in place, replace it when it changes, delete it when it
  no longer holds. This is not a log: the history is in git, open work is in `TODO.md`. Write a
  handover document only when the owner asks for one.
- NOTHING IS LOST: on 31 December 2026 these notes were put into plain English, by subject. The
  old text stands word for word in docs/archive/notes-full-2026-12-31.md;
  docs/archive/notes-map-2026-12-31.md says where each old entry went. `[old N]` at the end of an
  entry is its line in that full copy.
  Long measurements of finished work are shortened here: the full copy has them all.
- HOW TO READ IT: dates are month-day (12-24 is 24 December 2026). Words in "quotes" are the
  owner's own. A name like `?stickers` is the switch that turns a feature on in a link. "(check
  ...)" means: not sure that it is still true or done. Newer decisions are in `TODO.md`, section
  D; where the two differ, the newer date holds.

## Owner rules

### Working with the owner

- Discuss before anything non-trivial: find the root cause, propose the fix with a size (S / M / L,
  a total for a plan), wait for a yes. No chains of experiments without telling the owner.
  [old 38-39]
- One step at a time, then pause for the owner's phone verdict. Give links he can tap. [old 40]
- PERMISSION FIRST (owner 11-04: "always get permission first"): propose anything new and wait for
  the yes. A direct fix request, or making something the default after a pass, is fine. If stuck,
  ask; nothing drastic. [old 326-327]
- SOMETHING LOOKS WRONG: when the owner reports it, fix it. Do not spend effort proving whose fault
  it was. If he asks to "fix it or undo it" and the cause is not found, undo. [old 60-61]
- MOCKUPS: bring a mockup before building new UI or a new look (the car mockup page is
  tools/scratch/carmock.html). [old 62]
- CHECK WHAT EXISTS: look at the tools and earlier work before building a new tool (the tools
  folder, the git log, TODO.md, these notes). Build only what is missing. [old 322-323]
- KEEP IT SIMPLE (owner 11-04: "just gotta keep it as simple as we can while avoiding behavioural
  issues"): an extra that does not measure better comes out. "It's ok for some crashes."
  [old 331-332]
- ONE SYSTEM FOR EVERYTHING (owner 10-18: "we don't need old systems and new systems getting crossed
  up"): never two ways of doing one job. (The case: the car pictures' own daytime beam met the night
  layer at dusk.) Before building, check that nothing already does it, and extend that instead.
  [old 55-57]
- PERFORMANCE FIXES ARE GLOBAL (owner 11-12: "it should be global, ideally", "make it even levels
  where we don't need it" when it is the same and causes no problems): a speed-up goes in the shared
  system and runs on every level, never a patch for one level to redo later. [old 52-54]
- 60 FPS EVERYWHERE (owner 11-12: "it wants to run 60 frames or above everywhere, on every level,
  the whole time"): only a weak phone may drop below 60, never our code. Measure a new level's or
  feature's frame time at its real car count before handing it over. [old 49-51]
- HANDOVERS only when the owner asks for one. Notes go in this file. [old 324]
- HIS OTHER PROJECTS: ideas and fixes for Bigeon go in the owner's idea file on the worker PC (see
  his README there). Slave FM on the laptop is his own project: read it if needed, NEVER change it.
  [old 325, 158]
- HIS BROWSER: the owner tests in DuckDuckGo too, on phone and laptop. Ask before closing it on the
  laptop. [old 157]
- CLEAN UP AFTER EVERY SESSION, at least once a day, on the laptop AND the gaming PC: "one solid
  true copy on each, and then a working version or something". Old test copies, logs and pictures
  go; when unsure, ask. The to-do list, the rules and the notes may be made shorter but no
  information may be lost: "it needs to be discernible and human readable". (owner, 30 December)

### Links, switches and publishing

- THE PLAIN TEST LINK is the approved game. Anything new goes behind a switch for a phone test
  first, even when the owner asked for it. On his OK it becomes the default the same day, the OLD
  PATH IS DELETED (no way back is kept), its test list entry is deleted and the verdict is noted in
  TODO.md. [old 41-44]
- LINKS TO THE OWNER: the plain link plus only the switch under test, with the report switch for a
  measured run (?report=1). For a judder question ask for two runs back to back on the same level,
  with and without the switch. [old 58-59]
- BUNDLING: a test link may hold several small changes, which is quicker for the owner. A big or
  important one (the AI rework) keeps its own switch (10-24). [old 155-156]
- NEVER IN THE REPO: keys, tokens, tunnel addresses or process numbers. No itch.io push until the
  owner says so. [old 319]
- MAIN: the foreman may push to main once a change is proven, by the Routine below. [old 320]
- Keep the test server and the tunnel running. [old 321]

### AI rules

- ONE AI, THE SAME EVERYWHERE, also called ONE AI SYSTEM (owner 11-04: "all ai behaves the same ...
  where possible"): one driver, one law, one set of numbers on circuits, stages and the highway.
  Differences come only from what it follows and from each driver's traits. [old 328-330]
- AI RACECRAFT (owner 11-04): dodge and overtake first, brake when it must ("it should ideally avoid
  it not just brake ... although it should brake too if it needs to"). No queueing, no hard
  shoulder. Half a car ahead owns the line. A car on the track has priority over one rejoining.
  [old 333-335]
- RACE-TO-RACE VARIETY IS WANTED (owner 12-05: "it is just the noise of our system from its
  randomness. But that's a good thing because it means no two races will be the same, have loads of
  crashes or have no crashes"): a difference in contacts inside the normal spread between draws is
  not a fault to fix (Moanaco: 36 to 106 contacts by draw, with one setting). Judge an AI change on
  the thing it changes, over enough draws. [old 336-340]
- EVERY CAR RELEASED ON THE SAME INSTANT, ON EVERY START (owner 12-05: "every car should be released
  at the same instant on all starts. Driver skill and stuff only matters after the start"). This
  replaced the 21 November rule of a reaction time per driver. At a rolling start the game carries
  the grid as one; no car drives itself before the green. "ROLLING START" stays under the red lights
  until the 3-2-1. From the green every car drives with its own controls (no pace hold, no tap of
  the brake). [old 341-346]

### Tracks and levels

- EVERY NEW TRACK, STANDARD STEPS (owner 11-13: "remember not to make them too stiff n boring and
  remember to do a props pass ect and check for barrier issues - these should become standard parts
  of this process"). (1) A natural, unique line: mixed corners, no boxy squares; the loose re-lay of
  X Gayms is the bar. (2) A PROPS PASS: the venue dressed like the stadiums and X Gayms (paddock,
  fans, flags, litter, its own look), with the props check clean. (3) A BARRIER CHECK: barriercheck,
  then venueaudit (fold-backs, free ends, sealing), then the portal mouths. All of it in the first
  hand-over, not later. [old 26-31]
- TRACKS AND STADIUMS (11-10): "save tracks and stadiums for the worker to build and you to approve
  - and then let me approve". The venue helper builds them, the foreman reviews (photos, numbers,
  GitHub's checks) and merges behind a switch, then the owner passes it. [old 22-24]
- NO JOKER WHERE THE REAL COURSE HAS NONE (owner 11-15: "no joker if it's not there in real life"):
  a rallycross level gets a joker lap only where the real one ran one. Croughed RX has none, as
  Croft. [old 32-33]
- TRACK SCALE (owner 11-13: "make sure it fits with how we've done other tracks I know some are half
  but smaller tracks are bigger"): a road circuit is built at half scale. A short course
  (rallycross, stadium, about 1 km in real life) is built at full size, as the Race of Champions
  stadiums and X Gayms. [old 34-36]
- WEATHER ONLY (10-24): no level or stage draws its own snow, ice or puddles; the weather lays them.
  SCENERY WATER (lakes, rivers, fords, the highway's rivers and canals) never dries up but can
  freeze. The surface samples on the test levels (Lab, Test Track pads, Sandbox, Lab extension, the
  Castle Kum skid pan) stay. Where a level does not say what lies under its snow, make a logical
  choice (snow stages: the road from the stage's seed). [old 159-163]
- MAPPED OBJECTS OUTSIDE THE FLOOR ARE NOT PLACED (owner 12-08, the Pembreezy RX tyre wall: "C looks
  good"): a loose object standing outside the level's floor is dropped. The floor for loose objects
  is the level's own; nothing widens it. [old 14]
- TERRAIN SHADING (owner 12-08: "it should look like this image, with shade and highlights for the
  different textures and terrain, even if it's on the road or off the road"): the stepped light and
  dark shading by height and slope, on tarmac and terrain, IS the wanted look. Do not flatten it,
  remove its height part or call it a fault. [old 20]
- FAIR STONES, TAPE, HAIRPIN CLIMB AND FAR GROUND ARE THE DEFAULT (owner 12-07: "probably a good
  idea, not normally an issue, only on stages that use tape ... rally stages, rallycross, hill
  stages, maybe super trucks"): the rules apply wherever a level has tape or loose stones. That is
  the generated rally stages, the rallycross levels, Spikes Peak, Shelsley's far ground and the WRC
  stages; no circuit and not the highway. The details are under "Stages, stones and tape". [old 64]

### Cars and names

- NO DUPLICATE VEHICLES (owner 11-11: "no duplicate vehicle versions if we can help it", "upgrades
  should dictate that"): a car is in the roster once. A variant (police or pursuit spec, race
  version) is the same car with upgrades or a livery, never a second roster entry with tweaked
  stats. The police cars are traffic cars in a livery. [old 45-48]
- ONE CAR, MANY SPECS (owner 11-22: "try not to repeat cars - but require the road version to be
  upgraded to meet race or rally specs"): a race, rally, rallycross or Dakar version is the road car
  upgraded to that spec, not a second car. Purpose-built racers with no road car (F1, stadium
  trucks) stay their own cars. HOW (agreed): step by step through the normal upgrade levels, nothing
  new. A series sets the stats a car must reach before it may enter (for example Sax Max: bodywork
  at its maximum for strength and weight), and the caps above which it must be downgraded. (Which
  cars may have several race versions: CAR BATCH 18 RULINGS, under Decisions.) [old 170-175]
- EVERY CAR IS A REAL CAR: every car, track, stage, brand and generated name is a parody pun. A car
  is named after its REAL counterpart, close to the real thing but different (owner 11-03): BMV 3
  Serious (BMW 3 Series), Subaroo WRZ, Lamburghini Hurrikan, Folksvagon Gulf GTEye. Every car is
  based on a real car: its weight, engine, gears, tyres and drag stand in its roster row.
  [old 166-169]
- CULLED CARS, do not redraw unless the owner asks: THE BEETLE, the Folksvagon Beetel 1200 (12-09:
  "cull the beetle, we aren't getting it right"), and the three little Japanese cars (12-12):
  Suzooki Capuchino, Honder Beet and Dyehatsu Copenn. Everything about them is deleted; an old save
  that owned one still loads. The Smurt Roadstar stays, alone in Sports up to 1.2 L: it races
  one-make, accepted by the owner, so do not pad the class. [old 115-116]

### Physics and sound rules

- PHYSICS ANSWERS (owner 12-24): hills act on towed trailers as they do on the car. The slipstream
  works right up to bumper to bumper. Slow punctures stay as they are ("that's how they're meant to
  work"): do not report or change them as a fault. (physics/trailer.ts, physics/wake.ts) [old 10-12]
- HANDBRAKE HEAT (10-24): the handbrake heats the REAR tyres. The fronts heat only by the turning
  they do, never by the handbrake itself. [old 164-165]
- SOUNDS: ask the owner about each sound before building it, then give him a test to approve
  (10-24). [old 63]
- THE SOUND APPROACH (owner 12-05): realistic but clever: non-offensive, nice, pleasing, subtly
  gamified. Not a different sound for every car, but each APPROPRIATE to its car (families, with
  small shifts of pitch and tone); simplified is fine as long as it sounds right. GENERATED first,
  and better than what was there; recorded files only where really needed. ORDER: 1 engine and
  driving (turbo, blow-off, exhaust pops); 2 other cars passing (Doppler); 3 rain, wind, ice, skids;
  4 crashes, LAYERED (several sounds at once, such as thump, crunch, glass and debris, by what was
  hit); 5 VENUE sounds (crowd, public address). The engine REVS UP in pitch with the revs, a bit
  louder too. BAKED, NOT LIVE (owner): our own tool makes small sample files and the game only plays
  them back. THE VERSION FOLLOWS THE ENGINE LEVEL: a four-cylinder is the meaty engine, meatier from
  engine level 6; V8s, diesels and vans are meaty, meatier from 8. Gear change: a brief soft grind
  and a small metal tick. A real gear GRIND event: not for now. No horn. Slave FM later. SOUND
  volumes go in the settings screen ("we could have a sound setting in the menu"); nothing else new
  there. [old 143-154]

### The name register (one parody per real name)

- ONE PARODY PER REAL NAME (owner 11-03: "make sure all our naming conventions are consistent ...
  dont go generating similar different ones if we already have that name parody"): check this
  register before naming anything, reuse the entry, add every new one here. The form is: real name =
  our name. "Proposed" means the owner has not been noted as approving it (check: may be approved
  since). [old 176-178]
- BRANDS: Dunlop = DUNFLOP (a footbridge at Castle Kum said DUMLOP: ?namefix), Avon = AVAN, Kumho =
  KUM, Pirelli = PIRRELLY, SPUM (budget tyres and oil), CREEM OIL, Goodyear = GOOD YEAH (owner
  11-03), Mickey Thompson = MICKY TOMSON, BFGoodrich = BF GOODWRENCH, Firestone = FIRESTONED,
  Michelin = MISHLIN, Yokohama = YOKOHAMMER, Hankook = HANKUK, Cooper = COOPA, Wanli = WANLEE
  (12-16). Nankang, Continental and Falken are kept free. [old 179-181]
- SPONSORS (owner 12-21 "names are fine"): Castrol = CASTRAIT (owner: like castrate, misspelt),
  Shell = SHELLED, Total = TOTALLED, Esso = ESSNO, Monster = MOANSTER, Rockstar = ROCKSCAR, Bosch =
  BOTCH, Brembo = BREMBRO, Recaro = WRECKARO, Halfords = HALFWORDS, Kwik Fit = KWIK FIB, Autoglass =
  AUTOGRASS, GoCompare = GO COMPARED, Gulf = GULP, Martini = MARTEENY, Osram = OSRUM (the sponsor
  for night and wet), Red Bull = RED BULLOCK (the F1 team's entry). [old 181]
- MAKERS: Volkswagen = Folksvagon, BMW = BMV, Subaru = Subaroo, Volvo = Volvoh, Chevrolet = Chevvy,
  Audi = Ordi, JCB = JCBee, Mini = Minnie, Lamborghini = Lamburghini, Nissan = Nissun, Peugeot =
  PUGOAT everywhere (owner 11-22; was Pugeot), Ford = Fjord, Porsche = Porch (approved 11-16),
  Caterham = Caterpillar, Honda = Honder, Land Rover = Lend Rover, Range Rover = Strange Rover,
  Renault = Renolt, Vauxhall and Opel = Vaxhaul, Skoda = Skode, Mercedes = Mershady, Toyota =
  Toyoter, Kia = Kiya, Fiat = Fyat, Daihatsu = Dyehatsu, Suzuki = Suzooki, Hyundai = Hiyundai,
  Lancia = Lunchia, Citroen = Citrone, Tesla = Teslur, Seat = Seat, Scania = Scanyah, AEC = ACE,
  Rebellion = Rebelion, Dodge = Doge, Mitsubishi = Mitsubushy, Smart = Smurt, Dacia = Darcia, Ariel
  = Aerial (owner 12-06: "like a car aerial"), Alexander Dennis = Alexandar Dennys, MG = Em-Gee,
  Alfa Romeo = Alpha Romero, Jaguar = Jagwar, Sauber = Sowber, Fendt = Fent, Massey Ferguson =
  Massie Fergusson, John Deere = Jon Dear, Lotus = Lotuss, BAC Mono = Bak Monno, Ferrari = Freeari,
  Aston Martin = Aston Martyr, Mazda = Madza, KamAZ = Kamass, Bentley = BENTLEE, Proton = Prowton,
  Lexus = Lexus, Maserati = Maserarti, NASCAR = Naffcar, Formula One / Two = Formula Won / Too.
  [old 182-185, 186-190, 192-193, 195, 200, 202, 206, 209, 212, 213, 214, 222, 225, 228-229,
  232-233, 235-236, 240-241, 256, 260, 264, 266-268, 276-277, 279, 351]
- McLAREN has two spellings in the old notes: MacLaren (F1 car and 720S, 12-08 and 12-12) and
  MACAREN (sponsor art and the F1 road car, 12-22 and 12-26: a mother car and her baby car,
  ma-CAR-en). MACAREN is the newer and the one the game mostly shows now; two places still say
  MacLaren. [old 202, 230, 212, 530]
- NORMAL (Norma) and OH-SELLA (Osella) were added on 12-25. DALARA builds the Formula Won and Too
  cars. [old 418, 520]
- MODEL RULES: a model's R = Arr, RS = Arr-Ess, GT-R = GT-Arr, M3 = Em3, S2000 = Ess2000, A3 = Aye3,
  R8 = Arr8. Model codes are often kept as they are (850, 406, 306, FH, i20 N, S800). [old 184-185,
  198-199, 222-223, 240-241, 255-256, 280-282]
- FORD: Transit = Transfit, F-150 = Effing-150 Trophy Truck, Focus = Focust (Focust ST, RS Mk3),
  Focus Mk1 1.6 = Fokuss 1.6 Zetec, Fiesta = Fiester (ST, Rally4), old Fiesta 1.25 = Fiestah 1.25
  Zetec, Puma = Pumah S1600, Mondeo = Mondayo 2.0 and Estate, Transit Connect = Transfit Connectt,
  RS200 = Arr-Ess 200 (and Evo, Group B), Mustang = Mustung GT, Escort RS Cosworth = Escourt RS
  Cosworth. [old 185, 190, 193, 197, 239, 245-246, 250-251, 209-210, 256, 277, 350, 214, 532]
- VAUXHALL AND OPEL: Corsa = Coarsa (and S1600), Astra = Ashtray (and BTCC), Adam = Adumb R2,
  Cavalier = Cavaleer GSi (proposed 12-06), Vivaro = Vivarro, Vectra = Vectrah, Manta 400 = Mantah
  400. [old 185, 192, 196, 209-211, 222, 250, 258]
- VOLKSWAGEN: Golf GTI = Gulf GTEye, Polo = Pollo (R Supercar, GTEye), Passat = Passatt Variant (and
  Folkrace), Transporter = Transporta T5, I.D. R = I.D. Arr. AUDI: Quattro = Kwattro (Sport Kwattro
  S1, Kwattro 2.1 Turbo), RS4 = Arr-Ess4 Avant, RS2 = Arr-Ess2 Avant, A3 = Aye3 1.8T, R8 V10 = Arr8
  V10, A1 = Aye1, A4 Avant kept, R18 TDI and R10 TDI kept. SKODA: Octavia = Octayevia, Fabia =
  Flabia R5. SEAT: Ibiza = Ibeefa, Leon = Leeon Cupra, Cordoba = Cordobah. [old 187, 193, 214, 223,
  225, 228, 233, 238-240, 248, 255, 268, 270-271, 350-351]
- PEUGEOT: 106, 306 Maxxi, 306 Break, 208 Rally4, 208 GTi, 206 XS and S1600, 405 Mi16, 406 Estate,
  908 HDi FAP. CITROEN: Saxo VTR and Max, C3 = See3, C4 = See4, Xsara = Xsarah VTS and Kit Car, ZX =
  Zee-Ex 16V, Berlingo = Berlingoh, DS3 = DeeEss3. RENAULT: Clio = Cleo (Cup, RS 200, 1.2 RN),
  Megane = Meggarn (Maxi, Arr-Ess), 5 Turbo 2 and Maxi Turbo = Cinq Turbo 2 and Cinq Maxi Turbo, 4
  GTL = Four GTL, Laguna = Lagoona, Twingo RS 133 = Twingo RS 133 and R2 (proposed 12-15). [old 186,
  188, 193-194, 198-199, 210, 214, 221, 224-225, 228, 231, 233, 236, 238, 243, 249, 259, 262,
  266-267, 350-352]
- BMW: 3 Series = 3 Serious, M135i = Em135Aye, E36 Peak, M4 GT3, M3 E30 = Em3 E30, M3 E46 = Em3, M5
  E39 = Em5 E39, X5 = Eks5. MERCEDES: Sprinter = Sprintah, AMG GT kept, 190 E 2.5-16 Evo II = 190E,
  Citaro = Citarro, Unimog = Unimug U1300 L. PORSCHE: 911 GT3 R = 911 GT3 Arr, 962C (proposed
  12-15). MINI: Cooper S = Cooped S, Countryman Cooped S ALL4. VOLVO: V70 R = V70 Arr, 850 T-5R =
  850 T-5 Arr Estate and FH 460 (proposed 12-06). [old 167, 184, 186, 197-198, 214, 229-231,
  236-237, 242, 256, 262-264, 270-273, 278-279]
- NISSAN: Qashqai = Cashcow, Juke = Jook, Micra = Mikra (1.3, R1), Pulsar = Pulsah GTi-Arr, Patrol =
  Patroll Y61, Primera = Primerah, 350Z = 350Zed, GT-R R35 = GT-Arr R35 (and GT3), Silvia = Sylvya
  S13, S14 and S15 Spek-Arr, Skyline ER34 = Skylane 25GT-T. TOYOTA: Yaris = Yawris (and GR), MR2 =
  Em-Arr-Too, Aygo = Aygoh, Hilux = Hylux, Supra = Soopra Mk4 TT, Chaser = Chasah Tourer Vee, Tundra
  = Tundrah Trophy Truck (proposed 12-15), Avensis = Avensiss, TS010 and Corolla BTCC kept. HONDA:
  Civic = Civvic Type Arr BTCC, CRX kept, Accord = Accorde, S2000 = Ess2000, S800. MAZDA: RX-7 =
  RX-Sevven, 787B. MITSUBISHI: Shogun = Showgun DI-D, Lancer = Lanced Evo, Galant = Galont. SUBARU:
  WRX = WRZ, Impreza Turbo 2000, WRX STI, Legacy = Legassy, Levorg = Levvorg. SUZUKI: Swift = Swiff
  S1600. HYUNDAI: Coupe = Coupay Kit, i20 N, i30 N, Veloster = Velostar. KIA: Sportage, Ceed = Seed,
  Picanto = Pickanto 1.0. DAIHATSU: Charade = Sharade GTti. [old 185, 187-191, 193-194, 196-197,
  199-200, 208, 214, 216-220, 224, 227-229, 243-247, 255, 257, 260-261, 269-270, 273-274, 277-280,
  350-352]
- OTHERS: Fiat Uno, Panda = Pandah 4x4, Seicento = Sixcento Kit, Tipo SW, Nuova 500 F = Nova 500 F;
  Lancia Delta Integrale = Delta Intergrill, 037; Ferrari F355, 488; Lamborghini Huracan = Hurrikan
  (GT3 Evo), Diablo = Diabolo; Aston Martin Vantage (and GT3); Jaguar XJR-9; Sauber-Mercedes C9;
  Lotus 2-Eleven = Too-Eleven; Ariel Atom = Atomm 3; Caterham Seven = Caterpillar Seven; Alfa 155
  Twin Spark; MG Metro = Metrow Turbo, MG6 = Em-Gee Six; Bentley Continental = Continentle GT;
  Chevrolet Silverado = Silverardo Trophy Truck, Chevelle = Shovelle SS 454, Corvette = Corvett,
  Cruze = Crooze, Sonic = Sonnick; Dodge Charger = Chargah R/T, Challenger = Challenga, Dart =
  Dartt; Dacia Logan = Loggan MCV; Tesla Model Y = Model Why; Smart Roadster = Roadstar; Land Rover
  Defender = Defunder 110, Discovery = Discoverer; Rebellion R13. [old 169, 184-185, 189-192, 195,
  198-199, 208, 222-223, 229, 232, 234-235, 240-241, 243-244, 255-257, 260, 266-268, 271-272,
  276-277, 280-281, 351-352]
- MUST-HAVE CARS BATCH 2 (?cars27, proposed 12-26): Freeari F40, Macaren F1, Nissun Skylane GT-Arr
  R34, Lamburghini Countash (Countach), Porch 911 Turbo (930). CARS PER MAKER CHUNK 1 (?cars26,
  proposed 12-26): Jagwar E-Typo and X-Typo (Type = Typo), Lotuss Eliss 111R (Elise), Lotuss Espree
  V8 (Esprit), Aston Martyr DB5 and DBS V12. [old 212-213]
- BIG VEHICLES: AEC Routemaster = ACE Routemonster, Enviro400 = Envyro 400, the IC school bus =
  Skool Bus, Scania R-Series = Scanyah R-Series, JCB Fastrac = JCBee Fastrack 8330, Fendt 942 Vario
  = Fent 942 Varrio, Massey Ferguson 8S.265 = Massie Fergusson, John Deere 8R 410 = Jon Dear 8R 410
  (proposed 12-15), KamAZ 4326 = Kamass, Bigfoot = Bigfut Monsta Truck, Grave Digger = Gravedigga
  Monsta Truck, a bull-horn monster truck = El Torro Locko (proposed 12-15). [old 200, 214, 235-236,
  251, 263-264, 268-269, 274]
- F1 TEAM CARS (12-08 "f1 teams pass"): Freeari F1-08, MacLaren MP-08, BMV Sowber F-08, Renolt R-08,
  Toyoter TF-08, Toro Rossa STR-08 (Toro Rosso), Red Bullock RB-08, Willums FW-08 (Williams), Honder
  RA-08, Force Indya VJM-08. [old 201-204]
- NEXT GEN CUP CARS (12-08 "we can pass them"): the Naffcar Chevvy Camarro ZL1, the Naffcar Fjord
  Mustung Dark Hoarse, the Naffcar Toyoter Camree XSE; also the plain Naffcar V8. STADIUM SUPER
  TRUCKS (approved 12-08): Stadyum Supa Truck, SST-1 the series spec and SST-2 Lite, the lighter
  build. [old 205-206, 252-253, 274]
- DRIFT CARS (batch 16, approved 12-15): five road cars with a Drift Pro version each, and three
  race rows on roster cars (a trailing D): the Soopra Mk4 TT, the 350Zed and the BMV Em3.
  [old 215-220]
- WHICH BATCHES ARE APPROVED: 1 (11-22), 3 (11-29), 7 (12-07), 8, 9, 10 ("pass it for now", 12-08),
  11 (12-07), 12 and 13 (12-12), 14 (12-14), 15 (12-14 by "make them up with our naming rule",
  though the old line also says "not approved"), 16 (12-15). Batch 6 names other than Aerial and
  Doge, and batch 17, stand as proposed. Not built: the 208 WRX (one race row per car then) and the
  Strange Rover Classic (owner 12-07: "I don't want to repeat" the Range Rover). [old 185, 189,
  195-196, 207, 214-215, 221, 226-227, 232, 238, 243, 248, 254, 260, 264-265, 275-276]
- TRACKS, approved: Thruxton = Thruston, Castle Combe = Castle Kum (renamed from Castle Cum, owner
  11-08), Brands Hatch = Brands Snatch, Knockhill = Knobhill, Lydden Hill = Slidden Hill, Kielder =
  Killder, Daytona = Dieatona, Snetterton = Snotterton (11-08), Donington Park = Dongington Park,
  Silverstone = Sillystone, Oulton Park = Oulton Pork (its Foster's layout = Frosters), Cadwell Park
  = Cadwallop Park, Mallory Park = Malarkey Park, Anglesey = Anglesleazy, Goodwood = Goodwoody,
  Croft = Croughed (11-09), Spa-Francorchamps = Spa-Frankenchumps, Le Mans = Le Manky (its Mulsanne
  straight = the Mulsanity), Suzuka = Snoozuka, Yas Marina = Yass Marina, Bathurst = Bathworst
  (11-10), Monaco = Moanaco, X Games = X Gayms, L.A. Live = L.A. Lively, Holjes = Holy Jeez (11-13),
  Pembrey = Pembreezy (Circuit and RX, one venue), Shelsley Walsh = Shelsley Squalls and Prescott =
  Prescot Free (11-22), Blyton = Blighty Park, the Nitro-style rallycross track = Nitrous Nook, the
  swap-over track = Crossover Cross. [old 281-291, 295-298, 315-316]
- RACE OF CHAMPIONS (11-10): the head-to-head event = HEAD-TO-HEADBUTT; Wembley = Wobbly Stadium,
  Stade de France = Stade de Prance, the Bird's Nest = The Bird's Mess, Accor Stadium = Accordion
  Stadium, Esprit Arena = Dusseldork Arena, the old Wembley with its stock car oval = Old Wobbly.
  [old 291-295]
- TRACKS NAMED BY WORKERS (12-15 to 12-22): Hockenheim = Hockenheem and Mugello = Mugellow (to
  confirm); Albert Park = Albert Spark (or Albert Parked, Albert Bark; to confirm); Red Bull Ring =
  Red Bullock Ring, Interlagos = Interlagoon, Imola = Imolasses and Zandvoort = Zandvroom, all four
  confirmed by the owner on the morning of 12-22. MONTREAL: he chose MONTRE-EEL that morning, but
  the game still says Notre-Dam (check: ask or change). [old 299-314, 507]
- TOWNS on the highway's signs (owner 11-14 "Pun them"): Goole = GHOULE, Scunthorpe = SKUNKTHORPE,
  Brigg = BRIGGADOON, Howden = HOWDY-DEN. [old 317-318]
- HIGHWAY STATIONS use the newer sponsor names (12-22): SHALL became SHELLED, ESS-NO became ESSNO,
  GULP kept; SMELL and TAXACO stay. [old 496]

## Decisions (owner)

### Story: the shape of the career

- PACING (12-21): lots of lower-level road-car series on normal tracks and rallycross early, so the
  career starts a little slow and finishes quicker but harder. FIELD SIZE: 8 to 15 at least, ideally
  full grids of 20 (more cars = more chaos, more chance to place and earn; the newer sizes are in
  TODO.md D, Story). A TRACK DAY costs a small fee, more at famous tracks, shown in BARCLUNKS.
  [old 357]
- NEXT CAR BATCHES (12-21): AT LEAST 10 PER CLASS (top rally class, touring, GT3, rallycross first),
  with no duplicates; a rally car with a real road version also gets that road version; pure race
  cars are fine alone. [old 357-358]
- OWNER 12-21 STORY SPREAD: Story is about 120 to 150 races, maybe a little more. Tracks ARE reused:
  different championships run the same tracks and their layouts. Money is game-real, not real-life
  (real club racing loses money, which would stop Story): low at the start, building up; more
  prestigious events pay more money AND more rep. Counted then: 98 places to race (rally 32,
  circuits 27, rallycross 12, F1 8, ovals 6, stadium trucks 5, hill climbs 3, world 3, drift 1) and
  211 cars. [old 358]
- ASSIGNED SEATS (12-21): at the top (F1, prototypes, works rally and GT) a team or maker offers you
  the drive and you need not buy the car. You CAN still buy an F1 car, its price scaled DOWN to be
  reachable late in the game, for example for highway races, which still count as Story. [old 358]
- ROSTER COUNT on 12-21: road 157, F1 and F2 12, prototypes 9, off-road 16, rally-only 5, Naffcar 4,
  touring 3, rallycross 2, GT3 2, hill climb 2. [old 358]
- OWNER 12-21 REP SCALE: no hard top. About 1,000 was then the END GAME where rep's benefits (loan
  limit, homes, sponsors) reach their most, but rep can go past it. A WIN is about 5 to 10 rep ("our
  story is still only about 100 races"). The table: win +10, 2nd +8, 3rd +6, top half +4, finish +2,
  dead last -1; bigger events (majors, championships) up to 3 times; track days, sponsors and show
  bonuses are small extras. [old 361]
- OWNER 12-24 UNLOCK LADDER, by rep: ANY rep: highway runs and street races (scaling to GT, F1 and
  expensive owned cars late). 0: track days, grass track, small hill climbs, the advanced licence.
  20: the ARDS test, then road-car circuit championships (many) and CLUB rallycross (low-powered
  cars; 300 bigger and faster road cars; 400 to 500 real rallycross cars). 100: bigger hill climbs,
  more club tracks and cars. 150: local rallies. 300: rallies and rallycross. 400 to 500: higher
  rallycross, national rallies, touring. 500: GT, and Pikes Peak from about 500. 600 to 800: WRC,
  Dakar. 800 to 1,000: F1, more Dakar, full WRC, tuned road-car track races. Add more hill climbs,
  tracks and cars. (Changed on 12-25: local rallies and club rallycross need no rep, only ARDS.)
  [old 394]
- OWNER 12-24: being offered events you have no suitable car for is FINE; once tracks open there
  will be loads you cannot do yet and need a new car or upgrades for. [old 392]
- OWNER 12-25 CAREER END AND BALANCE (all figures "spitballed for now"; DISCUSS WITH THE OWNER
  BEFORE CHANGING ANY): 1,000 rep as the career's end may be too low; the Carstle at 1,500 is
  unlocked after the career. Homes and the end are balanced once every Story event is in the game.
  The career should finish once you have done MOST races, not all. After it you play on, earning
  money and rep from events not done yet; any event can be redone any time, and a podium shows on
  the event so you know you need not. MEASURED: the 17 events with rounds hold 52 rounds = 639 rep
  if every one is won, 385 always third, 262 always mid-field; street races and highway runs come on
  top without limit. [old 435]
- OWNER 12-25 TWO STAGES OF THE CAREER (his design): stage 2 is the ladder of 12-24 (national
  rallies and touring cars, GT, world rally, Dakar, F1). Its events are IN the list from the start,
  greyed out until your rep opens them, and split into more events later. GRID: in stage 1 you start
  at the front as a rookie and move to the back of the lower events; once stage 2 opens you ALWAYS
  start near the back in the lower events. An up-the-ladder event starts you near the FRONT when it
  first opens, then further back as your rep passes its opening rep. STREET RACES take a step up at
  stage 2 (your class, spec and rep; faster, more aggressive rivals, busier roads, more litter,
  longer), so you start nearer the front again there, then slide back. LATE CAREER: near the back in
  everything. "Rookies start at the front and pros at the back." FIGURES AGREED (?repgrid,
  story/gridplace.ts): stage 2 from 400 rep; lower events near the back by 400; a ladder event near
  the back 200 rep after it opens; street races near the front again at 400, near the back by 800.
  [old 436]
- OWNER 12-25 GRID PLACE, FINAL: steady over the Story, not up and down with form ("considered like
  a noob" at the front at the start, pretty much always at the BACK by the end, and near the back
  WELL BEFORE the career ends). Qualifying overrides it. This replaced the same day's first idea
  that your results so far should move your place, and the older random place that leaned on
  difficulty. [old 433-435]
- OWNER 12-24 MORNING: early win pay stays as it is for now. Field labels ROOKIES to PROS appear on
  EVERY career difficulty, scaled inside it by progress: mostly names and behaviour. Lap times
  improve with the Story difficulty and career progress. [old 397]
- CAREER RAMP (owner 12-23): the start of the career is ROOKIES; the chosen difficulty is the
  CEILING: rivals start well below it and get harder through the career, and events vary around the
  curve. [old 406]
- OWNER 12-24, FIRST RACES: in the first 20 or so races you are a little underpowered (a stock or
  below-stock car against rivals stock or upgraded within the spec), so that progress is felt. EARLY
  you cannot really win: you move up the pack or get overtaken because your car is poor; later you
  upgrade, win and earn more. [old 393, 402]
- STORY STAGE 1 (?story, 12-21; docs/specs/story-stage1.md): Story has its own save: difficulty
  (locked), money, rep, licences, cars, what is done. Name and race number live in the profile; the
  save code carries a copy and runs the name filter again when pasted, so an edited code cannot
  bring in a blocked name. The menu opens step by step: Test Centre only, then all with the driving
  licence. [old 894]
- CAREER RAMP AS BUILT (?careerramp, 12-24, Story street races): rivals climb from a beginner floor
  to your chosen difficulty by rep / 1,000, with a small spread per event. The field is described in
  words: ROOKIES, WEEKENDERS, LOCALS, REGULARS, HOT SHOTS, VETERANS, PROS, and CLEAN, ROUGH or
  DIRTY. A road driver with less pace also plans a lower top speed, because on an open motorway pace
  never showed. A field stays as dealt by the rep you entered at. [old 1603]
- THE START OF THE STORY IS HARD TO WIN (owner 12-26): "at the start of story you should struggle to
  win / not really be possible"; the difficulty starts low, but every field has a few FAST people in
  upgraded cars: you take some money now and come back later for the rest and the trophy. Built as
  front runners (?frontrunners): about 1 in 5 of a field at the chosen difficulty in full, in cars
  at the event's limit. The owner is probably quicker than someone new: judge the balance for a new,
  a decent and a quick player. LATE IN THE STORY (same day): a difficulty leans toward the NEXT one,
  held back by the rivals' cars; you may upgrade a tiny bit higher than the average car of a race.
  Climb points tried: half way to your difficulty at rep 100, all of it at 600, the next one at
  1,000 (this replaces "your difficulty is the ceiling" for the end of the story). [old 1608]
- WORLD WEATHER (?worldweather, owner 12-24, option B: one weather that changes and progresses, like
  the clock): spells of 6 game hours by the season's odds, with a smooth temperature and a ground
  that soaks and dries. A Story event at home starts in it and follows it; abroad and Test mode are
  unchanged. ?finerweather: spells of one game hour, dry never jumps to rain, and the temperature
  falls before rain. ?eventforecast: a forecast right 85 / 65 / 50 / 40 / 30 % of the time by how
  many rounds ahead, its chance rounded to 5. [old 1604]
- TRACK DAY IN STORY (his answer to "Story cars in Test mode?"): Story and Test stay apart. On a
  track day you drive any car you own on any track with no event pressure; tyre wear and damage
  still count; doing well raises sponsor interest, and track days at many or all tracks give a small
  rep boost. [old 361]
- "you're known as a faster racer" (12-25) is his reason for the grid place at the back late in the
  Story. [old 433]
- IF WE ARE SURE, IT CAN BE QUEUED (12-20: "if we're sure on what we're doing for Story, it can be
  queued"). RESTART STORY asks "are you sure?", is always there in the home menu, is offered once
  when you have finished, and is never forced. [old 548]

### Story: money, prices and loans

- OWNER 12-21 EVERY MONEY MOVE IN BARCLUNKS: upgrades, repairs, tyres, fees, fuel, prizes, sponsor
  pay and purchases each show as a payment line. ONE function moves money in Story (story/bank.ts
  addPayment); nothing changes the money without it. [old 364]
- OWNER 12-21 BANK NUMBERS OK "for now" (?storybank, story/bank.ts): the loan limit is £2,000 +
  £98,000 x (rep / 100) squared. SHORT: 3 events, 40 % of each prize, borrow 1.1 x the limit, repay
  x 1.1. MEDIUM: 6 events, 25 %, the limit, x 1.15. LONG: 10 events, 15 %, 0.8 x the limit, x 1.2.
  [old 365]
- STORY GARAGE BUYS (12-22; docs/specs/upgrades.md "Prices"): a part costs the agreed price, stays
  on the car and is a bank line. Taking it off sells it back for 50 % (a proposal; only parts above
  the stock level). Too dear shows greyed with its price, never debt. The Test garage stays a free
  TRY. [old 366]
- OWNER 12-24 CAR AND PART PRICES (replaces the 12-22 "every part sells for half"): money comes from
  racing, so a car stripped and sold must LOSE money (a tiny gain is fine), and shells sell for a
  lot less. Parts you bought sell for half; parts the car came with pay a share of the car's own
  value; upgrades left on add to the offer; repairs owed come off it; scrap value is low. Proposed
  shares: 50 % when stripped, 70 % off the car, 45 % for upgrades left on, 10 % scrap.
  (story/carworth.ts) [old 387]
- OWNER 12-24 PRIZE SCALE: an early win about £500; LATE wins £50,000 up to £500,000 at most, with
  sponsors, 1st place and all bonuses (a steep climb with rep). Shower the player in money as they
  progress, because everything costs money. How money comes in and goes out is to be discussed with
  him later. [old 402]
- ENTRY FEE (12-21): low, about a fifth of the win or less, paid ONCE per event, never again unless
  Story is restarted. SERIES FEE (12-25): a low share of the winnings early, a fifth and a bit more
  late (8 % at rep 0 to 25 % at rep 1,000; story/events.ts feeShareAt). [old 361, 419]
- PAYOUTS FOR ALL STORY EVENTS WITH PLACES (12-23): how many places are paid varies per event. EARLY
  in the career more of the field is paid, LATER fewer but the top is paid more; the idea is that
  you go back and win old races. The agreed plan: early all but the last paid evenly; middle the top
  half; late the top third, most to the top; podium +25 / 10 / 5 %; sponsor bonuses on top. This
  began with "not paid for my race": every place but last should pay. [old 406-407]
- OWNER 12-21 STORY PRIZES, also STORY PRIZES: (a) SIZE: the first wins about £250 to £500 (later:
  about £500), then by the event's difficulty (NIGHT pays slightly more), its type (a hill climb
  less than a rally), creeping up to real F1-like money; some events slightly randomly priced. An
  EVENT bonus for a win and a CHAMPIONSHIP bonus on top. (b) SPLIT: a STEADY FALL down the paid
  places: early on you will not win but must still earn, and some money is the reason to finish
  rather than restart. (c) DIFFICULTY: easier ones pay slightly more, harder ones slightly less. (d)
  SPONSORS offer only at enough rep; higher rep = better sponsors; they pay better the better you
  place. [old 499]
- OWNER 12-22 REPAIRS AND FINES: NO part-by-part repair. The bill is on the RESULTS screen and you
  pay when you ACCEPT; RESTART instead = that race never happened, nothing is charged. The same for
  every round of a championship. The game's EXISTING fines are used, charged once, so the bank line
  matches the card. BUSTED: the run ends UNPAID in Story and Test alike, NO restart ("if you're
  busted, you're busted"). CAN'T PAY: the car keeps its OUTSTANDING REPAIRS and is LOCKED; other
  cars can still race; a loan or a sale is offered; a REPAIR button stands in the GARAGE only for
  such a car, which clearly shows DAMAGED. Tyres are NOT in the bill. ("seems like it works")
  [old 488]
- STORY RUN COSTS as built (?storycosts, story/repairbill.ts): a part costs its hurt share x the
  larger of £20 and 40 % of the upgrade price from the car's STOCK level to its level (engine, body,
  suspension, quality). (The rule for stock parts is newer: 6 % of the car's value, TODO.md D,
  Story.) Each reset adds what is hurt then. Busts cost 3 / 6 / 10 rep. Leaving from the pause menu
  is FREE: no results, nothing charged. [old 483, 481]
- DAMAGE LOOK (?damagelook, story/hurtlook.ts): a car that owes repairs keeps its dents at home, on
  the lift and in the garage, until REPAIR or a sale; a RETRY leaves none. REPAIR you cannot pay
  flashes and says how much is SHORT. An event is shut by damage only when every car of yours that
  suits it is damaged; otherwise the card offers the whole one. [old 484]
- OWNER 12-22 STORY MONEY (the repair bill plan, approved with changes): HIGHWAY RUNS are YOU VS
  TRAFFIC only and you do NOT pick the traffic: always one on offer, a VERSION with its own name and
  mood ("night run with the bad boys", "swimming through Christmas shoppers", "Sunday drivers"),
  "like a bet among friends". STREET RACES are against other cars: how many rivals and which places
  are paid vary and are DECLARED before the start; a SMALL entry fee. ENTRY FEES otherwise only on
  track events, rallies and the like. The REPAIR BILL works in CHAMPIONSHIPS too: between rounds you
  may repair, upgrade or do what you want. When you cannot pay: a loan, sell a car, or take upgrades
  off; worst case restart. The foreman's numbers approved: entry fee 10 to 15 % of the winning
  prize; a wrecked part 40 % of its upgrade price. [old 508]
- OWNER 12-21 INSURANCE ANSWERS (NOTES INSURANCE; agreed "All sounds good"; build after the repair
  bill): BANK becomes a MONEY button that splits into BANK and INSURANCE. OPTIONAL: uninsured =
  full-price repairs. A PREMIUM every WEEK on the REAL CLOCK, CANCEL any time; leaving Story or
  closing the game with a policy open shows a small reminder ("Your CHURNHILL policy is still
  running: £25 a week"). The policy improves with REP. Insurers, from BUDGET to PREMIUM: HASTY
  DIRECT (cheapest, high excess, pays a week late), CRASHLINE (never goes up), SHEILA'S WHEELIES
  (cheaper each clean week, jumps after a claim), CHURNHILL (steady), ADMIRABLE (premium, high rep);
  quotes through our own brokers (GO COMPARED). PERKS mixed per insurer: track day cover (basic
  excludes it), protected no-claims, fines cover, impound release, new-for-old parts, windscreen and
  tyre cover, courtesy car; a write-off pays the car's value. Every policy is explained up front in
  clear bullet points, plain words, no real terms. [old 493]
- OWNER 12-20 EVENING, STORY ANSWERS: DEBT is never accidental: when you cannot pay you CHOOSE a
  loan (amount and terms stated up front, the LIMIT by rep: early a couple of grand, late 100,000 or
  more) or a restart. FIRST CAR: from FLOGGER, before or after the driving test. RACE-CAR SITES
  (Pisstonheads and so on) are there from the start, just unaffordable. EVENT SPEC is listed clearly
  before you go down that path. THE RIVAL appears ONLY on the loading and driving scenes between
  events, not in races. REP LOCKS for serious rallies and the actual WRC, basic local rallies not;
  rallycross partly. The rest of these answers is in TODO.md D (Story, Homes). [old 548]
- LOANS LIKE A REAL LOAN (12-20): the term, a number of events, is agreed when you take it out; a
  LONGER term gives a smaller amount, a SHORTER one slightly more; all by rep; repaid from a share
  of each prize, payable early at the bank. Past the term: a warning, then a car taken and rep lost.
  When a bill cannot be paid the choices are a loan, sell a car or parts, leave the damage, or
  restart. The strip with money, rep and loan is always visible at the top of the home. (Short form:
  TODO.md D, Story.) [old 548]
- TYRES IN STORY (12-16): every tyre costs money; refitting the stock tyre is cheap, "like 30 quid".
  Race tyres are ALWAYS offered in the shop; only the PRICE holds you back, no upgrade level does
  (12-17). [old 579-580, 560]
- PAY FOR A WIN (12-24, story/payout.ts): the base is 500 at rep 0 growing to 50,000 at rep 1,000
  (500 x 100 to the power rep / 1,000). Early (under 340 rep) all but the last are paid, in the
  middle (under 670) the top half, late the top third. Each car over 4 adds 3 / 6 / 8 %; the podium
  adds 25 / 10 / 5 %; the sponsor bonus was still 0. [old 1603]
- INSURERS DIFFER (12-21): some give a better deal if you crash MORE, some if you crash LESS.
  [old 493]
- REWARDS SAY EXACTLY WHAT THEY ACT ON (12-24): "X% off their tyres in the tyre shop", "X% off
  engine upgrades"; and a price made lower shows a GREEN line in every menu, for example "SPONSORED
  DISCOUNT -15% · SPUM". [old 381]
- BANK LINES (12-21): an upgrade is a line like "ENGINE level 6 - Pugoat 206", a sale "Sold ENGINE 6
  - ...". The part is kept on that car. [old 366]
- WHEN A BILL CANNOT BE PAID nothing is taken: the car keeps its owed sum and its hurt parts and is
  LOCKED until REPAIR in the garage. A crash-out (the clock runs out, they get away) reaches the
  results with no pay. [old 483]

### Story: events, championships and licences

- OWNER 12-24 STORY EVENTS ANSWERS, also 12-24 STORY EVENTS ANSWERS: championships are FIXED events
  per car bracket and track mix (cheap hatches round one circuit, or a few tracks); how the drivers
  behave is set per event (locals, aggressive, pros, amateurs, mixes) on top of the difficulty. Fee
  once per series, prize per race, a bonus for the championship, and sponsors pay one too. Many
  events are open at once, none compulsory; come back when you own a suitable car. NEXT SEASON
  re-runs pay about 50 %, rep only once (a small extra for a better place). Team seats: no car to
  buy but you pay repairs; teams offer their cars slightly cheap after events, and other teams' cars
  appear on the selling sites. Track days bill damage. Full list: docs/specs/story-events-next.md
  section 6. [old 396]
- OWNER 12-24 MORE EVENT ANSWERS: the ARDS car choice includes a PORSCHE; a one-make Porsche
  championship later and a couple more Porsche road cars. Event fields = cars of similar spec, some
  variation but never ridiculous: you slot into a class and driver skill does the rest. Circuit
  rounds 3 to 4 minutes, laps by length. PARKING and DRIFT events open at 0 rep but are challenging:
  time-limited parking in the Test Centre (park in a busy car park in 15 s, roll in and stop in a
  bay in 3 s, drift into the bay) with a set or required car; the OWNER APPROVES EACH CHALLENGE.
  FOLK RACE = the early cheap rallycross type, UPGRADED ROAD CARS on suitable real rallycross
  tracks; ask before new tracks. PLAYER HEADROOM: an event's spec lets the player upgrade a level or
  two above what the AI normally gets; the AI reaches that top only rarely. [old 378]
- OWNER 12-24 EVENTS TABLE ANSWERS: the ARDS test is in a GIVEN sporty car above what you can
  afford. Season 2 costs half. Slightly wider event brackets for grids of 7 to 20 cars, especially
  early. Hill climbs run like rally stages: rivals that started ahead are ahead on the hill, and you
  place by time. [old 393]
- OWNER 12-25 CHAMPIONSHIP RULES: (1) RETRY IS ONE RACE AT A TIME: on a round's results you may
  RETRY that race (as if it never happened) or ACCEPT it; an accepted round is locked in for good.
  (2) After the last round the championship is over; entering again is a new entry at HALF the fee
  for half prizes and half bonus. (3) LOCAL RALLIES and CLUB RALLYCROSS open once the player holds
  the ARDS licence, no rep needed; the bigger ones stay locked by rep. [old 395, 418]
- OWNER 12-25 EVENING, CHAMPIONSHIPS IN ONE RUN (replaces "come back later" for a series under way):
  the championship shows your result of each race; BETWEEN races you may change tyres or upgrade; an
  upgrade over the event's spec warns you in jokey words; then on, or BAIL OUT. BAIL OUT: you lose
  the entry fee and the final bonus and keep the prize money already won ("Yes ok"). [old 442-443]
- OWNER 12-25 EVENING, MORE CIRCUIT CHAMPIONSHIPS: "nearly double the championships if not more" in
  the lower circuit range, covering our cars and tracks. AND another load up the ladder, greyed out
  until the rep is high enough: much higher end cars, or fully modified shit cars; aggressive, much
  faster competitors; sometimes smaller grids, so winning is harder and coming last easier.
  [old 444]
- OWNER 12-25 AFTERNOON: (1) DRIFT SCORE: no slide, no score. Every car may enter; one that cannot
  drift just will not score. (2) ARDS TEST: a RANGE of lent vehicles over about 3 tracks, a lap time
  to beat at each, as the notes already said (never invent a new version of an agreed design). (3)
  ADVANCED LICENCE: the four lessons are fine; add real car control tips that help in this game and
  on a real road. (5) A re-run never pays as much as the first time but still pays a little. (6) A
  stadium truck season is 3 to 5 rounds. (7) BIG EVENTS any time once the rep is there. (9) LAPS: at
  least 2 laps, 3 on most, more later in the career and for F1 and Naffcar (2 only on a lap over 2.5
  km; 3.5 minutes early to about 8 at the top; story/events.ts lapsOf). [old 419]
- OWNER 12-25 EXTREME OFF-ROAD CLIMBS: one test hill first with today's cars, to see how the AI
  copes; cars do NOT tip over backwards. [old 418]
- OWNER 12-25 EVENTS MENU ORDER: by rep: what you can do early is near the top, what you progress to
  is lower down, and the same inside each type. A new event takes its place from its opening rep,
  never by hand. [old 437]
- OWNER 12-25 EVENTS OPEN BY REP, MARKED BY CAR: an event is OPEN when you have the licence and the
  rep, whatever cars you own; NO SUITABLE CAR shows early on its row and its type's row. On the card
  START is greyed and names the car to pick when another one you own fits. Bigger events sit greyed
  inside their type. [old 438]
- OWNER 12-25 OPEN TRACK (track days AND the ARDS test): no race start. The AI are already out on
  the track, at pace but not racing for a place; YOU PULL OUT OF THE PITS and join. Now and then an
  AI pulls in and another car comes out (after about 3 laps). No places, no results table. The cars
  are the RACE AI, "just chill ones": race pace and skill, low risk, aggression and defence, few
  mistakes. LESSON: the first builds put you on an empty track, because the foreman left this out of
  the brief. [old 440]
- OWNER 12-25 LAST / BEST RESULT, AGREED: events you can do again show your last and best place, a
  time for hill climbs and rallies, points for drift. Not street races or highway runs. A PODIUM
  shows as a little trophy on that event. [old 455-456]
- OWNER 12-25 EVENING, TROPHIES: the number (1st, 2nd, 3rd) is on the trophy, colour alone could be
  confused; more embellishment on 2nd and 1st. EVERY event has its own ("cool, I like the unique to
  event feel", "more and unique trophies for every event"): a shared kit with one centre piece an
  event; 3rd used and worn, 2nd ok, 1st shiny. [old 448]
- OWNER 12-25 EVENING, DIAMOND TROPHY: only if you start last and finish 1st. "Super fancy and
  shiny": a big see-through cut gem, gold plinth, crown, rainbow rays ("looking sick"), one per
  EVENT in that event's theme. EVERY ROUND of the championship from last to 1st; rallies and timed
  events: 10 % faster than the pack ("the pack" is the quickest rival on the day). No button to
  start last: it is the slot you are dealt. "last 5 cars on a 20 car grid last 3 on 15, last on 10
  or less" (built: up to 10 cars the last; 11 to 15 the last 3; 16 and more the last 5). The big
  moving one is presented when you win and on a tap in the cabinet; menus show a small one. Any
  trophy is presented at the end of a championship or after a single race, never between rounds.
  ACCOLADES shows only your best per event. [old 449]
- OWNER 12-25 POP-UPS AND ARDS NUMBERS: the milestone pop-ups are APPROVED, look and words
  (?milestones: WELCOME TO THE NEXT STEP at 400 rep). The one at 100 rep was taken out the same
  evening: "it shouldn't trigger till much higher rep levels". A new one is always shown to him
  first. ARDS: fee £150, rep bonus 25 (the foreman's reading of "slightly higher" than 15).
  [old 439, 441, 438]
- OWNER 12-25 ARDS INSTRUCTOR: an instructor directs you through the same box as the teacher and
  examiner, not obnoxious, gone after a fair reading time, with cues that follow your driving
  ("whoa, easy, slow down", "come on, keep the pace", "brake a bit later", "on the throttle"). He
  also encourages you to OVERTAKE cars that are too slow, when it is safe. ALL teacher, examiner and
  instructor lines have recorded voices, each DIFFERENT from the co-driver. PICKED: teacher E
  (p252), examiner I (p282), ARDS and ADVANCED LICENCE instructor C (p270); all Piper voices, CC BY
  4.0. The other samples: A p256, B p274, D p226, F p286, G alba, H cori. [old 452]
- OWNER 12-25 ARDS FAILS AND CONES: other cars crashing into each other never fails you; ANY contact
  with YOUR car does. Off the track for more than a couple of seconds = fail. CONES stand either
  side of the racing line, some partway onto the track; hitting too many = fail: easy about 15
  allowed, the middle about 10, hard about 5, the hardest none. [old 453]
- OWNER 12-25 ADVANCED LICENCE: not a test as such, a CHECKLIST of skills, but it checks you really
  did each one: CONTROL A DRIFT is ticked when you hold the drift and get through the cones;
  spinning out or knocking all the cones down = no tick. It encourages you to try again a few times.
  [old 454]
- OWNER 12-25 EVENING TEST: ARDS passed at Castle Kum and Thruston (Thruston needed more cones).
  TRACK DAY sits right under LICENCES, over the highway runs. POINTS stand inside the results table,
  never under it. The AI in grass track was too easy and not aggressive enough for his middle
  difficulty at the start of Story. Tyre screens must be checked at a phone browser's real height
  (390 x 660), not 844. [old 441]
- OWNER 12-21 LICENCES (final): only three. The DRIVING licence (lessons 1 to 4 optional, passing
  the test ticks them); an optional ADVANCED licence ("drift control and other stuff for people who
  don't know how", a REP BONUS when done); the ARDS race licence (a rep bonus, MANDATORY for real
  races, as in real life). L PLATES on your car until the driving licence. LESSONS 1 to 4 have a
  TEACHER with clear instructions all the way; only the test has the EXAMINER. LICENCE CARD APPROVED
  ("looks good"): name and race number are asked at the Story start and printed on it; when it is
  handed over you pick the helmet colours. [old 501]
- STORY EVENTS STEP 1 (12-24; docs/specs/story-events-table.md section 10): the first 18 fixed
  events as data; fee, prizes and laps from formulas; ONE ladder table for the rep steps (0, 20,
  100, 150, 300, 400, 500, 600, 800). A street race may only ask for a class that is open (GT from
  500, F1 from 800). Fields: cars within 20 % of the bracket's middle for power to weight. FOLK RACE
  is road cars of 68 to 87 kW/t. [old 486]
- ARDS RACE LICENCE TEST as built (?ardstest): opens at the driving licence and rep 20; 3 circuits
  with a lent car each (Brands Snatch Indy the WRZ, Castle Kum the Em5, Thruston the Porch 911); one
  lap under the average best of a normal AI field x 1.15; a hit, RESET, a cut or a slower lap fails,
  retries free. Run tools/ardstargets.mjs again after any change to the AI or those cars. [old 487]
- REP LOCKS, POINTS AND FUEL agreed 12-20: they stand in TODO.md D (Story): what is never locked,
  RAC3R POINTS (1 per car beaten + 1 for finishing, +2 for a win, +1 for second, no extras) and
  "wear carries over, fuel does not". Fuel exists only in races that need it, and the gauge shows
  only then. The DRIVING TEST is always in the school car, even if you already own one. [old 548]
- THE ROAD AND STORY RULES (12-13): parking by the AI comes BEFORE the licence stage (it shows how
  it is done); then Story level by level, then the championships (mostly rules: which car, limits),
  multiplayer after Story. Rep mostly builds but CAN drop for finishing completely last and some
  other rare cases; restarting Story resets it. Save codes are needed. [old 613]
- CHAMPIONSHIPS (11-09): F1, GT, BTCC (not DTM: the UK tracks), WRC stages, Dakar, stadium trucks
  and rallycross; a decent set of tracks for each, not too many, shared where they can be. Cars
  after the tracks. [old 614-616]
- CAR NOT TO SPEC (12-16): upgrades are NEVER LOCKED, in any mode. In STORY ONLY, an event whose
  spec the car breaks has its launch button greyed, with CAR NOT TO SPEC in small red writing just
  above it. Test mode never greys the launch for spec. [old 570]
- FIELD SIZES (owner 12-26): events have 3 or more competitors mostly, other than 1 on 1s and
  special events; a diamond for those may be time based, discussed case by case. [old 1609]
- ARDS NUMBERS: the fee is £150 (owner); the bonus of 25 rep is our reading (check: ask). The lent
  car is a test drive: nothing kept, no damage billed. The EVENTS screen has one row per TYPE of
  event; PARKING and DRIFT were only "coming" cards, because the owner approves each challenge.
  [old 486-487]

### Story: highway runs and street races

- STORY HIGHWAY RUNS (?storymoney; owner design and answers of 12-22): EVENTS always holds a HIGHWAY
  RUN once you have the driving licence and a car. Its VERSION (name and mood from a list of 30,
  length, road type, scenery, traffic, litter, night or day) comes from the Story day. A FINISHED
  version is used up and the next is offered at once; a crash-out uses nothing up. SCENERY IS LOCKED
  BY REP: countryside 0, city 30, desert 80. The first run after the driving test is JUST SURVIVE 5
  KILOMETRES. [old 370]
- HIGHWAY RUN PAY (proposals, 12-22): by length £150 at 1 km, 250 at 5, 300 at 10, 340 at 20,
  straight lines between; x (1 + traffic share x 0.25 + litter share x 0.1 + night 0.1) x difficulty
  (Mobile game 1.10 to Real 0.90) x (1 + rep / 500), to the nearest £5. No entry fee. Rep +2 to +6
  by traffic, litter and night. Crash out or give up: pays and costs nothing. RESETS ARE FREE in
  EVERY Story event; only damage costs. You drive YOUR OWNED CAR with its own tyre wear and full
  fuel. [old 370, 521]
- TIME BONUS on highway runs (12-24): +25 % for beating the target, +50 % for 10 % under, +100 % for
  20 % under. Slightly tighter later (5 km in medium traffic about 161 s). Measure the target from
  the AI on the run and its variations, averaged, so that a player who beats it earns it. [old 397,
  378, 390]
- OWNER 12-25 RUN LENGTHS: street races mostly 3 to 6 km to start (92 % below rep 400; 7 to 10 km
  mostly from 400, over 10 from 800), and the climb to longer ones slower for street races AND
  highway runs. Highway runs open their longer lengths at rep 150 / 300 / 500 / 1,000 (was 30 / 60 /
  150 / 300); 20 km is the longest and only at top rep. Before (12-23): usual range 3 to 12 km,
  possible 1 to 20, because 10 to 20 km was offered too early. [old 463, 417, 370]
- OWNER 12-23 STREET RACES (answers to docs/specs/story-street-races.md): 3 to 20 rivals. Runs and
  street races REFRESH more often and rarely go above 10 km. Street prizes are higher (you rarely
  win early and crashes cost): up to about £2,000 a win early, scaling slowly. UP TO 3 OFFERS each.
  Roads: all. The FEE is paid ONCE: quitting keeps it, and while that offer has not timed out you
  can RE-RACE it free. Last place -1 rep; the last PAID place gets very little. If the rivals get
  away the race ends unpaid unless you RESTART instead of accepting. Rivals are mostly your class,
  at high rep sometimes a class above. MORE RACER NAMES: everyday made-up street names, never real
  people. Street circuits (Albert Park and the like) not for street races for now. [old 416]
- HIGHWAY RUN OFFERS: the refresh pace (4 hours a slot, a new run about every 80 minutes) is fine
  (12-23). [old 374]
- OWNER 12-25 MORNING, WINNING EARLY on the highway stays (miles ahead = you win early, left behind
  = you lose early), a little harder: every rival 150 m behind and off the screen for 8 s.
  (ai/hwFlow.ts) [old 418]
- OWNER 12-24 00:30: finishing LAST by the rivals getting away must cost 1 rep (it gave 0); the
  "AHEAD" line overlapped the place on the street race screen; street race cards need dark ink and
  two plain lines. [old 376]
- OWNER 12-25 ELUSIVE EVENTS: some events appear only at certain times of day, some only for a short
  while. MIDNIGHT MEETUP is on for half a game hour or less, 15 minutes either side of midnight, and
  must feel right for the time. They have a high prize for your level, not super high, growing with
  your career; harder too: faster traffic, rivals more aggressive or a bit more a class above you.
  THE SHORTER AN EVENT'S WINDOW THE HIGHER ITS BONUS. While its time lasts such an event always
  takes one of the three street race places, so a longer offer never hides it. [old 429, 431]
- OWNER 12-25 UPGRADED AI BALANCES EVENTS ("we can use upgraded ai to balance classes / competitors
  difficulty in events"; "that can scale to your build but start out proportional to story progress
  / rep"): the way to make rivals harder, or to even out a class, is upgraded AI cars, not cars from
  other classes. First used in MIDNIGHT MEETUP. For all events: docs/specs/story-events-table.md
  section 9. [old 432]
- OWNER 12-25 A RUN SHOWS WHAT ITS NAME SAYS: Caravan Convoy had no caravans; it now asks for cars
  towing them (tools/caravancheck.mjs). Still to check with the owner: MOTORHOME MARCH, MARKET DAY
  (tractors, a goat), HOLIDAY EXODUS, WEDDING CONVOY, FESTIVAL TRAFFIC, LEARNER DRIVERS (L plates),
  MIDNIGHT MOVERS (a sofa on every second van). [old 451]
- STREET RACES as built (?streetraces; docs/specs/story-street-races.md): prize £300 + £35 a km x (1
  + 8 % per rival over 3) x night x difficulty x (1 + rep / 1,000), falling to 8 % at the last PAID
  place; fee 10 to 15 %, once; rep 10 / 8 / 6 / 4 / 2 / -1 x 1 to 1.5. Each offer declares a CLASS
  or is OPEN (12 %); every third offer is a class you own. MEASURED over 3 km: with 3 rivals the
  field leaves a slower player behind in 60 to 70 s; with 10, 7 to 8 finish and 4 to 6 are hit; with
  20, 8 to 15 finish and 17 to 19 are hit. [old 485]
- OWNER 12-22 HIGHWAY RUN ANSWERS: a repeat is paid in full; FREE TO LOSE (a crash-out or give-up
  pays and costs nothing); about 30 versions, the names approved by the owner; the most TRAFFIC and
  LITTER reach 300 % of that day's highest; road and SCENERY vary, UNLOCKED BY REP. [old 521]
- OWNER 12-22 HIGHWAY VERSIONS SHAPE THE TRAFFIC: each version changes who is on the road (vans,
  lorries, caravans, motorhomes, skip lorries, coaches), how it drives, and the road (roadworks,
  litter, town traffic). Day or night is the game's TIME, not part of the version. The same choices
  stand on the TEST highway menu. [old 522]
- OWNER 12-22 RUNS, REP AND LOANS: a loan takes its share of ANY win or pay; ANY event you finish
  gives its rep and money, repeats included; a finished highway VERSION is gone and a new one
  appears; there is ALWAYS a highway run and a street race on offer. [old 523]
- HIGHWAY TIME BONUS (?hwbonus): solo Story highway runs only. Target seconds = (14 + km x 19.5 /
  0.7) x traffic (light 1, medium 1.05, heavy 1.12, packed 1.2) x road (motorway and interstate 1,
  dual and walled 1.1, twisty 1.6) x night 1.1; all proposals for the owner to tune. Measured: the
  bot drives 5 km in about 114 s, the owner in 157 to 215, so the pace is 0.7 of the bot. The loan
  takes its share of pay and bonus together; two bank lines. (story/highwayrun.ts targetOf)
  [old 852]
- HIGHWAY LADDER (12-24; owner: interstate first, nothing locked, early hard = gentle): roads and
  sceneries open by rep, with a small chance earlier: interstate and motorway 0, walled 150, dual
  and single lane 250; countryside 0, Stockholm 300, canyon (Deaf Valley) 500. About 8 % of offers
  at rep 0 are early and hard; those have traffic and litter capped at half. The first run is always
  the countryside interstate. The numbers are proposals. [old 1605]
- REP FOR A RUN (12-08 "a little money, mostly rep"; 12-22): a finished run gives +2 to +6 by how
  hard its version is. "All events get free resets": only damage costs, through the repair bill. The
  first run is "just survive 5 km". [old 521]
- STREET RACES, SMALL THINGS AS BUILT: 3 to 20 rivals; the card says why a car cannot enter (TOO
  QUICK FOR THIS CLASS, BELOW THE CLASS, NEEDS another type) and you can pick another of your cars;
  every offer keeps to what was dealt; 68 everyday names join the pool. [old 485]

### Story: homes and the hub

- OWNER 12-21 HOMES: LATE AND RARE ("feels more like a struggle"). Rep UNLOCKS the next home, then
  you BUY it with a deposit or a mortgage, but never obstructive or too restrictive: by the time a
  home unlocks you should be earning enough to pay for it. The first rep steps were caravan 0, flat
  200, terraced 400, semi 600, detached 800, mansion 1,000; the steps now are in TODO.md D (Homes).
  [old 357]
- THE CARSTLE (12-21, his name): a 7th home ABOVE the mansion, past the end game at 1,500 rep, with
  its own PRIVATE TEST TRACK. First idea: choose the surface when buying (full TARMAC, DIRT or a
  50/50 MIX), later perhaps a LEVEL EDITOR; the newer choice of three tracks is in TODO.md D
  (Tracks). [old 357]
- WHERE YOU LIVE AND THE DRIVES: you must live in at least a TERRACED house before WRC-level drives
  are offered; it shows you are established. [old 357]
- STORY TYRES AND THE RACK (12-22, as built): the shop BUYS, no trying. A set that is replaced (the
  car's factory set too) goes on ONE rack shared by all your cars, each set keeping its wear. Rack
  sizes by home, proposals: caravan 20, flat 30, terraced 40, semi 50, detached 75, mansion 100.
  Fitting from the rack is free. A full rack sells its OLDEST set. At home every set is a stack of 4
  real, knockable tyre stacks between your car and the house, 1.5 m apart; worn sets look greyer in
  3 levels. Tyres cost at least £30, even the free fun ones. What a used set sells for: first 50 %
  of its price x the tread left, since 12-24 only 3 % ("used tyres are NEVER worth much", £5 to £45
  a set). (story/tyrebuy.ts, game/hubrack.ts) [old 367, 519, 466]
- THE STORED DATA of a set is its tyre and 4 wear figures, 54 characters. On 12-22 no Story race
  read them yet (check: done since). [old 368]
- OWNER 12-24 CARS AT HOME: every owned car is parked outside your home (the real car, paint,
  livery, stickers), like the tyre rack. NO painted bays at the caravan (some better homes may have
  them). Tapping ANY parked car opens that car in the garage. Room is limited and big: the caravan
  about 10 to 12 cars, rising to about 100 at the top home (the Carstle later: 250). Buying when
  full: NO SPACE, SELL A CAR OR MOVE HOME. Parked cars sit slightly wonky, changing each time that
  car is used. The SELECTED car idles with its engine running, so it is clear which it is. Each
  car's tap area sits exactly on that car. TIME: the clock rolls at home; the PAUSE menu holds time.
  (?homecars passed 12-24) [old 377, 390, 378]
- HOMES, MORE (12-24): the Carstle holds 250 cars, a field of cars around it. Buy outright or with a
  mortgage. Cars and rack move with you; a hard limit of cars per home. The CAMERA zooms out to keep
  as much of each home in view as suits it. Build with our normal tools; give workers the agreed
  designs. [old 378]
- OWNER 12-24 HUB CLOCK: the Story home shows the in-game time and date live, REUSING the pause
  menu's alarm clock, and the weather. EVENTS sub-text was pale on orange: dark ink. [old 398, 397,
  390]
- OWNER 12-24 TYRE RACK FOR ALL CARS: in the TYRE RACK screen tap a parked car, or step through the
  cars, to change tyres on any car without going back through the menus; the garage way stays. The
  car picked there becomes the SELECTED one. Avoid extra menu options. [old 389]
- OWNER 12-21 STORY DIRECTION: build Story FROM THE GROUND UP so it looks right and works right as
  we go: the hub first (scene, a strip with money, rep and loan, the menu below when upright:
  EVENTS, GARAGE, BUY & SELL, BANK), the licences folded into EVENTS. DAKAR PASSED ("gate by gate
  knowledge is working ... Dakar pass"): the AI does not know the next gate until it passes the one
  before; after the last gate the compass points to the finish. [old 505]
- OWNER 12-21 STORY HUB MOCKUP ("roughly right ... pretty much the right idea"): the scene is ZOOMED
  OUT and OUTSIDE: your car parked at a low-budget home, first a static caravan on a cheap holiday
  park, and the HOME GROWS WITH REP up to a mansion. Pretty and fleshed out. BARCLUNKS looks like a
  parody bank app in blues and greys, with no real bank's logo. [old 504]
- OWNER 12-21 STORY HUB, BUILD IT IN THE GAME: "the right idea, but I need to see it with our
  finished game graphics, not mock-ups". A real little level. EVERY HOME has room to park an ARTIC
  LORRY. The caravan park has ROWS of caravans near you. LAUNCHING AN EVENT = your car DRIVES OUT of
  the park (every time, tap to skip). GARAGE zooms in on the car and you change car the normal way.
  The home follows the game's clock and weather. No car yet = an EMPTY PITCH with a hint to buy one.
  BARCLUNKS is "scary real": the main screen is about your PAYMENTS, with a button to the LOANS.
  [old 503]
- OWNER 12-21 STORY ENTRY: pressing STORY goes straight to your home by a CAMERA FLY from the menu
  race; MAIN MENU in Story flies back the same way. [old 502]
- STORY PAUSE (12-21): from a Story event the ways out are HOME and MAIN MENU only; TRACK SELECT is
  for Test mode. [old 500]
- OWNER 12-21 CARS OWNED: TWO OR MORE OF THE SAME MODEL are allowed, each its own car with its own
  upgrades and condition ("upgrades might be different"). Every home has a limit of cars (the "no
  limit" of that day was replaced on 12-24). [old 494]
- OWNER 12-21 BUY & SELL (FLOGGER first; "yeah"): adverts in a stack (pass or save), BUY puts the
  car on your pitch. Every car on a selling site is RANDOMLY SPECCED a bit, FITTING ITS SITE; each
  listing has a SHELF LIFE (sold to someone else or taken down, then replaced); a LIMITED NUMBER at
  a time. EVERY car is sold somewhere, each on the site that fits it (12-22). Flogger is only the
  first of the agreed places; a maker with no car there is sold by the dealers and race car sites
  once they are built. [old 495-496, 385]
- HUB FIXES (12-22, the owner's phone test): HOMES rep steps are his 12-21 table: caravan 0, flat
  200, terraced 400, semi 600, detached 800, mansion 1,000 (the Carstle was not built then). The
  NEXT HOME bar is only on MORE > HOMES. The white arrow on the hub road is gone. The LOAN LIMIT
  tops out at rep 1,000, not 100: at rep 0 / 50 / 100 / 200 / 500 / 1,000 it is 2,000 / 2,200 /
  3,000 / 5,900 / 26,500 / 100,000. Highway-run rep is 2 to 6 a finish (about 33 finishes to the
  first step). Nothing needed a home yet (the WRC "terraced house" rule was not built). [old 1598]
- HUB HINT (12-22, owner): the "TAP YOUR CAR: GARAGE" box is gone; the tap still opens the garage.
  The empty-pitch hint stays (owner to say if it goes too). [old 1599]
- HOME CARS (?homecars, owner 12-24): every owned car is parked outside the home in its paint and
  stickers, each a little wonky (up to 10 degrees and 0.3 m), never touching; the chosen one idles
  with a few puffs. A tap on ANY car opens it in the garage. Homes hold 10 (caravan) to 100
  (mansion) cars, proposals; a full home refuses a bought car: NO SPACE - SELL A CAR OR MOVE HOME.
  Only the caravan scene existed then. [old 1606]
- SELLING PLACES (12-24): Flogger is only the first of the agreed places (TODO.md, "THE PLACES'
  NAMES" and "WHO SELLS WHAT"). A maker with no car on Flogger is sold by the dealers and race car
  sites when they are built, so that alone is no reason to make new cars. [old 385]
- ONLY YOUR CURRENT CAR was to be shown at home (12-21); since 12-24 every owned car is (HOME CARS).
  Only Test mode runs another time for a while; the normal time still passes. [old 503]

### Sponsors, stickers and makers

- SPONSOR ART (12-21/22): "lean a bit more towards this style but you need to be able to
  consistently make the art, so taking inspo is best": chunky pixel art with SHADING (chrome rims,
  bevels, a dark outline, dithered gradients, highlights), after nine badges he sent, built from
  reusable pieces (tools/sponsorart/style.mjs). RULE: every badge carries a visible comic twist (the
  ram, the sun, the bee), never a near-copy of a real logo; Peugeot stays PUGOAT, a goat rampant on
  the shield. [old 363]
- OWNER 12-21 SPONSOR ART ROUND 2, also SPONSOR ART ROUND 2 ("Sponsor art looks good. We obvs need
  loads for all sponsors"): art for EVERY sponsor, every tyre, fuel, oil and parts brand and every
  car maker, shown in sheets of 10 to 12 for approval before they go in. Batch 1 (local and
  national, NISSUN redone because it read as a flying saucer) and batch 2 (Rockscar, Shelled,
  Totalled, Essno, Botch, Brembro, Wreckaro, Osrum, Red Bullock, Gulp, Marteeny: "That sheet looks
  good") APPROVED. BATCH 3 (tyres) was REJECTED as a step down: one shared tyre template; redo each
  brand as its own design, one bold element per sticker. Stickers read across the car, their bottom
  toward the windscreen. [old 362]
- SPONSOR LIVERIES (12-21, later): full paint schemes in a sponsor's colours. A sponsor OFFERS its
  livery once you are signed, running it pays a BONUS, and once unlocked in Story it is also in TEST
  MODE's paint shop. ACCOLADES record unlocked liveries, your FIRST deal with any sponsor, a deal
  with EACH sponsor and deals with EVERY sponsor. [old 362]
- OWNER 12-24 SPONSOR DEAL TABLE APPROVED: the review page "RAC3R sponsors and deals (review)" with
  24 kinds of deal is the approved version. docs/specs/sponsor-deals.md is the OLDER draft (36
  kinds) and loses where they differ, but only it holds the number ranges, which the owner has not
  seen in the page. [old 383]
- OWNER 12-24 SPONSOR DEALS ANSWERS: as many live deals as there are slots, one per slot. Car maker
  deals need no sticker (your car is the sponsorship); insurers and similar need none either but pay
  a small bonus if worn. Fuel and oil sponsors = a fuel card plus an endurance or no-failure bonus
  until fuel costs exist. All bonuses together at most +60 % of a win. Only SOME deals can be
  broken, more of them late in the game, with fair conditions and a warning. MICKY TOMSON is one
  brand, AVAN deal-only. Every sponsor with a sticker gets deals. The owner sees every sponsor, rank
  and deal in tables before anything is built. [old 382]
- OWNER 12-24 SPONSOR DEALS, TABLE CHECK ANSWERS: (1) discounts on tyres, upgrades "and stuff" up to
  about 50 %, varying by sponsor, every number editable in Notion; (2) a maker's car discount only
  on cars that are on sale (all 67 makers have a roster car; 36 had none Flogger could sell); (3)
  the long event bonus becomes a MILEAGE reward from the fuel brands; (4) NO total limit on live
  deals: one per KIND of sponsor (never two tyre brands), and a deal that asks for a sticker needs a
  free spot or replaces the sticker there; (5) show deals pay for drifts, jumps and overtakes; (6)
  the classic car bonus is back (GOOD YEAH, GULP, MARTEENY); (7) dealers get their own car discount
  deal; (8) STOCK CAR (oval) events belong in the early career beside grass track. [old 384]
- OWNER 12-24 SPONSOR DEALS VARY (replaces a fixed reward every 50 km): some pay a really small
  bonus every 10 km, some a larger one every 100 km (drafts at 10 / 25 / 50 / 100 km, as a % of the
  win prize; distance deals last a number of km, not events). Natural variation, but only with
  systems the game already has. AVAN pays from the start; "other variants too but higher and lower
  deals always with different conditions and pay outs": every distance sponsor has a LOWER, easy
  deal and a HIGHER one where only km under its condition count. WANLEE, HANKUK and CREEM OIL
  joined. [old 386, 388]
- OWNER 12-24 SPONSOR TABLE FEEDBACK: conditions VARY per offer: driving their make may be enough,
  or they may also want their sticker or a win. Every reward says exactly what it acts on ("X% off
  their tyres in the tyre shop"), one exact phrase per effect. A SPONSORED DISCOUNT shows in every
  menu where a price is lowered, as a GREEN line. Every deal ties to a feature already in the game;
  features not built yet are listed as waiting. [old 381]
- OWNER 12-24 SPONSORS ON SCREEN: nothing about sponsors shows while driving ("annoying"), only the
  stickers on the car; bonuses and mileage show on the results and sponsors screens. [old 385, 388]
- ACE AND BAK (12-24, "your ideas sounded fine"): in the sponsor table ACE is a BUS maker and BAK a
  LIGHTWEIGHT SPORTS maker, so BAK loses its off-road works deal. The CHEAP-CAR BATCH he agreed to
  there was dropped on 12-25 for CARS PER MAKER. [old 388, 420]
- OWNER 12-23 STICKERS: NO ROOF STICKERS, the roof belongs to the race number; no sticker may ever
  cover a number. DOORS: left, right or both. No FRONT or BACK views. SIZE: keep filling the panel,
  never a race number. Stickers read the right way round on both sides; rolled cars show them.
  [old 408, 404, 400]
- OWNER 12-21 SPONSORS, also 12-21 SPONSORS: levels by rep: LOCAL (Honest Ron's Car Sales, Dodgy
  Dave's Discount Motors, Cash 4 Clunkers, Arthur Dally Motors, Slippy Pistons, Muddy Bank),
  NATIONAL (SPUM, CREEM OIL, Halfwords, Kwik Fib, Autograss, Go Compared), BIG (the tyre brands,
  Shelled, Totalled, Essno, Castrait, Moanster, Rockscar, Botch, Brembro, Wreckaro), TOP (Red
  Bullock, Gulp, Marteeny). SPONSORS stands inside MORE with a small "1 OFFER" tag. ARTWORK: simple
  clear pixel art, subtly varied and comical, reused on boards and signs; show a couple first, then
  all, each approved. [old 497]
- CAR MAKER SPONSORS (12-21 yes): the more you drive a make, the sooner it offers a deal; racing and
  winning in its car pays a WORKS BONUS; working with it regularly earns DISCOUNTS at its dealers.
  [old 497]
- CONDITIONAL DEALS (12-21 "that all sounds good", "I like that. The rest for your ideas there"):
  tyre brands offer sooner if you run their tyres and make them cheaper once signed; GO COMPARED
  pays for clean finishes; MOANSTER and ROCKSCAR pay for show; AUTOGRASS and KWIK FIB cut those
  repairs; the dodgy local dealers pay best for street races and highway runs, and extra for a
  police bust, while a bust loses big sponsors and rep. SPUM is the STARTER. Doing well for sponsors
  raises REP; letting them down consistently lowers it by SMALL amounts. EXCLUSIVE: one tyre and one
  fuel brand; rivals still offer, and signing one CANCELS the old deal. Fuel brands: cheaper fuel
  and an endurance bonus; oil brands: engine repair discount and a no-failure bonus; parts brands:
  their upgrades (HALFWORDS the small steady start); DUNFLOP more on rally; GULP and MARTEENY extra
  with classic cars; OSRUM for night and wet; RED BULLOCK drops you after a run of bad finishes.
  [old 497]
- OWNER 12-22 ONE MAKER SYSTEM AND STICKERS: everything about a make is ONE joined-up thing: ONE
  MAKER ID on every car, read by the emblem, the maker's deal, works bonus, dealer discounts,
  showroom and Story offers; a check that every car has one maker and every maker its emblem. The F1
  teams link to their sponsor (Red Bullock is one). STICKER EDITOR: a STICKERS button beside RIMS in
  both garages. TEST: any approved sticker on any spot, for fun. STORY: only stickers from deals;
  picking one switches you back to that sponsor's deal, with a warning first. ONE SPONSOR A SPOT,
  and spots pay different amounts: bonnet, doors, spoiler or boot; the MAKER's sticker takes one.
  (What an expired sticker pays: TODO.md D, Sponsors.) [old 518]
- OWNER 12-22 MAKERS AND LIVERIES: Formula Won and Too are built by DALARA. The brand Naffcar racers
  stay under Chevvy, Fjord and Toyoter; the plain V8 under NAFFCAR; Strange Rover by LEND ROVER;
  Skool, Stadyum, Gravedigga, Bigfut, ACE and Alexandar are their own makers; Toro Rossa its own
  team; the Sowber-Mershady by MERSHADY. Road cars keep stock paint; a maker may have a WORKS
  livery; SPONSOR liveries cover the whole car in the sponsor's colours. [old 520]
- MAKER EMBLEMS: rework only SUBAROO (a clearer kangaroo), SUZOOKI (words allowed), MERSHADY (easier
  to read), ORDI, FREEARI, VOLVOH; sponsor stickers WRECKARO, BOTCH, NISSUN and CASTRAIT to rework
  (12-22). THIRD EMBLEM SHEET: 29 makers that had none, with MACAREN and SCATERHAM (a tiny roadster
  scattering gravel) redrawn; built 12-22, NOT approved then (check). Art that is not approved never
  shows in the game. [old 507-508, 530]
- NO REAL MAKER NAMES (12-22): Folksvagon, never the real name; AEC became ACE. [old 507-508]
- ONE MAKER ID (12-22): every car states its make, once, for everything (70 makers then: 39 with an
  emblem, 38 of them approved and SCATERHAM not yet; 31 with none). A race version takes its road
  car's maker. `node tools/makercheck.mjs` (part of verify) fails on a car without one. To confirm
  by the owner: FORMULA (Formula Won and Too) and NAFFCAR as makers. Nothing read the maker then:
  the works bonus, dealer deals, showroom and promotions are later jobs. [old 1597]
- STICKER EDITOR (12-23, ?stickers): a STICKERS button beside RIMS in both garages. One sticker a
  spot: BONNET, BOOT / WING, WINDSCREEN STRIP, LEFT DOOR, RIGHT DOOR, and BOTH DOORS as a shortcut.
  NO ROOF spot (owner 12-23: the roof belongs to the race number), and no spot ever covers the
  number; the sticker takes the longer free stretch beside it. Open-wheel cars use bonnet, boot /
  wing and their two PODS. Stickers are shrunk to fit, never enlarged. A door knocked off carries
  its own sticker. Views TOP, LEFT, RIGHT (owner 12-23), shared with PAINT; front and back are not
  built. In the Test garage any of the 105 approved stickers, free, kept per car. [old 1601]
- STORY STICKERS PLAN (hooks built 12-23 in story/stickerdeals.ts): in Story a car may wear only a
  sticker from a sponsor deal you have HAD. (1) A signed deal unlocks the brand and it stays
  unlocked after; until then the screen says "STICKERS COME FROM SPONSOR DEALS. YOU HAVE NONE YET."
  (2) Every Story launch goes through storyLivery, so stickers not unlocked are left off. (3) ONE
  SPONSOR A SPOT, and different spots pay different amounts; 3 or 4 spots in Story (bonnet, doors,
  boot / wing: to confirm), the MAKER sticker takes one. (4) DEAL SWITCH WARNING: wearing the
  sticker of a sponsor that is not your current one asks first, for example "Wearing SHELLED's
  sticker switches your fuel deal back to SHELLED and ends your CASTRAIT deal. Go ahead?" (5) A deal
  that has run its races: its sticker still pays a SMALL DEFAULT amount and still blocks other deals
  of the same kind. (6) Later maybe whole sponsor liveries. Pay per spot and the default amount are
  the owner's numbers (none set). [old 518, 1602]
- TODAY'S BOARDS (12-21): his words for the old signs and adverts were "are a bit shit"; the sticker
  art is used again at higher quality on trackside and roadside boards. [old 497]
- HIS NINE BADGES (12-21): Fjord oval, Pugeot lion shield, Nissun sun, Subaroo stars, Lamburghini
  ram, Volvoh, BMV roundel, Folksvagon FW, and the JCBee bee in a hard hat. [old 363]

### Cars and classes

- OWNER 12-21 CARS APPROVED ("Cars approved"): the batch 18 list (docs/specs/batch18-plan.md
  sections 10 to 14: 12 per class, 42 race cars, 29 road twins) and seven more new names: Ordi Aye1,
  Pollo GTEye, Pugoat 208 GTi, Subaroo Impreza Turbo 2000, Subaroo WRX STI, Fjord Escourt RS
  Cosworth, Renolt Meggarn Arr-Ess. [old 350]
- OWNER 12-21 CAR BATCH 18 RULINGS: ANOTHER GENERATION of a roster model is a DIFFERENT CAR
  (allowed: Focus RS WRC, Octavia WRC, Corolla WRC, Lancer WRC05, Focus RS RX and so on). ONE ROAD
  CAR MAY HAVE SEVERAL RACE VERSIONS. WRC is its OWN CLASS above Rally2 and Group A, and sponsors
  and rep sway which WRC seat you are offered. New names approved: the make BENTLEE; the models in
  the register; reserve makes Prowton, Lexus, Maserarti. [old 351]
- CAR BATCH 18 AS BUILT (12-21/22): twelve WRC cars, eight Rally2, eight BTCC, seven GT3 (that class
  then holds 12). A car's levels pick the most demanding version they fit. New road twins are not in
  the UK traffic. LESSON: the WRC cars first measured SLOWER than the Rally2 cars (186 to 196 kW/t
  against 200 to 230) because the two sets read the power curve differently (Rally2 rows peak about
  1.2 times the stated power); now WRC is 223 to 293 kW/t. BTCC cars make their stated 261 kW.
  (newcars26 to 29.ts) [old 352-355]
- CAR BATCH 19 CHUNK 11 + DRIFT BUILT (12-25): hill climb / Unlimited from 2 to 10 cars, drift / Pro
  from 8 to 12. LEFT OUT: the Porsche GT2 RS Clubsport (no page shows it in Unlimited; it raced Time
  Attack) and the Lotus Elise special (no real car named). The Evo and Cosworth Peak cars are types
  from memory, not one real car. (newcars32.ts, docs/specs/batch19-plan.md) [old 356]
- OWNER 12-22 BATCH 19 ANSWERS (docs/specs/batch19-plan.md section 7): the cars approved. Aim for 10
  a class but NEVER invent cars to get there. Road cars 5 to 10 per maker for our makers and
  sponsors, common MODERN road cars first (later changed: 2 to 5 per maker, see TODO.md D, Cars).
  The two kit car classes STAY two smaller classes. Rallycross Lites gets similar cars from across
  classes. Touring cups have MIXED makes, as in real life, plus some one-make cups (Clio Cup, Yaris,
  Ka) on smaller tracks. Single-seaters ONLY F2 and F1. Every name a parody. Looking car figures up
  on the web is allowed. [old 532]
- OWNER 12-24 LOOKS LOCK (?customlock): PAINT needs BODY 4 (QUALITY 5 kept). Stock cars are BODY 3
  and QUALITY 7 to 8, so before only 2 of 240 were locked. STICKERS stand behind the same lock.
  Flogger's TIRED and FAIR cars also have a worn BODY, so they stay locked until upgraded; the
  engine is untouched. [old 391]
- STORY AND TEST LOOKS ARE SEPARATE (12-24): paint and rims in Story apart from Test; the race
  number is shared. (?storypaint, passed) [old 390, 380]
- OWNER 12-25 CARS PER MAKER: do NOT invent cheap cars for makers that do not make them (Teslur,
  Lotuss); every maker should ideally have 2 to 5 cars, true to what the real maker builds. The
  first list of 33 cars for 14 makers is AGREED (it stands in TODO.md, Cars). [old 420]
- OWNER 12-25 MORNING, CLASSES: cars far off a class's pace get their own class: JUNIOR RALLY
  (near-standard 1.0 to 1.2 litre club cars). Makers follow the parody naming everywhere: NORMAL,
  OH-SELLA. [old 418]
- MACAREN F1 NOT A RIVAL (12-26) and LOTUSS ELISS A SPORTS 2.0 L (12-26: down a class): the rule is
  in TODO.md D (Cars). Measured: the Eliss (1.8 litre, 164 kW/t, 5.6 s) laps 1.4 to 2.4 s UNDER the
  quickest of the other eight in Sports 2.0 L (87 to 164 kW/t); the Lightweight class keeps 4 cars.
  (cars36class.ts, cars35class.ts) [old 422-423]
- OWNER 12-25: UPGRADES ARE UPGRADES, NEVER DOWNGRADES: no upgrade level may make a car worse than
  the level below it. [old 459]
- OWNER 12-25 WEIGHT AND THE ROLL CAGE: a race version's extra weight comes in when the roll cage
  goes in, "visually and with the upgrade". A normal road car at low BODY levels; building it up
  strips the car and adds the cage, so weight may go up and down, but each step brings something
  (less damage, a bit of stiffness). Built behind ?cageweight: from BODY 4 in equal steps to the
  race weight, dampers x 1.04 with the cage (a proposal). So a heavier BODY step is allowed; a
  weaker ENGINE one is not. [old 460]
- FUTURE (12-21, "not necessarily now"): REAR SUSPENSION and REAR DRIVELINE can come off too
  (springs, arms, axles, prop shafts), checked on ALL vehicles. HIGHWAY NUMBERS: the AI carry no
  race number off an organised event, like the player. (?hwnonum) [old 474]
- RALLY VERSIONS ARE SOLD BUILT TO THEIR CLASS (12-22: WRC from day one); with parts taken off they
  count in the class below until upgraded back. Race versions have their OWN stats, not tied to the
  road car's stock levels. The class check counts ROAD cars only. "Fjord Focust RS Mk3" is fine.
  [old 507]
- PASSED 12-19: a race build is the road car at race levels, listed in its series (buildlist), and
  race tyres with race aero (racegrip). [old 541-542]
- UPGRADING NEVER CHANGES A CAR'S CLASS (12-16): in the Test garage a road car stays in its road
  class however far it is upgraded, and a series build stays its build; the game remembers which
  version was picked. [old 569]
- CLASSES ARE FIXED, SERIES ARE BY SPEC, and UPGRADE VARIETY (12-15; docs/specs/upgrade-variety.md):
  EVERY car takes ALL 10 levels of every upgrade and gains at each, but only within its OWN limit:
  level 10 is that car fully built to its own real potential (a small old car gains little, a tuner
  icon a lot). So entry to a series follows the car's actual spec, not its level numbers, or a fully
  upgraded 126 would reach GT3. As built: the 126 gains x 1.23 in power, the GT-Arr x 2.2; 13 cars
  reach GT3. RACE WEIGHT STAYS REAL: the car may get heavier at the level that brings the roll cage
  or 4WD, then lightens again. STEERING LOCK is an upgrade on the SUSPENSION ladder (real angle
  kits), up to each car's own limit. [old 608-609, 606, 565]
- EVERY CAR HAS 3 COLOURS that each show (passed 12-15; tools/colouraudit.mjs keeps it true for new
  cars). [old 608]
- PASS THE NEW CARS (12-15: "Pass the new cars"): batches 15, 16 and 17 are the default. [old 591]
- BINNED 10-25 ("park em : bin em"): the HUD text fix and the third part of the ground work, neither
  with a clear gain. The car feedback of 10-04 is out of date. Real ABS is wanted: wheel spin as a
  real state, plan first (check: may be done). [old 685-687]
- A ROLLED CAR IS ITS OWN SHAPE (11-08): drawn flat but in the real car's shape ("not a clear cube",
  "windscreens are angled"), 12 frames a turn ("the sweet spot") in shaded bands, with a slight blur
  and whoosh lines that fade with the spin; its colours, rims and damage right in every frame. It
  rolls by its shape: round keeps rolling, sharp digs in; wide cars almost never rest on a side; an
  open car breaks up. Front-to-back roll was put aside ("ignore front roll and suspension rock").
  [old 807-813]
- NOT WANTED OR UNDONE: the highway rebuild (cancelled 10-15), a fade at zoom steps, tiles that draw
  only their part of the road, cars drawn by the graphics chip (removed 10-16), the menu recording
  (parked). The lean drawing plan is paused and the default kept (10-17). Off-screen AI at half
  rate: saved as an idea (10-17). [old 733-737]
- ORDER OF WORK then (10-25), done since: bushes, car systems C, the wear check rewrite.
  [old 731-732]
- NO STOCK LEVEL IS 10 (12-01, again 12-08 for the F1 teams): the check (tools/levelcheck.mjs, part
  of verify) fails on any stock level outside 1 to 9. [old 899]
- CLASSES ARE FIXED, SERIES ARE BY SPEC (owner 12-14): a car's class never changes with upgrades;
  upgrades only decide which races or series it may enter. Race classes (BTCC, GT3, Group B, Kit
  car, S1600, RX Supercar ...) are series, open to their purpose-built cars and to any car whose
  race row meets them. No duplicate cars: a race version is the road car upgraded, never a second
  car. Spec changes happen in the STORY garage only; the Test mode garage never changes a car's spec
  (stock in its class, race spec through a series picker). (The last part was replaced on 12-16: see
  UPGRADES NEVER LOCKED.) [old 1477]
- UPGRADES NEVER LOCKED (owner 12-16): the lock on upgrades in the Test garage is gone. A build
  picked from its series starts at its race levels, and upgraded further it is still that build.
  PAINT and RIMS keep their QUALITY and BODY need (owner 12-01). "Out of spec greys LAUNCH" was left
  for the Story. [old 1575]
- THE VERSION IS THE PICK, NOT THE LEVELS (12-16; owner: "Upgrading a car shouldn't change its class
  in the test mode garage"): whether you drive the road car or its race build is saved as your pick,
  never worked out from the levels. A road car upgraded to the full stays a road car. The end of a
  test run puts levels and picks back to stock. [old 1577]
- RACE VERSIONS' OWN STATS (?raceownstats, owner 12-22): a race version's power comes from its own
  race row, not its road car's (kW): MacLaren 720S GT3 517 to 410, Em3 D 252 to 290, Leon BTCC 213
  to 261, Hatch RWD BTCC 249 to 261, Sarb 900 Folkrace 93 to 94; weights unchanged. [old 1594]
- PART-BUILT RACE VERSIONS (?raceownstats, owner 12-22): a race version is in its own class from its
  race ENGINE and BODY levels up; with either under, it counts in the highest class of its own
  family below that its spec fits (Impreza, Focust RS and Evo IX WRC one level under: 4WD turbo),
  else in its road class, until upgraded back. One rule for every race version. [old 1596]
- CARS WITHOUT A TURBO IN REAL LIFE (12-25): a race version can say it has none, and then loses the
  road car's turbo lag (the 208 R2 and the Flabia R2: 0 to 100 in 5.5 and 5.7 s). Not done: the
  reverse (the Pollo R Supercar has no lag), and the turbo sounds. [old 1593]
- CAR BATCH 18, chunk 4b (12-22): seven rallycross Supercars: 208 WRX, Focust RS RX, Velostar RX,
  Dartt RX, WRX STI RX, Meggarn Arr-Ess RX, Aye1 RX; the class has 12. [old 1589]
- CAR BATCH 19, chunk 5 (12-25): Rally up to 1.2 L grew from 3 to 7 (Aygoh, 107, C1, Twingo) and
  Rally4 / R2 from 4 to 7 (Flabia R2, See2 R2 Max, Swiff R2). LEFT OUT, because no such real car was
  found or it is over the class: AX GT, Panda 4x4 Sisley, 106 Rallye, Fiesta R2. The 1.0 cars are
  real national club cars, not officially R1; the approved names keep "R1". The power of the 1.0
  cars (62 kW), the Twingo (58) and the Swift R2 (125) is estimated; Fabia R2 (132) and C2 R2 Max
  (142 kW, 1,030 kg) were read. [old 1590]
- CAR BATCH 19, chunk 6 (12-25): Rally4 / R2 grew from 7 to 12 (Clio V, Corsa F, 500 Abarth R3T, 208
  R2, DeeEss3 R3T) and Kit car 1.5-1.6 L from 4 to 7 (Clio, Corsa and Punto S1600). Left out: Fiesta
  S1600 and Fabia S1600 (no such car found). Read from sources: Clio Rally4 160 kW, Corsa Rally4
  158, 208 R2 138, DS3 R3T 157, 500 R3T 132, Clio S1600 162, Punto S1600 158; estimated: the Corsa
  S1600 (150) and all gear ratios. [old 1591]
- CAR BATCH 19, chunk 7 (12-25): Kit car 2.0 L grew from 4 to 8 (Seat Ibeefa, Fjord Escourt, Renolt
  Cleo Maxi, Pugoat 106 Maxi) and Group B from 5 to 9 (Delta S4 360 kW, 205 T16 335, Metro 6R4 306,
  BX 4TC 280). Left out: Ibiza S1600 and ZX Kit Car (never existed). Estimated: the 106 Maxi's 190
  kW, the kit cars' weights (940 to 960 kg), and the Group B weights and torque splits. Class bands
  in kW per tonne then: Kit 2.0 181 to 217, Group B 221 to 383. [old 1592]
- THREE COLOURS THAT EACH SHOW (12-15, ?colours3; owner: every car should have 3 colours that each
  show; the Supra's second did nothing): the first check found 102 of 211 cars with a dead colour;
  now 0. SECOND is the black plastics, bumpers, sills, carbon roof or race aero; THIRD the wing,
  stripes, roof rails or roof. tools/colouraudit.mjs (part of verify) fails on a new car with a dead
  colour. Five liveries are fixed. [old 1570]
- GARAGE LIFT ARMS (12-23): the pale ghost beside an open-wheel car's front wheels on the lift was a
  half-pixel smear; now drawn on whole pixels. [old 1600]

### Tyres, pits and fuel

- TYRES EVEN (12-24): on the garage lift the bottom tyres of all 240 cars stuck out 1 pixel more
  than the top ones; the bottom is now the mirror of the top. In the game they were already even.
  (?tyresym, tools/tyresymcheck.mjs) [old 92]
- REAL TYRES (12-23; a wheel off his car looked much smaller and plainer than the track's tyres;
  "contact size should match the drawn size"; "ice tyres and mud tyres should have more noticeable
  tread than race tyres"): every track tyre is 0.70 m across, drawn like a real wheel, and as solid
  as it looks (0.35 m); before, stacks were 0.95 m and a car's wheel 0.49 to 1.96 m with a fixed
  contact of 0.42. Stacks keep their places. A thrown wheel keeps exactly its size on the car, its
  rim and its tyre's brand strip. TREADS: slick smooth, road fine lines, wet grooves, mud big
  blocks, snow blocks with stud dots. A first try with 26 % more stacks cost about 0.5 ms a frame at
  a wall against 0.15 for the same places. (?realtyres, core/tyresize.ts, render/treadlook.ts)
  [old 93]
- SPUM PART-WORNS + THE STORY DAY (?storymoney, 12-22): SPUM buys your used sets of any brand and
  sells today's choice: 4 used sets from the whole range, wear 5 to 35 % and mostly low (a 15 %
  chance of 35 to 60 %), at the new price x tread left x 0.6. All 4 are shown, NO FIT where they do
  not suit the car; buying one fits it and the replaced set goes on the rack. ONE Story day clock
  (story/storyday.ts, the player's own local day) serves everything that refreshes daily. A bought
  set is not sold twice in a day. [old 369]
- OWNER 12-23 TYRES AND RIMS: track tyres are 0.70 m across with all their detail, contact size =
  drawn size, walls stay solid. A wheel coming off a car keeps EXACTLY its size on the car. The RIMS
  menu shows your rim on the tyre you have FITTED (one picture, no colour strip). Rims are looks
  only, no stats. Fewer tyres is fine if it costs performance, but keep stacks where they were
  (impacts, litter). [old 415]
- OWNER 12-25 EVENING, TYRES: no comparing tool, the clear stats are enough. The rack's tyre shadows
  match the cars'; the picked stack rises a little, its shadow parting from it, and spins after the
  flash. The TYRE SHOP is its own warehouse screen with every tyre sold in stacks by look, class and
  brand, with the stats: never shop tyres on your drive, that is misleading ("Warehouse looking
  good"). You may BUY tyres that do not fit the car picked, after a pop-up that advises you, but not
  tyres that fit none of your cars. [old 447]
- OWNER 12-25: DIRT AND MUD ARE TWO SURFACES; the tyre screens show both, as bars and as buttons.
  [old 461]
- OWNER 12-21 PITS AND FUEL FOR EVERY CAR: "I should be able to fuel and pit, but we only turn it on
  for long races, because there might be some budget endurance events". Pit stops and fuel are
  available to every class. Whether they are on should follow race LENGTH, not class. HIS FOLLOW-UP:
  no strict pit rules and no change of default now; when an event seems to need pit rules, SUGGEST
  it and ASK first; but EVERY CAR must WORK with pit stops. [old 475]
- EVERY CAR PITS CHECK (12-22, tools/pitcheck.mjs): all 274 roster rows and race versions enter,
  stop, refuel, fit tyres, repair and rejoin, player and AI. The ONE failure was a car longer than
  the 5 m box (the Skool Bus 10.9 m, Routemonster 8.4, Citarro 12.1, Envyro 400 10.5), which never
  opened the PIT STOP menu: fixed. A long vehicle also reserves the boxes it lies across (a bus one
  behind and one ahead, a lorry two behind). Fuel: only single-seaters, GT and prototypes have their
  own use; every other class takes 60 litres and 0.12 litres a km. The PIT STOP menu wraps in
  portrait. (?pitsall) [old 476]
- OWNER 12-25 EVENING, TRACK DAY PITS: fuel matters on track days; refuel, repair and so on by
  pitting, and fuel costs you money unless a sponsor helps. [old 445]
- THE COMPULSORY PIT STOP is compulsory whatever the weather (12-24). The wear clock runs at one
  pace however many cars there are. [old 466]
- AI TYRES (12-23, ?aityres): rivals fit tyres for the conditions from the same list and rules as
  the player's shop; how well they choose follows skill, with a random spread; their budget is (150
  + 1,100 x skill) x 0.75 to 1.25. Measured: 10 of 16 cars finish Ikeaflatpack in -15 C snow with
  studded tyres, against 1 of 16 on stock tyres. [old 511, 480-481]
- ALL tyres show their true brand colour, every stack and lying tyre (12-22). [old 481]
- OWNER 12-22 STORY TYRES: no trying in Story, buy them or don't. ONE shared rack of used sets,
  growing with the home. SPUM buys any brand. All of the rack shows at home ("it's funny"). Tyres
  carry SUBTLE BRANDING, in races too and on thrown-off tyres. OWNER RULE: if a change could affect
  other systems, check and ask first. [old 519]
- 12-19 TYRES ROUND 2 PASSED ("new tyres pass"): ten more tyres (mud, sand, studded, premium
  all-terrain, cheap brands), a RELIABILITY figure shown and priced, the grip value for wet loose
  ground, the plough only on sand. [old 535, 543]
- RACE TYRES IN THE GARAGE (12-19): a race car bought ready-built in Story could come with race
  tyres as part of the purchase; in the Test garage tyres never change except in the shop. [old 542]
- TYRES NEVER CHANGE unless picked in the TYRE SHOP (12-16): no series fits tyres by itself; an
  upgrade may make a tyre FIT, never fit it. [old 565]
- TYRE RANGE (12-16; "Tyres are okay. I like your ideas", "better range tyres should last slightly
  longer", "in story mode all tyres cost money; the free fun ones a low cost, like 30 quid"): prices
  in steps by tier, wear by tyre, five new brands (WANLEE, COOPA, HANKUK, YOKOHAMMER, MISHLIN), ten
  tyres. The owner left the top end to us ("whatever makes a good game"): the MISHLIN PILOT SPORTY
  is clearly the fastest ROAD tyre, dry and wet, and wears slowly; Tarmac Rally stays the rally
  pick; slicks are still faster on a circuit. The numbers are in ENGINE.md TYRE RANGE;
  tools/tyrerangecheck.mjs walks the table. [old 580, 577]
- TYRES NEVER CHANGE BY THEMSELVES (12-16; owner: "Tyres should never change unless selected through
  the tyre shop, but maybe upgrading can allow them to fit"): picking a build no longer fits its
  series tyre; the TYRES screen offers it for that car. The AI's builds still run the series tyre.
  Open: the offer goes by the car, not by its level (a stock road car is offered the series tyre
  too). [old 1578]
- TYRES ROUND 2 (12-19, ?tyres2; owner: "more tyres, more OFF-ROAD tyres, premium versions, cheap
  Asian brands, fill the gaps; reliability ... shown in stats; balanced on every surface", "Tyres
  ace fill those gaps ok"): ten tyres (Mud Claw M/T, Slop Hog, Bog-Boss, Dune Paddle, Beach Bum, Ice
  Claw, Frostbite, Trail Master+, Stage Gravel+, Scramble) and seven new parody brands (TOYOH,
  LINGLUNG, MAXXISS, FALKIN, WESTLEAK, NANKANK, KENDER). A RELIABILITY row: it multiplies every
  chance of a puncture, lower is tougher. Damp loose ground widens a tyre's strengths and faults.
  Slop Hog was trimmed (mud 1.40 to 1.30) because at 240 it beat the 380 Mud-Plugger. [old 1581]
- NO BUYING TYRES MID-CHAMPIONSHIP (owner 12-26: "You can't buy new tyres mid-championship. I like
  that."): between rounds you change among the tyres you own; no shop, no warehouse, no used tyres
  until it is over. [old 1610]
- TYRES IN RACE CAR CHAMPIONSHIPS (owner 12-26: "locked for the championship, and warning boxes tell
  you whatever you feel is best and creates good flow and easy, more fun gameplay. It doesn't have
  to be fully realistic"; "upgrading a car never changes its tires. You have to do that
  separately"): when the GT3 and touring car events are built, each takes its series' slicks,
  intermediates or wets only. A box at the start says so and fits a legal set you own in one tap, or
  offers the shop before the championship starts; tyres not allowed are greyed in the rack between
  rounds. Test mode stays free. [old 1611]

### AI

- OWNER 12-23 RESET AFTER OFF-ROAD: once you rejoin the road, the reset follows where you last were
  on the road; no long throwbacks. No cutting corners or big shortcuts, but going off by accident is
  not punished if there is no advantage, as in real racing. (?resetrejoin, passed) [old 374, 407]
- OWNER 12-23 SPEC LIMITS: ALL events can and should have a SPEC LIMIT or CLASS (close in spec,
  upgrades and 0-60; no silly-quick car against slow ones). An OPEN class is possible but rare,
  mostly for street races. SOLO HIGHWAY RUNS never really have a spec. STREET RACES declare one on
  the card: your car must fit and the rivals come from the same limit. [old 414]
- STABILITY: the stability half of traction control counts a tail-happy car as neutral (vehicle.ts
  stabilityControl). A race retry stays free. [old 466]
- FIELD LABELS (HOT SHOTS and so on) come from the real field, 10 to 20 kinds; check there is enough
  safe variation in the AI's settings (12-23). [old 406-407]
- PASSES of 12-23 and 12-24, for the record: caravan towing, one liquid system, real tyres, highway
  runs and street races ("seem good"), infinite countryside and biomes, the co-driver, the bush
  lane, the honest loading bar, the highway ladder in Story, traffic towing, the lorry trailer
  wiggle and traffic snap-back fixes, water trail and trailer spray. NO ITCH until these fixes were
  in. [old 407, 390, 400, 403, 406]
- OWNER 12-22 EVENING ANSWERS: long chained pace notes are read again nearer their later corners
  when you are slow. QUITTING an event is FREE. The sponsor board samples PASS: every track, and NO
  old-style board anywhere. [old 481]
- CARS HOME BEFORE YOUR START (12-22): option B, timed from measured conditions. STAGE TIMING as
  built (12-23, ?stagetiming): the driven time against the planned one: dry gravel 1.10, Col de
  Fromage's dry tarmac 1.39, wet 1.83, snow 3.0 on stock tyres and 2.1 on fitted ones; no row for
  mud or ice, because no stage starts so. With fitted tyres SNOW GROWS WITH START ORDER: x 0.9 for
  the first car to x 1.14 from the 10th, for the ice the earlier cars make. [old 479, 512]
- STAGE FIXES A + B (12-22): (A) a stage's late starter from the 9th place on never drove: it queued
  off the road and was put back facing backwards every 6 to 9 s (44 to 54 resets each). Now each is
  placed on your start spot at its own green. (B) The first pace note waits for the start line.
  [old 510]
- STAGE PUT-BACK AND FLAT TYRES (12-23): a stuck AI car is put back on the centre line, nose along
  the road, not half off the edge it left by (one was put back 76 times at the same place). A car
  still waiting for its start is held still; before, it pushed against a tyre wall and burst both
  front tyres 100 s before its green. [old 513]
- LINE VARIETY AND TYRE MARKS (12-19): no new rule for the live AI's lines. PRE-LAID MARKS follow
  where the existing drivers go, each driver holding ONE steady line, a few distinct parallel tracks
  (sharp arches looked like "random sporadic turning"). Only events where cars ran before you: rally
  stages, hill climbs, Dakar. Circuits do NOT start with rubber laid down unless he asks again.
  Marks are in place when the level appears. [old 536-538]
- DAKAR AI (12-20): they drove a straight line to the next gate with no variation or choice; his
  idea, since built and passed: an AI does not know where the next gate is until it passes the one
  before. [old 546, 505]
- DRIFT FIELD WAIT (about 13 s, 19 on a phone): LEAVE IT (12-19, 12-20): worked out after your run,
  no cost while driving, and realistic: you wait for the field. DRIFT AI IN NORMAL EVENTS: later,
  after drift is refined. [old 542-543, 546]
- GRIP PER AXLE (12-19): each axle reads its own two wheels' ground; a front-wheel-drive car had
  used the rear axle's ground. Medium or large versions only if he asks. [old 543, 541]
- F1 AT BRANDS being put back: left alone. F1 pace at Imola and Zandvoort was to be looked into
  (check: may be done). WRC stage pace: not now (12-22). [old 507]
- OWNER 12-20 AFTERNOON, AI BRAKING: "the AI should be more pushing for speed ... harder AIs brake a
  little later, not too much, by skill". Push moments YES ("an aggression choice sort of push"). A
  few more incidents are fine "as long as there's not loads and it's realistic, some is good". Tests
  are noisy; one bad run can be random. The Sillystone kink brake "seemed fine" on the phone. DAKAR:
  the AI reacts on the fly to rocks, dips and sand; crashes into what it cannot avoid are fine;
  paths and marks smooth, progressive and random, not straight spokes. [old 549]
- AI REALISM (12-13): an AI fix must not remove all contact; some crashes and going off are fine and
  realistic. Fix the unforced errors (jittery steering, a plan that does not match the car); keep
  mistakes that come from skill, and racing contact. [old 611]
- AI RACE EACH OTHER (12-15): an AI pulls out or lifts only for a car CLOSE ahead that is CLEARLY
  SLOWER; otherwise it races. No swerves on a straight for cars far ahead or not in its path.
  Cornering lines, weaving through traffic and dodging stopped cars stay. [old 593]
- OWNER 12-15, AI PACE TARGET: within 10 to 20 % of a good player's time, on off-road stages and on
  tarmac (his Mikra R1 did Croatian Crumble in 1:34.05, 37 s or about 40 % better than the best AI).
  The AI mostly loses it by running wide in corners. (Newer aim: the top ranks quicker than his best
  lap, TODO.md D, AI.) [old 607]
- PROJECTED TIMES AND DRAWS (12-15): every projected AI time comes from THAT DRIVER'S OWN run and
  SKILL: time so far divided by the share of the course covered. No shared cut-off time (7 cars on
  exactly 2:21.35 was the bug). One or two chance clashes to a tenth are fine. An EXACT tie is a
  draw: between AI a random pick decides; the PLAYER ranks above. [old 595, 607]
- UNFINISHED AI GET A PENALTY (12-15): a car that has not finished is projected AND given a penalty,
  so the projection never flatters it; the live position during a stage must be right. [old 600]
- ONE AI SYSTEM, DAKAR VARIETY (12-17): 20 AI should not all drive the same line; close and mostly
  overlapping is fine, but each picks its own within the open ground, by one rule from the ground's
  width, not per track. The laid tracks follow the same choices. [old 553]
- DRIFT AI LEARNS FROM THE OWNER (12-15): his drift runs are recorded and the AI TRACKS that profile
  with its own physics and controls (not a replay), with tolerance and style by skill. His MISTAKE
  runs (spins, running wide, a slide getting away) are kept too: they are the AI's patterns for how
  an error starts and is caught or not; weaker drivers make them more often. [old 596]
- DRIFT ROUND 6 BUILT (12-15; docs/specs/drift.md section 14): 16 of his runs at Ebisoo, 7 mistake
  patterns. Runs finished rose from about 54-66 % to 72-84 %, mean points from 2.5 / 4.4 / 5.8 / 7.7
  / 9.7 to 5.0 / 6.7 / 9.3 / 9.8 / 13.2 over the five levels; but the AI slides for about 10 % of
  the lap against his 25 to 43 %, and scores 3.9 for angle against his 6 to 12 of 25. A safer
  setting exists: OWNER TO CHOOSE how much finishing to trade for angle (check: may be settled).
  [old 597]
- THE HANDBRAKE IS AN ESSENTIAL AI TOOL (12-15): rally drivers and drifters use it for hairpins too
  tight for the car, to start a drift, and in short pulls to add angle or tighten the line; led by
  physics, timed by skill, in the one AI, never by track type. [old 598]
- THE AUTO BOX STAYS AS IT IS (12-15): it holds the gear in a slide on purpose, so one button
  controls a drift; never change the shift rules. The gear RATIOS are the real cars' and may be
  looked at later. No change to the tyre model for drift: the AI must drift as the player does, by
  the throttle. [old 599]
- DRIFT EVENTS (12-15): run like real ones, not by position: solo qualifying first, then tandem
  battles; the number of AI sets the competitors, only 1 or 2 cars on track. NO LAP COUNT in the
  setup. STREET DRIFT is allowed: a lower-power series (AE86, S2000 and so on). The AI KNOWS ITS
  DRIFT SCORE: once per bend it pushes when behind and plays safe when ahead. [old 594, 608, 606]
- NOTHING CHANGED THAT THE OWNER HAS NOT ASKED FOR (11-12: "don't change the ai let it run naturally
  let me test before changing anything I haven't asked for never do that always check"): a new level
  gets no AI tuning; measure what the AI does, report it, and ask before any fix. Car-to-car contact
  ignores height on jumps: left as it is until he has tested and asks. [old 779-783]
- ONE AI SYSTEM (owner 12-14): "one AI system ideally that doesn't change per track". The AI's
  driving rules depend on physics (speed, grip, slope), never on which level or category it is. No
  per-track AI gates. [old 1478]
- DRIFT EVENTS (12-15, docs/specs/drift.md): "drift as much as possible" is the EVENT's ask, never a
  rule for a level; the slide control is part of the one AI and reads only physics. Lessons: a held
  drift needs its speed to match the radius (side grip about 0.62 of the full); fit it on a pan and
  start a slide only near the slide's speed. On Windows the name OS is already taken in the
  environment: never read a dial from it. [old 1479]
- DRIFT EVENT: SOLO QUALIFYING (12-15, ?driftevent): every competitor has 2 solo runs, the best
  counts. Yours is driven, the AI's are simulated with the same car, ground and judge. No HUD
  banner. Measured then: 80 to 100 % of the AI's laps at Ebisoo ended in a spin, a wall or a stop,
  because it had been fitted without barriers. [old 1480]
- DRIFT HUD AND GUIDE (12-15): the lap box shows RUN n/2, the SCORE so far and your BEST (no lap
  time); the sheet is QUALIFYING with the POINTS big; a walkthrough of 8 cards explains goal,
  judging, start and hold, deductions and format. No new banner. [old 1572]
- TYRE CHOICE UNDER THE HOOD (12-23): "the AI fits tyres for the conditions ... from the same tyre
  list and rules the player's shop uses; accuracy follows skill and budget with a random spread":
  grip over the real surfaces, sampled every 40 m; each judged tyre has a mistake of up to 0.30 x (1
  - skill). [old 511]

### Traffic, police and towing

- TRAFFIC STYLE (ai/trafficStyle.ts): the MIX of the highway's traffic (vans, buses, quick cars,
  lorries) and its DRIVING (speed, gaps, lane changes, overtaking, signalling) are one small set of
  numbers. The default equals the old traffic exactly; a Story highway run or street race names its
  own preset. Road extras are properties of the version: litter at its top, town traffic at its top,
  cone tapers for ROADWORKS SEASON. The numbers are proposals. [old 371]
- TRAFFIC MODS (approved 12-22): two odd drivers. The DRIFTER weaves at most 1 m across its lane, 8
  s or more a swing, 8 km/h slower, and keeps 0.8 m from the edge and 2.6 m from a car alongside.
  The WOBBLER swings its speed by 10 %, slows by 15 % every 18 to 40 s and is three times slower to
  decide on a lane. Highway runs follow the game's clock: night versions at night. Test's highway
  setup has TRAFFIC MIX and TRAFFIC DRIVING buttons (?hwtraffic). [old 372]
- OWNER 12-22 TRAFFIC LIFE (?trafficlife; ai/trafficLife.ts HOURS and SEASONS): share of new cars
  drifting / wobbling: 00-03 6 % / 6 %; 03-05 3 / 2; 05-06 1.5 / 1; 06-09 0 / 1; 09-16 0 / 1.5;
  16-19 1 / 2.5; 19-22 3 / 4; 22-24 5 / 6. Lorries: 1.0 (00-05), 0.9 (05-09), 1.2 (09-16), 0.7
  (16-24). Vans: 0.8 (00-05 and 22-24), 1.3 (06-09), 1.2 (16-19), 0.9 (19-22), else 1.0. Winter:
  wobble x 1.5, cruise -4 km/h, gap x 1.15; summer: drift x 1.3, cruise +2; autumn commute: wobble x
  1.2. [old 472, 372]
- OWNER 12-23 TRAFFIC STYLES, DRUNK DRIVERS: buses fine, keep the amount. HESITANT fine, keep it LOW
  like real life. Call the drifters DRUNK DRIVERS, on a SCALE from slightly drunk to very drunk to
  falling asleep at the wheel, picked at random. FAIR: slight and very drunk drivers never crash on
  their own, but ASLEEP ones CAN: their drift ignores the fair limits until they wake. [old 409]
- DRUNK DRIVERS AS BUILT (tools/drunkcheck.mjs). SLIGHT: weaves 0.8 to 1.1 m over 7 to 10 s. VERY:
  1.5 to 2.0 m, 4 to 6 s, speed wanders 15 %, 15 km/h slower. ASLEEP: no weave, then every 15 to 40
  s a steady drift to one side for 3 to 5 s and a jerk back with a dab of brake; up to 4 m past the
  lanes, so a barrier or car in reach is really hit. Shares slight / very / asleep after his "few
  lane weavers, but people fully asleep" (12-24, ?drunk2): day 0.5 / 0.45 / 0.05, 22-02 0.4 / 0.5 /
  0.1, 02-05 0.35 / 0.53 / 0.12. The first build had 0.6 / 0.3 / 0.1. [old 410-411, 378, 409]
- OWNER 12-24 DRUNK DRIVERS: they may drift over the hard shoulder line and the lane lines. They are
  about from 2 pm onwards, more as it gets later, none from 6 am to 2 pm. Asleep ones do crash
  sometimes; the merely drunk rarely. He was to test them more: REMIND him. [old 464, 390, 400, 406]
- OWNER 12-24 STYLES DELIVER: every traffic style must deliver what its words promise: LOTS OF BUSES
  or LORRIES = lots on screen. (FOOTBALL FANS showed only 1 or 2 buses on his side: significantly
  more.) Each run and street race carries and SHOWS its traffic behaviour, fitting its flavour and
  time of day. [old 379, 390, 399]
- PROCESSIONS (idea, DISCUSS FIRST): a WEDDING (a lead car plus a train of cars in one colour, fast,
  changing lanes at random) and a FUNERAL (a hearse plus black cars, slow and steady); the followers
  behave like their leader. Mirror ideas like this across all modes so that behaviour matches the
  words. [old 379]
- OWNER 12-25 EMERGENCY SERVICES (to do; also in TODO.md E): on highway runs ambulances and fire
  engines appear at random. AMBULANCES are really quick and weave through the traffic. FIRE ENGINES
  are a bit slower and almost bully their way through. Traffic moves out of the way for any
  emergency vehicle; he wants faults in that system found and improvements suggested. [old 430]
- OWNER 12-25 MOVING OVER, FIXES AGREED (police and every emergency vehicle): (1) a car with no gap
  beside it SPEEDS UP or EASES OFF, whichever finds it a space sooner; driver types differ by
  aggression and incompetence (drunk and asleep ones react late or badly); (2) nearside cars with
  little or no hard shoulder slow and tuck in; (3) the distance they react at grows with the
  vehicle's speed; (4) oncoming cars on a two-way road slow and keep in. POLICE also go after DRUNK
  DRIVERS they see weaving and pull them over; only drunk traffic is judged by it, never the player.
  (?moveover) [old 458, 439]
- OWNER 12-24 POLICE: far fewer chases in the countryside (ai/policeMix.ts). IDEA for Story, plan
  with the owner first: a run or street race can carry its own higher police chance, tied to the
  later career; the early career keeps today's numbers. [old 465]
- OWNER 12-24 TRAFFIC BOTH WAYS: the other side of the road behaves as ours (?bothways), watching
  the cost. Garage cars look at how fast you are coming before pulling out. [old 468]
- OWNER 12-24 TRAFFIC CRASHES ARE FINE: natural crashes now and then are wanted, a pile-up off
  screen too; normal drivers and racers should still try to avoid them. Dodging off the road is fine
  if they mostly get back on, or crash. [old 469]
- OWNER 12-24 GARAGE SLIP ROAD: garages on a dual carriageway get a slip road out (?garageslip, look
  passed 12-24); the single lane's stay lay-bys. The reset words say ROAD on every road but the
  motorway. Stockholm keeps its few exits. [old 470, 466]
- TRAILERS (12-23/24): all six built and passed (small box, horse box, boat, flatbed with a car,
  livestock, tipper), and a car trailer that uses the CAR TRANSPORTER's system. Towing in the
  traffic is rare, behind vans, pickups and 4x4s. The horse box was approved with fixes (vents read
  as windows, a plain tilted side, unclear twin axle). His rule from it: ALWAYS check what is there
  first and reuse systems. [old 405, 400, 403]
- OWNER 12-24 CAMERA: one system for every car: the car and what it tows stand inside the free area
  of the screen (without the HUD and controls), centred sideways; tracks and highways differ only in
  how far it looks ahead. [old 401, 403]
- OWNER 12-22 TRAFFIC MODS (approved to build): traffic behaviours at random AT THE RIGHT TIMES on
  every highway-like level: drunk drivers late at night, more lorries by day (small shifts, not a
  new balance), by the hour and the SEASON. ROADWORKS: lane closures that just happen, well
  signposted; NEW SIGNS shown to the owner first. CARAVANS, small trailers and some MOTORHOMES.
  COACHES as SPONSORED buses for motorsport fans (not football fans). Skip lorries SKIPPED for now.
  [old 524]
- OWNER 12-22 TOWING (Test mode first, free to try; Story later): a TOWING section in UPGRADES: 1
  TOW BAR; 2 SMALL (0.5 to 0.75 t, no brakes: teardrop trailer, logs that can spill, bike or jet-ski
  trailer); 3 MEDIUM (1 to 1.5 t: open car trailer with a real roster car, small caravan, horse
  box); 4 LARGE (2 to 3.5 t, twin axle: enclosed race-car trailer, twin-axle caravan, a silver
  "bullet" camper, speedboat). ANY trailer fits ANY car: the game ADVISES when it is over the car's
  real limit but never stops you. REALISTIC handling: weight, braking, snaking, jack-knife, spills.
  The traffic uses the same trailer bodies, and the CARAVAN PROPS are the same caravans, parked; the
  home's static caravans are buildings and stay. [old 529]
- TOWING LIMITS (src/towlimits.ts, tools/towlimitscheck.mjs): every car has a limit for braked and
  unbraked trailers: 18 REAL with a source, 222 estimated (braked: a road car 0.85 x its weight, a
  4x4 or van 1.5 x, at most 3,500 kg; unbraked: the lesser of 750 kg and half its weight); 87 NOT
  APPROVED to tow (supercars, race cars, buses and so on). Advice only. [old 525]
- TOWING PHYSICS (?towing, physics/towbodies.ts, tools/towcheck.mjs): a body hangs on a ball behind
  the rear axle through the lorry trailers' own joint; axles, brakes and nose weight come from its
  row. First: a single-axle caravan of 900 kg with 6.5 % on the nose. [old 526]
- CAMERA: THE RIG AGAINST THE HUD (12-24, ?hudrig): the largest empty area between the HUD's pieces
  is where the car and trailer are fitted; on the highway centred sideways. (render/hudclear.ts)
  [old 527]
- LORRY TRAILER WIGGLE (12-23, ?rigease): a lorry carried by the traffic system had its trailer put
  straight behind its cab every step, so joining and leaving real physics snapped the angle (up to
  4.8 degrees measured, 8.5 possible). It now keeps its angle and eases to the right one over about
  1 s. [old 528]
- LORRIES DIAL (12-20, ?hwlorries=N; owner: "turn up the amount of lorries on highway levels, all of
  them ... go to 3, maybe 5"): N is the percentage of the vehicles ON SCREEN that are lorries, on
  every road. Before: 2.9 % on average (single lane 0.5). At 5 it gave 5.1 %, at 3 it gave 3.8 %,
  with no loss of speed and no more jams. [old 1584]
- TRAFFIC STYLE SHARES (?stylemix, 12-24): a traffic style that asks for a kind of vehicle (vans,
  lorries, buses, quick cars) deals it that share of the new vehicles; 0.35 each, proposals. Before,
  multiplying the bus's small weight by 30 gave only 12 %. [old 1607]
- OBJECTS ON SURFACES (12-20, ?loosesurf; owner 12-19 "yes, both parts"): loose objects slide by the
  ground under them (far on ice, a little farther in the wet, less on sand, gravel, grass and snow;
  a puddle drags) and by gravity along a slope. Numbers in ENGINE.md, LOOSE OBJECTS ON THE GROUND.
  [old 1588]
- HIS WORDS ON THE TRAILER (12-23): "the rear of the trailer seemed to wiggle / jump / glitch and
  then carry on normally". The cause: a lorry carried without physics had its trailer put straight
  behind the cab each step. [old 528]
- THE CARAVANS IN THE ALLEY and anywhere else are rebuilt as REAL CARAVANS, the same body that
  towing and the traffic use (12-22: "ready for the trailers and towing stuff"). The home's static
  caravans are buildings and stay. [old 529]

### Tracks and their order

- DRIFT TRACKS 4 AND 5 (12-26; docs/specs/drift.md section 17): KNOBHILL THE HILL (Knobhill's own
  road, judged from Duffus Dip to the Scotsman) and FUDJI DRIFT REVERSE (Fuji part-reversed, from
  the 300R to past Coca-Cola, with a hand-laid return road). OWNER 12-25: yes to both and more; NO
  ovals and nothing Naffcar-like or banked. AI runs finished of 48 at the lowest / middle / top
  level: Knobhill 7 / 5 / 12, Fudji 6 / 14 / 21, against Ebisoo 28 / 27 / 22 and Slidden 17 / 35 /
  30: real corners are hard for the AI; reported, not tuned. Not in a Story event then: the owner
  picks. (?hilldrift, ?fudjidrift) [old 420-421]
- LAGUNA SEKA BUILT (12-26, ?lagunaseca): half scale, 1,784.7 m a lap, anticlockwise, with its pit
  lane, 5 stands and 3 footbridges. The Corkscrew was deepened to the published 18 m over 450 feet
  (the height data gave 10). Seven gravel traps are JUDGED, not traced (4.0 to 5.2 m clear of the
  road); the map has none. GOLDEN GRASS (owner: yes): one zone of ripe-gold ground laid only here;
  the car drives on it as on short grass. [old 425-426]
- HAIRUNA PASS BUILT (12-26, ?harunapass): Mount Haruna's road, 1,609 m of it DOWNHILL at FULL size,
  the first six of its eight hairpins linked within 520 m, mean fall 5.4 %, 87 m in all. Width 6.5 m
  is an estimate. LESSON: holding the rise flat in hairpins left false crests here, so that is off.
  Barriers outside every bend, a yellow centre line (owner: a good sign of danger) that only this
  level has. [old 427, 424]
- OWNER 12-25 LIST ORDER: tracks in sections, small, local and gentle at the top, big, foreign and
  extreme at the bottom (Slidden Hill first and L.A. Lively last in rallycross; local hill climbs
  first, Spikes Peak last; circuits short to long; rally local, Dakar, WRC); cars in order too.
  Display only (menu/listorder.ts). A NEW TRACK gets its place there. [old 428]
- OWNER 12-23 EDGELESS PASSED + COUNTRYSIDE BY BIOME: the land round each level must match it and
  progress SEAMLESSLY outward into the green fields, to give the illusion that you really travel
  between levels. DRY: Monaco, Bathurst, Corsica, Croatia, Mexico, Condor, Safari, Sardinia,
  Acropolis. DESERT: Dakar, Sahara and wadi stages, Yas Marina. MOUNTAIN: alpine stages, Spikes
  Peak. SNOW: Turini, snow stages. GREEN: the UK and Daytona, Nitrous Nook, X Games, Lalively, Fafe,
  Whanganui, Estonia, Japan. His first look: the blend was too quick, and no bushes in the desert.
  [old 413]
- OWNER 12-24 OVERLAPS: track dressing standing in other dressing is nudged subtly so both fit, or
  one goes; find them, no need to ask (tools/overlapcheck.mjs). ONE-TIME: the places are baked into
  world/spacedout.ts by tools/spaceoutbake.mjs, never worked out at load; run it again after any
  change of dressing. [old 467]
- THE START GANTRY shows the true lap (12-24). [old 466]
- EVENTS THAT ARE LOCKED (12-21): the bigger rallycross championships by rep, small events open.
  SEASONAL MAJORS are NOT tied to their real month (too restrictive); the big events (Monte Carlo
  and Turini, Spikes Peak, Le Mans) are locked by rep or by INVITATION. [old 477]
- OWNER 12-22 OPEN LEVEL EDGES ("everything should use the new level edges"): the old box round
  every level (kerb, 42 m of gravel, fence) is replaced by generated countryside that is REAL
  ground: fields drive as their surface, lanes as tarmac, hedges and trees work as always. 250 m
  past the level's edge the normal reset puts you back. The tracks' own Armco, walls and traps stay.
  Fields more realistic and mixed (sizes, angles, woods, mostly greens). It must not cost memory.
  The default for every level, old and new. (?openedge, passed 12-23; world/openedge.ts,
  countryground.ts, countrykeep.ts) [old 490, 413]
- OWNER 12-22 EDGELESS: EVERY level, the lab, bowling alley, rough patch, crash bench and the Story
  home too, so any level can be used for the Story fly. The check found no circuit or stage that
  needs a wall of its own (0 fence contacts on 38 levels). Blighty RX keeps its lanes outside the
  floor (the real circuit's unused parts). [old 489]
- OWNER 12-21/22 TEST GROUNDS: the SURFACE BOWLING ALLEY has a lane for ALL surfaces and all
  COLLIDABLE items ("I didn't mean props - all COLLIDABLE items we have, like cones"), at the
  ORIGINAL lane spacing, with the SALT LAKE surface and OIL, FUEL and MILK as real liquids; a
  coverage check so that new ones need a lane. THE ROUGH PATCH is larger and more extreme, with
  SIGNS for each hill height and dip depth and every type of mud, grass and so on. Each lane must
  hold what its sign says (BOOT, WISHBONE and BONNET lanes once showed brown squares). LESSON for
  the foreman: it was merged without opening the worker's pictures; always look before merging.
  [old 491-492, 531]
- OLD SCRAP CARS in the alley and tyre stacks between the car and the house: APPROVED (12-22). Old
  boards are gone; he reports any more he sees. [old 479]
- TRACK ART RULES (12-16): NO cars or vehicles in any track picture. ONE picture per track: its
  layouts, the stages of one rally and Turini 1 and 2 share one; two different tracks never share.
  All Wembley tracks use the Old Wobbly oval picture. MONACO's picture lost its yachts too (boats
  count as vehicles in the pictures); in the LEVEL Monaco keeps its yachts, they are scenery there.
  Checked by tools/thumbcheck.mjs. [old 575, 574, 590]
- LEVEL THUMBNAILS (12-15/16, passed: "pass, do them all"): pixel-art pictures in our style, simple,
  memorable, the vibe of the place, not exact; samples shown first. Under the picture, right of the
  name and length, stands a TINY LINE OF THE TRACK'S SHAPE. A new picture is one scene file in
  tools/thumbart/scenes, then tools/thumbart/build.mjs (run it again after a merge). [old 585-587,
  578, 583]
- HIGHWAYS ARE TRACKS (12-16): every scenery with every road type is a track in the menu and its
  count, 15 today. The highway cards were approved: draw all, remove the code-painted ones.
  [old 581, 577, 549, 582]
- CREST SIGNS (12-16): 0.6 of a chevron's size, ONE EITHER SIDE of the road as in real life.
  [old 582-583]
- PRE-STORY SHAKE-DOWN (12-13): measure Acropolis and Spikes Peak for steepness and snow; a lorry
  never collides with its own hitched trailer, and a trailer that comes off is another object; EVERY
  loose object follows the weight rule; an unfinished car's joker and finish time are estimated from
  its skill and position; AI driver names on the results; the player's name in Settings with a
  thorough filter for swearing, slurs and leetspeak; STORY asks for its own name at the start; the
  studio name in the credits LATER, before publishing: REMIND him then. Overnight work may include
  crash, part and liquid sounds in the phone report and housekeeping; doubts go to the owner in the
  morning. (check: most done) [old 612]
- OUTER TYRE WALLS (Grass Track, Stock Car): a fast car pushing through them is fine (10-25); they
  stay single rows of loose tyres. [old 729-730]
- CIRCUITS ARE VENUES, with THE SEALED EDGE (11-07): every level with a real counterpart stands at
  1/2 of its real length ("1/2 size ... about the right time for a lap"; 3/4 was tried: too big)
  with the 13 m road, built like the real place, its roads, boundary, grandstands, pits and
  paddocks, from OpenStreetMap checked against other sources ("use the internet and check multiple
  places"). One venue per circuit: a layout is the list of road pieces it races, and all layouts
  share the scenery. Credit what is used (OpenStreetMap and traced Wikimedia maps require it;
  menu/credits.ts). A venue is SEALED as a real circuit is ("the only way on n off circuits should
  be pits / access lanes", "not random gaps in barriers"): unbroken Armco with smooth flared ends,
  tyres only in front of it behind traps, a catch fence (weaker than Armco) where spectators are,
  NEVER the black wire fence; bridges and tunnels as the real ones, roads joined up; keep the game's
  art style. [old 796-806]
- A VENUE IS AS REAL AS IT CAN BE (11-08, on Castle Kum): its edge follows the real circuit's ("keep
  it like the real track where possible"): Armco where the real one has guard rail, the real tyre
  walls, a catch fence where spectators are; and nothing the real place does not have ("keep them
  out if they're not there"). Brands was built to an earlier default. [old 814-819]
- A VENUE'S HAND FINISH (11-07: "maybe if needs hand finish to get clean road connections"): where
  the map's joints cannot be made clean by rule, the venue's "finish" moves a building off a road,
  cuts a road back, drops one or lays one by hand. Fix rule bugs at the root first; the finish is
  only for what is particular to the place. tools/venueplan.mjs draws the built venue on a metre
  grid to read the joints off. [old 820-826]
- BRIDGES AND TUNNELS ARE DRIVABLE LEVELS (passed 11-08): a car changes level only through an END.
  On one it meets only its walls, its deck and the cars on it. A tunnel car is seen only in the open
  cuts ("if it's hidden it's hidden", no faint car). A bridge rises by 2.5 % of its length, a tunnel
  dips; gentle enough not to fly up to 90 km/h. A crossing has its OWN GROUND with the same rules as
  any other ("it should work like any other surface"). Smoke goes under what is overhead.
  tools/crossingcheck.mjs drives each one both ways. [old 832-844]
- ALL LEVELS RUN ON GAME TIME (11-12: "all levels run on game time / tests forced time weather"): no
  level fixes its own time or weather; only TEST MODE forces them. A new level must read by day and
  at night. (Turini's "night by default" of 12-06 is the exception noted in its entry.)
  [old 784-786]
- THE RACE OF CHAMPIONS STADIUMS ARE ENOUGH (11-12): Wobbly, Stade de Prance, The Bird's Mess;
  another only if the track is really special. [old 787-788]
- "Straight Outta Swindon" is a reserved name for a future highway level. [old 845-846]
- CIRCUITS AND LAID RUBBER: the idea of "circuits rubbering in" is off unless the owner asks again
  (12-19). [old 537]

### Surfaces, water and ground

- THE FORD SOUND (passed 12-08; "sounds probably B4"): played live from pieces, not as one file. The
  ford's bed sound swells from 0.75 to 1.25 of its level over the first 1.5 s in the water and
  settles by 3 s. The wheels' entry splashes. After 0.15 s with two wheels in, a splash of the
  puddle recordings (6 to 10 % lower, 4 to 8 dB under the entry, scaled by speed and wheels) every
  0.5 s, give or take 25 %. An exit splash (3 dB down) as the last wheel leaves a ford waded for at
  least 0.4 s. A wheel that leaves the water still counts as in for 0.25 s, because a tyre wipes the
  water it rolls through and the wheel's state flickers. (render/watersound.ts, audiowaterbed.ts;
  tools/watersoundcheck.mjs) [old 66]
- WATER SPLASH (passed 12-08): ripple rings, droplets to the side and a bow wave for each wheel in
  standing liquid, by speed; slow gives the bow wave only. Colour comes from the ground under the
  water, oil is dark, over ice there is no splash. RIPPLES STAY ON THE WATER AND NOTHING POPS (his
  report: ripples outside the water, trails that vanish or pop): a ring is made only if its whole
  final size lies on the same liquid, else it is made smaller or not at all; every water puff fades
  smoothly to nothing, and one that loses its liquid fades out. His sound picks: A puddle-1 and -2
  for entering at speed (12 dB down at the slowest), C crawl-5 as the loop under 7 m/s for your car.
  Fuel and milk splash like oil in their own colours. (render/watersplash.ts, fxroom.ts) [old 67]
- SMOKE FADE (passed 12-08): a puff's last 0.25 s fade to nothing, and when the pool of puffs is
  full the faintest one fades out over 0.2 s. The goal is 0 pops (tools/puffcount.mjs). [old 68]
- BOW WAVE (12-09, under test; the owner: keep the spray, only a thin ripple in front, carry on when
  stopping): ONE thin ripple just ahead of the nose while the front wheels are in standing liquid.
  It has its own speed of 1.2 m/s: above that the car carries it; when the car brakes or stops it
  lets go, travels ahead, widens 2.2 times and fades over 1 s, only where there is still liquid. Its
  start is held to the car's real nose; the old fixed 0.9 m past the front axle started anywhere
  from 0.56 m ahead of the nose to 2.09 m inside the body over the 178 cars. (?bowwave,
  render/bowwave.ts) (check: may be done) [old 69]
- BARE TREES (passed 12-08): leafy trees go bare in WINTER only; firs and scrub keep their leaves,
  so a winter stage shows bare and green trees together on purpose. A bare tree is a trunk with
  forking limbs, and its shadow is only its trunk and branches (?treeshadow, 12-06). No tree is
  stripped by a crash. (render/trees.ts isBare) [old 65, 140]
- CONES AT THE KERB EDGE (owner 12-15, Bowling Alley: "cones are getting caught on the edge of
  curbs"): the loose objects' limit used to be the floor's edge, where the floor's kerb also ends,
  so every cone flung there at 10 m/s or more stopped exactly on the kerb: 36 of 60 knocks in the
  Alley, 108 of 180 over four levels. Now the limit is the run-off fence, as for cars (42 m past the
  floor, with a bounce of 0.35): 0 of 180. A circuit's own corner kerbs never stopped a cone.
  (?conekerb, obstacles.ts fenceClamp) [old 18]
- OWNER 12-23 WATER SHEEN: the "jump" of the alley's water on zoom is how pixel art shows a very
  shallow line; he chose the STEEPER sheen of 45 degrees (?steepsheen, passed that night: "good, not
  popping"). [old 375, 404]
- OWNER 12-23 LIQUID LOOK: keep the one-liquid behaviour, but the LOOK is squares and little
  squares, no round pools. Squares stay 0.5 m (0.75 m only if ever needed for speed). One wipe rule
  for all; every liquid shows a tyre track from the first pass; SPREAD: OIL and MILK high, FUEL low,
  WATER lowest but still noticeable. [old 417, 406, 404, 407]
- LIQUIDS ONE SYSTEM (?oneliquid, world/liquids.ts; owner 12-22: water, milk, fuel and oil share ONE
  behaviour; only colours and rates are their own). WIPE: a tyre thins each square on the FIRST
  pass, half the liquid and half its grip effect, then clears it by chance: water about 2.7 passes
  cold, 2 hot, 1 on rain tyres; oil, fuel and milk about 15.5. SPREAD: a wheel that rolled over a
  full square carries it on, for about 5.9 m (oil), 4.2 (milk), 1.9 (fuel), 1.1 (water). DRYING by
  track heat: water 1, milk 1, fuel 3, oil 0.1; none in rain, which thins spills over about 10
  minutes. On soft ground oil, fuel and milk soak in as a stain; water churns to mud. Drawn as
  little squares, 9 to a half-metre cell. Round pools were built and he turned them down on the
  phone (12-23); they cost the same (0.2 to 0.33 ms a frame). [old 479-480]
- OWNER 12-22 SURFACES: "we should only ever have different surfaces if they look and behave
  different". SALT CRUST: whiter and saltier, a little harder to wear, wears more to DIRT. SALT
  LAKE: the cracked-mud look, a little more likely to wear to MUD but also to dirt or gravel. WATER:
  only ever ONE water, and it is a TOP LAYER, not a ground: "wet tarmac and water are not the same
  thing. Tarmac is tarmac, water sits on top". [old 517]
- OWNER 12-22 ONE SURFACE-DRAWING SYSTEM: any surface drawn differently for no reason is brought
  into ONE cohesive drawing system. Which surface lies above which stays as it is; check everything
  first; play and picture stay the same, proved by comparing pictures. Found first: the ground field
  in Dakar painted only the texture marks with no base colour. (?fieldbase: he wants it ONLY for
  salt; Dakar's sand, gravel, dirt and mud keep their look.) [old 482, 481]
- FLUIDS COOL TYRES (12-22): oil, fuel and milk too, each at its own rate. [old 531]
- OWNER 12-20 ON LOOSE OBJECTS (passed, the default): "object sliding on surfaces seems fine"; ice
  fine (a cone at 25 m/s slides 544 m); wet tarmac farther is right ("that's how our surfaces
  work"); do not change how any surface works. Loose objects read the ground's grip, water and
  slope. Every object is FIXED UNTIL FIRST HIT, so no ground needs levelling. [old 547, 543]
- DAKAR MUD PATCHES that popped on zoom: he thinks it is solved, closed 12-20. [old 545-546]
- TYRE TRACKS AS ONE GLOBAL SYSTEM (12-16, agreed; ?tracks; ENGINE.md "TYRE TRACKS AS ONE SYSTEM"):
  every car's tracks are kept as lines on the map, drawn when their part of the world is in view and
  faded oldest first; the cars already through a stage are laid at the start. RUTS AND EVERY TERRAIN
  CHANGE FROM TYRES apply for every car, laid or live ("ruts should act the same"). His later words
  (12-17): marks may stay visible LONGER than the real fade if it is cheap; Dakar's salt wear is
  fine; the longer marks look right. [old 562, 560, 553]
- TYRE TRACKS, measured (12-17): the cause of missing tracks far ahead was the mark layer's limit of
  302 m round the player. The store costs 19 bytes a point, one point a metre, 48 MB at most; a
  30-car field through a 6.3 km Dakar stage is about 14 MB. The road ahead went from 0 to 0.8 marked
  to 0.94 to 1.0. Rubber on tarmac now fades from 270 to 450 s, ruts in loose ground from 720 to
  1,200 s; every car's tracks are visible at the start. [old 561, 563-564]
- SPECKLED GROUND "POPPING" and DAKAR MUD ON ZOOM were looked for (12-16, 12-20) and NOT reproduced:
  speckle is fixed to the world. The one thing that can pop is a ground tile that is not painted
  yet, or a zoom jump inside one frame. [old 588, 552]
- SNOW AT THE ROAD EDGE (?snowedge, owner 12-06): the lighter band, 0.8 m wide, strength 0.6, only
  on road surfaces (a bridge or tunnel deck too); snow roads, mud and off-road have none. The faint
  dotted line under full snow is the ground's own paint showing through. [old 1567]

### Test Centre and lessons

- TEST CENTRE MISSIONS 1-2 + THE MISSION ENGINE (12-15): a mission is DATA (start, goal, rules, hint
  cards and the paint that shows the goal). One engine reads the game's own numbers and ends on the
  first rule broken or on the goal. The end sheet is the normal results screen; NO new on-screen
  banner: the stop box is painted on the road and hints are the first-time walkthrough cards.
  DRIVING TESTS HAVE NO TIME LIMIT (owner): time is only shown. MEASURED: mission 1 passes in 13 s,
  mission 2 passes a clean lap in 138 s with learner traffic; a hit, RESET, a knocked cone, rolling
  past the box, speeding, grass or a solid each fail with their own reason. A brush that changes the
  speed by less than 0.12 m/s is not a contact. (docs/specs/test-centre.md; ENGINE.md "THE MISSION
  ENGINE") [old 73]
- LEARNER TRAFFIC, ROAMING (12-15/16; docs/specs/tctraffic.md): the Test Centre has TRAFFIC, not
  rivals; the number of rivals does nothing there. The owner's rule: cars roam the whole site at
  random, park, switch the engine off and wait; any parked car wakes; when one parks another wakes;
  never a loop or a race. Built on the level's own roads, with goals on the least driven road and
  turning heads at dead ends. Measured over 600 s, twice: 35 and 40 of 43 roads used (83 and 92 % of
  the length), 4 to 7 cars moving at once, 0 stuck, 0 contacts, no frame cost (59.3 against 59.9 a
  second). [old 74]
- BUSY TEST CENTRE AND SITE MINIMAP (passed 12-16; "even with traffic turned up full, not a lot ...
  also the minimap is not showing the Test Centre roads properly"): above the slider's middle the
  traffic grows to 10 to 12 cars moving at 100 %, with 120 extra parked cars from the first second
  (217 of 354 bays, 61 %). The roads hold 12 to 14 moving cars; above that they jam (15 to 40 cars
  put back a run). The minimap there draws the site's roads and the learner cars as dots. [old 75]
- LEARNER RULES OF THE ROAD (passed 12-16; "add right of way to the junctions", "20 to 30 cars on
  the level"): outer lane on roundabouts, give way when entering; a road that ends at a junction
  gives way; a right turn gives way to oncoming cars (a gap from 2 s before to 2.2 s after); first
  come first served when two wait for each other, 25 s at most. Measured: 20 moving is clean (0 to 1
  cars standing over 60 s, 5 to 10 put back, against 4 to 8 and 30 to 45 without the rules); 25 and
  30 still jam at times (Oak Close, the west roundabout, lot entrances). The player sees only 1.3 /
  2.3 / 2.5 / 3.2 cars within 100 m at 15 / 20 / 25 / 30 moving. The top of the slider is 20 to 30;
  the foreman decides the number. [old 76]
- TEST CENTRE FIX 2 (12-14), PARKED CARS are REAL traffic cars: handbrake on, asleep until touched.
  Hit at 30 km/h one moves 5.43 m and both bills are 305, the same as a plain car with its handbrake
  on; with the footbrake held it moves 2.22 m, so the handbrake is not a full brake, as asked. At 60
  km/h the bills are about 1,105. The reported LORRY HANG was not a hang (57 frames a second); a
  test tool that moves the lorry's cab without its trailer drags the trailer at 240 to 2,600 km/h.
  Signs: chevron board across the way in, arrows to the driver's left; double dashed give-way across
  the approach lane only. [old 77]
- TEST CENTRE, STEPS 1+2 (12-14; docs/specs/test-centre.md section 8): 600 x 450 m, a ring road of
  1,401 m, tightest bend 12.8 m, 8 roundabouts, 354 bays (212 nose in, 56 reverse, 86 parallel). The
  hill is 8 % at the painted box, 2.3 m high. Roundabouts on the ring have a radius of 14 m: at 18 m
  the racing line cut the island and the AI ran 6 to 8 m off at 85 km/h. The 171 painted dashes cost
  about 4 ms a frame on a slow phone, because every mark is drawn every frame; skipping those off
  the screen would remove it (not done: shared code). [old 78]
- STAGE NAMES approved 12-14 ("make them up with our naming rule"): Fafe Flyover (Portugal, Fafe),
  Panzer Pancake (Germany, Panzerplatte; a slab road is flat), El Condor-Blimey (Argentina, El
  Condor), Whaanga Wipeout (New Zealand, Whaanga Coast), Corsican Corkscrew (France, Corsica),
  Guanajuato Guacamole (Mexico), Cedar Sayonara (Japan), Croatian Crumble (Croatia), Estonian
  Lift-Off (Estonia). "Ouninpoohja" and its cut to 4 km were approved on 12-07; the Turini cut and
  name were to wait for more testing by the owner. [old 79, 82, 84, 86, 88, 64]
- OWNER 12-21 TEST CENTRE FEEDBACK: lessons 1 to 4 mostly okay. LESSON 2 must tell you to INDICATE
  at the first roundabout. The TEACHER and EXAMINER BOXES go away after a fair reading time. LESSON
  4: no drive to car park B (it led to a dead end); STAY IN CAR PARK A: nose in to a bay, pull out,
  then reverse in. The teacher or examiner tells you to put your LIGHTS ON when a lesson is at
  night. [old 473]
- OLD TEST CENTRE QUESTIONS ARE CLOSED (12-21): turn-round, parking tolerance and so on; the Test
  Centre is done as it is. [old 477]
- OWNER 12-21 (STORY / TEST CENTRE): passing the driving test grants the licence. A passed mission
  is TICKED and BLUE in the list (not orange), can be done again, and the test shows LICENCE HELD.
  INDICATORS cancel themselves as a real car's do: only when the wheel unwinds after a turn that
  way; no special rule for roundabouts. [old 506]
- INDICATORS IN THE TEST (12-21): still wanted (no signal = a minor) but SOFTER: a wrong signal is
  advice only, signal faults never fail the test on their own, judged fairly over the approach.
  [old 505]
- OWNER 12-20, THE TEST CENTRE NEEDED REFINING: roads that do not make sense (strange roundabouts);
  unclear which road the instructor means at pull-away; start the player ON a road, AT a junction or
  PARKED in a bay; sounds pause when the game pauses for instructions; the wrong-way and signal and
  speed reminders are liked. ZEBRA: hidden limits are unfair (a pass at 13 mph was a minor for a
  hidden 20 km/h limit): judge as a real examiner (give way to anyone waiting or crossing) and show
  any limit clearly. [old 546]
- MISSIONS GET PROGRESSIVELY HARDER (12-16): 1 pull away and stop, 2 the lap, 3 the CONE SLALOM
  (cones only, no painted line; weave through, then STOP IN A BOX, no reverse), 4 PARKING, 5 THE
  FULL TEST (1.4 km: pull away, the zebra, the centre roundabout, the hill start, the east
  roundabout, a parallel park, back to the office box). [old 579, 603]
- TEST CENTRE LENIENCY (12-15): judged like a real test. The 30 mph limit fails only OVER 35 mph for
  more than 1 s; 30 to 35 is a minor on the end sheet. FAILS: a hit on another car or anything solid
  (a speed change of 5 km/h or more), a cone toppled, RESET, off the road over 2 s, a botched park.
  Lighter touches, a brushed cone, a crooked park, a nose just over the line are minors. Five minors
  fail the test. [old 602-603]
- ANY CONTACT WITH ANOTHER CAR IS YOUR FAULT AND FAILS (12-16, end of day). This replaced the same
  week's reading that a learner who hits you is not your fault; all of that code was deleted. (On
  the ARDS test only contact with YOUR car counts.) [old 565-566, 574, 605]
- THE TEST, MADE REAL (12-16): (1) THE EXAMINER speaks through the walkthrough's box, a few seconds
  before each junction: "AT THE ROUNDABOUT, TAKE THE 2ND EXIT", "TURN LEFT AT THE END", and at the
  start "follow the road ahead and keep left unless I tell you otherwise". (2) REAL UK ROAD PAINT:
  lane arrows, give-way lines, keep-left bollards; no floating arrows. (3) THE BLUE BOARDS are gone.
  (4) KEEPING LEFT IS TESTED: the car's middle over the centre line for over 1 s = a minor; wholly
  on the wrong side for over 3 s, or the wrong way round a roundabout for 1.5 s = a fail. Mission
  2's card teaches it. (5) THE AI FOLLOWS THE SAME RULES. [old 571, 604]
- TEST CENTRE ROUND 3 (12-20): no hidden limits: no speed is set at the zebra or roundabouts, and
  the zebra is not judged, because there are no walkers. The only limit is 30 mph, on white signs
  and said by the examiner first. Cards that stop the game silence the sound too. Mission 1 starts
  in a bay, mission 5 at the kerb facing the T. After each stop: hold still, then "move off when
  ready". [old 550, 549]
- TEST CENTRE SETUP (12-16): NEVER an AI option there, only a TRAFFIC slider (OFF to 100 %). The
  MINIMAP shows the site's roads. Car parks must NOT fill every space (61 % at full is fine). The
  Test Centre is on the track select for everyone. ("the more traffic is better": passed; 12-17:
  "it's fine", no extra traffic near the player; road fixes for 25 to 30 cars are optional.)
  [old 582-583, 574-576, 568, 559, 590]
- TEST CENTRE TRAFFIC (12-15, his words again): cars roam the WHOLE site at random, park anywhere,
  engine off, wait a random time; any parked car can wake; one parks, another wakes after a while;
  never a loop or a race. [old 584]
- TEST CENTRE TRAFFIC, passed 12-16 (?tcbusy, ?tcrules, now the default): 20 to 30 moving cars at
  full traffic; measured mean 20, no car stuck over 60 s, no contact with the player that matters.
  [old 1576]
- THE EXAMINER'S ROUTE, SIGNALS AND REMINDERS (owner's phone test 12-19, ?tcexaminer;
  docs/specs/test-centre.md): the first gate stands on the service road (a car round the turning
  circle never crossed it and the run hung); line 2 is TAKE THE FIRST ROAD ON THE RIGHT. Off the way
  for 2.5 s you hear THAT IS NOT THE WAY I ASKED, TURN ROUND AND GO BACK (no fault). 13 manoeuvres
  are judged for signalling, 12 m before the turn: a minor fault each. Reminders: REMEMBER TO SIGNAL
  once per manoeuvre, WATCH YOUR SPEED once per spell. Never signalling = fail at the 5th manoeuvre.
  [old 1582]
- THE CONTACT RULE'S HISTORY (12-16): his rule is "hitting another car or anything solid fails". The
  foreman read it as "only YOUR hit counts" and built a "not your fault" note for a learner who hits
  you; the owner DROPPED it the same day: any contact with another car is your fault. That code is
  deleted. [old 605]
- THE KEEPING-LEFT RULE is not judged at junctions, under 1.5 m/s, when reversing, on one-way roads,
  or while passing a parked or standing car (up to 8 s). [old 604]
- ADVISORIES, NOT FAILS: 30 to 35 mph, a lighter touch, a brushed cone, a crooked or on-the-line
  park, the nose just over the stop line. A HIT is a speed change of 5 km/h or more. [old 602]

### Co-driver and voices

- OWNER 12-21 CO-DRIVER (rally pace notes, voice only): realistic pace notes read on rally stages
  before each corner comes, made by one rule from each stage's own data, as ready-made clips in a
  British voice whose licence allows a published game. NO dashboard button and NOTHING on screen
  ("crowded enough"): only a CO-DRIVER section in SETTINGS and in the race's PAUSE menu, mute and
  EARLY / NORMAL / LATE, remembered between events. DAKAR has no pace notes; at first "maybe" casual
  lines, since built. [old 349]
- PASS 12-21 CO-DRIVER (owner: "Co driver pass"): the default on stages with notes, first Sweaty
  Lamb, then all 26 rally stages but Dakar (536 calls, docs/specs/pacenotes-*.txt). The finish call
  links to nothing; tyre walls at the start, run-up and finish are not a chicane. The clips are
  small mp3s, 3.3 MB for all (plain sound files would be about 27 MB). A stage made from its set
  seed has notes; another seed has none. Voice tool: tools/pacevoice (download the voice
  "en_GB-vctk-medium" from the piper-voices collection). [old 359-360]
- OWNER 12-21 CO-DRIVER VOICE: vctk-p243 ("243 voice is good"; Piper, CC BY 4.0: credit it).
  [old 500]
- OWNER 12-23 CO-DRIVER, DIRECTIONS FIRST: every corner has a call and is called. DIRECTIONS ALWAYS
  TAKE PRIORITY over crash comments and are finished. After a RESET, calls for corners not yet
  passed are said again. A RESET line, all 8 approved: like magic, good as new, brand new, as if
  nothing happened, who needs a mechanic honestly, back in one piece, insurance need never know,
  nothing to see here. KINK CALLS: ADD them (bends from 10 degrees instead of 14). [old 373]
- OWNER 12-23 CO-DRIVER LINES APPROVED: all the new co-driver lines, the funnier extra voices and
  the dot check pass. [old 412]
- OWNER 12-25 EVENING, VOICE VOLUMES: the co-driver, teacher and examiner volumes stand with the
  other volumes on the SOUND screen of the pause menu. [old 450]
- OWNER 12-22 CO-DRIVER REACTIONS: the Dakar co-driver is "mostly alright"; now and then a complaint
  (sand in his eyes), and CRASH REACTIONS for both co-drivers: starting to tip "whoa, whoa, whoa", a
  full roll "oh god", "that hurt", the wreck "that's toast" / "we're out of the race" (KEEP that
  one; a tip line cut short by the roll line is fine). The old "taking damage" line stays for LIGHT
  damage. The first call is read as you cross the start line, never dropped for being close.
  [old 509, 479, 496]
- CO-DRIVER REACTIONS as built (?codriverreact, game/codriverreact.ts): five ideas: TIP, ROLL, HIT
  (at least £300 on the bill, about a 30 km/h head-on), WRECKED, COMPLAINT (first after 75 s, then
  every 150 s, at most 3 a run, only when quiet). WRECKED beats ROLL beats HIT beats TIP; light
  damage is £150 to £300. Waits in seconds: wrecked 20, roll 12, hit 10, tip 12. VOLUME ("only about
  30 %"): a slider, 50 % as before, 100 % +6 dB, 75 % at first. [old 514]
- CO-DRIVER FIRST as built (?codriverfirst): a due call goes before a waiting reaction and is never
  cut by one; a stale reaction is dropped; after a RESET the line is said first unless the corner is
  under 2.65 s away. (tools/codriverfirstcheck.mjs) [old 515]
- PACE NOTES FROM 10 DEGREES (12-23): 536 to 549 calls, 684 part clips. To make them again:
  tools/pacenotes.mjs per stage, then tools/pacevoice-render.py --clips, which keeps every clip
  whose words did not change. LONG CALLS (?ailongcall): parts more than 8 s ahead are read later as
  calls of their own. [old 516, 513]
- LESSON, THE VOICE TOOL: Piper adds a stray sound at the start of a phrase that ends in a full
  stop, so the stop is removed, and clips are cut at the first real sound (the start fell from 0.179
  s to 0.038 s on average). It never says the same words the same way twice, so render only what
  changed. [old 514-516]
- LESSON 12-23 (measuring the start): test browsers load every source file by itself (1,092 files,
  35 MB); a phone loads ONE bundle (about 1.6 MB). Measure the player's start on the bundle, never
  on the separate files. [old 478]
- CASUAL LINES FOR DAKAR (his examples of 12-21): "you're going off course", "mind the mud", and
  changes of surface. [old 349]
- AFTER A RESET (12-23) the co-driver says one of eight lines, never the same twice running: like
  magic; good as new; brand new; as if nothing happened; who needs a mechanic, honestly; back in one
  piece; insurance need never know; nothing to see here. The words and the voice were NOT approved
  then (check: ask). [old 515]
- SMALL FAST KINKS (owner 12-23: "call the small fast kinks"): a bend of 10 to 14 degrees is called
  too when it is quick ("LEFT 5", "FLAT RIGHT"); 17 stages changed. [old 516]
- LIGHT DAMAGE keeps the old Dakar line "Easy, easy, we're taking damage" (£150 to under £300).
  WRECKED means the AI's own "cannot go on" rule: mean damage over 0.6, a corner at 0.98, two flat
  tyres or one wheel on its rim, a wheel off or a seized engine. The player is never out of the
  race: RESET mends. [old 514]

### Flying home

- OWNER 12-25 STORY FLY (docs/specs/story-fly.md): between the menu race and the home the camera
  flies over FIELDS built as it goes, the way the highway builds its land, endlessly, until the home
  is loaded; then the home's land joins on ahead and the camera swings in; the same on the way back.
  NO road along the trip. The fly lasts as long as the loading needs. The player should never see a
  change of scene. Perhaps a few cars now and then on the public road outside the holiday park.
  Cloud fly not wanted. Why it showed before: each level's countryside came from its own seed, so
  the hand-over faded between two different lands. [old 462]
- HOW THE FLY CAME ABOUT (12-21/22): first "slides, zooms out from where the main menu race is
  happening as the menus fall away, then flies and blurs out, then flies in on the home hub, and the
  menus rock back in". The 500 ms blur was rejected (the change showed); painted countryside was
  rejected ("disconnected and janky": use our own systems and art). "if this is this complicated, it
  may be the wrong approach". A cloud plan was approved on 12-22 ("chef's kiss" wanted) and dropped
  on 12-25 for the flight over fields. Show him the fly only when it is really good. [old 500, 507]
- AFTER THE FIRST ZOOM-OUT (12-21): "still a noticeable change ... as it transitions scene - make
  that a generic scene like rolling countryside hills it swipes across until it's loaded and ready".
  (The painted version of it was then rejected; the flight over fields drawn by the game is what
  stands.) [old 500]

### Screens, words and pictures

- OWNER 12-25 EVENING, SCREENS: event cards show only KEY info (rounds, your best with its trophy,
  your car, entry, win); everything else opens with MORE INFO. "It's a bit overwhelming." [old 446]
- OWNER 12-24 EVENING PASSES: Test and Story apart, the tow leak fix, live times on the home panel,
  the rack for all cars. The TYRE RACK view was too zoomed in, with cars under the panel so that
  taps overlapped: to fix. [old 380]
- OWNER 12-25 THE GAME DESCRIBED: docs/GAME.md holds what the game is and how it should feel (the
  career's arc: struggle, then easier, then harder racing). Every new word from the owner on the
  feel goes there the same day, and in its Notion copy. [old 457]
- NIGHT EXHAUST PUFFS (12-21): soften them only if it costs the phone nothing. [old 361]
- OWNER 12-24 DATABASE: the game's database (Notion) and the code must agree, and it is one way: the
  database leads, the game never changes it. It also holds the AI's behaviour numbers, not only
  prices and stats. [old 471, 384]
- 12-19 HUD COLOURS: option A, LIGHTNING LEADS, passed 12-20 as the only HUD: the old green goes;
  lightning blue for live values, orange labels, white values, greys for the rest; tyre temperatures
  grey, blue, orange, red. Best lap and the P1 flash stay GOLD. [old 539, 546]
- TRACK CARDS (passed 12-20) show the length; a stage with a set finish shows the STAGE's length,
  not the road's (Sweaty Lamb 1.82 km, Killder 1.97). The 15 highway road cards: YES, hand-made
  pictures, ONE shown first. [old 545-546]
- HIGHWAY LORRIES (12-20): "slightly more" wanted, passed at 8. [old 546]
- PHONE REPORTS must carry the car, the difficulty, the number of AI and the results (12-15).
  HEY-CLAUDE.md, the short rules file, comes from the same message. [old 607]
- LOADING (12-20): kept load times in the browser are fine; the tips' speed of 240 ms a word is
  fine; the bar must move smoothly, no jumps. Frame-drop tidy-ups are OK if the game is the same.
  [old 549]
- FINISHING PASS (12-15) = a bug sweep, then a MAJOR PERFORMANCE PASS (the WRC stages are slow);
  easy speed-ups are taken along the way. [old 584]
- TRACK CARDS WITH A LENGTH (12-20): stages whose length is known only once built get it from the
  table tool (laplengths.ts); hill climbs read COURSE. [old 551]
- HIGHWAY ROAD CARDS (12-20): one card made by hand first ("yes, show me"), then all 15 (5 roads x 3
  sceneries): "do them all, remove the fallback pictures". A card is a plain dark card under its
  name until its picture is there. [old 1586]
- HUD COLOURS (12-20, ?hudcolours; the owner chose option A, LIGHTNING LEADS): the HUD in the game's
  own colours, no old green: lightning blue for live and good, an orange-red redline mark, orange
  labels, white values, greys for the rest. Tyre temperatures go cold grey, cool grey, blue, orange,
  red, which also differ in lightness. Greens that MEANT something became blue. Colours only: no
  layout change and no new element. [old 1587]
- PAUSE SOUND, RESULTS WAIT, DRIFT RESULTS (12-19; owner: "pausing doesn't pause the sound", "some
  events leave a huge wait before results", "drift results don't use the sounds ... and the flashing
  highlight"): PAUSE silences the race; the menu's own taps still sound. RESULTS come 1 s after you
  finish plus the 1.6 s flag (before: 11.6 to 16.8 s; now 2.6 to 2.8); cars still out are projected
  and the table says "~ estimated: still running when you finished". The drift sheet plays the place
  jingle and flashes your row, by the race results' own system. Not changed: the drift field's
  simulated runs take 12.9 s on the PC (reported). [old 1580]

### Sound

- PASS 12-21 LOADQUIET ("working pass on loading bar silence"): a loading screen is silent. IDEA for
  later: calm lift music there. [old 498]
- ENGINE LOUDNESS (12-19, passed): every engine levelled over its own rev range to one target with a
  small character spread of about 2 dB either way. From the quietest to the loudest car 9.3 dB
  before, 4.0 after. CAUSE of the hole between loops: two loops pitched to one note could cancel
  each other. The Nova stays about 1.4 dB under the middle by the character rule; the owner keeps
  it. After a new loop, car spec or voice run tools/enginelevelbake.mjs curve, then trim. (ENGINE.md
  "ENGINE LEVEL") [old 540, 543-544, 541]
- SOUND VARIETY (12-22, ?soundvariants): the owner's rule: everything that can be hit and every game
  sound has a sound, and sounds vary: a ground 2 or 3 variants, any other sound 2 or more, the menu
  exactly 1, picked at random, by MATERIAL. Passed by the owner: concrete, plastic, paper, cloth,
  metal, car tiers B and C, hut, rocks, glass B, roll, tyre thud, ice bands, tree mixes, rail
  scrapes D and E, tarmac rolls, car-B for loose car parts, mud beds B and C (12-22). Rejected:
  car-C and the first rail Bs. A rail's layer plays only for a GLANCE (at most 25 degrees, at least
  6 m/s along it); straight on it is the car's crash alone. Listening pages show only sounds waiting
  for a verdict. Audit: `node tools/soundcoverage.mjs`. [old 1563]
- SILENT CRASHES (12-23, owner: some crashes silent on his phone): one sound file that arrived empty
  failed the WHOLE crash set for the session (227 crashes dropped in one). Each file now loads on
  its own and is asked for again. Check: `node tools/soundsilence.mjs`. [old 1563]
- CRASH SOUNDS (owner 12-06, passed; the default): light, medium and heavy by the size of the hit
  (1.5 to 5, 5 to 10, 10+ m/s); the tyre barrier sound for a tyre wall or a struck wheel; a scrape
  loop only while sliding on something HARD (walls, rails, cars, lampposts). Credits in
  src/creditsdata.ts. [old 1564]
- CAR PART SOUNDS (owner 12-06): a part sounds when it comes off, hits something above 2 m/s, is
  driven over, or slides above 3 m/s; at most 8 a second. [old 1565]
- BITS FALLING (owner 12-06): REMOVED 12-21 by the owner. [old 1566]
- RIM AND AXLE SOUNDS (?rimdrag, owner 12-06): your car only: a rim rolling, a rim locked or sliding
  (harsher), a stub axle or frame dragging (lower, heavier), all from the approved scrape; quieter
  on loose ground, nothing on ice. [old 1568]

### What passed, and when

- PASSED 12-15: Turini rework ("Turini rework, I think, yes, that can pass": Col de Turnip 1 and 2
  replace the old single stage; an old save falls back to the test track), the WRC stage labels, 300
  stones a km on every off-road stage, the difficulty balance. [old 601, 588, 592, 595, 606]
- PASSED 12-16: projected times, drift events (qualifying and tandem), drift with the AI as set
  then, learner traffic, missions 1 to 4, cones at the kerb, AI ghost dodge; the Test Centre
  minimap, the tyre range, highways as tracks, crest signs, Mugello; and at the end of the day the
  Test Centre fixes and licence, L plates, the parking system, mark culling, no stubs on F1, leaks
  at both ends, AI handbrake, upgrade variety, starting sounds, rotary voice, Hockenheim, Estonia,
  Dakar 4 to 6, the Turini climb (0.35), soft edges, salt wear, fluid soak, driver names, race
  numbers, the results penalty. So the notes above that still say "under test" for these are
  settled. The DRIFT RECORDER stays a tool for us (?driftrec), never part of the game. [old 565-566,
  572-573, 579, 589]
- PASSED 12-21: gate by gate for every Dakar event, the only way now. [old 567]

## How the game works

Kept because it is written nowhere else, or only here in plain words. ENGINE.md and docs/specs have
the rest.

### Venues and maps: how they are built

- THE MAP AND OUR WIDER ROAD: the scenery is pushed back by the game's wider road. Between two
  stretches of road the ground is squeezed, never pushed both ways (it once folded 8 m of map over:
  torn paddocks, kinked roads). Tunnel mouths are solid to everything laid after them, and a
  tunnel's road carries on the road that ends at its mouth. [old 827-831]
- HOCKENHEEM (12-15): 2,238 m, 2.1 % short of half the real lap, because two corners are tighter
  than the game's least radius of 10 m. F1 laps in 86.5 s against Yass Marina's 101.1: a ratio of
  0.856, in real life 0.857. The map service refuses a request without a named client. [old 1251]
- MUGELLOW (12-15): 2,624 m. The map has NO guard rails, traps or trees, so a guard rail is LAID all
  round (a stand-in, not a trace) and 15 gravel traps outside the corners (12-16). F1 laps in 98.1
  s, slower against Yass Marina than in real life (0.97 against 0.92). With the traps cars spend
  more time off the road (91 to 139 s at the lowest level, 54 to 77 at the top) and lap times hardly
  move. Use ds-mugtraps.mjs, never the older cq-mugrails.mjs, which would wipe the traps.
  [old 1252-1253]
- ALBERT SPARK (12-21): 2,636 m, traced from ordinary park roads as a street circuit; pit lane, six
  stands, 8 traps and fences are stand-ins. Flat: the height data there is noise from trees and
  buildings. [old 1254]
- RED BULLOCK RING (12-22): 2,153 m with 69 m of climb; 7 traps are stand-ins; F1 laps in 76.8 s,
  ratio 0.854, like Hockenheem. [old 1255]
- WORLD OF CARS AND DATA: OpenStreetMap often maps a circuit's rails as walls (Croughed) and a
  street circuit's fences on top of its walls (Yass Marina came out 91 % chain link until only the
  walls were followed). List such lines in the venue's own data. [old 1160-1164, 1240-1244]
- INTERLAGOON (12-22, name proposed, for the owner to confirm): the Interlagos circuit (4.309 km,
  anticlockwise) at half size, 2,156 m in the game. The map's own pit lane runs on over half the
  lap, so one is LAID 16 m left of the pit straight. The karting track, the drag strip and an old
  line are skipped. The rails follow the map's fences and walls within 40 m of the lap: catch fence
  77 %, Armco 16 %, wood 7 %; open run-off on 6.5 % of the sides. Stand-ins: 11 gravel traps and 4
  extra stands. Hilly: 43 m of climb, laid as 12 hills. tools/thumbart/shapes.mjs ends with an error
  after writing its file; not touched (check). [old 1256]
- IMOLASSES (12-22, name proposed, for the owner to confirm): Imola (4.909 km, anticlockwise) at
  half size, 2,452 m. It uses the map's own pit lane. Every road that is not the circuit is dropped
  (a park avenue ran into the infield and ended at nothing). The river Santerno, a pond, 50 parks
  and the mapped trees come from the map; 14 gravel traps are stand-ins; 36 m of climb, 12 hills.
  The F1 cars lap in 95.8 to 97.4 s against the real record of 75.5 s: ratio 0.788, slower than the
  other venues (Hockenheem 0.856, Red Bullock Ring 0.854): reported, not tuned. The AI finished
  every test run, with 0 to 3 incidents. [old 1257]
- ZANDVROOM (12-22, name proposed: zand + vroom, for the owner to confirm): Zandvoort (4.259 km,
  clockwise, 14 corners) at half size, 2,130 m. BANKING IS SUPPORTED (VenueSpec.camber):
  Hugenholtzbocht and the Arie Luyendyk corner at 18 degrees, eased in over 50 m; it is neutral for
  the lap time (87.33 against 87.39 s). The dunes are laid as sand and long grass (long grass 38 %
  of the ground inside the bounds), with no trees in the dune grass. Of 14 waters only the golf
  course's pond is kept; the others could not be confirmed. All other roads are dropped. 4 stands
  and 4 gravel beds are stand-ins; the real run-offs are partly sand, but a venue only has gravel
  traps. Best F1 lap 87.3 s, ratio 0.814. [old 1258]
- NOTRE-DAM (12-22, name proposed: Notre-Dame + a beaver's dam, for the owner to confirm):
  Montreal's Gilles Villeneuve circuit (4.361 km, clockwise) at half size, 2,178 m, a half-street
  circuit. The least corner radius is 9 m here, not 10: at 10 the hairpin was cut off (a lap of
  2,026 m). The mapped pit lane keeps only its middle, with a 70 m ramp at each end. Water: the
  Olympic Basin and the St Lawrence. The circuit's concrete walls (the Wall of Champions among them)
  are built as Armco and catch fence, as on every world circuit. Flat: the height data is trees and
  buildings. Best F1 lap 82.04 s, ratio 0.891: reported, not tuned. (Name: on 12-22 the owner chose
  MONTRE-EEL, see the name register; the game still says Notre-Dam: check.) [old 1259]
- A WALL AT THE REAL ROAD'S EDGE LANDS ON THE GAME'S ROAD (11-10, Bathworst: Mount Panorama's walls
  stand 4 to 5 m off the middle of a road 8 to 9 m wide): the builder then saw no wall and left open
  run-off. Where a mapped wall or fence stands within 10 real metres of the middle, a line 10 real
  metres off that side is followed instead: Armco 91 to 94 %, wood 3 to 1 %. [old 1260-1266]
- A VENUE'S OWN RUN-OFF (11-10, Bathworst: "concrete walls right at the edge and little run-off"):
  barriers stand 5 m past the road's edge unless the venue gives its own (VenueSpec.runoffM); not
  below 2.5 m (at 2 m 80 % of the sides went open). At 3 m there were 19 barrier hits against 20 at
  5 m in a 300 s race of 20 cars: close walls catch a car sooner and the field does not pile up.
  [old 1267-1275]
- A PIT WALL ROUND A TIGHT CORNER folded back on itself (11-10, Bathworst): a point whose step turns
  back by more than a right angle is dropped. [old 1276-1280]
- THE BENT TUNNEL AND ITS SLATS (11-11, Moanaco): the race road's own tunnel follows the road round
  its bend, and a car can enter only through a mouth. Its cover is in slats 3.2 m wide with 1.4 m
  gaps (owner: "in thin sections with gaps so you can see through but vision is obscured"); the car
  is hidden under each and seen between. [old 1281-1292]
- A PIT LANE BETWEEN TWO ROADS 16 to 18 real metres apart has no room at half size (11-11, Moanaco):
  the road was bent up to 16 real metres toward the harbour and the lane's entry moved to Avenue du
  Port. tools/scratch/_moseal.mjs floods the map from the start and finds every gap the eye missed.
  [old 1293-1300]
- A STREET VENUE'S TOWN IS PAVED (owner 11-11, on Moanaco's town standing on grass: "make pavement
  or anything else you need"): concrete ground with pavements and quays; parks, gardens and woods
  stay grass in their mapped outlines, kept 13 m off the road; street trees from the map, beyond the
  walls; car parks left out. The pit lane is tarmac there, so that it shows. The Armco is the game's
  own everywhere (owner 11-11: "use our original Armco / fences"; a dark rim was tried and taken
  out). [old 1301-1312]
- A STREET VENUE'S BARRIERS ARE TIDIED (owner 11-11: "messy and cheap"): loops cut where they cross,
  doubled runs dropped, and ends less than 7 m apart joined where that keeps off the road
  (VenueSpec.tidyEdge). [old 1313-1317]
- A STADIUM TRACK IS BUILT AT FULL SIZE (11-11): two lanes side by side need 20 m between their
  middles, so a half-size Wembley holds none. The Race of Champions path is its real length of about
  800 m in a bowl of about 210 x 170 m. All stadium data come from one generator
  (tools/scratch/_rocdata.mjs): owner 11-11 "each corner should feel unique"; owner 11-12 "make each
  stadium / track slightly unique aesthetics, track litter / props"; "don't include things that will
  obscure gameplay" (nothing over the track). The dressing is laid last: an item within 2.5 m of a
  board or 1.5 m of a barrier is left out. [old 1323-1337, 1341-1346]
- MEASURING IN A STADIUM: tools/aifieldcheck.mjs knows no crossings, so its field stalls at the
  bridge with 0 laps; use tools/scratch/_crossovercheck.mjs and _rocrace.mjs. [old 1338-1340]
- THE RACE OF CHAMPIONS START (owner 11-11: "cars on separate track halves and timed, 1 full lap;
  optional laps still in test and optional AI quantity"): you start on one lane and the rival on the
  other; each car's laps count from its own line and the race is on time. Test mode starts with 1
  rival and 1 lap; both can be changed. [old 1347-1353]
- A STADIUM'S CROSSOVER IS A STRAIGHT X (11-11; owner: "tunnels and edges still seem misaligned",
  "the tunnel is wonky now"): under an S-bend no portal can be square with its road. Two straight
  diagonals, 25 degrees off the lanes, each joined by a 30 m bend. The straight must run past the
  tunnel's end, and the crossing must be steep enough to clear the bridge road's edge. Barrier ends
  are carried on to the portal wall's corners: 24 test drives, 0 hits. [old 1354-1372]
- A CAR ON THE ROAD'S EDGE MUST CLEAR A PORTAL (owner 11-12: "the tunnel still just touches some
  barriers"): the stadiums' cut is 1.5 m wider each side, the lintels stand 2.4 m clear and the lane
  gap there is 32 m. Barriers flare into the mouth, so a sliding car is led in and never onto the
  wall's end. A steeper crossing (34 degrees) was worse. [old 1378-1389]
- LAMPS IN A TUNNEL (owner 11-12: "lights seem to turn off in tunnels they shouldn't"): a car's
  lamps follow what hides the car: under a cover in slats they are lit between the slats.
  [old 1373-1377]
- A JUMP ACROSS A ROAD IS SEVERAL PIECES (11-12, L.A. Lively's 16 m gap): one ramp is full height
  only on its middle line, so 0 to 3 of 20 cars cleared it. Five pieces, 3.5 m apart and 7 m wide,
  stand at full height across the whole road: 19 of 20 cleared. [old 1390-1394]
- A STADIUM'S BOWL NEEDS ROOM AT THE HAIRPINS (11-11, Stade de Prance): the catch fence stands 10 m
  past the edge; an ellipse came within 25 m of the hairpins and left 16 escapes; a squarer bowl 8
  to 12 m further out left 0. Stadium hairpins use rows of tyres. A board needs its face 1.5 m clear
  of every prop. [old 1395-1400]
- A STAND WATCHES THE FAR SIDE OF THE ROAD TOO (11-11, Moanaco): stands by the swimming pool turned
  26 m of the other side into catch fence, which was then dropped: a 19 m gap. Those three stands
  (N, O, P) were left out; T and K stand. [old 1401-1404]
- A WALKING TRAIL'S BRIDGES ARE NOT OVER THE TRACK (11-10, Bathworst): the Boardwalk's small bridges
  came out as 70 m footbridges along the track; photographs show none over the road, so they are
  skipped. [old 1405-1409]
- THE FIT OF THE HILLS CAN SHARPEN A CREST (11-10, Bathworst): with 200 m hills in the mix the
  Skyline crest came out at a radius of 240 real metres against 480 in the height data; without them
  380 to 430. tools/scratch/_crestmap.mjs lists every crest that makes a car weightless;
  tools/crestcheck.mjs gives the time in the air. [old 1410-1415]
- A RESET ON A TWO-WAY ROAD NEVER TAKES "THE NEAREST EDGE" (owner 11-09: "reset still can leave me
  on the opposite carriage way !"): every highway reset (the R key, a stuck car, the off-road and
  wrong-way guards, an AI put back) goes to our own hard shoulder, facing up the road.
  [old 1416-1420]

### Stages, stones and tape

- THE WRC STAGES, how they are made: each is a real road traced from the map at half scale
  (tools/wrcstagetrace.mjs with the stage's name; Turini, Ouninpohja, Sardinia, Acropolis and Safari
  have their own first versions), with real heights, laid as a point-to-point stage on hill ground
  by ONE builder (world/levels/wrcstage.ts) and dressed as the generated stages. Sections,
  directions, widths and hours are ASSUMED. Each stage's map sources, choice of section, measured
  times and checks stand in docs/specs/wrc-<name>.md; the longer measurement notes are in the full
  copy at the lines given here. [old 72, 78, 81, 83, 85, 87, 102, 106-108, 71, 94]
- WRC STAGES IN ONE LINE EACH (game length; surface; what is special). COL DE TURINI (12-06): night
  by default, snow only from the weather. OUNINPOHJA (12-07): gravel, jumps, cut to the middle 4 km
  because the full 6.6 km ran 6.7 minutes. SARDINIA (12-07): 6.5 m track, boulders and cork oaks 5 m
  off the road, no jumps (the demo driver left the road after the second). SAFARI (12-08): 7.5 m of
  red earth, acacias, termite mounds, two water splashes. ACROPOLIS (12-08): 6 m gravel, 2.3 km with
  184 m of climb, olive trees and dry-stone walls. FAFE (12-14): 2.19 km, plantation trees, crowds,
  one 2 m jump at 370 m. PANZERPLATTE: 2.57 km of concrete, grey stones 1.6 m off the edge. EL
  CONDOR: 2.6 km uphill, boulders and scrub, no jump. WHAANGA COAST: 2.5 km, hedges; the sea is 100
  m or more away and shows only on the map. CORSICA: 2.5 km of tarmac uphill with 11 hairpins, edge
  lines. MEXICO: 2.52 km of gravel, loose cactus. JAPAN: 2.5 km of tarmac in conifers with guard
  rails. CROATIA: 2.5 km of tarmac, 5 broken patches of 10 to 14 m, villages, vineyards, hay bales.
  ESTONIA: 2.65 km of gravel, five jumps, forest. [old 71, 72, 78, 81, 83, 85, 87, 94, 106-108]
- STEEP PLACES: the steepest 10 m after hairpins are flattened: Fafe 23.2 % (268 m over 15 %, more
  than the 20 % or so the owner found too steep), Condor 18.8, Whaanga 17.0, Mexico 15.2, Corsica
  13.4, Panzerplatte 11.7, Estonia 8.0, Japan 6.5, Croatia 4.8. LESSON: flattening a hairpin piles
  its climb onto the legs between; the first section chosen for Condor came out at 33.5 %, so the
  section was moved down the road. A scan of 13 start points is in the full copy (NOTES 12-14 scan).
  [old 72, 81-83, 85, 87]
- HOW THE STAGES DROVE (rally 4x4, demo driver, 12-14): Fafe 174 s, Panzerplatte 112, Condor 221 (1
  hit; 223 s with 3 hits after the rocks), Whaanga 194, Corsica 169 (1 cone), Mexico 221, Japan 141,
  Croatia 125, Estonia 152; the rest 0 hits. The fastest AI runs wide on tight bends: Fafe 9.3 m,
  Condor 8.6, Whaanga 8.4, Corsica 6.4, Mexico 6.8, Japan 14.2, Croatia 9.7, Estonia 18.3 m; the
  jumps are not the cause. Corsica was widened from 5.5 to 6.5 m for that (16.4 m before). A road
  patch of 30 to 45 m in Croatia sent it 24.6 m off, so the patches are 10 to 14 m; added crests
  there gave 2 hits, so none were built. [old 72, 81-83, 85, 87]
- ROCKS ON EL CONDOR: 601 rocks in clusters (258 before), none nearer than 13 m to the edge within
  30 m of a bend, so the run-off stays open. A denser first version hit rocks at the hairpin exits
  (7 hits). [old 81]
- ESTONIA JUMPS AS LIPS (12-14; "didn't notice jumps ... terrain more severe"): the road climbs to a
  SHARP lip, then drops and runs out flat. Five, at 360 / 640 / 1,000 / 1,530 / 2,250 m, 1.2 to 3.0
  m high; time in the air 0.44 / 1.05 / 0.89 / 0.60 / 0.60 s at 75 to 112 km/h, the two big ones 1.2
  s at 140. The hardest landings (5 to 11.5 m/s) stay under the 13 where damage starts. Crowds stand
  clear of where cars land. [old 80]
- WRC STAGES AS THE GENERATED STAGES ARE (12-07; "painted lines on the gravel is not what we do"):
  gravel and dirt stages have no painted edge lines, no stage has centre dashes, and the dressing is
  the generated stages' own: chevrons, flags and cones at corners, start and finish gantries, FINISH
  and STOP boards, sponsor boards, marshals, service park. [old 100]
- OWNER 12-07 ON THE WRC STAGES: none of Spikes Peak's cliff dressing (roadside drops, scree, drop
  posts) on Turini, Ouninpohja or Sardinia: plain verges, trees, rocks. THE TAPE NEVER CROSSES A
  SOLID PROP: a run of tape is cut at any solid it would cross. 751 stretches did so on 9 of the 18
  levels with tape, all generated stages; now 0. THE FAR GROUND of a hill road follows the road's
  mean rise on a 100 m grid; before, it stood tens of metres off the road's own height (Turini 25.6
  m on average, now 6.7; Spikes Peak 72.9, now 4.4). (world/tapefair.ts, highway/hillground.ts)
  [old 102]
- THE HAIRPIN CLIFF (12-07): the ground beside a hill road takes the height of the nearest road, so
  between the legs of a hairpin about 8 m apart it stood as a wall of 10 to 20 m. That was THE cause
  of the stalls there. The climb is now held flat through each hairpin with the same total rise;
  Spikes Peak then finishes in 306 s. More than 50 m off the road the ground's height is 0, so a
  wrecked car 50 m out cannot come back. (world/levels/hairpinrise.ts) [old 103]
- FAIR STONES AND TAPE (12-07): no stone bigger than a pebble within 1.2 m of the road's edge, drop
  posts 1.6 m out and none through a tight bend, and no rally tape on a bend tighter than 12 m: the
  tape posts stick to a car and stop it dead (the demo driver stalled at Turini's 1,040 m kink).
  [old 105]
- THE LITTLE ROCKS MOVE (passed 12-12): every rock up to 1.2 m across is a loose stone, not a solid
  one; bigger rocks stay solid. Before, 1,207 small solid rocks stood on 80 levels (Ouninpohja 580,
  Sardinia 599); now 0. (world/looserocks.ts, tools/rockcheck.mjs) [old 99]
- PEBBLE FIX (12-12; "yes mostly, a few is ok"): a loose stone inside a tree, board or big rock is
  moved to the nearest free spot within 8 m, or dropped; pebbles on the road's edge are laid 0.5 m
  past it, except a few on straight road at least 500 m apart. On-road pebbles: Spikes Peak 17 to 3,
  Turini 35 to 4. (world/morestones.ts, tools for counting: stonecheck) [old 104]
- MORE STONES (12-12; small stones standard, only on off-road ground, not on race tracks): a stage
  is topped up to 150 loose stones a km, the middle of what the WRC stages had (122 to 183), from
  1.2 m past the road over a 14 m band (Dakar 3 m, 40 m band). None on circuits, ovals, rallycross,
  hill climbs or test grounds. The highway: a patch of 6 to 13 stones on one verge in about 1 of 2.5
  windows of 400 m, about 12 a km, open roads only. No frame cost. [old 95]
- STONES, SOFT EDGES, SALT WEAR, FLUID SOAK (12-14, four switches). (A) MORE STONES 2 (?stones2):
  his "too few stones" was the rule itself: stages already had 136 to 183 a km, so the top-up did
  nothing, and 150 a km spread evenly over 14 m is one stone per 190 square metres. On: 300 a km,
  half of them in the nearest 4 m. 300 is a placeholder dial, the owner's call. (B) SOFT EDGES
  (?softedge): patches of ground and roads of one loose surface had clean-cut edges; they now break
  up in squares 2.5 m either side. (C) SALT WEAR (?saltwear): salt crust became its own surface with
  dirt's grip; two passes wear it to dirt or mud (after 8 passes 79 dirt and 85 mud of 164 squares).
  (D) FLUID SOAK (?fluidsoak): a spill on soft ground becomes a dark stain with the ground's own
  grip that never spreads, fading after: sand 8 s, gravel 10, salt and dirt 14, grass 20, mud 28,
  thick mud 32, snow 36. A spill reaches 0.6 as far there. Splash colours: oil near black, diesel
  amber, milk cream. No frame cost showed above the noise. (passed 12-16, the default) [old 96]
- CREST / DIP WARNING BOARDS (12-16; jumps on a straight cannot be seen coming; "a yellow diamond
  ... like chevrons are for corners"): ONE rule from the road's own ground. A SEVERE CREST puts both
  axles of the rally car in the air for 0.25 s or more at 100 km/h; a SEVERE DIP loads an axle to
  twice its weight where the road sags 0.3 m. Rally stages, hill climbs and public roads only; never
  circuits, rallycross, stadiums, ovals, test grounds or Dakar. The board is a chevron board in
  yellow: two big dots for a crest, a U for a dip, standing 28 m before (1 s at 100 km/h). WHY 28 M:
  only 18 to 27 m of road ahead is on the screen; a board 69 m before was off the screen until the
  car was 17 m from it. They stand on Estonia (5), Killder (4), Ouninpohja (2), Fafe, Sweaty Lamb
  and Acropolis (1 each, the last a dip). (?crestsign, world/crestsigns.ts, tools/crestsigns.mjs)
  [old 89]
- STAGE SIGNS (12-22; signs upside down, in odd places, an old style). "no banners" only ever meant
  banners that pop up on the SCREEN; trackside boards are wanted. A dark SPECTATORS board with an
  orange rim "should have been removed and replaced with either sponsor boards or just removed".
  EVERY old dark label board is removed on every level (SPECTATORS, place and event names, FINISH,
  STOP, JUMP, CREST, RAC3R, an advert with no picture). KEPT: small signs under 10 m, exit panels,
  the Test Centre's and Sandbox's working boards. Jumps and crests are warned by the yellow signs
  only; a built jump in a stadium gets none. CAUSE of upside down: a board's text followed the
  road's direction, so a road running west turned it over; it is now turned round. (?stagesigns,
  tools/stagesigns.mjs) [old 90]
- SPONSOR DRESSING (12-22; "there should be LOTS of sponsor stuff around tracks, like real
  racetracks have", "can look however looks best"; samples passed, then every level except test
  grounds, the drift track, Dakar and the endless roads): one pass when the level loads, the same
  each visit, from approved art only. Every board stands on plain ground, 3 m clear of the road and
  1 m of everything else, upright. CIRCUITS: a board every 19.5 m behind the rail, all along the
  main straight and by grandstands, on the outside of bends, every fourth on back straights; a
  banner on every gantry. RALLYCROSS: along the fences and the joker lane. STAGES: a 9 m banner on
  the outside of every real corner and at every second crowd. BRANDS by the size of the venue: big
  ones top 22 %, big 30, national 15, tyre 18, maker 15; clubs local 45, national 25, tyre 20, big
  10; stages local 50, national 25, tyre 25; never the same twice in a row. Boards that stood on a
  road are moved or dropped. NO OLD-STYLE WORDS on the ground, roofs, bridges or pit garages, except
  distance markers. Left on purpose: the gantry's lap display, Test Centre signs, highway service
  signs, cars' own words. (?trackdressing, world/trackdressing.ts, tools/dresscheck.mjs) [old 91]
- WRC SHADE (passed 12-12): every level with a hill road is shaded like any other (4 bands, crisp
  squares, the height part), with the height taken from the nearest road point, so a hillside above
  the road is not one pale wash. The old soft climb shade is gone. (glshade.ts,
  render/roadheight.ts) [old 118]
- THE GROUND FIELD (12-07; the Dakar ground was "too harsh in the transitions and too specific"):
  the base ground's material comes from soft random noise in bands, broken up at the edges, on a
  half-metre grid that grip and picture share. Only Dakar uses it: mostly sand and gravel, a few %
  hardpan, about 5 % mud, about 2 % salt; sand gathers round dunes and hills, never in a circle.
  RESET in Dakar puts you on your own trail about 2 s back, never on the hidden route.
  (world/groundfield.ts, src/dakarfield.ts) [old 101]

### Dakar

- DAKAR (12-06, version 2 on 12-07; docs/specs/dakar.md): open desert stages from a seed with the
  route HIDDEN. Gates are tall banner poles; missing one costs 60 s. No track-cut rule there. The
  compass takes the minimap's corner, with a gold tick to the next gate; the pause map shows
  landmarks. LESSONS: a "ramp" bump is a wall from its low side and stalled the car (use "table"); a
  ring of gravel or mud round a pit read as an obvious hole, so shading only; every object stays 9 m
  off the route. [old 109-110]
- THE MAP MARKER in the Dakar pause map was first a faint blinking arrow, then a red X; the newer
  rule in TODO.md D (Tracks) is NO "you are here" at all. [old 101, 109]
- DAKAR HILLS AND PITS (12-12): per km of route about 1.6 hills (2 to 6 m tall) and 2.6 pits (1 to 3
  m deep), away from the route, gates and villages, never steeper than a slope of 0.6, so a pit is
  not a trap. A 6 m hill at 14 m/s gives 1.1 s of air. (src/dakarhills.ts) [old 97]
- DAKAR 4-6 (12-14, names approved): Pairs-Dakkar 4: Canyon Clatter (6.25 km, 40 rock towers,
  rough), 5: Dune Sea Slog (5.33 km, 83 % sand, a 230 m shortcut field), 6: Salt Flat Scoot (6.72
  km, gentle bends, a pale salt flat). Same builder with a THEME; no new hazard. Demo driver: 251 s,
  216 s, and stage 6 wrecked at 177 s by an AI car hitting it from behind at about 145 km/h. SALT
  LAKE RESETS: the AI took bends too fast and ran 15 to 100 m wide into rocks; keeping the route
  clear for 60 m instead of 9 cut the resets from 24 to 10. No heavier on the phone than stage 1.
  (?dakar456, src/dakartheme.ts) [old 98]
- HOW A DAKAR STAGE IS LAID: hills, bowls, HIDDEN PITS shown only by the shading, dry river beds,
  drops and oases; loose junk and stones by a fixed draw; gates are flag lines and a missed one
  costs 60 s. Stages 4 to 6 use the same parts in other amounts. His word on their names: "make them
  up with our naming rule". [old 98, 101, 109-110]

### Lorries, trailers and their loads

- TRAILERS KNOW THEIR CARGO (12-08): the picture, the rolled shape and the side view all follow it.
  The trailer stands on its ground's height (a car 1.4 m or more above passes over it), and traffic
  and the AI see it as a car. (render/cargoroll.ts, physics/cargoloose.ts; docs/specs/cargo.md)
  [old 123]
- A TANKER'S LEAK is a drip from one hole fixed in the tank, as a car drips from its sump: never a
  scatter round the trailer. It opens as the trailer rolls (rolling or on its roof 900 litres a
  second, on its side 500, tipping by its lean) and lies along and beside the tank, because a pool
  laid only under a lying trailer is hidden by it. (world/tankspill.ts) [old 123, 130]
- A CAR LEAVING A ROLLING TRAILER leaves EXACTLY as it was drawn (owner 12-12: it releases at the
  trailer's angle, with momentum): same roll angle and rate, same place, same heading, the trailer's
  speed plus its own slide; no knock and no random turn. A piece thrown by a hit keeps its random
  turn. Going off the rear adds nothing either; the old extra push and damage there are removed. A
  car released while the trailer lies still settles by the wrecked car's own roll. [old 124]
- LORRY PANELS (owner 12-12: "the tanker leaked this not fuel", about 40 grey slatted pieces): no
  curtain sections from a trailer without a curtain. A tanker, flatbed, timber, military or
  transporter trailer sheds only a wing and a bumper; a box keeps its panels and doors, the
  curtain-sided one everything. Up to 40 pieces a lorry. [old 125]
- A FREED CAR ROLLS (owner 12-12: only with broken straps, otherwise no): along the deck it rolls as
  a car does (0.015 g), so the 6.6 % slope at the highway's start alone moves it back; across a
  tilted deck its tyres still grip (0.3). Strapped cars slide 0 m in every test. [old 126]
- A TRANSPORTER'S CARS LEAVE WITH THE ROLL (owner 12-12: "cars coming off should roll"): while the
  trailer turns faster than 2.4 rad/s its cars' straps break at once and the turn throws them out,
  still turning. The trailer's own roll dies in about 0.7 s, so the cars' further roll is their own:
  0.3 to 1.3 half turns, then upright, on the side or on the roof. [old 127]
- PALLET STACKS (owner 12-12: "flatbed pallet trailer needs to emit more pallets / stacks that split
  with impacts", 2 a stack): 26 stacks (13 rows of 2), each with its own strap, 269 kg a pallet,
  14,000 kg in all. A stack comes apart into two pallets by the same chance as a tyre stack. A
  rolled flatbed threw all 26: 9 to 12 stacks and 27 to 34 pallets after 9 s. The limit of 48 loose
  load pieces stays (64 measured no slower and was not needed). Stacks leave in a roll; a hit from
  behind or a hard pull-away moves none. [old 128]
- LOGS AND CONTAINER ON A ROLLED FLATBED (owner 12-12: "the logs vanish after enough are popped
  out", "the image of the trailer didn't change when one came off"): a rolled flatbed is drawn as
  the bare deck with each piece still aboard drawn on it, so what you see always matches what is
  left (12 aboard, 12 drawn, then 8 / 3 / 0). The container is a real 40 foot box of 18,000 kg; it
  slides and does not tumble (a question to the owner, still open), and only its middle is solid.
  Logs and pipes leave one at a time per row, 0.3 s apart, and roll across the tilted deck.
  [old 129]
- THE DECK (physics/cargodeck.ts): every piece has its OWN strap. Hits wear it by distance, landings
  wear those over the rear axle, long corners the outer ones, rough ground all of them. A freed
  piece slides along its lane, pushed by the trailer's braking or pulling away; it cannot pass the
  piece in front but may knock its strap loose; the headboard stops the front, the rear is open. On
  a rolled trailer free pieces go across the deck. A box's or curtain-sided trailer's freight stays
  as it was. Friction runs from 0.18 (pipes) to 0.4 (pallets). [old 133]
- A LYING TRAILER'S LOAD (12-12): a rolled body turns about its middle, so a transporter's cars are
  drawn and leave from there, to the side the trailer LEANS to. LESSON: a trailer's roll state is
  missing for single physics steps in the middle of a roll, so never undo anything on one missing
  step (it now waits for 0.5 s upright). Cars leave only over the rear or off a rolled body; braking
  slides them to the headboard. [old 134]
- A TRAILER'S LOAD, how to test: the state is trailer.load, readable from a script and on ?dev=1.
  Straps wear only by really rough driving; ground that seems to move faster than 12 m/s is the
  endless highway shifting its window, not rough ground. Pieces that come off are ordinary loose
  objects and a transporter's cars are driverless traffic cars, so every system handles them. The
  six cars on a transporter are real roster cars. Test the real flow through the menus and by keys,
  not scripted triggers. [old 135]
- RESET AND RESTART build the trailer again (full load and tank, no roll or damage; the repair bill
  carries over) and remove what it threw. [old 132]
- LORRY PULL (12-12): on flat ground no lorry drifts by itself (0.00 m). On the highway the road's
  sideways slope pulled a lorry about 1.4 times as much as its cab, because the trailer's own slope
  force was worked out but never used. Now the slope is 1.5 % instead of 3 % and the trailer's force
  is applied. [old 117]
- LORRY ROLL SOUNDS (12-08; "there wasn't any crash sounds when it rolled over"): a rolling body's
  impacts are made louder by its weight (a tractor 2.1 times, a lorry 2.4, a car 1) and the player's
  own trailer is heard as the player's, not as another car 10 m away. Sound only. (audiorollheft.ts)
  [old 119]
- A TANKER'S SPILL SOUND (12-08): a gush at the trailer's distance when a leak really opens (a nudge
  or a failed roll makes none), then a glug as loud as the flow while it leaks, fading out when
  empty. Fuel and milk use the same two sounds. (?cargospill, game/liquidsounds.ts;
  tools/spillsoundcheck.mjs) [old 122]
- THE LONG-VEHICLE CAMERA is not a camera of its own, only inputs to the normal one. A cab with its
  trailer, or one body of 7 m or more (the buses 10.5 and 10.9 m, the Routemonster 8.4, the Kamass
  7.9), is kept whole in view with a 6 % margin. Reversing gives up 18 % of the zoom and looks to
  the rear. A detached trailer: the cab's own camera. LESSON: the first version clamped the zoom
  every frame and it pumped, which read as road signs sliding; now it only moves the zoom's target.
  (render/longcam.ts) [old 131]

### Damage, smoke and parts

- LOST WHEELS AND ENGINE DEATH CHECK (12-16; owner: "stub axles remain on F1 cars", "can the engine
  die on all cars"): the dark stubs are drawn on purpose: a small dark rectangle at the hub of every
  lost wheel of a single-seater, but nothing joins it to the car, so it floats. Closed cars draw the
  snapped arms instead. Left alone, OWNER TO DECIDE: the realistic choice is to draw the snapped
  arms on open cars too. Engine death works for every layout. The one gap, radiator and oil leaks
  reading only the front, was closed by ?leakends (passed 12-16). (Settled later the same day: on F1
  cars NO stubs at all, "nostubs" passed 12-16.) [old 137]
- TORN CORNERS AND BENT ARMS (12-06, standard since 12-12): a suspension part that was thrown off is
  no longer drawn at its corner, from above or underneath. The frame rail bends by the size of the
  hit that tore it. Arms on a wheel still attached are drawn bent by that corner's damage, none
  after a light knock; always on open cars. Thrown pieces are drawn bent too. (render/carcorners.ts,
  armlines.ts) [old 138-139]
- NEGATIVE FRAME TIME KILLS EVERY PUFF (12-09, a crash guard): the frame pacer can hand back a
  slightly negative time. One square root of it gave "not a number", so every puff of smoke and dust
  vanished at once: caught live at -0.000152 s on Knobhill (19 rivals, 60 s), 94 to 747 puffs lost
  in 6 of 14 runs. The drawing code now treats a negative time as 0. The pacer itself is fixed
  behind ?clockfix=1. The counters are in the report (tools/puffcount.mjs, puffvanish.mjs). [old 70]

### How cars were set from real numbers

- SUPER TRUCKS FROM REAL NUMBERS (passed 12-08; "I don't really like how they look, and they feel a
  bit too slippy and slidey ... based on real images"): 1,300 kg, 4.09 x 1.75 m, 35 inch tyres, 660
  mm of travel, 600 hp, a big rear wing; wheelbase, height of the weight, track, tyre width and
  stiffness are estimates. The old grip was normal (1.07 g tarmac, 0.68 dirt). The fault was that a
  flick of the wheel at 80 km/h on tarmac spun them (58 degrees of slip) and a slide never settled,
  caused by too little resistance to turning, no rear wing and a very stiff rear axle. Now slides
  settle at 2 to 7 degrees with the power off; held-throttle slides stay. (newcars11.ts;
  docs/specs/sst.md) [old 113]
- TROPHY TRUCK FROM REAL NUMBERS (12-08; "maybe check them too"): a flick of the wheel at 80 km/h
  ended at 21 degrees on tarmac, 37 on dirt, 15 on gravel and took 3 to 7 s to settle; now 3, 5 and
  5 degrees in 1.1 to 1.5 s. 2,800 kg (was 2,500), 40 inch tyres. The held full-throttle slide stays
  (39 to 40 degrees: 850 PS, rear drive). Laps 0.4 s slower at Thruston, 0.3 s at L.A. Lively. The
  monster truck, the tractor and the 4x4s were checked and left. (src/ttfeel.ts) [old 114]

### Sound, as built

- ENGINE SOUNDS IN THE GAME (owner 12-06: the approved ones are the only ones): engine loops, M
  meaty or X meatier by engine level, one family per car: four-cylinder, V8, diesel, six, ten, five,
  three, twin, two-stroke, electric. The old live voice is deleted. Gear change: a real Mustang
  recording. Turbo: turbo 3 (a Skyline GT-R whine, rising with boost and revs). Dump valve 1 (an Evo
  VI puff; petrol turbos only, never diesels). Pops: the generated r2 set. Police siren 6 (Mike
  Koenig, "Cop Car Siren"). Sources and licences: tools/sounds/rec/ and src/creditsdata.ts.
  [old 142]
- ENGINE START SOUNDS and ROTARY VOICE (owner 12-15, both passed 12-16, the default): starting
  sounds go by FUEL: DL1 (a Citroen Saxo 1.1) for EVERY petrol engine, the rotary too; DL3 (a Kia
  Carnival 2.9 diesel) for EVERY diesel; electric cars none. Heard where the car is, up to 80 m,
  only when an engine really goes from off to on: a parked car woken, or a dead engine mended; never
  on a reset of a running car. Its visual twin is the exhaust; no banner. ROTARY: A1 for all rotary
  engines; the only two cars are the Madza RX-Sevven and the Madza 787B. (?startsound, ?rotary)
  [old 141]
- DISTANCE (12-06): ONE law for sounds with a place: reach 20 m x 10^(loudness in dB / 20), full
  inside a tenth of that, then falling with distance, faded over the last 30 % and duller far away.
  Other cars' engines reach 65 m, with Doppler. Not by place: your own car, road sounds, wind, rain,
  the stadium crowd. (?sounddist, ?aiengines, src/audiodistance.ts) [old 111]
- SOUND TWINS AND SURFACE VARIETY (passed 12-08): lightning with the thunder, the BEST blink, the
  pit stop's results and the Dakar gate poles all follow their sounds' clock. Every ground has its
  varied loop. The ground rows of the sound table (gravel, grass, snow, ice) swing by up to 10 dB
  from run to run, because the voices' timers are in real time; check ground loops in the game
  instead. [old 112]
- ROAD SOUNDS (passed 12-06, the only road sounds): real recordings. A squeal blended by the kind of
  slide (corner, brake, slide, spin), hard surfaces only; gravel and grass loops; a thump per hit
  and per kerb stripe (2.0 m). Tarmac: the road's roll. Rain: two loops by the strength of the rain.
  Snow: three crunch loops by speed; ice: a slide hiss by speed. Credits in CREDITS.md (gravel,
  grass and bumps are CC BY-SA). [old 120]
- CROWD AND WIND (passed 12-06): the crowd is the louder of the stadium START (fly-in to the green,
  then a 2 s fade; 0.8) and the PASS-BY (any crowd by its middle, any grandstand by its nearest
  edge; full within 20 m, nothing at 40 m). Wind: nothing below 161 km/h, full at 250. The owner's
  picks by ear: V2 for the pass-by (0.6; the choices were 0.45 / 0.6 / 0.8) and W3 for the wind
  (1.6; 1.0 / 1.3 / 1.6). (src/audiocrowdwind.ts) [old 121]
- TYRE AND LIQUID SOUNDS (12-06): bursts, leaks, spills and boiling water play from recorded picks;
  the game only notes the moment and the sound side plays it. All levels stand in one table.
  (?tyreliquid, src/audioliquid.ts) [old 122]

### Ground, light and weather, as passed in October

- ONE-SYSTEM CLEAN-UP (10-19): every approved feature below is the only way the game does that job;
  the old paths and their switches are deleted. What remains are test tools (?night=, ?rain=,
  ?report=1, ?skip=, ?dpr=, ?autopilot=). The ground is drawn by the graphics chip only (WebGL2;
  owner: "do it and let me test"). [old 617-620]
- PASSED 10-15 TO 10-18, drawing: the ground on the graphics chip (floor, zones, hill shading; tiles
  for the rest), the zoom hold with smooth moves, steady frame pacing, the minimap (highway too),
  grippier grass, the Lab split. Cars: look B, turned and scaled at screen sharpness, not strict
  pixel art (pre-turned pixel art was the choice not taken). Skid marks do not quiver; track edges
  hold still while zooming. The joker lane shows on the minimap and RESET puts you back onto it. The
  pause menu's HUD list switches each piece on or off (never the controls). Screen sharpness is held
  at 1.5 (?dpr=2 = the old). No fly-in behind the menu; pictures are painted while loading; the race
  starts without a jolt. The game loads as one file (?bundle=0 for separate ones). [old 621-636,
  647-648]
- PASSED 10-18, ground and cold: mud freezes by frost, driven or not. Sand dents most easily (dry
  too, 45 cm deep at most), dry mud at half the wet rate, gravel like sand but slower, both faster
  when wet. A churned gravel puddle leaves dirt. Ice melts at half snow's rate; dry winters are
  frosty. One order of cold covers: water over snow over ice; snow never lies on water; driven ice
  breaks to water. Dry dirt turns to mud 1 time in 4; damp sand and gravel wear. Tyre marks fade
  block by block. Hot tyres clear water and ice faster; tyres cool toward a mix of track and air.
  The track temperature gauge and km/h or mph, C or F. [old 636-646]
- THE A FIXES (10-24, "all pass"): the sky's twilight colour only in its share of the dark; rain and
  snow ease in two stages; car lights kept off bridge decks; every car held in its grid slot through
  a circuit's rolling start; snow and ice only from the weather; damp ground a small loss of grip
  with fewer, smaller puddles; locked wheels heat their tyres; dry gravel turns to sand when hot.
  [old 649-653]
- ALSO 10-24: PULLING AWAY shows only when you really lead; traffic eases onto its lane; punctures
  by what you hit; short grass a pale striped lawn, grass with fine blades; the highway's street
  lights every 34 m, alternating sides; the Sandbox keeps its sample puddles; melting snow and ice
  leave their water; driven ice cracks (more grip, wears faster). 10-25: reversing lights on every
  car ("slightly bright", so the beam is 0.25 and the glow 0.7 of a brake light's). [old 654-662]
- EVENT LIGHTING (10-25, "all pass"): backlit boards with a faint halo, marshal beacons, coloured
  festoons on stands and fairy lights on rallies, the start gantry's light bar, pit lamps, light
  from caravans, floodlights in tyre rings at the tightest corners, village street lights; a knocked
  lamp settles steady or dies by how much light it lost. [old 663-667]
- ALSO 10-25: car lamps flicker after a hit, then work or die by damage; wooden marshal huts smash;
  hot brakes glow at night after several hard stops (handbrake: the rears); trees are solid only at
  the trunk, with canopies over the cars. BUSHES: square pixel clumps you drive through (heavy drag,
  a light dent, a chance of a puncture), flattened to long grass; on stages, circuits, rallycross
  and test levels. [old 668-675]
- WEATHER (10-17/18): a season slider sets the chances of rain, snow, dry, hot and super hot, the
  temperature and the state of the track; it can change in a race; it must add no lag. ONE water
  system, extended, never a second one. Passed: the season and weather rows, changing weather, wet
  grip per surface, the wet look, puddles and snow from the weather, cold freezing the water.
  Sliding wheels wear the ground twice as much. Tyre wear too: RESTART gives back the set from the
  event's start, RESET keeps the race. [old 738-742, 760-762]
- WEATHER AND TYRES (10-18, "yes all"): tyres warm sooner and hold their heat; slides, spins and
  donuts wear them 2 to 3 times as fast, hot slides more, cold ones no extra. More puddles than
  snow, half on the road; the racing line refills in the rain; water is tinted by its ground. Packed
  snow breaks into snow or ice 50:50. Wet tyre lines fade within 10 to 50 m. [old 743-749]
- COVER FIELD AND WINTER (10-18, "all pass"): rain and snow build in small patches until they coat
  the track; heat dries and melts them back, on every level. Every level follows its weather (a snow
  stage may be played hot and melt; a desert snowed on). What lies under a level's own snow "depends
  on the track". A normal track's settled start snow is about a quarter of the first try. Snow is
  drawn see-through by depth (keep). [old 750-759]
- MUD (10-24, "all pass"): it thickens only with water; a level's own mud and the highway's ploughed
  fields dry in the heat; worn dirt goes to mud less and to gravel more the hotter and drier it is.
  [old 790-792]
- LIGHTING (10-18): light fixtures are solid and street lights can be knocked: a nudge bends and
  flickers, a hard hit puts it out by degrees, a fallen one is debris. Lamps and the headlights of
  AI and traffic follow the light; the player's LIGHTS stay manual. THE NIGHT LAYER IS THE ONLY
  LIGHT: headlight beams (none drawn by day), lamp pools ("it should all be on the new glow style")
  and car lamps ("so long as it's clear"). Light comes from where the lamp's body is. It cost
  nothing measurable on the phone. The full list is in TODO-DONE.md, F. LIGHTING. [old 763-768,
  772-778]
- TIME OF DAY (10-18): ONE global clock, kept for the story and saved: 1 game day = 1 real hour, a
  season = 7 game days, UK-like days with moon phases. A start-hour slider in TEST MODE only. The
  race behind the menu follows the global time and season. The gold alarm clock beside MUTE shows
  the time. [old 769-777]
- HOME CLOCK (?homeclock, 12-24): the clock also runs on the Story home screens at the same rate;
  the main menu, Test mode and settings stay frozen. [old 850]

### Car systems (damage, leaks, sparks), as passed in October

- ONE COHERENT SYSTEM (owner 10-25): punctures, grip, pull, drag, sparks, marks, water and smoke are
  all extended, never duplicated. [old 679-681]
- PUNCTURES (10-25): a burst goes flat in about 0.5 s; debris, nails and bushes leak over 10 to 30
  s. A flat reaches the rim by a rising chance, half by about 1 km. Tyres squash with falling
  pressure. A rim or a rolled body on hard ground sparks and may break it a grade (race tarmac,
  tarmac, broken). No written PUNCTURE notice. Tyre spikes lie on the Lab and Test Track; farm
  fields by the highway have one unbroken hedge. [old 681-684, 688-692]
- SPARKS AND BRAKES (10-25): sparks are pixel art under the cars, glowing at night, only on hard
  ground, while sliding AND rolling; crash sparks from metal hits at 25 mph or more (70 % of them).
  Brake glow goes from orange to red, none while rolled. A lost wheel's tyre reads 0 C. The Lab has
  a flip ramp for testing rolls. [old 693-697]
- ENGINE HEAT (10-25): about 88 to 90 C with a sound radiator on any day. A front hit cracks the
  radiator; power fades from 115 to 130 C; about 10 s at 130 C, or no oil, SEIZES it (RESET mends).
  THE LEAK IS WATER ("the same liquid" as the rain), more the worse the leak, never a second look of
  water. [old 698-703]
- OIL (10-25, "all pass"): it ACTS LIKE WATER: whole cells, a third of the grip, black with a dark
  purple sheen, soaked up by loose ground, never dries, spreads a little by wheel and 50:50 a second
  by water. No oily tyres or marks (owner). Later oil that would spread does so 75 %, 25 % wears
  away (10-26). WATER dragged by the tyres spreads the same way, 25 % a pass (10-26). (The newest
  rules for all four liquids: LIQUIDS ONE SYSTEM.) [old 704-707, 712, 723-724]
- DEBRIS (10-26, "all pass"): a hit of about 0.3 on a corner knocks off a bumper (one an end), wing
  or door panel in the car's paint; the oldest fades past 24 pieces. Glass lies on the road, glints,
  is swept by the first tyre, with a chance of a puncture (15 % of them a sudden pop). [old 708-712]
- POST HITS (10-26, "=1 seems best"): a lamp post or tree trunk damages by the CLOSING speed at the
  spot it struck: off centre at 30 / 50 / 80 km/h = 0.21 / 0.54 / 1.00 on that corner, lighter than
  a wall below about 70 km/h (chosen over the harder 0.58 / 1.00 / 1.00). Square on the nose it
  cracks the radiator 1.5 times as much. No V-shaped dent. [old 713-717]
- ARMCO DENTS (10-26): a hit bows the rail back up to 0.8 m; a very hard one (about 115 km/h square
  on) tears a 4 m gap. A bit softer than a wall (bounce 0.2, 0.9 of the damage). RESTART straightens
  it. Paint scuffs and bent posts not done (owner: only if easy and worthwhile). [old 718-722]
- OPEN WHEELS (10-26): the exposed wheels of the F1 and F2 cars are boxes of their own: they hit
  cars, walls, posts, trees and cones; wheel on wheel is a hard kick; a hit rips a wheel off by
  chance from 40 km/h, every time at 80. [old 725-728]

## Measured lessons

What went wrong, the cause, and the rule that came out of it.

### AI and driving

- AI HANDBRAKE TURNS (owner 12-15: "the handbrake is an essential tool"; also named THE HANDBRAKE IS
  AN ESSENTIAL AI TOOL; ENGINE.md "THE HANDBRAKE TURN", docs/specs/ai-tuning.md step 7): a bend that
  grip holds under 9.5 m/s, turning more than 100 degrees on grippy ground, is taken at 1.6 times
  that speed with a straight brake, a pull timed by skill, then opposite lock and throttle. MEASURED
  on 23 cases: only Corsica and Turini 2 change (Turini 2 from 176.7 to 172.9 s, off the road 10.5
  to 5.5 s; Corsica dry 151.6 to 149.2, rain 162.1 to 161.0; worse: Corsica rain hits 18 to 22, put
  back 7 to 9, one roll). LESSON: the faster plan WITHOUT the pull is better still (171.9 s, off 3.2
  s): the plan is too careful on very tight bends and the pull adds nothing over it. The foreman was
  to decide (passed 12-16 as built). (?aihandbrake) [old 16]
- WIDE LINES (12-20/21, ?wideline; ENGINE.md "WIDE LINES", docs/specs/ai-tuning.md step 8, rounds 1
  to 5). The owner's report: the pole car brakes hard three quarters down the Sillystone start
  straight. CAUSE: the line's radius at that bend (48 m), not the width. LESSONS: a line of the
  least possible curvature is 6 % SLOWER; laps came 1.0 to 2.4 % quicker with wider lines, but at
  the top level the cars run off more (off-road time up 43 %); planning a lighter brake makes it
  lighter (0.52 to 0.60 g against 0.65 to 0.87) but costs 0.1 to 1.5 s a lap. No setting gave both
  lighter braking and no more off-road time. Kept in round 4: the lighter planned brake, the eased
  pedal, a braking share rising with skill (0.585 to 0.65), push moments; higher shares (0.70 to
  0.80) were worse. Off by default then; his phone test decides (check: see TODO.md E, AI).
  [old 554-556]
- SINGLE-SEATERS LOCK THEIR WHEELS (12-21): every F1 that left the road at the Sillystone kink had
  locked wheels (16 of 16; the road car with ABS none), because the AI's pedal was tuned for road
  cars (1.8 g) and theirs brake at 5 to 6 g. With the pedal read in road-car units locking fell from
  20 % to 1 % and laps improved by 0.3 to 3 s, but the kink offs stayed (F1 12 to 10 of 40): the
  rest of the cause is open. [old 556]
- GATE BY GATE (12-20): the first build spread the field (from under 1 m to 7 to 13 m between cars
  at a gate), but on open ground no car finished dakar-1 in 667 s, because the land off the route
  was never cleared for a car: the AI first needed to read the terrain. Fixed after that and passed
  12-21. [old 558, 567]
- LINE VARIETY OF LAID TRACKS (12-19): the first version drew sharp arches (13 m peaks over 25 m);
  laid tracks now use the live system's own numbers, with offs as smooth bumps of at least 20 m per
  metre, at 0.08 a car-km (pace 0.80) to 0.15 (0.985). [old 557]
- "CLOSED" ROUNDABOUTS (12-16): the AI took a circular lane as closed only when its first and last
  points were EXACTLY equal; four roundabouts differed by a hair (1e-15) and were read as two-way
  roads. [old 604, 76]
- GRIP PER AXLE, measured (12-19, ENGINE.md "GRIP PER AXLE"): a front-wheel-drive car going from
  tarmac to ice now loses its pull when the FRONT reaches the ice (before, 0.15 s later with the
  rear). Lap times within 0.2 s, no clear change in incidents, about 3 % more time per step. Left
  out: a left-right difference on one axle still cannot turn the car. [old 848]
- TRAFFIC THAT STANDS STUCK (12-08): a car is taken off the road only out of view, and only if
  stopped for 10 s, or badly damaged and stopped 3 s on the road. Before, 5 of 5 vanished on the
  screen; now 0 of 5. [old 898]
- THE F1 TEAMS' SPREAD (passed 12-08: "I trust that it will be accurate ... different cars having
  slightly different tuning, that's a natural spread ... pass for now"; "leave it"): the test lap
  follows body, suspension and gearbox. 5 % more power gives 0.017 s, 15 % more downforce nothing, 1
  % more grip 0.40 s, a slower gear change 0.22 s. The engine shows only in a race on the straights.
  [old 900-904]
- A ROLLING START'S WAIT AND ITS TRAILERS (passed 12-08): the wait from showing to GO fell from 13 s
  (12.5 on the highway) to 5.2 to 5.4 s, because the formation is driven ahead under the loading
  screen. On the highway the lorry's pin broke on step 1, because the trailer stood still while the
  cab did 25 m/s; it is now lined up at the cab's speed. THE BEND: the formation rolled every
  trailer over at 16 m/s; its speed is now held under 60 % of each vehicle's tipping point.
  [old 905-920]
- AI FIELD AND GHOST RUNS ARE NOT DETERMINISTIC (11-04): the same settings gave 88 and 116
  incidents. One run a side is noise: 9 or more (3 circuits x 3 draws), and a tool aimed at the
  behaviour itself. weavecheck does repeat (13, 13, 13). (Since 29 December field runs with a fixed
  seed repeat; 10 paired races is the newer rule: TODO.md D, AI.) [old 1070-1074]
- FOLLOWING MUST READ THE CAR AHEAD'S BRAKING (11-04): the AI assumed the car ahead slows as it
  would itself, so behind an early braker (a careful player) it arrived 4.3 m/s too fast.
  [old 1075-1076]
- A FORMATION KEEPS STATION ON THE FRONT CAR'S SPEED, not on the pace (11-04): from a standstill a
  stronger engine ran 4.5 m into the next slot. [old 1077-1078]
- STEPPING ROUND loose things is for small round ones: a long patch of oil or glass is not one
  obstacle nor one per square; every way tried put the field on the oil more. [old 1079-1080]
- A CAR COMING AT YOU IS NOT A STOPPED CAR (11-09): the free road to an oncoming car is what you
  cover before you meet: gap x speed / closing speed. The highway check's pace on a crashy road is
  not the game's: compare contact counts over several draws. [old 1120-1125]
- ONCOMING TRAFFIC ON A SINGLE CARRIAGEWAY needs racers who pass with care (11-09): without it they
  ran head-on into the other way's cars (244 contact steps, the field at 66 km/h); holding them to
  one lane made it worse (1,260). They now judge whether the other lane is clear for 4 s: head-ons
  5.3 to 2.1 per 10 racer-km on the twisty road. Twin carriageways are safe by their barrier.
  [old 1129-1136]
- PROJECTED TIMES (12-15, ?projtime): seven AI with the identical 2:21.35 had each been given the
  same predicted time, not a cut-off. A running car's time now comes from what it has driven; one
  not yet started gets its prediction with its own driver's 3 % either way. Marked ~ as before.
  [old 1571]
- FAIR STAGE TIMES (12-15; from the owner's REAL report on Croatia: projected 72 to 86 s, driven 85
  to 96): "elapsed divided by share" ran 2.7 to 4.5 % too quick, because a stage's early part is
  quicker. The new rule follows the car's plan and is within 1.5 %. THE PENALTY (owner): 6 % of the
  projection for the part not yet covered; with it 98 % of 2,718 projections are not quicker than
  the car's real time, on average 4.7 % slower (1 to 6 s on a 95 to 100 s stage). Your live place
  uses the same numbers as the final table. TIE RULE (owner): an exact tie ranks the player first,
  AI by a fixed draw. Wider off the tarmac: on Dakar 1 projections are 17 to 21 % too slow
  (reported, not changed). Lap races keep the old estimate without a penalty (no measurement yet:
  ask). [old 1573]
- MEASURE THE OWNER'S GAME (12-29): every AI, physics or balance comparison runs with the switches
  the links have (LINK=ai or normal, tools/lib/linkflags.mjs; the sets in linkflags.json are updated
  with each link). A field study ran with one switch of 152 and described another game. [old 1616]
- RANDOM LOOKS MADE RACES DIFFER (12-08): leaves, water drops and the lamp flicker drew from the
  physics' dice (252 draws in one Brands run), so a seed did not replay the same and the race
  depended on the phone's frame rate. RENDER-ONLY EFFECTS DRAW FROM fxRandom, NEVER Math.random.
  Left alone on purpose: menu and race-rule code. [old 1569]
- HIGHWAY RUNS: ONE START LINE, ONE FINISH LINE (12-20; owner: "it starts the 5k ticking while the
  rolling start is happening", "in single-player 5 km races it didn't trigger the finish", "both AI
  and players have the same start and finish point"): the finish is the green light's line plus the
  distance, the same for every racer; time and distance count from the green. The solo finish never
  came because the road positions were worked out only when AI were present. A solo ENDLESS run
  still has no lights and no finish. [old 1583]

### Building tracks from real maps

- A ZONE'S EDGE is blended about 6 m each way, along its BOX, so a small pattern (Dieatona's skull)
  turns into a pale blob: draw it as crisp patches. A LAKE of overlapping ovals has a scalloped
  shore: lay turned rectangles, and trim a slice at a road rather than drop it (dropping left 40 m
  gaps in Lake Lloyd). [old 1081-1086]
- WHERE A LAP STARTS (11-09): the start is the map's point nearest the one given; a straight drawn
  by its two ends put Donington's line 111 m away. Use the option that takes the nearest spot ON the
  line. [old 1098-1100]
- A POINT THAT IS NOT A NUMBER in a road makes the build run for ever and fill 2 GB (Silverstone's
  Wing pit lane, 11-09). If a venue runs out of memory look for that first. [old 1101-1104]
- TWO STRETCHES NEED 36 REAL METRES between their middles for a barrier between them at half scale
  (13 m road, barrier 2.5 m off each). Lydden's bends at 26 and 31 m touched and a car could cut
  half the lap. Measure the closest stretches of each layout and move them apart. [old 1105-1109]
- ROWS OF TYRES came out twice as close as laid ("sloppy place over lapping tyres", 11-09), because
  each short piece was split on its own: lay rows by the evenly spaced method. The same round found
  walls laid three deep, bales at infinity and a marshal hut on a kerb; venueaudit now counts them
  and leftovers are dropped. [old 1110-1119]
- NOTHING SOLID NEARER THE ROAD THAN ITS RUN-OFF (11-09): the hardest start crashes (20 cars) were
  on a gantry's far leg 1.9 m past the edge (39 m/s), street lights 2.5 m out, and a pit wall 3 m
  out inside the first corner. A wall beyond 3.5 m stops narrowing the AI's line, so it is still
  hit, half as often. [old 1137-1143]
- A FOLLOWED RAIL puts Armco about 5 m past the edge, not where the real one is (Oulton Pork,
  11-09). Where the real barrier stands further back lay it as a tyre wall: that took the start's
  hardest hit from 30.5 to 13.8 m/s. Two stretches that share a barrier get one by rule; a second
  traced line doubles it. [old 1144-1149]
- A HAND FINISH takes the first road within 3 m of its spot (11-09): put the spot more than 3 m from
  every other road, and drop an entry the build warns "meets no road" about. [old 1150-1153]
- A HAIRPIN TIGHTER THAN THE LEAST RADIUS vanishes whole (Croughed, 11-09: the lap read 1,616 m, not
  1,711). Compare the traced lap with the real one after every build, and move the legs apart to
  twice the least radius. [old 1154-1159]
- MORE FROM THE FIRST VENUES: a pit lane that loops inside a hairpin has no room at half scale (Spa:
  cut it from the map and ease it into the straight before). A tunnel whose far road is public loses
  that road and is dropped: draw a road by hand. A catch fence breaks between two stands: move the
  stand. The nodes of a raced public road are hundreds of metres apart: measure every 20 m (Le
  Manky). A barrier all round is a ring: do not flare its ends (Nordschlep). A stand wrapped round a
  hairpin is cut across it: leave it out and trace its parts (Yass Marina). [old 1165-1172,
  1177-1181, 1202-1210, 1233-1239]
- A ROAD THAT CROSSES ITSELF (Snoozuka's figure of eight, 11-10; owner: "keep the figure-of-eight as
  a drivable bridge"): "where on the lap is this point" took the NEAREST stretch, which on the
  bridge was the road below for 99 of 325 points. The road below is now a tunnel of its own and a
  car's questions are asked at its own LEVEL. [old 1182-1198]
- A PIT LANE THAT RUNS ON (Yass Marina's exit tunnel under the first corner, 11-10): a venue can say
  which ends of its pit lane do not merge. A tunnel mouth needs 8 m of straight road in and out.
  [old 1221-1232]

### Speed and smoothness

- 12-20 HEAVY LEVELS MEASURED (docs/specs/heavy-levels.md): 13 race levels each cost 32 to 44 ms of
  our work a frame on the slowed PC, with no outlier; empty test grounds 9 to 10. The phone log
  shows no level over 1.3 % slow frames. Top costs: drawing cars 6 to 10 %, the AI 8 to 14 %, tyre
  walls 3 to 5 % on two tracks; 40 to 56 % is the test browser drawing without a graphics card.
  [old 533]
- FRAME TIDY (12-21): keep the cone change; drop tile uploads, the car-picture prebuild and the
  road-edge memo. [old 501]
- HELD-THROTTLE START FREEZE (12-19): "hold the throttle off the line and the game freezes until I
  lift or 6-10 s" was a THROWN ERROR in every physics step, not a cost. A wheel spinning in place
  had opened a tyre track that the clean-up deleted under it; the frame then failed before it drew
  (272 of 420 frames on Moanaco). Fixed: an open track is never cleaned up. STILL TRUE then: an
  error in the marks code stops the whole picture; catching it there would cost one step only.
  [old 848]
- LOADING ALL (passed 12-20, "both pass"): work that used to land on the first frames after the fade
  (250 to 1,100 ms) is done behind the loading screen; the bar moves on counted work. Long levels
  still pause on their first load (a hill climb's field about 20 s in one go). Compare runs only in
  pairs: the PC's noise was double. (ENGINE.md LOADING ALL) [old 896]
- THE LOADING PAGE ASKS FOR THE TAP (passed 12-08): TAP TO START stands in the loading bar's place;
  the page stays as a cover until 2 race frames are drawn, then fades over 450 ms. Waiting for
  smooth frames only added 3 s. [old 921-925]
- A CACHE MUST HOLD WHAT ITS WARM-UP FILLS (11-12): a store of 24 textures was warmed with 27, so it
  never finished: one texture was repainted every 60 ms all session (19 % of the main thread; 34.7
  to 18.1 ms a frame once fixed). Size a store from the table it holds, and measure a few seconds
  AFTER a load too. [old 926-931]
- WHAT A FULL GRID COSTS IS ITS DRAWING (11-12): with 20 AI the cars' pictures took 48 % of the
  time, their driving almost nothing. Measure before naming the cost. [old 932-934]
- READING A CANVAS BACK STALLS and can give different edge pixels the first time (11-08). Read a
  picture once and keep it (22 % of a crash's cost was this); prove pictures by drawing a copy onto
  a canvas of its own. [old 935-940]
- A CRASH COSTS MOST IN ITS FIRST SECONDS (11-08): about 950 thrown tyres moving, and drawing as
  heavy as the physics. A slow frame makes the next one do up to 12 steps, so the two feed each
  other: read them apart, per frame. [old 941-944]
- THE OWNER'S PHONE IS THE YARDSTICK: an iPhone 17 Pro Max, Safari, often as the home-screen app.
  Our code takes about 4 ms of a 16.7 ms frame there, so the processor is not the limit. Laptop
  figures, slowed 4 times, overstate our cost: use them only to compare two versions, never as the
  reason for a change he will feel. [old 962-964]
- GRAPHICS-CHIP WORK cures visual faults on the phone, not speed, and costs smoothness: the ground
  drawn that way made Safari hold 48 to 78 frames in 15 s at Castle Kum's corners, the old way 9,
  the original build 0. Every new look is a cost in every frame for Safari: prove each with a
  recording that counts held frames before it becomes the default. [old 965-968]
- HELD FRAMES are Safari's way of showing the page: the same build in DuckDuckGo showed none while a
  Safari tab held 42 in 10 s (10-17). They cannot be seen in our own timings: count them in a screen
  recording (frames identical to the one before while things move). In that counter only the held
  frames mean anything; its step counts are noise. [old 969-972, 980-985]
- NEVER COPY PIXELS between the two kinds of canvas every frame: it took the phone's draw time from
  3 to 7 or 8 ms and juddered. [old 973-974]
- FELT JUDDER comes and goes on the same build ("juddery" and "fine" on one link, both about 0.4 %
  slow frames). One rough run is a reason for a back-to-back test, not proof. The phone has 1 to 5 %
  off-beat frames in every mode; do not chase them. [old 975-976, 1004-1006]
- SMALL PHONE FACTS: Safari rounds frame times to whole milliseconds, and pacing the frames cured
  the constant shake. The 136 m highway hitch was the mark layer moving 26 MB; it now wraps round.
  The setting preserveDrawingBuffer is needed on the iPhone. The game does 2 physics steps a frame
  on 97 to 99 % of frames. [old 977-979, 986-987]
- SCREEN SHARPNESS 1.5 instead of 2 halved the dropped frames (4.5 against 8.4 a minute) and he saw
  no blur. Changing it moves every zoom at which the ground changes method: check those after any
  change. [old 988-989, 995-997]
- DRAWING FACTS: a browser picks its edge smoothing by a shape's number of points, so the same shape
  is not always the same pixels; canvas drawing is put off until it is read, so a "reading" cost is
  often the painting; a texture kept in ordinary memory is moved on every fill; track edges jiggled
  because tiles sat on whole pixels over a ground that zooms smoothly; tyre marks quivered because a
  coarse layer was stretched. [old 990-994, 998-1001]
- LAPTOP FIGURES SWING with the machine (20 ms one hour, 38 the next, the same code): only compare
  runs made back to back, and alternate the order (on, off, on, off): the first run after a pause
  painted 3 times the tiles. [old 1002-1003, 1040-1041]
- LOW POWER MODE on the iPhone, or a hot phone, holds Safari at 30 frames a second: felt as "major
  lag". The phone report marks such a run (CAPPED AT ~30 fps): ask about it before chasing.
  [old 1010-1012]
- PHONE LOADING: as about 160 separate files the game took seconds over the tunnel before it ran; as
  one bundle it does not. Measure the phone's load with the report's own figure. [old 1007-1009]
- THE REPORT SWITCH (?report=1) records without drawing the meter (?meter=1 shows it) and records
  the menu too, with ignored taps and the slowest tap. [old 1013-1014]
- THE WEATHER FIELD costs almost nothing (Castle Kum 54.2 against 55.5 frames a second; on the phone
  in snow 0.10 % slow frames). [old 1018-1020, 1028-1029]
- WORN GROUND costs per cell where code walks them all: 3,000 on a circuit measured nothing; 15,000
  on the highway's ploughed fields is why fields dry in blocks. [old 1042-1044]
- AI COST GROWS EVENLY (11-03): about 0.15 ms a car a step on the laptop. A "jump" read from one
  figure was the game catching up (up to 12 steps in a late frame): read steps a frame and time a
  step. The owner's phone holds 20 AI at 2 ms of physics and 2 ms of drawing a frame.
  [old 1058-1062]
- BACK TO THE MENU BY ITSELF on the phone is the BROWSER reloading the page, never the game: check
  the memory at the phone's size. [old 1063-1065]
- LOOPS OVER THE WHOLE LEVEL are fine at 3 km and 500 props and show on long laps and in forests.
  (1) Every prop was tested twice a frame: 8,000 trees at Spa took the work from about 13 to 17 ms;
  props are now filed by 32 m squares. (2) Every kerb of the lap was drawn on every tile (563,000
  tests on the 10.4 km Nordschlep, 17 % of its time); now each tile draws only its own. (3) A BIG
  WATER IS HUNDREDS OF THOUSANDS OF CELLS: Yass Marina's marina is about 194,000 (memory 67 to 71 MB
  against Spa's 55 to 59); filing them by tile was proposed then, built the same day and passed
  11-10 (render/ground/covers.ts): the slowest frames 32 to 34 ms became 26 to 29. [old 1173-1176,
  1211-1220, 1245-1250]
- LESSON FROM THE FLY OVER REAL SCENERY (12-22): the PC's browser cannot paint pictures above 800 px
  in time; measure frame times on the PC only with nothing else on it (with other jobs even the idle
  menu read 100 to 150 ms). A landing needs ground far beyond the home: the floor runs 700 m north
  to south. [old 856-865]
- THE FLY'S COUNTRYSIDE (12-22/23, ?flylive): beyond every level's floor lies farmland (fields,
  woods, copses, the odd lane) for 700 m, drawn on demand, at most 240 squares kept. The overview is
  painted in bands while the menu or home idles; the first try painted it at once: a frame of 3,333
  ms. Far trees are three simple fills: 2 ms instead of 25. (render/overviewjob.ts,
  world/countryside.ts) [old 866-889]
- A HARBOUR THAT TOOK AGES TO LOAD (11-11, Moanaco: "it takes ages to load"): 340 overlapping slices
  of water each marked their ground: 21.7 s to the first frame. One box round them where that is
  smaller: 3.3 s, the same pixels. [old 1318-1322]
- SPEED PASS (12-28; owner: lag and judder on busy levels, above all the highway at night in rain).
  Measured on his phone over 1.27 million frames: everything holds 60 except the highway at night in
  heavy rain (11.7 % of frames over 25 ms; night rain 2.7 %; other levels 0.1 to 0.7 %). It does not
  grow over a session. In those minutes the phone itself slowed: every part ran 2 to 3 times slower
  together. [old 1614]
- FROM THE SPEED PASS, BUILT (switches, off by default then): ?evenpace evens the steps when frames
  fall off the 60 beat (jumps in night heavy rain 14.4 to 3.7 %); ?wheelcache files the ground zones
  in 16 m squares (their cost 2.2-3.2 % to under 0.3 %; zonesChanged() must be called by anything
  that edits the zones in play). DROPPED, not better when measured: ?rainpaint, ?hudcache (the whole
  HUD is only 1.4 to 1.8 %), ?warmcars. [old 1614]
- NIGHT LIGHT AT HALF SIZE (?halflight, 12-28, owner "looks fine"): the night layer's light is drawn
  at half size; the mean difference is 0.2 to 0.4 of 255, none over 16. 0.75 is the fall-back (one
  constant). [old 1615]
- FULL TRAFFIC IN THE TEST CENTRE (?tcperf, passed 12-17: "much better"; owner: "lighten the code
  and keep functionality", the phone fell to 40 at 100 %): a car out of view and over 60 m away,
  alone on its road, is carried along its route without physics and handed back where the road runs
  straight. A step fell from 1.58 to 0.95 ms, the worst from 192 to 59; cars stuck over a minute
  from 19 in 9 runs to 0 in 6. Not zero: 1.6 % of hand-overs end over 2.5 m from the route, and one
  car is 12 to 33 m off once in a while (cause not found). [old 1579]
- PICTURES AT LOAD (passed 12-20; owner: "the old pictures still get used as a fallback sometimes,
  mostly highways ... should load in the initial loading screen"): every menu picture (77, 84 KB) is
  read once behind the loading bar. On a slow connection all were in at 21.5 s instead of 30.5, and
  the opening is no longer. [old 1585]
- READING A RECORDING: the recording counter's "1.5x / 0.5x step" counts are matching noise: trust
  held frames only. [old 984]

### Sound

- SOUND LEVELS TABLE: run tools/soundlevels.mjs in FULL before committing its results; a filtered
  run overwrites them. The "layer plywood" row once read -101.6 (silence) only because the table was
  from a partial run; a full run reads -10.4 dB. [old 136]

### Checking that nothing else changed

- CHECKSUMS OF THE WORLD AND THE DRIVING (worldhash, simhash): when a feature becomes the default,
  compare each level's line before and after and explain every line that differs. The checksums
  themselves change with each pass; those of 12-15 and 12-16 are in the full copy at these lines.
  [old 566, 573, 589-592, 601]
- A TOOL PUTS A CAR DOWN WITH THE GAME'S OWN RESET (11-10): moved by its position alone it keeps its
  old height, flew out of the ground and crashed, a crash that was never the bridge's.
  [old 1199-1201]
- A RED CHECK ON GITHUB IS A BUG UNTIL SHOWN OTHERWISE (11-08): a "tool failure" for a day was the
  game: a torn-off wheel threw a drive shaft that had no entry. Add a new kind of part and its
  debris entry in the same change (tools/partcheck.mjs walks them all). [old 954-957]
- PICTURE CHECKSUMS COMPARE LIKE WITH LIKE (10-24): a level's result depends on which levels ran
  before it, so run the SAME list on both sides. A level built on first use was silently left out of
  every check: pick levels by what they are. [old 945-947, 958-961]
- TWO WORKERS, ONE TOOL PORT (11-10): a tool that finds its port taken talks to whichever server is
  there, maybe another worktree's older code. Each worker has its own port (CHECK_PORT). Before
  stopping a server read its PARENT process: the foreman once stopped a helper's. [old 948-953]
- PROVE AN OLD PATH THROUGH THE PAGE'S OWN SWITCHES (RAC3R_QUERY), never by a wrapper: the page sets
  the switches itself. [old 1016-1017, 1094-1095]
- GITHUB'S MACHINES HAVE NO GRAPHICS CARD: 3 to 6 minutes a level for the picture check, other
  checks several times slower. Fixed waits run out there: wait for the condition. The picture check
  runs in 18 parts (4, 8 and 12 ran past the 60 minute limit). Main's reference pictures are made
  once and kept ("50 mins seems excessive"). [old 1030-1036]
- THE PICTURE CHECK'S REACH: it covers tiles, floor patches and the weather field; the older
  painters serve only the overview and thumbnails (RAC3R_FLAT=1). Also photograph changes of look
  and read page errors. The layout check reads the HUD before the tyre picture is drawn.
  [old 1022-1027]
- FRAMECHECK numbers from before the live-race fix timed a frozen grid; it now starts the race and
  fails if nothing moved. It does NOT drive the highway: use tools/scratch/_hwframes.mjs.
  [old 1037-1039, 1053-1054]
- DRAWING NEVER USES the page's one dice (Math.random) (10-25): a look that drew from it shifted
  every later roll of the physics, and a change of look read as a change of race. Looks use
  fxRandom. [old 1048-1050]
- SEEN OR NOT: short-lived chips fade over their own life (a spark was never more than 40 %
  visible). "It isn't happening" can be "it isn't DRAWN" (11-04): check the cells AND a photo before
  touching the physics. [old 1051-1052, 1066-1068]
- NEW COLOURS in the ground palette move other pixels' nearest colour: while under test add them
  only with the switch on. ODDS rolled per cell grow with area (square bushes: 13 to 23 %): measure
  again after any change of shape. [old 1046-1047, 1055-1056]
- A LEVEL WITH MORE OR FEWER TAPE RUNS shifts the tape numbers of every later rally level (11-09):
  compare without them before calling it a change. [old 1087-1090]
- A PASS THAT CHANGES WHAT MAIN DOES fails GitHub's comparison ONCE: TAG the commit [world], [sim]
  or [look], and prove the old code WITH the switch against the new code plain: the same.
  [old 1091-1095]
- JOKER LANES count as off the road in aidrivecheck unless told (JOKERROAD=1). [old 1096-1097]
- NEVER PUT BACKTICKS INSIDE A BASH COMMAND (11-09): they run as commands. Write the script with the
  file tool. [old 1126-1128]
- MERGING PARALLEL WORKERS (12-22): two workers adding to the same tables collide on every shared
  list; keep both, then check list ends, brackets and doubled keys by hand, and give each worker its
  OWN new file names up front. [old 890-892]

## Routine

### How we plan and build

- TUNE THE AI TO THE TRACK, NEVER THE TRACK TO THE AI (owner 11-21: "we shouldn't be changing tracks
  to suit the ai really - the ai should be tuned to drive the track - coming off the track / running
  wide ect isn't good if it's always but sometimes is ok"; "we ideally want to tune our racer ai not
  change it"). Followers adjust and pressure the car ahead, never panic-brake. [old 1457-1460]
- EVERY CAR HAS ITS OWN REAL PARTS (owner 11-16: "all cars get unique parts like that... don't reuse
  stuff unless it's suitable"): the crash parts a car loses are its real ones: door count, bonnet
  and boot shapes, a van's sliding and rear doors, a bus's own panels. A shared part only where it
  truly matches. [old 1461-1464]
- ALWAYS CHECK FIRST (owner 11-30: "Always check first if working on an established project! Make
  this a rule and follow it"): before any plan, proposal, worker brief or build, search TODO.md,
  NOTES.md, BRIEF.md, TODO-DONE.md, ENGINE.md and the code for what is already agreed and what
  already exists, and build on it. No new systems unless needed; ask only where the agreed design is
  silent. Every worker brief quotes the agreed design it builds on. [old 1465-1469]
- DISCUSS AND PLAN FIRST, DOWN TO THE FUNDAMENTALS (owner 11-16: "always discuss things before we do
  them and plan them in detail and show me down to the fundamentals how it's working. Even if I
  don't understand code perfectly, show me it in brief"): before ANY build (a car, a fix, a look, a
  mechanic) the owner gets the plan: what it is, how it works step by step in plain words, the key
  numbers, a few lines of the core code explained, photos or mockups for a look, and the open
  choices. Build only on their yes. [old 1470-1475]
- EVERY NEW MECHANIC IS EXPLAINED IN THE WALKTHROUGH (owner 11-15: "Make sure it's all explained in
  the walk thru the first time an event of that type ect starts"): the first time an event of that
  type starts, its rules cards (guide.ts RULES) say what is new, in the same task as the mechanic.
  Owner 12-13: every NEW EVENT TYPE (derby, Test Centre missions, SST ...) gets a THOROUGH
  first-time introduction. Story missions also say on entry what is happening and WHY (the story
  reason), and the first learner mission or two walk the player through each thing to do. The
  walkthrough wears the MODERN menu colours (the Menu Redesign mockup), not the original ones.
  [old 1476, 1482-1488]
- REAL-WORLD DETAILS (owner 12-14): the owner cannot check real-world facts online (which road a
  stage uses, where a jump or stones really are); do not ask him to. Decide them from the map data
  and say what was assumed. Ask him about names, looks and feel. [old 1481]
- FILL GAPS, DO NOT RUN AHEAD (owner 12-26: "don't go too mad. We only need to fill gaps... don't go
  too far ahead with story mode. I want to approve stuff as we go"): extra work is small batches of
  tracks and cars where something is thin. That night: Knobhill "The Hill" and part-reversed Fuji
  for drifting; six cars (JAGWAR E-Type and X-Type, LOTUSS Elise and Esprit, ASTON MARTYR DB5 and
  DBS). Not started then: the other 27 cars, more hill climbs, the off-road test hill, the five
  fully modified banger championships. [old 1612]
- THE GAME'S STANDARD SWITCHES (12-29, owner: "the link is huge"): src/core/standard.ts lists the
  switches that are on in every page (?name=0 turns one off). A new feature starts off and moves
  into the list once the owner is happy with it; links name only what is being tried. Node tools
  name their switches or use LINK=normal. [old 1617]

### Working with the helpers

- RULE (owner 12-20): SPEED UP THE WORKERS, ALWAYS: start the next queued job the moment a slot
  frees; tight briefs that point at existing tools, files and past results; the foreman's merge
  checks side by side in one run; related changes bundled into one job; a worker's first results
  reviewed early. Never by cutting the agreed testing ("stay as we are" on smaller batches). A
  change to HOW we test, or more PC capacity: ask first. [old 534]
- BRIEFS RESTATE THE FULL RULES every time, never "rules as before" (owner 11-12). Helpers do not
  push; the foreman stacks their commits on one branch and runs the checks once. (from the foreman
  handover)

### Worktrees and commits

- WORK IN A WORKTREE, never the served clone: `git worktree add -q --detach ../rac3r-wt
  origin/main`, then a node_modules junction (`cmd //c mklink //J`). Clean up: `cmd //c rmdir` the
  junction FIRST, then `git worktree remove --force ../rac3r-wt`; the clone's node_modules must
  still have 77 entries. [old 1425-1428]
- COMMIT TAGS (11-07): a commit MEANT to change the simulation or the AI says [sim], level data
  [world], pixels [look]; the check then reports that difference instead of failing. Without a tag a
  difference fails: it was not meant. A level change that moves anything drawn needs [world] [look];
  an AI change moves the photographed cars, so [sim] [look]. The push to main needs only `verify` on
  that commit; a red picture check that shows only the levels you meant is no reason to run
  everything again. [old 1489-1495]
- TO MAIN: commit; push to a foreman/<name> branch (`git push origin
  HEAD:refs/heads/foreman/<name>`); wait for EVERY check: `verify`, `checks` (the suite) and the 18
  picture shards (11-10: `verify` alone passed a commit whose `checks` failed); push to main (`git
  push origin HEAD:refs/heads/main`); delete the branch; then move the served clone (`git fetch -q
  origin && git checkout -q --detach origin/main`). [old 1451-1456]
- GITHUB'S CHECKS ARE FREE BUT QUEUED (owner 11-11: "note that in any handover"): the repo is
  public, so minutes cost nothing, but only about 20 jobs run at once and EVERY push to any branch
  starts 20. On 11-11, 93 runs in a day made the suite take about 1 hour instead of 15 minutes. So:
  push a foreman branch only when the work is ready for main; stack several workers' commits and run
  the checks once; cancel the runs of branches that are out of date (`gh run cancel <id>`); a commit
  that changes only .md files needs `verify` alone. [old 1439-1445]
- WHEN GITHUB CANNOT INSTALL THE BROWSER ("Temporary failure resolving ... ubuntu.com": their
  outage, not our code): run the same steps ourselves (about 20 minutes, one heavy browser run at a
  time): on a base worktree of main `worldhash --highway 20 save` and `simhash save`; on the branch
  `runall --skip renderhash,simhash,worldhash,verify`, `simhash`, `worldhash --highway 20`; or run
  the failed jobs again later. [old 1445-1450]
- WHERE THE COPIES ARE: the foreman works in rac3r-wt; each helper in a folder of its own under
  rac3r/.claude/worktrees; the served copy, which the owner plays, is rac3r. Nobody runs git in
  another's copy. (from the foreman handover)
- PICKING UP A SESSION THAT WAS CUT OFF: TODO.md section B first; then read the tail of the newest
  large session record on the laptop, then `gh run list`, the browser lock and `git status` in the
  foreman's copy. (from the foreman handover)
- THE OWNER'S LINK: the server's and the tunnel's process numbers are in a log file on the machine
  that serves the game, never in the repo; nor is the link itself. If the link stops answering:
  start the tunnel tool again for that server, write the new numbers in the file and give him the
  new link. (From the foreman handover, when the laptop served it on port 8080; since then the
  gaming PC serves it on its own port. Where they differ, TODO.md section B holds.)
- PORTS ON THE LAPTOP: 8080 is the owner's and 8097 the foreman's test build: nobody else uses,
  stops or restarts them. Helpers have ports of their own, first 8090, later 8190 to 8199. (from the
  foreman handover and HEY-CLAUDE.md)
- THE BROWSER LOCK: browser tools run one at a time and hold the lock file .browser-busy. A lock
  left by a session that was stopped is out of date once no browser is running. (from the foreman
  handover)

### Proofs and checks

- PROOFS: `npm run verify`; `node tools/settingscheck.mjs` for switches; `renderhash` (pixels) only
  for drawing changes, with `--only <levels>` locally (the full set takes about 2.5 hours on the
  laptop and belongs to GitHub's 18 shards); `simhash` and `worldhash` for physics and level
  changes. Reuse saved references between changes. For a change meant to alter pixels prove the old
  path the SAME with `RAC3R_QUERY=<switch>=0`, then save new ones. [old 1429-1433]
- PHOTOGRAPH visual changes at 844x390 and 390x844 and look at them before reporting. [old 1434]
- MENU THUMBNAILS: when a level is added or its look changes, `node tools/thumbs.mjs <id,...>`
  paints its thumbnail; tools/thumbcheck.mjs fails on a level without one. The menu no longer paints
  them itself (the first TEST MODE tap after an update froze 37 to 49 s on the laptop).
  [old 1435-1438]
- PHONE RUNS: `node tools/phonereport.mjs <report log> --since <UTC time>`; the log's path is in the
  owner's README and the test server's start-up. [old 1496-1497]
- LONG TOOLS run in the background and write to a file. One heavy browser tool at a time (6 GB
  laptop). Stop processes by PID only. [old 1498-1499]
- SMALL TRAPS: long inline text in the Bash tool can fail to parse: write a script file and run it.
  `npm run verify | tail` returns tail's result: `set -o pipefail` before a commit or push. Delete
  lines with `sed '/pattern/d'` or a node script, not an Edit whose old text starts with a new line.
  Never edit `src/` in the worktree a proof is running from: the tools load it as they go.
  [old 1500-1504]
- READING GITHUB'S LOGS: with the portable GitHub CLI, `run view <id> --log-failed -R
  staystale/Rac3r` (its path is on the laptop only, left out here: private); without it only pass or
  fail can be seen. [old 1505-1506]
- A HELPER SESSION IN PARALLEL (11-08): its own worktree and its own CHECK_PORT (the helper
  8090-8110, the foreman 8121). A tool starts its server on 8090, and one that finds another
  worktree's server USES IT: the proof then measures the other's code. One heavy browser run at a
  time across both, with the lock file .browser-busy round it. While a helper works laptop frame
  times are noise: compare shares, or wait. [old 1507-1513]

### Code and repo rules

- TYPESCRIPT CONVERSION ON HOLD (owner 10-25): keep building in TypeScript, convert old .js later. A
  .js file that a feature rewrites becomes .ts first, in its own commit proved the same; one it only
  touches gets a one-line call into new .ts code. [old 676-678]
- NEW MODULES ARE TYPESCRIPT (.ts) (owner 10-18); the remaining .js files are older. [old 789]
- ITCH.IO: pushed on 10-24 on the owner's word (recipe in the next entry; page photos are
  made by tools and uploaded by hand on the edit page). Push again only when he says so.
  [old 793-795]
- HOW TO PUSH TO ITCH (only after the owner's yes, asked again every time). (1) `npm run build` in
  the worktree. (2) Make a new dated folder with `dist/index.html`, `dist/game.js`, the repo's
  `manifest.webmanifest` (the build does not copy it) and `dist/assets/` without `fonts/README.md`
  and `game.js.map`. (3) `node tools/scratch/_staticcheck.mjs <folder>`: both phone sizes, nothing
  missing, no errors. (4) Push the folder with itch's own tool: `butler push <folder>
  fuzzlepun/rac3r:html5 --userversion <date>-<commit>`. The key is read straight into the command
  and never printed; where it is kept is in the README outside the repo. (5) `butler status
  fuzzlepun/rac3r:html5` until the build is up. (from the foreman handover)

## Machines

### The two computers

- THE LAPTOP (6 GB): builds, verify, photos and the lighter checks (propcheck, barriercheck,
  venueaudit, crestcheck, thumbnails). It runs short of memory: check before a browser run; under
  900 MB stop. (Newer rule: tsc, lint and node checks go to the PC; see the workers' rules.)
  [old 1517-1518]
- THE SECOND PC (8 GB, the gaming PC, key login; commits sent as a git bundle): the heavy checks:
  worldhash, AI fields, lapdriver, framecheck. Its browser has no graphics chip there, so its frames
  are slow to show (Knobhill without AI: frame 66.6 ms with work 25.9). [old 1519-1522]
- CALIBRATED (11-14, Knobhill RX by day, work per frame): with 20 AI the laptop slowed 4 times took
  200.9 ms, the PC 214.5; without AI 20.2 and 25.9. So the PC slowed 4 times stands for the
  slow-phone test too (1.07 to 1.28 times the laptop's work); unslowed it is no phone. Compare
  timings only between runs on one machine. [old 1523-1528]
- PC RESULTS ARE VALID ONLY UNDER THEIR "PC repoN at <sha>" LINE (12-22): a failed fetch once let a
  job run on an older build. pc-run.sh now stops then. A result without that line, or with a
  "fatal", is from another build: run it again. [old 1529-1535]
- THE SECOND PC, THE OWNER'S TERMS (11-14, his OK): it is on only when he turns it on. It has 8 GB,
  Node 24, Git and Edge; the game is cloned there from a git bundle with `npm ci` done; touch
  nothing else on it. Give it jobs SPLIT from a helper's list, never copies of them: "don't double
  do work". (from the foreman handover)

## Tools worth knowing

### Cars and levels

- CARS (11-15): `tools/newcar.mjs <id>` runs every check for one car onto one sheet: its figures
  beside the real car's, handling, tyres, parts, AI field, pictures, a real crash and a race shot
  (shots/newcar/<id>/; CHECK_PORT; --no-browser for the numbers alone). `tools/newcarstart.mjs
  <spec.json>` (--template for an example) makes a new car's row from the nearest car, each field
  marked REAL or COPIED. [old 1539-1546]
- ROAD CLASSES (12-22): `npm run verify` also runs `node tools/classcheck.mjs --road`: each road car
  is in exactly one class. [old 1595]
- LIGHT WHERE IT MUST NOT FALL: `tools/lightleak.mjs [level ...] [query]` (11-12) photographs a
  car's lamps at every tunnel and deck and marks a LEAK. Run it after any change to the night layer,
  a crossing or a deck. [old 1547-1551]

### Speed, pictures and the browser

- `tools/tilecost.mjs` (tiles by reason), `tools/framecheck.mjs <level> [query]` (frame times),
  `tools/profile.mjs`, `tools/phonereport.mjs`, `tools/renderhash.mjs` (`--only`, `--shots`),
  `tools/shotdiff.mjs`, `tools/zoomcheck.mjs`, `tools/scratch/carmock.html` (car drawing mockup),
  `tools/edgecheck.mjs` (does the white edge line move rigidly; `--control` = the noise floor),
  `tools/drawload.mjs` (drawing asked per frame, per layer), `tools/scratch/_aiprof.mjs` (AI cost),
  `tools/scratch/_memprobe.mjs` (memory at the phone's size, page errors). [old 1552-1558]
- BROWSER TOOLS open the game with `gotoGame` (`tools/lib/browser.mjs`): the page's load event comes
  before the game is there, and Edge 155 never runs the default frame-by-frame wait under the
  fixed-dice script (use a timed one). Tools not yet moved to it may read the game too early.
  [old 1559-1562]
- THE PHONE REPORT (12-15): every ?report=1 post carries the run (car, difficulty, AI count, event,
  track), and each race end posts its results table; tools/phonereport.mjs prints them. [old 1571]
