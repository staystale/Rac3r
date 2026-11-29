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
  {
    id: 'climbends',
    added: '2026-11-29',
    name: 'Hill climbs: the road runs on past the finish and behind the start, the map as it was',
    where: 'Test link + &climbends=1: Shelsley Squalls, Prescot Free, Spikes Peak',
    try: 'Finish a run and drive on, or reverse from the start: the road runs straight on, then '
      + 'bends like a lane through the same woods or hillside, out of sight, until the map runs '
      + 'out (Shelsley 1.5 km / 0.8 km, Prescot 0.65 / 0.35 km, Spikes Peak 1.5 / 1.5 km). Look '
      + 'at the map: the same size, trees and ground as before.',
    wrong: 'A bigger map or new rows of trees, a tree on the new road, a bend you cannot drive, '
      + 'the timed run changed, or a slower frame rate.',
  },





];
