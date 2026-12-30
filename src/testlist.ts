// testlist.ts — THE TEST QUEUE (requirement: can we have a to test feature list somewhere in the
// pause menu while we are testing it should be updated when we add new features and remove approved
// features). Shown in the PAUSE menu, TEST MODE only (menu.ts pause -> TESTING).
// THE RULE (CLAUDE.md §1): every feature handed over for a phone test gets an entry here IN THE
// SAME TASK; when the user approves it, DELETE the entry (and note the verdict in TODO.md). Keep
// each line short: it is read on a phone, mid-session.
//   id     stable key            added   date it went in (yyyy-mm-dd)
//   where  how to get to it      try     what to do      wrong   what would count as a bug
import { OLDER_TESTS } from './testlistolder.ts';

/** One feature under test, as the pause menu lists it. */
export interface TestEntry {
  id: string; added: string; name: string; where: string; try: string; wrong: string;
}

export const TEST_LIST: TestEntry[] = [
  { id: 'homegarage', added: '2026-12-30', name: 'Garages, castle 250 (?homegarage=1)',
    where: 'Story link + &homebuy=1&owncards=1&homegarage=1: detached, mansion, Carstle',
    try: 'Tap the garage: tyre rack.', wrong: 'Pop-in, a car drawn twice, a hitch.' },
  { id: 'aiplanfast', added: '2026-12-30', name: 'No hitch when the weather changes the grip',
    where: 'Any link: Pembreezy RX on a warm day; a big circuit (Sillystone full) in '
      + 'changing weather (snow, ice, rain)',
    try: 'Drive a lap with 12+ rivals while the ground gets wetter or snowier.',
    wrong: 'A short stutter about once a second while the weather moves, rivals braking or '
      + 'steering any differently.' },
  { id: 'backtex', added: '2026-12-30', name: 'No hitch after coming back to the game',
    where: 'Any link: a highway drive, leave the app for a while (the phone may wipe '
      + 'the pictures), come back',
    try: 'Drive on the highway for a minute after the return (RESUME from the pause).',
    wrong: 'A single long frame while driving after the return, a blank or wrong ground, '
      + 'a loading screen that hangs.' },
  { id: 'flylook', added: '2026-12-29', name: 'The fly\'s fields look like the game (?flylook=1)',
    where: 'Test link + the flyfields switches + &flylook=1: STORY from the menu race',
    try: 'The same fly as before. The fields from up high should have mown bands, furrows and a '
      + 'broad light and dark, in tones near our circuits\' grass, not flat blocks.',
    wrong: 'A change of tone or a line where the fly meets the level or the home, a hitch, a '
      + 'longer trip, anything different without the switch.' },
  { id: 'flyhand', added: '2026-12-29', name: 'No jerk where the fields hand over (?flyhand=1)',
    where: 'Test link + the flywarm switches + &flyhand=1 (&report=1): STORY from the menu '
      + 'race, and MAIN MENU from home',
    try: 'The same fly as before. Watch the moment the fields give way to the live game, and the '
      + 'moment they come on: the land should keep one even pace, no step back or forward.',
    wrong: 'A step or hitch in the land at either moment, a longer trip, a gap or a line in the '
      + 'fields, a page error, anything different without the switch.' },
  { id: 'owncards', added: '2026-12-29',
    name: 'A new home and new offers have own cards (?owncards=1)',
    where: 'Story link + the newevents, homebuy and deals switches + &owncards=1: earn the rep for '
      + 'a home, or wait for a sponsor offer, then come home from a race',
    try: 'After the events card (LATER) a NEW HOME card shows its name, PRICE, DEPOSIT, CARS and '
      + 'TYRE SETS; then a SPONSOR OFFER card. SHOW ME opens the home or the offer; LATER closes. '
      + 'Each is told once; the ribbon under MORE stays until you open the offer.',
    wrong: 'The home still a line on the events card, a card told twice, a card over a race or '
      + 'results, a clipped word, a button under 44 px, anything different without the switch.' },
  { id: 'flywarm', added: '2026-12-29', name: 'A smoother fly-in join and landing (?flywarm=1)',
    where: 'Test link + the flyjoin switches + &flywarm=1 (&report=1): STORY from the menu race',
    try: 'The same fly as before. Watch the moment the live game takes over from the fields (about '
      + 'two thirds up) and the start of the landing: the camera should keep an even pace, with '
      + 'no single long frame (the report counts them).',
    wrong: 'A hitch at the join or at the start of the landing, anything drawn differently, a '
      + 'longer trip, a page error, anything different without the switch.' },
  { id: 'packstyle', added: '2026-12-28', name: 'Pack styles (?packstyle=1)',
    where: 'Story link + &packstyle=1: EVENTS > a styled event card, a STYLE line under RIVALS',
    try: 'Read the STYLE line (DIRTY +2, QUICK +1 ...; it climbs with your rep) and race it: '
      + 'DIRTY blocks and leans, NERVOUS runs wide and locks up, CLEAN leaves room, QUICK '
      + 'brakes later. No STYLE line on an event without one; the old +1 DIRTY words are gone.',
    wrong: 'A rival braking less for a car ahead, the style on the wrong event, a word split over '
      + 'two lines, the style felt as one driver only.' },
  { id: 'rollsense', added: '2026-12-28', name: 'Rolling: drivers know their car (?rollsense=1)',
    where: 'The AI link + &rollsense=1: Test mode, VS AI with an estate, RIVALS slider full',
    try: 'Race an estate field (3 laps). Rivals take corners a little slower in the tall estate, '
      + 'ease the throttle and wheel as a corner pulls them to two wheels, and few go over. With '
      + 'SUSPENSION levels on your car it is harder to lift; at 70 mph and full lock no estate '
      + 'goes over.',
    wrong: 'Rivals rolling on a plain corner with nothing touching, rivals crawling in corners, '
      + 'a low car that cannot be rolled by a bad landing or a hard flick, a lorry or bus '
      + 'tipping at a different speed than before.' },
  { id: 'testlimits', added: '2026-12-28', name: 'Test race limits (?testlimits=1)',
    where: 'Test link + &testlimits=1: TEST MODE, a track, VS AI: the CLASS and bars under RIVALS',
    try: 'Drag the four bars: rivals race built up to them (quick ones near the limit). SAME AS '
      + 'MY CAR, NO LIMIT, STOCK; CLASS picks their cars. Kept after a reload. Race at 3 and 10.',
    wrong: 'Rivals at stock after a limit was set, a rival over its limit, your car refused, a '
      + 'bar under 44 px, rows over each other, a page error.' },
  { id: 'tyresimple', added: '2026-12-29', name: 'The simple tyre screen (?tyresimple=1)',
    where: 'Story link + &tyrescreens=1&tyresimple=1: GARAGE > TYRE RACK, an event card > TYRES '
      + '(Story at the detached house and up: &homebuy=1 and a bought home); Test: GARAGE > TYRES',
    try: 'ON YOUR CAR is the first box. Step to or tap a set: the box under it shows its nine '
      + 'bars, each with the change from your tyre (better blue, worse red) and a white mark '
      + 'where yours is. FILTER has the conditions and the brand. FIT THESE, SELL, the tyre '
      + 'warmer (COOL, WARM, HOT) and BACK. Detached, mansion, carstle: the middle is the garage '
      + 'floor, your cars and sets, the one picked lit or lifted.',
    wrong: 'A button under 44 px, words cut or over each other, the car or its tyre unclear, the '
      + 'event card not coming back, FIT or SELL doing the wrong thing, the scene band small.' },
  { id: 'tyrewarmer', added: '2026-12-29', name: 'Tyre warmer (?tyrewarmer=1)',
    where: 'Story link + &tyrewarmer=1: GARAGE, TYRE RACK (rep 200, or 100 + 30 from circuits); '
      + 'Test setup: WARMERS',
    try: 'Buy it (about 1,200) and pick COOL 30, WARM 60 or HOT 90: the next circuit race starts '
      + 'on warm tyres that cool on the grid. Semi-pro and up rivals have them in circuits and '
      + 'rallycross; an event from rep 900 gives all cars one (the card says so).',
    wrong: 'Anything on screen while driving, a rookie or amateur rival with one, a rival with '
      + 'one in an event that opens under rep 100, money taken twice, the save losing it.' },
  { id: 'racereport', added: '2026-12-28', name: 'Race report holds the race (?racereport=1)',
    where: 'Test link + &report=1&racereport=1: any VS AI race to its end',
    try: 'Race as usual; nothing shows. The report log gets one more block with the results '
      + '(tools/racereport.mjs prints it).',
    wrong: 'Anything on screen or different to drive, a slower frame, a page error.' },
  { id: 'deals', added: '2026-12-28', name: 'Sponsor deals (?deals=1)',
    where: 'Story link + &stickers=1&deals=1: the MORE tile and MORE > SPONSORS (NEW ribbon)',
    try: 'Open an offer (the ribbon goes), pick a spot, SIGN. Race: RESULTS show the sponsor '
      + 'lines; the parts shop shows the cut; a reload keeps it. An end is told once.',
    wrong: 'Two deals of one kind, money paid twice, a part that sells for more than it cost, a '
      + 'sticker over a race number, anything about sponsors on screen while driving.' },
  { id: 'homesounds', added: '2026-12-29', name: 'Home sounds (?homesounds=1)',
    where: 'Story link + &storyhub=1&homebuy=1&homepass=1&homesounds=1: your home on STORY',
    try: 'Once the home is on screen a quiet ambient sound fades in (wind, birds, the street; by '
      + 'night crickets, an owl, at the castle ghost wind), cars and the police pass with their '
      + 'own engine and siren, the garage and tyre rack duck it, leaving fades it out.',
    wrong: 'Sound under the loading screen or the fly, in a race or the main menu, a dead or '
      + 'doubled'
      + 'sound after the app was in the background, a bark or call that repeats, voices you can '
      + 'understand, birdsong early on, a played car clip instead of the real car.' },
  { id: 'homestreets', added: '2026-12-30', name: 'Home streets (?homestreets=1)',
    where: 'Story link + &homebuy=1&homepass=1&homestreets=1: HOMES, VIEW the terrace and the semi',
    try: 'Terrace: the row stands back, your cars and stacks on the front gardens, the street '
      + 'clear for passing cars. Semi: a road comes in from the right; visitors come in, drive '
      + 'the ring once and leave. At every '
      + 'home a car that has left comes back as another model and paint.',
    wrong: 'A car on the road or pavement, one that loops the ring twice, stops on grass, climbs '
      + 'the island or touches a parked car, the same model back at once, a car that changes '
      + 'while you can see it.' },
  { id: 'racksbycars', added: '2026-12-29', name: 'Tyre rack by cars (?racksbycars=1)',
    where: 'Story link + &homebuy=1&racksbycars=1 at the flat or semi: STORY > GARAGE > TYRE RACK',
    try: 'Stacks stand beside the first bays (flat: east of the car park, semi: east of the '
      + 'island); tap a car or a stack: the camera frames both close. Nothing is walled off.',
    wrong: 'Stacks on a bay, the lorry bay or the road, a car or stack you cannot tap, a wall.' },
  { id: 'carstle', added: '2026-12-28', name: 'Buy the Carstle, pick its track (?carstle=1)',
    where: 'Story link + &homebuy=1&carstle=1: MORE, HOMES, THE CARSTLE, BUY (rep 1500, £400,000)',
    try: 'BUY shows PICK YOUR TRACK: three outlines with length, corners and a rough lap. Tap one: '
      + 'its name, the big outline, THIS CANNOT BE CHANGED, LOCK IT IN (in full or the mortgage). '
      + 'Back out or close the game before it: nothing bought. After it: the Carstle with your '
      + 'track round the castle; EVENTS, THE CARSTLE TRACK, drives it as free laps in your car '
      + '(lap time only, nothing kept); HOME in the pause menu comes back.',
    wrong: 'A purchase with no track or a track with no purchase, a track after a reload or a '
      + 'save code that is not the one locked, a wall, tree, tower or moat on the road, a car '
      + 'stuck at the gate or the start, a page error, or the look-only Carstle changed without '
      + 'the switch.' },
  { id: 'cornerpace', added: '2026-12-28', name: 'Quicker rivals, dry circuits (?cornerpace=1)',
    where: 'Story link + &cornerpace=1: a dry circuit event, SEMI-PRO or better rivals',
    try: 'Race at 400+ rep. Higher ranks brake and corner faster, EXPERT most; rain, gravel, '
      + 'grass drive as before.',
    wrong: 'Rivals off the road or spinning more than before; rookies or amateurs different.' },
  { id: 'linkedbends', added: '2026-12-29',
    name: 'Rivals take linked bends quicker (?linkedbends=1)',
    where: 'AI link + &linkedbends=1&cornerpace=1&careerramp=1: a dry circuit race, SEMI-PRO up',
    try: 'Watch the higher ranks through chicanes and esses (Croughed 350-410 m) on clear road: '
      + 'straighter, wider; EXPERT most, SEMI-PRO a little. In a pack, or to corner 2, as before.',
    wrong: 'Rivals spinning or off on the grass more than before, ROOKIE or AMATEUR changed.' },
  { id: 'gaptest', added: '2026-12-29', name: 'A rival waits for a real gap (?gaptest=1)',
    where: 'AI link + &gaptest=1: a circuit race with a full grid, the start to corner 2',
    try: 'Rivals attack only into a lane with no car in it, and stay behind when there is none.',
    wrong: 'A queue that never passes, rivals stopped on the grid, more cars off the road.' },
  { id: 'opencare', added: '2026-12-30', name: 'Careful opening, to corner 3 (?opencare=1)',
    where: 'AI link + &opencare=1: a circuit race with a full grid, the start to corner 3',
    try: 'Drive the first three corners among 19 rivals: they lift a little in a crowd, leave '
      + 'room, wait for a real gap, back off a touch, and are quick again when the road clears.',
    wrong: 'More rivals off the road or spinning than before, a slow procession, no passes.' },
  { id: 'coldplan', added: '2026-12-30', name: 'Rivals plan for cold tyres (?coldplan=1)',
    where: 'AI link + &coldplan=1: a circuit race on a cold day (track near 0 to 5 C)',
    try: 'On the first laps the rivals brake earlier and take corners slower, quicker as the tyres '
      + 'warm; a warm lap is unchanged.',
    wrong: 'Rivals crawling on warm tyres, or still sliding off at the first corners.' },
  { id: 'pembank', added: '2026-12-28', name: 'Pembreezy crowd bank off the road (?pembank=1)',
    where: 'Any link + &pembank=1: Pembreezy, the bend at about 400 m of the lap',
    try: 'Drive the lap: the grass bank and its fence beside that bend are back from the road.',
    wrong: 'A hump or fence still on the road, a floating bank, a gap in the fence.' },
  { id: 'rankslider', added: '2026-12-28', name: 'Rivals rank slider in Test (?rankslider=1)',
    where: 'Story link + &rankslider=1&cornerpace=1: TEST MODE, a track, VS AI',
    try: 'Under VS AI a RIVALS slider, the field in words over it: rookies and amateurs at one '
      + 'end, experts and veterans at the other. It stays after a reload. Race at each end.',
    wrong: 'The slider with SOLO, rank not kept, no difference between ranks, other rows moved.' },
  { id: 'laprec', added: '2026-12-27', name: 'Lap recorder (?laprec=1, with ?report=1)',
    where: 'Test link + &laprec=1&report=1: TEST MODE, LAP RECORDER',
    try: 'Tap a track and drive five clean laps (no reset, no wall, no car). Pause, SEND REPORT: '
      + 'it reads SENT. The row counts your clean laps, "3 OF 5 LAPS".',
    wrong: 'Any banner while driving, a different feel with it on, SENT with nothing sent, a '
      + 'lap counted after a reset or a wall.' },
  { id: 'ranklooks', added: '2026-12-27',
    name: 'Rivals look as good as their rank (?ranklooks=1)',
    where: 'Story link + &rivallooks=1&ranklooks=1: an event, then a street race, then a track day',
    try: 'Count the stickers: ROOKIE none, AMATEUR one (bonnet), SEMI-PRO two, PRO three, VETERAN '
      + 'four, EXPERT every spot, with bigger brands each rank. Paint can be anything at any '
      + 'rank. Same at every track and on the road. Can you tell who is quick by the stickers?',
    wrong: 'Two ranks that look alike, a sticker over a race number, a rival in your colour, a '
      + 'look you cannot make yourself, a slower start.' },
  { id: 'rivallooks', added: '2026-12-26',
    name: 'Rivals with their own paint and sponsors (?rivallooks=1)',
    where: 'Story link + &rivallooks=1: EVENTS, a grass track race, then a circuit race',
    try: 'On the grid, can you tell who is quick? Dull one-colour cars are rookies; two colours '
      + 'and a local sponsor, amateurs; three bright colours and stickers all over, pros. '
      + 'Street races: paint only. All of it can be picked in your own PAINT and STICKERS.',
    wrong: 'A sticker over a race number, a rival in your colour, two of one model hard to tell '
      + 'apart, a look you cannot make yourself, a slower start or a jerky grid.' },
  { id: 'lessonpath', added: '2026-12-27', name: 'Advanced lessons rebuilt again (?lessonpath=1)',
    where: 'Story link + &advlicence=1&advlessons2=1&lessonpath=1: LICENCES, ADVANCED',
    try: 'Lesson 1: a path of cones from the road to the white line, widening on the water with a '
      + 'tight cluster in the middle. 35 mph at the line (every card and line says 35), brake '
      + 'only after your front wheels are over, dodge the cluster either side. COUNTER STEER is '
      + 'said in every lesson.',
    wrong: 'A 34 or a 40 anywhere, braking allowed before the line, a cone path with no room, '
      + 'two instructions said at once.' },
  { id: 'praise', added: '2026-12-27', name: 'Encouragement while it goes well (?praise=1)',
    where: 'Story link + &praise=1 (with &advlicence=1&advlessons2=1&ardstest=1): a lesson, a '
      + 'driving test part, the ARDS test',
    try: 'A short, dry line while you are doing it right (over the line at speed, the first turn '
      + 'done, a slide held, halfway on time). Nothing said once you have passed.',
    wrong: 'Praise over an instruction or a warning, said twice close together, said after the '
      + 'pass.' },
  { id: 'testprogress', added: '2026-12-27', name: 'Progress in lessons and learner tests',
    where: 'Story link + &testprogress=1: any advanced lesson or driving test',
    try: 'The lap box shows a label, a value and a bar: 3 slide then round, 2 turn 1 of 2, '
      + '1 speed, brake, weave, 4 the lap and time left; tests cones, parking, the test. The first '
      + 'start of '
      + 'each rings the box on a card; the minimap bar is gone in them.',
    wrong: 'A bar full before the part is passed, a cut-off label, the orange bar still showing, '
      + 'the ring card on every RETRY.' },
  { id: 'clearlessons', added: '2026-12-27', name: 'Advanced lessons as a training course',
    where: 'Story link + &advlicence=1&advlessons2=1&lessonpath=1&cleartests=1&clearlessons=1: '
      + 'LICENCES, ADVANCED',
    try: 'Each lesson: one headline and one line on the start card, one short message a step. '
      + 'Leave the area, hit a sign or a car and it ends at once. 1: weave the two cone sets. '
      + '2: one turn at a go down a coned lane into a box, a painted arrow where to pull, then '
      + 'the right turn. 3: a painted ring is the limit. 4: one lap, LEFT AHEAD before each turn '
      + 'and a bent arrow.',
    wrong: 'A message said twice or over another, an arrow after the turn, the box off the '
      + 'screen, a fail with no reason, a lesson you can leave the area of.' },
  { id: 'cleartests', added: '2026-12-27', name: 'Tests at the Test Centre clear (?cleartests=1)',
    where: 'Story link + &cleartests=1 (with &tcmissions2=1&advlicence=1&advlessons2=1): LICENCES, '
      + 'each driving test part and each ADVANCED lesson',
    try: 'While a test runs, no other test\'s cones or painted boxes are near it: the slalom, the '
      + 'apron\'s practice cones and the other tests\' marks are away, and back when you leave, '
      + 'restart or free drive. A joker arrow points the way before a corner of the night lap '
      + 'and out of the first bay.',
    wrong: 'Another test\'s cone or box still near, a cone missing in free drive, an arrow in '
      + 'the way or at a corner that was plain.' },
  { id: 'clearcards', added: '2026-12-26', name: 'Clearer pre-race cards (?clearcards=1 or 2)',
    where: 'Story link + &storyevents=1&clearcards=1 (or 2: fills the screen): EVENTS, a '
      + 'championship, MORE INFO; race a round, ACCEPT, between rounds',
    try: 'The card is the name, a strip of rounds with weather symbols and chances, your car '
      + 'with a tick or cross, the entry and the win, START. MORE INFO shows laps, the field, '
      + 'prizes and bars of your car\'s ENGINE and BODY against the limit and the rivals. '
      + 'It also shows behind / level / ahead of the rivals.',
    wrong: 'START off screen, cut or overlapping words, a symbol you cannot read, a figure that '
      + 'differs from the old card.' },
  { id: 'onecard', added: '2026-12-27', name: 'One pre-race card for every event (?onecard=1)',
    where: 'Story link + &storyevents=1&clearcards=1&onecard=1: EVENTS, STREET RACES, HIGHWAY RUN, '
      + 'TRACK DAY, and a circuit event',
    try: 'Street races, highway runs and track days open on the circuit card: the name, the race '
      + 'row with its weather and chance, GRID and RIVALS (their ranks) at the top, your car, '
      + 'ENTRY and WIN, START, TYRES, BACK, MORE INFO. MORE INFO has the class and the bars, '
      + 'the other prizes, rep, traffic and the rack. The circuit card tells its grid and rivals '
      + 'at the top too, not under MORE INFO.',
    wrong: 'A fact gone that you needed, a fact said twice, START off screen, cut or wrapped '
      + 'words, a race that does not start or takes the fee twice.' },
  { id: 'clearlimits', added: '2026-12-27', name: 'Clear limits per car (?clearlimits=1)',
    where: 'Story link + &storyevents=1&clearcards=1&eventlimit=1&clearlimits=1: EVENTS, a '
      + 'championship, MORE INFO; then GARAGE, UPGRADE a part',
    try: 'MORE INFO shows ENGINE and BODY as ten blocks: yours coloured, allowed levels outlined '
      + 'gold, blocked ones crossed, and 1 MORE ALLOWED / AT THE LIMIT / TAKE IT DOWN TO n. A car '
      + 'over the limit says ENGINE TOO HIGH: 7, MAX 5 and YOUR X FITS when another car does. '
      + 'The car offered is the strongest that fits. Upgrading past the limit of the last event '
      + 'you looked at asks HANG ON first.',
    wrong: 'A level said to be allowed that is not, a car offered that does not fit, words cut '
      + 'off or said twice, START off screen, a question asked twice for one upgrade.' },
  { id: 'damagelook', added: '2026-12-26', name: 'A damaged car looks damaged in Story',
    where: 'Story link + &damagelook=1: HOME, GARAGE, PAINT, STICKERS, between rounds',
    try: 'Wreck a car with too little money and ACCEPT. At home and in the garage it shows that '
      + 'damage, the same each time, until REPAIR; then it is whole at once. Short of money, '
      + 'REPAIR still glows: press it and it flickers, gives the error sound and says how much '
      + 'you are SHORT. With a second, whole car that suits an event, EVENTS stays open and the '
      + 'card offers to take it; with none it says which car to repair.',
    wrong: 'A damaged car that looks new, a repaired one with dents, the damage changing between '
      + 'visits, smoke or loose parts at home, REPAIR taking money you do not have, damage after '
      + 'a RETRY, a damaged car racing, NEEDS LICENCE or REP hidden behind the damage.' },
  { id: 'paintcosts', added: '2026-12-26', name: 'Paint and rims cost money in Story',
    where: 'Story, GARAGE, PAINT and RIMS',
    try: 'Pick colours: the button shows the price of what you changed. Buy it, then look in BANK.',
    wrong: 'A free respray in Story, a TRY button there, paying for a colour already on the car, '
      + 'or Test mode asking for money.' },
  { id: 'repladder', added: '2026-12-26', name: 'The slower ladder (?repladder=1)',
    where: 'Story, a fresh career: EVENTS, STREET RACES, HOMES',
    try: 'The ARDS licence opens at 100 rep, bigger events at 350, 500, 600 and up. Do you get '
      + 'to do most of a step before the next opens? Street races and highway runs give half '
      + 'the rep.',
    wrong: 'Stuck with nothing left to enter, a step that drags, early events suddenly paying or '
      + 'racing like late ones.' },
  { id: 'newevents', added: '2026-12-27', name: 'NEW ribbons and the unlock card (?newevents=1)',
    where: 'Story link + &storyevents=1&newevents=1: EVENTS, a type, then back home after a race',
    try: 'A blue ribbon marked NEW across the corner of every open event never opened '
      + '("2 NEW" on its type, NEW on EVENTS); tap one: it blinks with the button and is gone. '
      + 'After a race or a test that opens something: one card, confetti, names, SHOW ME or LATER. '
      + 'In a championship it waits: finish or bail out, and all of it is told at home.',
    wrong: 'A ribbon on a locked or raced event, one that comes back, the card twice or for what '
      + 'was open before, text under the ribbon, a card while driving.' },
  { id: 'challenges', added: '2026-12-28', name: 'Challenges in each type (?challenges=1)',
    where: 'Story link + &challenges=1: the top of STREET RACES, GRASS TRACK, STOCK CARS, HILL '
      + 'CLIMBS, RALLIES, RALLYCROSS, FOLK RACE and CIRCUIT RACING',
    try: 'A CHALLENGE row a rank (ROOKIE from rep 5 up to EXPERT from 1100): the open ones and one '
      + 'locked with its REP. The card: the locals call you out, the race row with weather, '
      + 'rivals of that rank in a car as quick as yours, WIN and REP in gold, SHOW THEM. A win '
      + 'pays once with rep +30, the row says BEATEN, a rematch pays half once a game day. A '
      + 'loss costs 3 rep.',
    wrong: 'Rivals clearly quicker in the car than you, a prize paid twice, a row before the '
      + 'type opens, cut or crowded text.' },
  { id: 'ranks', added: '2026-12-27', name: 'Your rank beside your REP (?ranks=1)',
    where: 'Story link + &ranks=1: the strip at the top of every Story screen',
    try: 'NOBODY to 150 rep, ROOKIE to 400, AMATEUR to 700, SEMI-PRO to 900, PRO to 1100, '
      + 'VETERAN to 1350, then EXPERT. It changes the moment the rep does.',
    wrong: 'The rank cut off or touching the figure, or not the one the rep gives.' },
  { id: 'mixrounds', added: '2026-12-27', name: 'Different rounds (?mixrounds=1)',
    where: 'Story link + &mixrounds=1: CHEAP HATCH CUP, BEIGE BOX, BUMPER TO BUMPER, any grass',
    try: 'The rounds are on different tracks (the final may go back to one); grass runs short '
      + 'heats and a longer final, named on the card.',
    wrong: 'The same track and laps every round (unless the event is named after its track), a '
      + 'lap count on the road that is not the card\'s, a field that is far too quick or slow.' },
  { id: 'earlyevents', added: '2026-12-26',
    name: 'More early events and street races (?earlyevents=1)',
    where: 'Story link + the &moreevents=1&repladder=1 switches + &earlyevents=1: EVENTS, GRASS '
      + 'TRACK, STOCK CARS, STREET RACES',
    try: 'Six more grass track and stock car events from the start (estates, vans, saloons, '
      + 'hatches), six more at 50 rep (two for UPGRADED small hatches); five street races on '
      + 'offer and a win gives more rep.',
    wrong: 'A class with nothing to enter at the start, an upgraded event with rivals that are '
      + 'stock, a street race list that does not fit the screen, or anything different without '
      + 'the switch.' },
  { id: 'roundtyres', added: '2026-12-26',
    name: 'Tyre line on the between-rounds card (?onerun=1&eventforecast=1)',
    where: 'Story link + &onerun=1&eventforecast=1&worldweather=1: finish round 1 of a '
      + 'championship',
    try: 'The card lists the next rounds with their forecast. With dry-road tyres on and rain '
      + 'called, one gold TYRES line says so; CHANGE TYRES, fit wets, BACK: the line is gone. '
      + 'START ROUND 2 is one tap.',
    wrong: 'A line when the tyres are fine, no line for dry tyres in a likely downpour, or '
      + 'any extra screen or pop-up before round 2.' },
  { id: 'firstrun', added: '2026-12-26',
    name: 'The first highway run opens the rest (?firstrun=1)',
    where: 'Story link + &firstrun=1, a new story: pass the driving licence, then EVENTS',
    try: 'Only the HIGHWAY RUN is open; track days, grass track, hill climbs, street races and '
      + 'the ADVANCED LICENCE say REP 5. Finish the run: +5 rep and they open. Quit one: it is '
      + 'offered again. An old story with runs or results done loses nothing.',
    wrong: 'Anything open before the run, anything shut after it, an old story with a row shut '
      + 'that was open, or the run missing after a quit.' },
  { id: 'mph060', added: '2026-12-26',
    name: '0-60 MPH when MPH is picked',
    where: 'Settings: SPEED to MPH; then the GARAGE and the upgrade screens (ENGINE, DRIVETRAIN) '
      + 'and the FLOGGER adverts',
    try: 'The launch row says 0-60 MPH (a figure after a moment, "..." while it is measured); '
      + 'switch to KM/H and it says 0-100 KM/H as before.',
    wrong: 'Any 0-100 or KM/H left with MPH picked, a figure stuck on "...", or KM/H changed.' },
  { id: 'buycars', added: '2026-12-26', name: 'BUY CARS: places to buy (?buycars=1)',
    where: 'Story link + &flogger=1&buycars=1: the home, BUY CARS, then each place',
    try: 'Open FLOGGER, a cheap dealer (DODGY DAVE), a main dealer (FJORD MAIN STEALER), a big '
      + 'dealer (ARNOLD CLUNK) and PISSTONHEADS. TEST DRIVE an advert, buy a cheap one and a '
      + 'new Transit, try one you cannot afford, SELL YOUR CAR, BACK from every screen.',
    wrong: 'A place empty or the wrong cars (a Fjord dealer selling a Pugoat), a dealer with no '
      + 'new car shown as open, a price that looks wrong for the car, a card that says '
      + 'SUITS an event the car cannot enter, a test drive that keeps anything, BACK going '
      + 'the wrong way, any text cut off.' },
  { id: 'cars27', added: '2026-12-26',
    name: 'Five must-have cars: F40, F1, R34, Countash, 930 (?cars27=1)',
    where: 'Test link + &cars27=1: GARAGE, CLASS ROAD: Supercar (F40, F1, Countash), Sports '
      + 'over 2.0 L (R34, 930)',
    try: 'Step the CAR arrow to each of the five and drive a lap; paint two colours; crash one '
      + 'and roll it. The 930 is rear-engined: lift mid-corner. Race VS AI in a supercar: the '
      + 'F1 never stands on the grid as a rival, in Test Mode or in Story.',
    wrong: 'A car out of the pixel style or not recognisable from above, a car far quicker or '
      + 'slower than its class mates, an F1 among the rivals, or any older car that drives or '
      + 'looks different.' },
  { id: 'cars26', added: '2026-12-26',
    name: 'Six more road cars: Jagwar, Lotuss, Aston Martyr (?cars26=1)',
    where: 'Test link + &cars26=1: GARAGE, CLASS ROAD: Sports over 2.0 L (E-Typo, DB5), Saloon '
      + 'over 2.0 L (X-Typo), Sports 2.0 L (Eliss), Supercar (Espree, DBS V12)',
    try: 'Step the CAR arrow to each of the six and drive a lap; paint two colours; crash one '
      + 'and roll it. Race VS AI in their class.',
    wrong: 'A car out of the pixel style or hard to tell from its real car, a car far quicker or '
      + 'slower than its class mates, or any older car that drives or looks different.' },
  { id: 'onerun', added: '2026-12-25', name: 'Championships in one run (?onerun=1)',
    where: 'Story link + &storyevents=1&onerun=1: EVENTS > a circuit championship > START ROUND 1',
    try: 'After ACCEPT the card shows your places and the standing: CHANGE TYRES, UPGRADE, REPAIR, '
      + 'BAIL OUT, START ROUND 2. Story opens on it until the series is done. An upgrade over the '
      + 'bracket asks first. The last round ends on the final card.',
    wrong: 'A way to another event before the series ends, BACK landing on the home, money not '
      + 'matching the BAIL OUT words, or a button hidden below the screen.' },
  { id: 'cageweight', added: '2026-12-25', name: 'Roll cage brings its weight (?cageweight=1)',
    where: 'GARAGE, UPGRADES, BODY 4 and up on a Pollo 6R or Fyat 500',
    try: 'The cage shows and the car gets heavier, tougher and a little stiffer, step by step.',
    wrong: 'A big jump in one step, or a race version at a different weight than before.' },
  { id: 'repgrid', added: '2026-12-25', name: 'Grid places by rep, and the pop-ups (?repgrid=1)',
    where: 'Story: a circuit, grass or rallycross round; a street race',
    try: 'The front at low rep, near the back by 400. Street races: nearer the front from 400, '
      + 'back by 800. A pop-up tells you once at 100 and at 400 rep, in the menus.',
    wrong: 'A RETRY starting somewhere else, a pop-up twice or while driving.' },
  { id: 'elusive', added: '2026-12-25', name: 'Midnight Meetup, only at midnight (?elusive=1)',
    where: 'Story, EVENTS, STREET RACES, from 23:45 to 00:15 on the game clock',
    try: 'It heads the list, pays double, rivals rougher, upgraded as you are.',
    wrong: 'Missing at midnight, on at any other time, or a paid race lost.' },
  { id: 'listorder', added: '2026-12-25', name: 'Tracks and cars listed in order',
    where: 'TEST MODE: each track type; GARAGE: step the CAR arrow through a class',
    try: 'Tracks: small and local at the top, big and foreign at the bottom, under headings. '
      + 'Cars: slowest to quickest inside each class.',
    wrong: 'A track or car missing, or one that feels in the wrong place.' },
  { id: 'driftscore', added: '2026-12-25', name: 'Drift events: only sliding scores',
    where: 'Test mode, DRIFT: any of the drift tracks',
    try: 'Drive a run gripping round neatly, then one with real slides through the bends. Try an '
      + 'ordinary road car too: it may enter.',
    wrong: 'Points for a clean lap with no slides, or a well drifted run scoring little.' },
  { id: 'climbdriftcars', added: '2026-12-25',
    name: 'Batch 19: hill climb Unlimited ten cars, Drift Pro twelve, seven new cars',
    where: 'Test mode: GARAGE, CLASS HILL CLIMB, TYPE UNLIMITED; CLASS DRIFT, TYPE PRO; the new '
      + 'road cars in CLASS ROAD (GT86, S14, RX-8 in Sports, S550 in Muscle, Escoodo in SUV)',
    try: 'Step the CAR arrow through UNLIMITED: the Normal M20 and Oh-Sella PA30 (own bodies) '
      + 'and the Peak versions of the 405, Quattro, 208, Lanced Evo, Escourt Cosworth and Escoodo '
      + '(fit the race levels for their wing and flares). Step DRIFT PRO for the GT86, S14, '
      + 'RX-8 and Mustung RTR D. Run the drift event (qualifying) with them in the field.',
    wrong: 'A car out of the pixel style, a hill climb car with no big wing at its race levels, a '
      + 'drift car that cannot hold a drift, a car far off the others in pace, or any older car '
      + 'that drives or looks different.' },
  { id: 'getawaylead', added: '2026-12-25',
    name: 'Winning early on the highway needs a bigger lead (150 m)',
    where: 'Any highway race against AI: Story STREET RACES, or Test mode, HIGHWAY, VS AI',
    try: 'Pull away from everyone: the green PULLING AWAY count starts only once the nearest rival '
      + 'is 150 m behind (before: as soon as they were off the screen).',
    wrong: 'The count starting while a rival is just off the screen, or never starting when you '
      + 'are far ahead. Say if 150 m is still too easy or too hard.' },
  { id: 'rallyclubcars', added: '2026-12-25',
    name: 'New rally cars: Junior Rally, Rally4 / R2, Kit car, Group B (23 cars)',
    where: 'Test mode: GARAGE, CLASS RALLY, TYPE JUNIOR RALLY (four cars), RALLY4 / R2 (twelve), '
      + 'KIT CAR 1.5-1.6 L (seven), KIT CAR 2.0 L (eight), GROUP B (nine); the new road cars in '
      + 'CLASS ROAD',
    try: 'Step the CAR arrow through each type and fit the race kit: arches widen, wings appear. '
      + 'Race a rally in one with VS AI, AI CARS: CLASS.',
    wrong: 'A car out of the pixel style or hard to tell from its class mates, a car far slower '
      + 'or faster than its class, a field with a car from another class, or any older car that '
      + 'drives or looks different.' },
  { id: 'moreclimbs', added: '2026-12-25', name: 'More road hill climbs (?moreclimbs=1)',
    where: 'Test link + &moreclimbs=1: TEST MODE, HILL CLIMBS',
    try: 'Four new climbs: Gurston Frown (a short drop, then up; open downland), Hairwood Hill '
      + '(long and twisty, parkland), Lotion Park (a dip mid-way, parkland), Les Danglers (the '
      + 'Swiss climb, 2.6 km, woods, four hairpins). Drive each: line, bales, crowds, finish.',
    wrong: 'A road that kinks or folds, a tree or bale on the road, a cliff in the ground, a '
      + 'start or finish line off the road, a card with no picture or a wrong length.' },
  { id: 'flyfields', added: '2026-12-25', name: 'The Story fly over endless fields (?flyfields=1)',
    where: 'Test link + &story=1&storyhub=1&flylive=1&flyfields=1: STORY, then MAIN MENU from home',
    try: 'STORY: the camera climbs off the menu race and flies on over fields until your home '
      + 'comes up ahead, then comes down on it. MAIN MENU flies back the same way. Try it at '
      + 'night, in rain, both ways up; turn the phone or leave the game in the middle of it.',
    wrong: 'A line across the fields, a jump, a freeze, a fade or blur, trees or hedges popping '
      + 'in, your home or the track arriving half drawn, the menu taking a tap on the way, '
      + 'anything different without the switch.' },
  { id: 'evenpace', added: '2026-12-28',
    name: 'Even motion when the phone cannot hold 60 (?evenpace=1)',
    where: 'Test link + &evenpace=1: a highway at night in rain, on a phone that struggles there',
    try: 'Drive the highway at night in heavy rain, once without and once with the switch. The '
      + 'ground should slide past evenly, not lurch every few frames, and the race clock should '
      + 'run at the same pace. Elsewhere nothing should look different.',
    wrong: 'A lurch or a stutter that is worse than without it, the clock running fast or slow, '
      + 'anything different on a phone that holds 60.' },
  { id: 'halflight', added: '2026-12-28', name: 'The night light at half the size (?halflight=1)',
    where: 'Test link + &halflight=1: a night race, the highway at night, a tunnel, in rain',
    try: 'The same night: beams, lamp pools, tail glows, tunnels and canopies in the same places '
      + 'and strength. On a busy night highway the frame rate may be a little higher.',
    wrong: 'A beam or pool that shimmers, swims or crawls as the car moves or turns, a glow that '
      + 'is the wrong size or strength, a dark edge or seam, the light missing after leaving the '
      + 'app and coming back, anything different without the switch.' },
  { id: 'wheelcache', added: '2026-12-28', name: 'Less repeat ground lookups (?wheelcache=1)',
    where: 'Test link + &wheelcache=1: the highway, any weather',
    try: 'Drive the highway as usual. Nothing should look or drive differently; the frame time '
      + 'on a busy highway may be a little lower.',
    wrong: 'Any change in how the ground grips, looks or sounds, a stutter, a page error.' },
  { id: 'flyjoin', added: '2026-12-28',
    name: 'No change of shade at the fly-in join (?flyjoin=1)',
    where: 'Test link + the flysharp switches + &flyjoin=1: STORY from the menu race, in rain, '
      + 'snow and fine',
    try: 'The weather now changes to your home\'s earlier in the trip. Watch the moment the '
      + 'picture '
      + 'of the fields takes over from the live ground (about two thirds of the way up): the '
      + 'ground should not change shade or colour there.',
    wrong: 'A flash or step of lighter or darker ground at that moment, the weather changing '
      + 'late or twice, a longer trip, anything different without the switch.' },
  { id: 'flysharp', added: '2026-12-26', name: 'A sharper Story fly-in (?flysharp=1)',
    where: 'Test link + the flyfields switches + &flysharp=1: STORY, then MAIN MENU from home',
    try: 'The same fly as before. Watch the first and last second (the camera nearest the ground): '
      + 'the ground should stay as fine as the picture you land on, and the whole trip should '
      + 'move evenly with no slowing down and speeding up. In rain or snow the weather should '
      + 'change evenly on the way to your home.',
    wrong: 'Soft or blocky ground just before the live ground comes in, a step in the picture '
      + 'when it does, a line across the ground, a longer trip, a freeze, a slow-motion moment, '
      + 'anything different without the switch.' },
  { id: 'customlock', added: '2026-12-24', name: 'Looks you upgrade to (?customlock=1)',
    where: 'Story link + &customlock=1 (and &stickers=1): GARAGE; FLOGGER adverts',
    try: 'PAINT and STICKERS read NEEDS BODY 4 on a stock car; one BODY upgrade opens both. '
      + 'TIRED and FAIR Flogger cars come with a worn BODY too (looks locked until upgraded).',
    wrong: 'Stickers open while PAINT is locked, a lock that stays after the upgrade, a '
      + 'change to engine or price, anything different with the switch off.' },
  { id: 'stationfix', added: '2026-12-24', name: 'Petrol stations beside the road (?stationfix=1)',
    where: 'Test link + &stationfix=1: HIGHWAY, GETAWAY STOCKHOLM, SINGLE LANE or DUAL C/WAY',
    try: 'Drive past a petrol station: forecourt, pumps and shop stand beside the road, the '
      + 'shop behind the pumps, and the road runs past them.',
    wrong: 'A shop, canopy or pumps on the road, or anything different with the switch off.' },
  ...OLDER_TESTS,
  { id: 'storyfixes', added: '2026-12-24', name: 'Story fixes: car prices, two of one model',
    where: 'Story link: BUY & SELL, GARAGE, the home',
    try: 'Sell every part of a car, then the car: you lose money. A bought part adds to the '
      + 'offer, repairs owed come off it (scrap at the least). Buy two of one model: GARAGE has '
      + 'YOU OWN 2 OF THESE, NEXT brings the other forward for parts, tyres, paint, repair and '
      + 'the next race. The home says RAIN until the rain stops.',
    wrong: 'Money made without racing, a part or repair on the wrong car, DRY in the rain.' },
  { id: 'hudtext', added: '2026-12-24', name: 'HUD boxes: no text on text, one finish time',
    where: 'Any race or highway run, phone upright and sideways',
    try: 'The start lights sit under the top-right boxes; LAP, BEST, place, DISTANCE, TRACK and '
      + 'FPS never touch; the results show one time everywhere, and £0 with nothing to repair.',
    wrong: 'Text over text or out of its box, two different times for one finish.' },
  { id: 'trailhill', added: '2026-12-24', name: 'Trailers pull on hills',
    where: 'A lorry with a loaded trailer, or a car towing, on a hilly road or the hill climb',
    try: 'Uphill it is slower and rolls back if you let go; downhill it pushes you on. The brake '
      + 'holds it when stopped.',
    wrong: 'It creeps with the brake held, or the trailer jumps, folds or comes off on a hill.' },
  { id: 'wakegap', added: '2026-12-24', name: 'Slipstream from the back of the vehicle ahead',
    where: 'A race against lorries, buses or vans, then one against ordinary cars',
    try: 'Tuck in close behind a long vehicle: you gain speed as you do behind a car.',
    wrong: 'No gain close behind a bus, or ordinary racing feels different.' },
  { id: 'rollonce', added: '2026-12-24', name: 'No second flip out of nowhere',
    where: 'Any race or highway run: roll the car or tip it onto two wheels beside a wall or a car',
    try: 'Once it is back on its wheels it stays there until something hits it or it slides again.',
    wrong: 'It lands on its wheels, then flips again with nothing touching it.' },
  { id: 'worldweather', added: '2026-12-24', name: 'One world weather (?worldweather)',
    where: 'Story link + &worldweather=1: the home, then HIGHWAY RUN or STREET RACES at home',
    try: 'The hub shows the weather of the moment; a run starts in it and carries on as the '
      + 'clock runs. Abroad venues and Test mode keep their own.',
    wrong: 'A dry start in a rainy spell, weather that jumps mid-run, any change switched off.' },
  { id: 'finerweather', added: '2026-12-26', name: 'Weather every hour (?finerweather)',
    where: 'Story link + &worldweather=1&finerweather=1: a few races or runs, one after another',
    try: 'The sky moves a step now and then: dry, drizzle, rain, heavy, and back. The rain is seen '
      + 'falling from the first drizzle, puddles build and stay a while after, the track cools a '
      + 'little before rain. A 4 minute race only now and then goes from dry to wet.',
    wrong: 'Dry to downpour at once, rain that changes every race, a wet-tyre race on a dry '
      + 'track, a banner on the HUD that is new.' },
  { id: 'hitpoint', added: '2026-12-24', name: 'Hits turn a car from where it is hit (?hitpoint=1)',
    where: 'Test link + &hitpoint=1: a race with contact, and a highway with lorries',
    try: 'Rub along a lorry near its tail: you slide along it. Hit a car on its rear wheel from '
      + 'the side: it spins round, you hardly turn.',
    wrong: 'A light rub that spins you, a hard side hit that turns nobody, cars sticking '
      + 'together.' },
  { id: 'runlengths', added: '2026-12-25', name: 'Shorter street races and runs',
    where: 'Story: EVENTS, STREET RACES and HIGHWAY RUN',
    try: 'Look at the lengths on offer over a few days: street races are mostly 3 to 6 km, and '
      + 'highway runs stay short for longer too.',
    wrong: 'Several 7 to 10 km street races on offer at a low rep.' },
  { id: 'refurbfix3', added: '2026-12-25', name: 'Refurb fixes, batch 3',
    where: 'TEST MODE: Zandvroom Free; any highway at night; a race with crashes',
    try: 'Zandvroom: the last corner is banked and the straight after it is flat. At night, make '
      + 'sparks by a petrol station: its roof stays dark. Knock a rear wing off: it goes from the '
      + 'car. New tips show while loading.',
    wrong: 'A tilt on the straight, a lit roof, a wing still on, a tip that is cut off.' },
  { id: 'lapline', added: '2026-12-25', name: 'Laps count on the painted line',
    where: 'TEST MODE: Test Track and Test Centre, Free',
    try: 'Drive a lap: the timer turns over as you cross the painted line.',
    wrong: 'It turns over before or after the line, or a lap counts as you set off.' },
  { id: 'refurbfix2', added: '2026-12-25', name: 'Refurb fixes, batch 2',
    where: 'TEST MODE: Killder, any rally stage, Prescot Free; Story: Flogger',
    try: 'Killder: tyre walls outside both hairpins and the square, behind the bales. Stages: no '
      + 'tape or flag through a bend board. Into water with a trailer: the splashes carry on. '
      + 'Flogger opens and scrolls quicker.',
    wrong: 'Tyres on the inside of a bend, a board on the road, a sound that never comes in.' },
  { id: 'refurbfix', added: '2026-12-24', name: 'Refurb fixes',
    where: 'TEST MODE: a race of 3+ laps; a highway run in GETAWAY STOCKHOLM',
    try: 'The start gantry shows your lap. Hit a barrel or crate square on: the car is straight. '
      + 'In Stockholm the lamps reach over the road and the bend arrows point round the bend. '
      + 'Story: a used tyre set sells for only a few pounds.',
    wrong: 'A wrong lap on the gantry, a spin from a straight hit, a profit on tyre swaps.' },
  { id: 'garageslip', added: '2026-12-24', name: 'Garage slip road (?garageslip=1)',
    where: 'Test link + &garageslip=1: TEST MODE, a highway: DUAL C/WAY',
    try: 'Pass a petrol station: past it a slip road runs beside the road, its line broken. Cars '
      + 'leaving the pumps speed up along it, indicating, and join in a gap. Drive it yourself.',
    wrong: 'A car pulling out in front of you at walking pace, a sign or barrier on the slip '
      + 'road, or an off-road countdown while you are on it.' },
  { id: 'bothways', added: '2026-12-24', name: 'The other side of the road (?bothways=1)',
    where: 'Test link + &bothways=1: TEST MODE, a highway: MOTORWAY, then Deaf Valley',
    try: 'Watch the traffic past the barrier: it overtakes and changes lane, with fast, drunk, '
      + 'hesitant and towing drivers. In Deaf Valley the cars coming at you stay on their side.',
    wrong: 'Cars across there driving through each other, one coming over onto your side, or the '
      + 'game running slower with it on.' },
  { id: 'drunk2', added: '2026-12-24', name: 'Drunk drivers: more weaving (?drunk2=1)',
    where: 'Test link + &drunk2=1: TEST MODE, a highway, DRIVING: DRUNK DRIVERS',
    try: 'Drive a few minutes: cars weave clearly, some over the lane lines and, on a motorway, a '
      + 'wheel over the hard shoulder line; now and then one drifts off asleep.',
    wrong: 'No weavers for minutes, a weaver that hits the barrier or a stopped car.' },
  { id: 'stylemix', added: '2026-12-24', name: 'LOTS OF buses, vans, lorries (?stylemix=1)',
    where: 'Test link + &hwtraffic=1&stylemix=1: TEST MODE, a highway, TRAFFIC MIX: MORE BUSES',
    try: 'Drive a few minutes on your side of the road: about a third of the vehicles are buses '
      + '(several at once). Try MORE VANS, MORE LORRIES and MORE QUICK CARS the same way.',
    wrong: 'Only one or two buses on your side, a bus right in your lane with no gap, any change '
      + 'switched off.' },
  { id: 'moredrift', added: '2026-12-25', name: 'Two more drift tracks (?moredrift=1)',
    where: 'Test link + &moredrift=1: TRACK SELECT, DRIFT: Mayhem Sportsland, Slidden Hill Drift',
    try: 'Mayhem Sportsland: a short Japanese course, 660 m, a long concrete wall on the '
      + 'outside of the first corner and a long left sweeper held through. Slidden Hill Drift: '
      + 'the hill and banks of Slidden Hill on tarmac, 1.1 km, four scored bends. Drift each '
      + 'lap, then run a qualifying with the AI: the rings and cones sit inside each apex.',
    wrong: 'A barrier or prop on the road, a ring or cones off the inside of a bend, a car '
      + 'stuck at the same spot every run, Ebisoo Minimart or Slidden Hill changed, anything '
      + 'different with the switch off.' },
  { id: 'hilldrift', added: '2026-12-26', name: 'Knobhill The Hill drift track (?hilldrift=1)',
    where: 'Test link + &hilldrift=1: TRACK SELECT, DRIFT: Knobhill The Hill',
    try: 'Knobhill Circuit\'s road and hills as a drift track, 988 m a lap. Three scored bends: '
      + 'Duffus Dip (over the blind crest), Leslie\'s and Scotsman, each with a ring and three '
      + 'cones inside the apex; the rest of the lap is the run-back. Drift a run, then a '
      + 'qualifying with the AI.',
    wrong: 'A barrier or prop on the road, a ring or cones off the inside of a bend, armco '
      + 'across the closed-off branch at Leslie\'s, a car stuck at the same spot every run, '
      + 'Knobhill Circuit changed, anything different with the switch off.' },
  { id: 'fudjidrift', added: '2026-12-26', name: 'Fudji Drift Reverse drift track (?fudjidrift=1)',
    where: 'Test link + &fudjidrift=1: TRACK SELECT, DRIFT: Fudji Drift Reverse',
    try: 'A new venue, the Fuji Grand Prix circuit part-reversed: 1.2 km a lap, the line on a '
      + 'return road, then the 300R, the Dunlop corner, the Hairpin, the 100R and past the '
      + 'Coca-Cola corner, six scored bends with a ring and three cones inside each apex. Drift '
      + 'a run, then a qualifying with the AI.',
    wrong: 'A barrier or building on the road, a ring or cones off the inside of a bend, a car '
      + 'stuck at the same spot every run, the rest of the circuit open to drive onto, anything '
      + 'different with the switch off.' },
  { id: 'lagunaseca', added: '2026-12-26', name: 'Laguna Seka circuit (?lagunaseca=1)',
    where: 'Test link + &lagunaseca=1: TRACK SELECT, WORLD CIRCUITS: Laguna Seka',
    try: 'The real anticlockwise lap, 1.8 km. Climb to the top after Turn 6, then the Corkscrew: '
      + 'a blind crest, the car goes light at the top, then it drops 9 m over the left-right. '
      + 'Then the long fall of the Rainey Curve to the line. Drive it on slicks and on a '
      + 'rally car; race the AI three laps. Gravel traps stand on the outside of the sharper '
      + 'corners: run wide into one. The grass is dry and golden.',
    wrong: 'The car flying off the Corkscrew crest, no feeling of the drop, a barrier or prop on '
      + 'the road, a trap touching the road or a kerb, AI cars stuck or off the track at the '
      + 'Corkscrew, trees, kerbs or the road hard to read on the golden grass, anything different '
      + 'with the switch off.' },
  { id: 'harunapass', added: '2026-12-26', name: 'Hairuna Pass downhill (?harunapass=1)',
    where: 'Test link + &harunapass=1: TEST MODE, HILL CLIMBS: Hairuna Pass',
    try: 'A real mountain road, 1.6 km DOWNHILL at full size, the clock from the line to the '
      + 'finish. Eight hairpins, the first six linked within 520 m: a guard rail on the outside, '
      + 'a grey wall and a pale gutter on the inside, the forest close, a yellow centre line. '
      + 'Brake early; try a small hatch, the AE86 and a fast car.',
    wrong: 'A jump or a light crest on a steady fall, a wall of earth at a hairpin, a rail or '
      + 'prop on the road, a car that cannot get round a hairpin, anything different with the '
      + 'switch off.' },
  { id: 'tyrescreens', added: '2026-12-25', name: 'The new tyre screens (?tyrescreens=1)',
    where: 'Story link + &tyrescreens=1: GARAGE, TYRE RACK or BUY TYRES; Test: GARAGE, TYRES',
    try: 'Top: figures and nine grip bars. Middle: your home (Test: a garage floor). Bottom: '
      + 'conditions, brand, tyre, VS, buy / fit / sell / try. Tap a car or a stack: a short white '
      + 'flicker round it, nothing over it. MY RACK / SHOP / USED TODAY switch in place.',
    wrong: 'Text cut off or overlapping, a button too small, a car or stack under a panel, a '
      + 'blue box or ring over a tap, the shop leaving the wrong stacks at home, money wrong. '
      + 'HOME: tap the yard stacks (flicker, then the rack; BACK to home); a car tap flickers.' },
  { id: 'tyrewarehouse', added: '2026-12-25', name: 'The tyre warehouse (?tyrewarehouse=1)',
    where: 'Story link + &tyrescreens=1&tyrewarehouse=1: GARAGE > BUY TYRES, or TYRE RACK > SHOP '
      + '/ USED TODAY',
    try: 'Flick the floor; the class buttons jump to a bay and the bay in view lights. Tap a '
      + 'stack: white flash, it rises and turns, the band shows the stats. BUY one that fits your '
      + 'car. One for another car of yours, or for none (greyed, a red cross): BUY asks, then it '
      + 'goes on the rack. USED TODAY is the '
      + 'cage by the door. BACK goes where you came from. Turn the phone.',
    wrong: 'A scroll that picks a stack, a button under 30 px, words cut off or bay names hard to '
      + 'read (MUD, WET), shop tyres on the drive, money or rack wrong after a buy, '
      + 'the question missing or naming the wrong cars.' },
  { id: 'tyrerange2', added: '2026-12-26', name: 'Intermediate tyres, balance, more tyres',
    where: 'Story link + &tyrescreens=1&tyrewarehouse=1&intertyres=1&tyrebalance=1&tyregaps=1: '
      + 'the warehouse, then a damp race',
    try: 'The WET bay holds three damp-road tyres (PIRRELLY Intermediate, A-Sport Damp, Drizzle '
      + 'Radial: FOR DAMP ROAD). In a damp race an intermediate should beat slicks and full wets '
      + 'for the middle of the wetness. Race slicks differ by about half a second a minute a '
      + 'step; Pilot Sporty is a little worse in heavy rain; Polyglass is cheap. 4x4s have '
      + 'highway tyres (Cruiser, Ventoos SUV, Open Land); track and touring cars have a cheap '
      + 'track set (Club Sport, Advan Club, Club Wet); Sportsman Pro grips dry and wears out.',
    wrong: 'An intermediate that wins in the dry or in full rain, a 4x4 road tyre as good as a '
      + 'sports tyre, a tyre that wears out at once on a damp road, a stack drawn as a plain road '
      + 'tyre, anything different with the switches off.' },
  { id: 'ardstest', added: '2026-12-25', name: 'The ARDS race licence test (?ardstest=1)',
    where: 'Story link + &ardstest=1, rep 20 + driving licence: EVENTS > LICENCES > ARDS RACE',
    try: 'Three circuits, a lent car each, £150 once. Pull out of the pits; laps count from the '
      + 'line. Cones line the corners: 15 / 12 / 10 / 5 / 0 a lap allowed, easiest to hardest. '
      + 'Any contact, 2 s off the track, a cut or RESET fails.',
    wrong: 'A cone another car hit counted, a fail with no reason given, cones in the pit way, '
      + 'a time that feels unfair, the car joining your garage, damage billed.' },
  { id: 'instructor', added: '2026-12-25', name: 'The ARDS instructor (?instructor=1)',
    where: 'The ardstest link + &instructor=1: any of the three ARDS laps',
    try: 'An INSTRUCTOR box (the same box as the teacher) gives short advice: slow down for a '
      + 'corner, brake earlier / later, keep the pace up, back on the throttle, gentle on the '
      + 'throttle, ease back on, pass a slower car, a rare "nice and smooth". Fail a lap: he '
      + 'names the rule at once, and the sheet shows the same words. He is relaxed and dry: the '
      + 'advice first, then the joke. Fail a driving lesson or the test too: the teacher and the '
      + 'examiner now say why. Stop a little short of the box in the first driving lesson, or '
      + 'just past it in the slalom: the teacher says what to do next.',
    wrong: 'Two boxes at once, one covering the car or the road ahead, advice every few seconds, '
      + 'a cue that does not match what you did, the lap judged differently with it on, a joke '
      + 'that hides the advice or grates, the same joke twice running.' },
  { id: 'morecircuits', added: '2026-12-26', name: 'More circuit championships, upgrade limit',
    where: 'Story link + &storyevents=1&morecircuits=1&eventlimit=1&ards=1: EVENTS, CIRCUITS',
    try: 'Ten new championships (rep 20-300), five greyed ones up the ladder (300-800: '
      + 'small, rough, quick, rounds about eight minutes). A car upgraded past an event\'s '
      + 'limit says TOO FAST FOR THIS ONE; a stock car always starts.',
    wrong: 'The same car twice in a field, a ladder event open under its rep, a stock car refused, '
      + 'anything different without the switches.' },
  { id: 'moreevents', added: '2026-12-26', name: 'More events and bigger grids (?moreevents=1)',
    where: 'Story link + &storyevents=1&morecircuits=1&moreevents=1: EVENTS, STOCK CARS etc',
    try: 'STOCK CARS beside GRASS TRACK (BUMPER TO BUMPER, 12 cars, rep 5), 24 new events in all '
      + '(grass, rallies, rallycross, hill climbs, circuits; HAIRUNA AFTER DARK at night); '
      + 'bigger grids on seven events; a model twice on a grid in other colours and numbers.',
    wrong: 'Two cars of one model alike in colour or number, an event on a track that is switched '
      + 'off, anything different without the switch.' },
  { id: 'frontrunners', added: '2026-12-26', name: 'A harder start (?frontrunners=1)',
    where: 'Story link, a fresh story: any race in EVENTS',
    try: 'A few rivals round you on the grid are quick, in cars at the event\'s limit. In a '
      + 'standard car: can you win? Is a podium and its money there to take? Come back upgraded.',
    wrong: 'An easy win in a standard car, no chance of any money, the same rival too quick to '
      + 'follow for a whole race, a rival that drives into you.' },
  { id: 'advlessons2', added: '2026-12-26', name: 'The advanced lessons, rebuilt (?advlessons2=1)',
    where: 'Story link + &advlicence=1&advlessons2=1: EVENTS > LICENCES > ADVANCED LICENCE',
    try: 'Get a lesson HALF right on purpose (brake well but do not steer round the cone; slide '
      + 'for 2 seconds; pull but no gas): the instructor says what was right and the one next '
      + 'thing, and the sheet names the rule with its figure. Fail the same way twice: other '
      + 'words. Each lesson tells you first, in steps, how the car should END UP, then '
      + 'the teacher coaches by what the car does. 1 SKID CONTROL: 40 mph, brake AFTER the white '
      + 'line, round the cone, stop short of the barrier, then catch two slides. 2 HANDBRAKE '
      + 'TURNS: in through the gate, spin, out the same gate, left then right, against the '
      + 'clock. 3 DRIFT CONTROL: a wider ring. 4 NIGHT AND WET: a timed lap of the roads, '
      + 'turns called early.',
    wrong: 'Not knowing what to do next, a call too late to act on, two lines over each other, a '
      + 'lesson you cannot pass, one a lazy driver can pass, a tick for a skill you did not do.' },
  { id: 'lowstay', added: '2026-12-27', name: 'Low cars do not tip over by grip (?lowstay=1)',
    where: 'Story link + &lowstay=1: the ARDS test at BRANDS SNATCH INDY, or your own upgraded car',
    try: 'Corner flat out in a low, upgraded car on sticky tyres: it slides, it does not lift onto '
      + 'two wheels. A bus or a van still lifts. Big crashes, landings and gravel still roll you.',
    wrong: 'A low car on two wheels or over on a dry corner with nothing touched, a crash that '
      + 'used to roll a car and never does now.' },
  { id: 'fairtouch', added: '2026-12-27', name: 'ARDS: hit by another car, no fail (?fairtouch=1)',
    where: 'Story link + &fairtouch=1: EVENTS > LICENCES > ARDS',
    try: 'Let a faster car run into the back or the side of you: the lap goes on. Run into a car, '
      + 'or turn in on one beside you: the lap ends, as before.',
    wrong: 'A fail for a car that hit you, no fail when you hit one or turned in on it.' },
  { id: 'rolledit', added: '2026-12-27', name: 'YOU ROLLED IT (?rolledit=1)',
    where: 'Story link + &rolledit=1: EVENTS > LICENCES, a driving lesson, ARDS or ADVANCED',
    try: 'Roll the car. On its side or roof: the run fails, the sheet says YOU ROLLED IT and the '
      + 'instructor has a word. Back on its wheels: drive on, no fail.',
    wrong: 'A roll called YOU HIT SOMETHING, a fail after landing on the wheels, no voice.' },
  { id: 'lessontips', added: '2026-12-27', name: 'Slow in at the island (?lessontips=1)',
    where: 'Story link + &advlicence=1&advlessons2=1&lessontips=1: ADVANCED > DRIFT CONTROL',
    try: 'Go round the island well over 25 mph without a slide: TOO QUICK GOING IN. The driving '
      + 'lesson A LAP WITHOUT TOUCHING ANYTHING: a wheel off the road for 2 seconds fails, not 1.',
    wrong: 'TOO QUICK said during a slide or at about 20 mph; a card that still says 1 second.' },
  { id: 'licflow', added: '2026-12-26', name: 'The licences, tidier and clearer (?licflow=1)',
    where: 'Story link + &licflow=1&advlicence=1&ardstest=1: EVENTS > LICENCES',
    try: 'LICENCES: three buttons (DRIVING, ADVANCED DRIVING, ARDS), each with its own menu. In a '
      + 'driving mission or a lesson, RESET and RESTART put you back at the start, no loading '
      + 'screen, and say what to do again. The end: PASSED, or NOT PASSED YET with one reason and '
      + 'one tip; ACCEPT or RETRY. All four lessons: an ADVANCED stamp on your licence card.',
    wrong: 'A loading screen on RESTART, RESET failing a lesson, a sound still looping under the '
      + 'end screen, a button off the screen, a symbol over words.' },
  { id: 'inclass', added: '2026-12-27', name: 'Rivals in your class only (?inclass=1)',
    where: 'Story link + &careerramp=1&frontrunners=1&inclass=1: EVENTS, any race',
    try: 'Every rival\'s car is one you could enter too. BANGER BASH and CHEAP HATCH CUP have no '
      + 'rally car driving off at the front any more. Are the front runners still a race?',
    wrong: 'One rival gone by half a lap in the same kind of car as yours, or front runners that '
      + 'are now too easy.' },
  { id: 'ownlimits', added: '2026-12-29', name: 'Each car its own limits (?ownlimits=1)',
    where: 'Story link + &statlimits=1&onecard=1 (and what they need)&ownlimits=1: EVENTS, any '
      + 'circuit event, MORE INFO with two cars of one class',
    try: 'Quick cars of a class have fewer levels to spend, slower ones more, so every car in the '
      + 'class can reach about the same pace. A quick car says QUICK CAR · FEWER UPGRADES, a slow '
      + 'one SLOWER CAR · MORE UPGRADES. Rivals in the same car have the same limits. Does a '
      + 'better car still feel a little better?',
    wrong: 'A stock car refused, a limit that makes an odd build (ENGINE 10 with BODY 3), a rival '
      + 'quicker than you could be in the same car, a season under way that changes its limits.' },
  { id: 'statlimits', added: '2026-12-28', name: 'One limit for every part, you and rivals '
      + '(?statlimits=1)',
    where: 'Story link + &clearcards=1&clearlimits=1&allblend=1 (and what they need)'
      + '&statlimits=1: EVENTS, any race, MORE INFO',
    try: 'ENGINE, BODY, SUSPENSION and DRIVETRAIN each have a limit, the same for every rival. '
      + 'Early events allow 2 levels over the class\'s best stock car, later ones more. A stock '
      + 'car is fine early; late you need upgrades. Is there always a car to chase?',
    wrong: 'A car that fits its class shut out as it came from the shop, a rival with a level you '
      + 'may not have, a card that says it fits and START that says no, a walkover.' },
  { id: 'allblend', added: '2026-12-27', name: 'Close racing in every event (?allblend=1)',
    where: 'Story link + &careerramp=1&frontrunners=1&rivalmix2=1&inclass=1&fieldblend=1'
      + '&allblend=1: EVENTS, any race; STREET RACES',
    try: 'Every event runs from slower to quicker drivers with cars built up in step, as CHEAP '
      + 'HATCH CUP. FIELD on the card counts them by rank: ROOKIE, AMATEUR, SEMI-PRO, PRO, '
      + 'VETERAN, EXPERT. Is there always a car to chase? Can a fully built car run away?',
    wrong: 'A big gap in the field, a walkover, a field nobody can beat, a rival in a car you '
      + 'could not enter, CHEAP HATCH CUP different from before.' },
  { id: 'fieldblend', added: '2026-12-26', name: 'Someone to race all the way (?fieldblend=1)',
    where: 'Story link + &careerramp=1&frontrunners=1&rivalmix2=1&inclass=1&fieldblend=1: '
      + 'EVENTS, CHEAP HATCH CUP (100 rep) and FIVE TO SURVIVE (570 rep)',
    try: 'In these two the field runs from rookies at the back through amateurs, locals '
      + 'and veterans to a few pros at the front. Is there always a car to chase and one '
      + 'behind you? '
      + 'MORE INFO on an event\'s card: FIELD counts the drivers you will meet.',
    wrong: 'A big hole in the middle of the field, the leaders slower than before, everyone in one '
      + 'bunch, the card not matching the race, any other event changed.' },
  { id: 'firstcorner', added: '2026-12-29', name: 'The first corner, with care (?firstcorner=1)',
    where: 'AI link + &careerramp=1&rankslider=1&firstcorner=1: Test, VS AI, a circuit, 20 rivals',
    try: 'Start from the back and the middle of the grid, at a few RIVALS stops. Rivals above '
      + 'ROOKIE take corner 1 with room: a gap kept, no dives, wider round a spun car. '
      + 'Experts still take a gap that fits. From corner 2 it is racing.',
    wrong: 'A queue braking on a straight, a pile-up every start, a field that never changes '
      + 'place, ROOKIES any different, anything after corner 2 slower than without it.' },
];
