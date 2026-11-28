// testlist.ts — THE TEST QUEUE (requirement: can we have a to test feature list somewhere in the
// pause menu while we are testing it should be updated when we add new features and remove approved
// features). Shown in the PAUSE menu, TEST MODE only (menu.ts pause -> TESTING).
// THE RULE (CLAUDE.md §1): every feature handed over for a phone test gets an entry here IN THE
// SAME TASK; when the user approves it, DELETE the entry (and note the verdict in TODO.md). Keep
// each line short: it is read on a phone, mid-session.
//   id     stable key            added   date it went in (yyyy-mm-dd)
//   where  how to get to it      try     what to do      wrong   what would count as a bug
/** One feature under test, as the pause menu lists it. */
export interface TestEntry {
  id: string; added: string; name: string; where: string; try: string; wrong: string;
}

export const TEST_LIST: TestEntry[] = [
  {
    id: 'cooldownplain',
    added: '2026-11-30',
    name: 'The AI after its flag: its normal driving, just slower',
    where: 'Test link + &cooldownplain=1: any circuit or RX track VS AI; finish behind them',
    try: 'Watch the AI that have finished while you finish: they should drive as in the race '
      + '(same line, pull out of corners normally) at about 72 km/h, easing down after the line.',
    wrong: 'They crawl out of corners, bunch up, surge, brake hard just after the line, or do '
      + 'anything they would not do racing.',
  },
  {
    id: 'chassis',
    added: '2026-11-30',
    name: 'Upgrades step 2: SUSPENSION (grip, dampers) and BODY (weight, toughness, punctures)',
    where: 'Test link + &upgrades=1: GARAGE > UPGRADES (the SUSPENSION and BODY rows), then race',
    try: 'Suspension 1, stock, 8, 10: corner grip and kerbs; body the same: crash into a wall at '
      + 'about 50 km/h - a heavy car (a van) should take less damage than a light one.',
    wrong: 'No difference between levels, a stock car changed in anything but its crash damage, '
      + 'or a car breaking far too easily or never.',
  },
  {
    id: 'pittiming',
    added: '2026-11-30',
    name: 'AI pit stops spread over the race, as the joker is taken (and their start fuel to it)',
    where: 'Test link + &pittiming=1 (with &pitstuck=1&pitpick=1): an F1 race VS AI with pit '
      + 'stops, 15-20 AI - 3 laps, and 5+ laps (a fuel race)',
    try: 'Watch the pit lane each lap: a few cars come in on each lap, not the whole field '
      + 'after lap 1; one stuck behind a car or covering a rival who has stopped may come in a '
      + 'lap early. No AI should run out of fuel.',
    wrong: 'The whole field queueing into the pit lane on one lap, AI stopping twice, AI running '
      + 'dry, or AI never stopping in a race that needs it.',
  },
  {
    id: 'faults',
    added: '2026-11-30',
    name: 'QUALITY: random faults by level (about 3 a race at 1, very few at 7-8)',
    where: 'Test link + &upgrades=1&faults=1: GARAGE > UPGRADES > QUALITY, then race VS AI',
    try: 'Race at QUALITY 1, at stock and at 10: power losses (mostly mild, now and then a '
      + 'cut-out) with smoke and pops, a tyre slowly going down, a leak DRIPPING on the road '
      + '(water grey-blue, oil purple), steam or the oil light; RESET mends them. AI too.',
    wrong: 'Faults too often or never, a fault that RESET does not mend, a fault you cannot see on '
      + 'the car, or a banner or message about it.',
  },
  {
    id: 'aisight',
    added: '2026-11-28',
    name: 'AI rework F: each AI reacts only to the cars it can see, after its reaction time',
    where: 'Test link + &aisight=1: a race VS AI at Moanaco (walls, the tunnel) and Brands',
    try: 'Watch a crash just past a blind corner: the cars behind find it late and some hit it; '
      + 'in the open and in the tunnel they see each other as before.',
    wrong: 'Cars braking or swerving for a car behind a wall, piling into cars in plain view, or '
      + 'more crashes in the tunnel.',
  },
  {
    id: 'gravelwear',
    added: '2026-11-30',
    name: 'Worn gravel: the sandy patches on a dry line are a thin layer, not deep sand',
    where: 'Test link + &gravelwear=1: Sweaty Lamb (or any gravel stage), a hot day, VS AI',
    try: 'Race a few laps: the line wears to sandy patches as before; drive over them and pull '
      + 'away on them uphill. Watch the RWD AI (Escourt, Volvoh 240) on the climbs.',
    wrong: 'The worn patches look different, deep sand at the side of a track grips like '
      + 'gravel, or a car still sits spinning on a sandy patch.',
  },
  {
    id: 'gravelspin',
    added: '2026-11-30',
    name: 'Wheelspin on gravel and dirt keeps most of its push',
    where: 'Test link + &gravelspin=1: any gravel or dirt track, a RWD or FWD car',
    try: 'Pull away flat out and power out of hairpins on gravel; drift it on the throttle.',
    wrong: 'It feels like grip, not loose (no drift on the throttle), or spins away on tarmac '
      + 'differently from before.',
  },
  {
    id: 'pitpick',
    added: '2026-11-30',
    name: 'Pit boxes chosen on entering the lane, for you and the AI; the AI stop near enough',
    where: 'Test link + &pitpick=1 (with &pitstuck=1): an F1 race VS AI with pit stops - a big '
      + 'field (15-20 AI) at Sillystone, Brands Snatch or Moanaco',
    try: 'Drive into the pit lane: your box is marked (orange, its arrow, the minimap dot) only '
      + 'as you enter it - the free one furthest along. Watch the AI: each takes a free box, '
      + 'stops in it near enough, and one that rolls past takes the next free box.',
    wrong: 'A box marked before the lane, two cars in one box, an AI driving past its box with '
      + 'no stop, an AI pulling out across one turning in, or AI parked crooked half on the '
      + 'fast lane.',
  },
  {
    id: 'upgrades',
    added: '2026-11-30',
    name: 'Upgrades step 1: ENGINE and DRIVETRAIN levels 1-10 in the test garage',
    where: 'Test link + &upgrades=1: TEST MODE > a track > GARAGE > UPGRADES, then race the car',
    try: 'Set a car worn (level 1-2), at stock and upgraded (6, 8, 10); TRY it and drive: power, '
      + 'top speed and gear changes should follow the level. The garage shows a panel per stat '
      + '(its pips, its measured numbers, UPGRADE); its screen: big pips, NOW / LV / GAIN, TRY.',
    wrong: 'A stock car driving differently from before, a level that changes nothing, a car that '
      + 'goes wild or breaks at a high level, or the rows not fitting the screen.',
  },
  {
    id: 'wallshoulder',
    added: '2026-11-29',
    name: 'Highway rivals pass on the hard shoulder, a slip road or the verge when the road '
      + 'ahead is full of traffic',
    where: 'Test link + &wallshoulder=1: HIGHWAY racing VS AI with traffic (motorway, dual, '
      + 'single, Deaf Valley)',
    try: 'Watch rivals behind traffic in every lane: from the lane beside it, one may run down a '
      + 'clear hard shoulder, a slip road or with two wheels on the verge, then come back into '
      + 'the first lane with room. With any lane clear, they stay on the road.',
    wrong: 'Rivals living on the shoulder or verge with a lane free, undertaking a car that is '
      + 'moving over, cutting back in onto a car, hitting a post or barrier, more crashes, or '
      + 'slower rivals.',
  },
  {
    id: 'twocv',
    added: '2026-11-29',
    name: 'Car batch 5: the Citrone Too-See-Vee (Citroen 2CV6), ROAD / Hatch '
      + 'up to 1.2 L City',
    where: 'Test link + &twocv=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in ROAD / Hatch up to 1.2 L City; and the highway traffic',
    try: 'Drive it: 29 PS flat twin, 585 kg, leans hard (~108 km/h, 0-100 '
      + '~35 s); ~1 vehicle in 13,000 on the highway. Crash it - its own '
      + 'parts come off.',
    wrong: 'It is quicker than the Trabant by far, has no canvas roof, or '
      + 'loses wrong parts.',
  },
  {
    id: 'fyat126',
    added: '2026-11-29',
    name: 'Car batch 5: the Fyat 126 (Fiat 126 650), ROAD / Hatch up to 1.2 L '
      + 'City',
    where: 'Test link + &fyat126=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Hatch up to 1.2 L City; and the highway '
      + 'traffic',
    try: 'Drive it: the tiny rear-engined twin (~111 km/h, 0-100 ~36 s); ~1 '
      + 'vehicle in 140,000. Crash it - its own parts come off.',
    wrong: 'It has a front grille, drives the front wheels, or loses wrong '
      + 'parts.',
  },
  {
    id: 'trabunt',
    added: '2026-11-29',
    name: 'Car batch 5: the Trabunt 601 (Trabant 601), ROAD / Hatch up to 1.2 '
      + 'L City',
    where: 'Test link + &trabunt=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Hatch up to 1.2 L City; and the highway '
      + 'traffic',
    try: 'Drive it: the two-stroke twin (~103 km/h, 0-100 ~32 s); almost '
      + 'never in the traffic (~69 in the UK). Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like the 126 or the 2CV, or loses wrong parts.',
  },
  {
    id: 'kar',
    added: '2026-11-29',
    name: 'Car batch 5: the Fjord Kar (Ford Ka Mk1 1.3), ROAD / Hatch 1.3-1.4 '
      + 'L',
    where: 'Test link + &kar=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in ROAD / Hatch 1.3-1.4 L; and the highway traffic',
    try: 'Drive it: the oval three-door, grey bumpers (~157 km/h, 0-100 ~13 '
      + 's); ~1 vehicle in 3,600. Crash it - its own parts come off.',
    wrong: 'It looks like the Fiester, has four doors, or loses wrong parts.',
  },
  {
    id: 'jass',
    added: '2026-11-29',
    name: 'Car batch 5: the Honder Jass (Honda Jazz Mk1 1.4), ROAD / Hatch '
      + '1.3-1.4 L',
    where: 'Test link + &jass=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in ROAD / Hatch 1.3-1.4 L; and the highway traffic',
    try: 'Drive it: the tall five-door (~162 km/h, 0-100 ~13 s); common: ~1 '
      + 'vehicle in 460. Crash it - its own parts come off.',
    wrong: 'It looks low and long, or loses wrong parts.',
  },
  {
    id: 'sandyro',
    added: '2026-11-29',
    name: 'Car batch 5: the Darcia Sandyro (Dacia Sandero Mk1 1.4), ROAD / '
      + 'Hatch 1.3-1.4 L',
    where: 'Test link + &sandyro=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Hatch 1.3-1.4 L; and the highway traffic',
    try: 'Drive it: the plain five-door (~152 km/h, 0-100 ~14 s); never sold '
      + 'new in the UK, so almost never in the traffic. Crash it - its own '
      + 'parts come off.',
    wrong: 'It shows up often in the traffic, or loses wrong parts.',
  },
  {
    id: 'kiyaseed',
    added: '2026-11-29',
    name: 'Car batch 5: the Kiya Seed (Kia Ceed 1.6, the first), ROAD / Hatch '
      + '1.5-1.6 L',
    where: 'Test link + &kiyaseed=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Hatch 1.5-1.6 L; and the highway traffic',
    try: 'Drive it: the five-door with ABS and stability control (~185 km/h, '
      + '0-100 ~11 s); ~1 vehicle in 1,600. Crash it - its own parts come '
      + 'off.',
    wrong: 'It looks like the Ashtray or the Madza Free, or loses wrong parts.',
  },
  {
    id: 'madzafree',
    added: '2026-11-29',
    name: 'Car batch 5: the Madza Free (Mazda3 1.6, the first), ROAD / Hatch '
      + '1.5-1.6 L',
    where: 'Test link + &madzafree=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Hatch 1.5-1.6 L; and the highway traffic',
    try: 'Drive it: the low sporty five-door (~177 km/h, 0-100 ~12 s); ~1 '
      + 'vehicle in 2,700. Crash it - its own parts come off.',
    wrong: 'It looks like the Kiya Seed, or loses wrong parts.',
  },
  {
    id: 'capuchino',
    added: '2026-11-29',
    name: 'Car batch 5: the Suzooki Capuchino (Suzuki Cappuccino), ROAD / '
      + 'Sports up to 1.2 L',
    where: 'Test link + &capuchino=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in ROAD / Sports up to 1.2 L; and the highway '
      + 'traffic',
    try: 'Drive it: the front-engined kei roadster, its turbo triple, '
      + 'governed at 137 km/h (0-100 ~12 s); very rare in the traffic. '
      + 'Crash it - its own parts come off.',
    wrong: 'It passes 137 km/h on the flat, looks like the Beet, or loses '
      + 'wrong parts.',
  },
  {
    id: 'beet',
    added: '2026-11-29',
    name: 'Car batch 5: the Honder Beet (Honda Beat), ROAD / Sports up to 1.2 '
      + 'L',
    where: 'Test link + &beet=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in ROAD / Sports up to 1.2 L; and the highway traffic',
    try: 'Drive it: the mid-engined kei roadster revving to 8,500, limited '
      + 'to 135 km/h (0-100 ~16 s); very rare in the traffic. Crash it - '
      + 'its own parts come off.',
    wrong: 'It passes 135 km/h on the flat, has its engine in front, or loses '
      + 'wrong parts.',
  },
  {
    id: 'copenn',
    added: '2026-11-29',
    name: 'Car batch 5: the Dyehatsu Copenn (Daihatsu Copen, the 659 cc '
      + 'turbo), ROAD / Sports up to 1.2 L',
    where: 'Test link + &copenn=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in ROAD / Sports up to 1.2 L; and the highway traffic',
    try: 'Drive it: the round front-drive kei roadster (~166 km/h, 0-100 '
      + '~12.5 s); rare in the traffic. Crash it - its own parts come off.',
    wrong: 'It looks like the Capuchino, drives the rear wheels, or loses '
      + 'wrong parts.',
  },
  {
    id: 'jimminy',
    added: '2026-11-29',
    name: 'Car batch 5: the Suzooki Jimminy (Suzuki Jimny JB43 1.3), OFF-ROAD '
      + '/ 4x4',
    where: 'Test link + &jimminy=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in OFF-ROAD / 4x4; and the highway traffic',
    try: 'Drive it: the little 4x4 (driven in 4H), the spare on its '
      + 'tailgate, tall and tippy (~137 km/h, 0-100 ~14.5 s); ~1 vehicle in '
      + '1,900. Crash it - its own parts come off.',
    wrong: 'It looks like the Defunder, corners like a hatch, or loses wrong '
      + 'parts.',
  },
  {
    id: 's1rx',
    added: '2026-11-29',
    name: 'Car batch 4: the Ordi Ess1 RX Kwattro (Audi S1 EKS RX quattro), '
      + 'RALLYCROSS / Supercar',
    where: 'Test link + &s1rx=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / RX Supercar; race it VS AI',
    try: 'Drive it on an RX track: a 412 kW 2.0 turbo 4WD Supercar with '
      + 'anti-lag (~210 km/h, 0-100 ~3 s here). Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like the Fiester RX, is far quicker or slower than the '
      + 'other Supercars, or loses wrong parts.',
  },
  {
    id: 'ds3rx',
    added: '2026-11-29',
    name: 'Car batch 4: the Citrone DeeEss3 RX (Citroen DS3 RX Supercar), '
      + 'RALLYCROSS / Supercar',
    where: 'Test link + &ds3rx=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / RX Supercar; race it VS AI',
    try: 'Drive it on an RX track: the strongest Supercar here (440 kW, 900 '
      + 'Nm), its floating roof and shark-fin pillars (~200 km/h). Crash it '
      + '- its own parts come off.',
    wrong: 'It looks like another Supercar, pulls weaker than the S1, or loses '
      + 'wrong parts.',
  },
  {
    id: 'c30rx',
    added: '2026-11-29',
    name: 'Car batch 4: the Volvoh See30 RX (Volvo C30 RX Supercar), '
      + 'RALLYCROSS / Supercar',
    where: 'Test link + &c30rx=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / RX Supercar; race it VS AI',
    try: 'Drive it on an RX track: the long-wheelbase Supercar (420 kW EST), '
      + 'its all-glass tailgate under the wing. Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like another Supercar, turns like the short ones, or '
      + 'loses wrong parts.',
  },
  {
    id: 'rxlite',
    added: '2026-11-29',
    name: 'Car batch 4: the Olsbugs RX Lite (the Olsbergs MSE RX Lites car), '
      + 'RALLYCROSS / RX Lites',
    where: 'Test link + &rxlite=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / RX Lites (one-make: all AI in it); race it '
      + 'VS AI',
    try: 'Drive it on an RX track: the spec car: 2.4 NA behind the driver, '
      + '231 kW, 4WD (~185 km/h, 0-100 ~4.5 s here). Crash it - its own '
      + 'parts come off.',
    wrong: 'VS AI deals any other car, it looks like the Fiester RX, or loses '
      + 'wrong parts.',
  },
  {
    id: 'c2s16',
    added: '2026-11-29',
    name: 'Car batch 4: the Citrone See2 S1600 (Citroen C2 Super 1600), '
      + 'RALLYCROSS / Super 1600',
    where: 'Test link + &c2s16=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / Super 1600; race it VS AI',
    try: 'Drive it on an RX track: a 168 kW 1.6 NA front-driver that revs to '
      + '9,200 (~186 km/h, 0-100 ~5.7 s here). Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like the Saxo Max or the other S1600s, or loses wrong '
      + 'parts.',
  },
  {
    id: 'kalina',
    added: '2026-11-29',
    name: 'Car batch 4: the Larder Kalina S1600 (Lada Kalina Super 1600), '
      + 'RALLYCROSS / Super 1600',
    where: 'Test link + &kalina=1 (with &classes2=1 for its class): TEST MODE, '
      + 'pick it in RALLYCROSS / Super 1600; race it VS AI',
    try: 'Drive it on an RX track: the slowest S1600 (140 kW), the only '
      + 'five-door (~179 km/h, 0-100 ~6.7 s here). Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like the C2 or the Punto, has two doors, or loses wrong '
      + 'parts.',
  },
  {
    id: 'puntos16',
    added: '2026-11-29',
    name: 'Car batch 4: the Fyat Puntoh S1600 (Fiat Punto Super 1600), '
      + 'RALLYCROSS / Super 1600',
    where: 'Test link + &puntos16=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in RALLYCROSS / Super 1600; race it VS AI',
    try: 'Drive it on an RX track: a 158 kW 1.6 NA front-driver (~185 km/h, '
      + '0-100 ~6.1 s here). Crash it - its own parts come off.',
    wrong: 'It looks like the C2 or the Kalina, or loses wrong parts.',
  },
  {
    id: 'folk240',
    added: '2026-11-29',
    name: 'Car batch 4: the Volvoh 240 Folkrace (a Volvo 240 folkrace car), '
      + 'RALLYCROSS / Folkrace',
    where: 'Test link + &folk240=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in RALLYCROSS / Folkrace; race it VS AI',
    try: 'Drive it on an RX track: a beginner RX car: the stock 85 kW 2.3, '
      + 'RWD, bumpers off (~178 km/h, 0-100 ~10.4 s). Crash it - its own '
      + 'parts come off.',
    wrong: 'It looks like the 740, has bumpers, is far quicker, or loses wrong '
      + 'parts.',
  },
  {
    id: 'folk900',
    added: '2026-11-29',
    name: 'Car batch 4: the Sarb 900 Folkrace (a Saab 900 folkrace car), '
      + 'RALLYCROSS / Folkrace',
    where: 'Test link + &folk900=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in RALLYCROSS / Folkrace; race it VS AI',
    try: 'Drive it on an RX track: the front-drive folkrace car: the stock '
      + '94 kW 2.0 16v (~194 km/h, 0-100 ~9.2 s). Crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like a Volvo, has four doors or bumpers, or loses wrong '
      + 'parts.',
  },
  {
    id: 'folk740',
    added: '2026-11-29',
    name: 'Car batch 4: the Volvoh 740 Folkrace (a Volvo 740 folkrace car), '
      + 'RALLYCROSS / Folkrace',
    where: 'Test link + &folk740=1 (with &classes2=1 for its class): TEST '
      + 'MODE, pick it in RALLYCROSS / Folkrace; race it VS AI',
    try: 'Drive it on an RX track: the long-wheelbase folkrace saloon: the '
      + 'stock 85 kW 2.3, RWD (~176 km/h, 0-100 ~10.5 s). Crash it - its '
      + 'own parts come off.',
    wrong: 'It looks like the 240, has bumpers, or loses wrong parts.',
  },
  {
    id: 'classes2',
    added: '2026-11-29',
    name: 'Car classes by type and engine band: VS AI races only your class',
    where: 'Test link + &classes2=1: TEST MODE, any track, VS AI with AI cars = CLASS; the garage',
    try: 'Pick cars from different classes (a 1.2 hatch, a 2.0 hatch, a van, a rally car) and '
      + 'race VS AI; look at the CLASS line and the TYPE filter in the garage.',
    wrong: 'An AI car out of your class (a Polo racing a Type R, a truck racing a tractor), a '
      + 'class whose cars clearly differ in pace, or a label cut off.',
  },
  {
    id: 'sixcento',
    added: '2026-11-29',
    name: 'Car batch 3: the Fyat Sixcento Kit (Fiat Seicento Kit Car), RALLY',
    where: 'Test link + &sixcento=1: TEST MODE, pick it in RALLY / 1L; a stage, VS AI too',
    try: 'Drive a stage: the tall little 1.1 kit car (~175 km/h), front drive, a close six-speed; '
      + 'crash it - its own parts come off.',
    wrong: 'It looks like the Mikra or another car, is far quicker or slower than the Mikra, or '
      + 'loses wrong parts.',
  },
  {
    id: 'sharade',
    added: '2026-11-29',
    name: 'Car batch 3: the Dyehatsu Sharade GTti (Daihatsu Charade GTti, Group A)',
    where: 'Test link + &sharade=1: TEST MODE, pick it in RALLY / 1L; a stage, VS AI too',
    try: 'Drive a stage: the one-litre turbo three (~180 km/h), its turbo coming in late; crash '
      + 'it - its own parts come off.',
    wrong: 'It looks like the Mikra or another car, is far quicker or slower than the Mikra, or '
      + 'loses wrong parts.',
  },
  {
    id: 'adumb',
    added: '2026-11-29',
    name: 'Car batch 3: the Vaxhaul Adumb R2 (Opel / Vauxhall Adam R2), RALLY',
    where: 'Test link + &adumb=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the 1.6 R2 car (~190 km/h), front drive, a five-speed sequential; crash '
      + 'it - its own parts come off.',
    wrong: 'It looks like the Coarsa or another car, is far quicker or slower than the 208 Rally4, '
      + 'or loses wrong parts.',
  },
  {
    id: 'pugoat208',
    added: '2026-11-29',
    name: 'Car batch 3: the Pugoat 208 Rally4 (Peugeot 208 Rally4), RALLY',
    where: 'Test link + &pugoat208=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the 1.2 turbo Rally4 car (~190 km/h), strong low down; crash it - its own '
      + 'parts come off.',
    wrong: 'It looks like the Pugoat 106 / 205 or another car, is far quicker or slower than the '
      + 'Adam R2, or loses wrong parts.',
  },
  {
    id: 'swiff',
    added: '2026-11-29',
    name: 'Car batch 3: the Suzooki Swiff S1600 (Suzuki Swift S1600), RALLY',
    where: 'Test link + &swiff=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the screaming 1.6 S1600 car on its wide flares (~195 km/h), a close '
      + 'six-speed; crash it - its own parts come off.',
    wrong: 'It looks like another car, is far quicker or slower than the Puma S1600, or loses '
      + 'wrong parts.',
  },
  {
    id: 'pumah',
    added: '2026-11-29',
    name: 'Car batch 3: the Fjord Pumah S1600 (Ford Puma S1600), RALLY',
    where: 'Test link + &pumah=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the screaming 1.6 kit car (~200 km/h), front drive, a close six-speed; '
      + 'crash it - its own parts come off.',
    wrong: 'It looks like the Saxo or the 306 Maxi, is far quicker or slower than them, or loses '
      + 'wrong parts.',
  },
  {
    id: 'meggarn',
    added: '2026-11-29',
    name: 'Car batch 3: the Renolt Meggarn Maxi (Renault Megane Maxi), RALLY',
    where: 'Test link + &meggarn=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the 2.0 kit car (~285 hp, front drive), quicker than the 306 Maxi; crash '
      + 'it - its own parts come off.',
    wrong: 'It looks like the 306 Maxi or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'coupay',
    added: '2026-11-29',
    name: 'Car batch 3: the Hiyundai Coupay Kit (Hyundai Coupe Kit), RALLY',
    where: 'Test link + &coupay=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the long 2.0 kit car (~265 hp, front drive); crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like another kit car, is far quicker or slower than the Megane, or loses '
      + 'wrong parts.',
  },
  {
    id: 'flabia',
    added: '2026-11-29',
    name: 'Car batch 3: the Skode Flabia R5 (Skoda Fabia R5), RALLY',
    where: 'Test link + &flabia=1: TEST MODE, pick it in RALLY / 2L+; a stage, VS AI too',
    try: 'Drive a stage: the modern four-wheel-drive turbo (~200 km/h, 0-100 ~4 s), its anti-lag; '
      + 'crash it - its own parts come off.',
    wrong: 'It looks like the Octayevia or another car, is far quicker or slower, slides like a '
      + 'front-drive car, or loses wrong parts.',
  },
  {
    id: 'delta',
    added: '2026-11-29',
    name: 'Car batch 3: the Lunchia Delta Intergrill (Lancia Delta Integrale, Group A)',
    where: 'Test link + &delta=1: TEST MODE, pick it in RALLY / 2L+; a stage, VS AI too',
    try: 'Drive a stage: the boxy four-wheel-drive turbo in Martini stripes, rear-biased; crash it '
      + '- its own parts come off.',
    wrong: 'It looks like another car, the stripes on its glass, is far quicker or slower than the '
      + 'Fabia, or loses wrong parts.',
  },
  {
    id: 'lunchia037',
    added: '2026-11-29',
    name: 'Car batch 3: the Lunchia 037 (Lancia 037 Rally), RALLY',
    where: 'Test link + &lunchia037=1: TEST MODE, pick it in RALLY / Group B; a stage, VS AI too',
    try: 'Drive a stage: the mid-engined supercharged rear-drive Group B car (~175 km/h on its '
      + 'close ratios), sideways on gravel; crash it - its own parts come off.',
    wrong: 'It looks like the Kwattro S1 or another car, is far quicker or slower, never slides, '
      + 'or loses wrong parts.',
  },
  {
    id: 'pitstuck',
    added: '2026-11-29',
    name: 'AI pit stops: not put back while turning into, standing in or leaving their box',
    where: 'Test link + &pitstuck=1: an F1 race VS AI at a venue with a pit lane (Brands Snatch, '
      + 'Moanaco, Sillystone, Dieatona, Snotterton), short and long races (a fuel stop), rain or '
      + 'dry',
    try: 'Watch the AI come in for their stops: each should cross into its own box, stand there '
      + 'for its menu and the work, wait for a clear lane and drive out, every time.',
    wrong: 'An AI vanishing from the pit lane or its box and reappearing on the track before the '
      + 'pit entrance, an AI coming in again lap after lap, or a car crashed or wedged in the pit '
      + 'lane that is never put back.',
  },





];
