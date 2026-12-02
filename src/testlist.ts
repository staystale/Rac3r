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
    id: 'liftfirst',
    added: '2026-12-02',
    name: 'AI held up behind a slower car lift first, brake only if still closing',
    where: 'Test link + &liftfirst=1: a race VS AI at Dongington, wet and dry; sit in the pack',
    try: 'Watch the brake lights of cars stuck behind slower ones: fewer flickers, the same gaps.',
    wrong: 'Cars running into the car ahead, gaps opening wide, or more brake lights than before.',
  },
  {
    id: 'aiupgrades',
    added: '2026-12-02',
    name: 'The AI vary their upgrades only in an event with a spec: none yet, so all stock',
    where: 'Test link + &aiupgrades=1&upgradelooks=1: TEST MODE > a track > VS AI',
    try: 'Race VS AI: every AI car is at its stock (no upgraded parts on them, the pace as '
      + 'without the switch), and the setup has no AI UPGRADES row.',
    wrong: 'An AI car with upgraded parts or a different pace, or an AI UPGRADES row in the '
      + 'setup.',
  },
  {
    id: 'hairpinfollow',
    added: '2026-12-02',
    name: 'AI stuck behind a car brake as their own plan does: fewer nudges into hairpins',
    where: 'Test link + &hairpinfollow=1: a race VS AI at Dongington (the Melbourne and Goddards '
      + 'hairpins) and Moanaco, wet and dry',
    try: 'Watch cars queued behind another into a hairpin: they brake a touch earlier and stop '
      + 'nudging the car ahead.',
    wrong: 'More nudges, cars dropping well back, or a slow train into every corner.',
  },
  {
    id: 'springcolours',
    added: '2026-12-02',
    name: 'Spring colours by SUSPENSION level, in a crash too',
    where: 'Test link + &upgradelooks=1&springcolours=1: TRY SUSPENSION above stock, crash hard',
    try: 'Tear a wheel off: the strut left on the car and the one thrown take the level colour '
      + '(5 yellow, 6 orange, 7 red, 8 purple, 9 pink, 10 gold); at stock they are steel.',
    wrong: 'A coloured spring at stock, the same colour at two levels, or the thrown strut and the '
      + 'one on the car in different colours.',
  },
  {
    id: 'rustgrade',
    added: '2026-12-01',
    name: 'Rust by QUALITY: 1 almost all rust, 2 heavy, 3 spots, 4 faded',
    where: 'Test link + &upgradelooks=1&rustgrade=1: GARAGE, QUALITY, TRY 1 to 5, then drive',
    try: 'QUALITY 1: the car almost all rust with dark holes; 2 big rust patches; 3 a few spots '
      + 'and a dent; 4 faded paint, roof too; 5 and up clean; 9-10 a shine. BODY changes no rust.',
    wrong: 'Rust on the glass or lamps, rust at QUALITY 5+, rust that moves between frames, or '
      + 'two cars of the same model rusted differently.',
  },
  {
    id: 'paintlock',
    added: '2026-12-01',
    name: 'PAINT unlocks at QUALITY 5 and BODY 3; RIMS at QUALITY 3 and BODY 2',
    where: 'Test link + &paintlock=1: GARAGE, a car at QUALITY 4 or BODY 2 (TRY it)',
    try: 'PAINT is greyed with what it needs (NEEDS QUALITY 5); TRY QUALITY 5 and it opens at '
      + 'once. With &testreset=1, leaving the race locks it again if the stock is under.',
    wrong: 'PAINT open below the levels, locked above them, a banner, or the lock lagging a '
      + 'level change.',
  },
  {
    id: 'roadversions',
    added: '2026-12-01',
    name: 'Rally / RX cars as their road cars, the rally spec by levels; their class by levels',
    where: 'Test link + &roadversions=1&upgradelooks=1 and the batch 3 and 4 car switches: GARAGE',
    try: 'The Fabia, DS3, Puma, 037 are road cars in road colours (no flares, wings, stripes or '
      + 'numbers); TRY BODY 5 / 8, SUSPENSION 6, ENGINE 7 and the rally parts appear; drive one.',
    wrong: 'A race part at stock, one missing at its level, a car too slow or fast for its road '
      + 'figures; at its rally levels VS AI not its rally class (R5 SPEC names), or road cars.',
  },
  {
    id: 'upgradeprice',
    added: '2026-12-01',
    name: 'Upgrade prices in the test garage: shown in gold, never charged',
    where: 'Test link + &upgradeprice=1: GARAGE, any car, an UPGRADE screen',
    try: 'Pick levels above the fitted one: the price grows each level (an everyday hatch '
      + '£220 a first step up to £15,000 for 10), by the car value: an MX-5 or a banger '
      + 'cheap, a classic RS2000 or AE86 dear, a race car dearer. TRY still costs nothing.',
    wrong: 'A price on a level at or below the fitted one, a price that falls as the level rises, '
      + 'money taken, or the line wrapping badly.',
  },
  {
    id: 'upgradelooks',
    added: '2026-12-01',
    name: 'Visible upgrades: most level-ups show on the car',
    where: 'Test link + &upgradelooks=1: GARAGE, TRY levels above stock, then drive any event',
    try: 'BODY 4 a cage through the glass, 5 flares and a lip, 6 a lamp pod, 7 a splitter, 8 a '
      + 'big wing; ENGINE pipes, pins, vents, a bulge; SUSPENSION a darker shadow, mud flaps, '
      + 'wheels out; DRIVETRAIN tow straps and pops on upshifts; QUALITY 1-4 worn, 9-10 shine.',
    wrong: 'A look at or below the stock level (except worn QUALITY), a part off the body or on '
      + 'the wrong car, an AI car changed, or the garage picture not matching the car.',
  },
  {
    id: 'testreset',
    added: '2026-12-01',
    name: 'Test-mode upgrades go back to stock when you leave the race',
    where: 'Test link + &testreset=1: GARAGE, an upgrade screen, TRY LEVEL n, then any event',
    try: 'Drive it: the car has the level. RESTART: still has it. Exit to the menu, open the '
      + 'GARAGE: the car is back at its stock levels.',
    wrong: 'The level is missing in the run, lost on a restart, still on the car after you leave, '
      + 'or the levels of another car change.',
  },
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
