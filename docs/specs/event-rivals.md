# Event rivals: the driver mix, the ramp and the front runners (measured)

Worker n25-eventai, 12-25 / 12-26. Everything here is behind switches (off = the game as before):
`?eventmix=1`, `?eventramp=P`, `?frontrunners=1` (all need `?careerramp=1`; Story EVENTS only).
Measuring tools: `tools/scratch/n25-ev*.mjs` (node; the simulation is not deterministic, read
contacts and passes as rough; lap medians are good to about 1 s).

## What the switches do
- `?eventmix=1` (story/eventmix.ts): each driver gets a kind from the event's mix, a small table
  of offsets on the ramp's dials (skill, risk, aggression, defence, mistakes). With AMATEURS as
  the base the field gets slightly WEAKER than the plain ramp (about 0.09 skill and 0.08 defence
  lower at rep 100), it does not make events harder.
- `?eventramp=P`: where the plain ramp is at rep 100 (default 0.1 = today's). Option table, grass
  track (mud-monday), median lap gap to the same car driven by full-middle-difficulty AI:
  today 0.1 +6.8 s, 0.3 +4.6 s, 0.5 +2.7 s.
- `?frontrunners=1` (story/frontrunners.ts): about 1 in 5 of the field (1 under 5 cars, 2 in 5 to
  9, 3 in 10 to 14, 4 above) are FRONT RUNNERS from rep 0: the quicker models of the pool at the
  event's limit (specOf top) for ENGINE and BODY, driving the chosen difficulty in full to rep
  600 then on towards the next difficulty by rep 1000 (`climbTune`, ai/traits.ts). The rest ride
  the CLIMB table (story/careerramp.ts): rep 0 beginners, rep 100 half way, rep 600 the chosen
  difficulty, rep 1000 the next one; their cars are drawn between stock and the usual rivals'
  top (specOf aiTop). When the player starts in the first third of the grid the front runners
  take the slots round the player (one ahead, one beside, the rest just behind).

## Findings
- On the grass track an upgraded car is only 0.3 to 0.5 s a lap (1 to 1.5 %) quicker than stock
  (ENGINE 6 gives x3.0 power, BODY 7 x1.14 mass, but the track is grip-limited). Solo steady laps,
  banger-bash, rep 20: NEW stock 31.2 / top 29.8, DECENT 30.0 / 28.9, QUICK 29.8 / 28.4 s.
- Difficulty rows (14 drivers): mistakes game .121, realish .066, rich .031, real .012; wander
  1.17, .63, .29, .09; DEFENCE is 0.45 at every difficulty (the unused dial).
- Average rival level against the player's limit (stock average / rest top / limit): grass,
  rallycross, cheap-hatch-cup engine 2.9 / 4 / 6, body 3.1 / 5 / 7; hill squalls-sprint 3.1 / 5 /
  7; forest-fastlane engine 4.4 / 6 / 8. All events: `node tools/scratch/n25-evlevels.mjs`.
- Pay at rep 20: places 1 to 6 pay 830 / 665 / 575 / 490 / 440 / 400 (11 cars).
- Hill climbs are not measured: the circuit AI cannot finish shelsley-squalls or prescot-free in node.
- Folk race: front runners get the quicker models and the full driver only (the folk field's road
  cars are not upgraded in the grid today).

## Stand-in player races (3 seasons x repeats, banger-bash on grass-track 2 laps, 10 rivals;
## cheap-hatch-cup on croughed-club 2 laps, 14 rivals; realish; pugoat-106 stand-in)
Stand-ins: NEW = the "game" difficulty's driver, DECENT = realish in full, QUICK = the hardest;
each one fixed persona. `top` = fully upgraded car (specOf top). Columns: n, average place, wins,
top 3, average prize, player lap, front runners' lap, rest's lap (median s), passes,
contacts per car, incidents.

TODAY (no front runners, old grid), 9 races a cell, grass:
| cell | place | wins | top3 | player lap |
|---|---|---|---|---|
| DECENT rep 20 stock | 1.0 | 9 | 9 | 30.9 |
| DECENT rep 20 top | 1.0 | 9 | 9 | 30.2 |
| DECENT rep 100 stock | 1.3 | 7 | 9 | 35.5 |
| DECENT rep 100 top | 1.1 | 8 | 9 | 33.8 |
| QUICK rep 20 stock | 1.0 | 9 | 9 | 30.9 |
| QUICK rep 100 stock | 2.2 | 6 | 6 | 35.3 |
| QUICK rep 100 top | 1.0 | 9 | 9 | 31.8 |

FRONT RUNNERS, old grid (random places), 9 races a cell, grass: DECENT rep 20 stock 1.6 / 4 wins,
rep 100 stock 2.6 / 2, top 2.0 / 1; NEW rep 100 stock 4.2 / 0; QUICK rep 100 stock 3.6 / 3,
top 1.6 / 4.

FRONT RUNNERS ROUND THE PLAYER (the grid rule), rep 20, stock, 18 races a cell:
```
grass banger-bash
cell                  n   avg place  wins  top3  prize  player lap  front lap  rest lap  passes  contacts/car  incidents
new-20s               18          2.4         5           14          647         33.8        32.4        41.8        11          16          2.2         
decent-20s            18          2.0         6           18          690         32.1        32.7        42.6        9           16          1.9         
quick-20s             18          1.7         6           18          715         31.3        32.5        41.8        8           8           1.5         
circuit cheap-hatch-cup
new-20s               18          3.7         0           6           617         53.9        49.2        63.8        35          39          6.6         
decent-20s            18          3.4         0           8           639         53.2        50.5        61.2        41          43          9.3         
quick-20s             18          3.1         0           10          661         52.7        51.5        66.0        40          41          8.9         
```

Timed stage (sheep-stages, stage sweaty-lamb, season 0, solo seconds): NEW stock 158.3 / top 148.6,
DECENT 152.5 / 141.4, QUICK 147.0 / 133.6. Rep 20 rivals: front runners 142.9 and 143.3, the rest
172.6 to 190.4. Rep 100: front runners 139.9 and 144.7, the rest 153.5 to 169.4.

Switches-off proof: PC simhash (thruston, grass-track, knobhill-rx, highway-ai) base against
the branch in one job: SAME (total 8ef49e5a...).

REMEASURE (12 races a cell; columns as above). v... = VARIANT: front runners at the next difficulty from rep 0 (measured only):
```
cell                  n   avg place  wins  top3  prize  player lap  front lap  rest lap  passes  contacts/car  incidents
[g4vdecent-20s]
vdecent-20s           12          1.8         2           12          693         31.4        32.3        42.7        11          16          2.5         
[g4vquick-20s]
vquick-20s            12          2.0         4           11          690         31.6        32.3        42.0        10          15          0.6         
[g4decent-100t]
decent-100t           12          2.0         5           11          1017        32.9        34.2        37.0        18          31          2.6         
[c4decent-100s]
decent-100s           12          2.7         0           12          1013        56.7        58.0        62.2        61          64          10.9        
[c4decent-100t]
decent-100t           12          1.3         8           12          1250        49.0        54.4        58.4        44          54          5.9         
[c4decent-600t]
decent-600t           12          7.4         0           0           2867        58.8        54.2        58.5        67          84          12.2        
[c4quick-600t]
quick-600t            12          4.7         4           4           8098        54.9        56.9        57.2        62          83          9.8         
```

## ?rivalmix2=1 (worker n27, 12-26; needs ?careerramp and ?frontrunners; Story EVENTS only)
Code: `story/rivalmix2.ts` (the table), `eventcard.ts` tuneOfRound, `ai/traits.ts` ownDials (a front
runner's kind may now carry offsets too; without offsets it is the old value), `frontrunners.ts` and
`game/aiupgrades.ts` (folk race and the extra levels). Tools: `tools/scratch/n25-evrace.mjs` and
`n25-evracesuite.mjs` (cell field 8 = MIX2; new columns: touches with the player, big hits on the
player, finish spread), `n27-mixtable.mjs` (the dealt field), `n27-folklevels.mjs`.

### The numbers, ALL THE OWNER'S TO SCALE (one table, `rivalmix2.ts`)
Shares of the base kind's slots by rep (rookie = AMATEURS, amateur = LOCALS, pro = PROS; the event's
own extras DIRTY / AGGRESSIVE / HOTHEADS keep their slots; front runners are dealt as before):
| rep | rookies | amateurs | pros |
|---|---|---|---|
| 0 | 80 % | 20 % | 0 |
| 100 | 55 % | 35 % | 10 % |
| 400 | 25 % | 40 % | 35 % |
| 700 | 10 % | 35 % | 55 % |
| 1000 | 0 | 25 % | 75 % |

HEAT added to every driver (also the front runners), growing in a straight line from 0 at rep 0 to
this at rep 1000: circuit +0.30 aggression / +0.25 defence; rallycross same; folk and stock cars
+0.20 / +0.15;
grass +0.15 / +0.10; hill climb +0.05 / +0.05; rally +0.05 / 0. A Formula One event (a band named F1
or FORMULA; none exists yet, so not measured): aggression -0.20, mistakes -0.06, skill +0.04.
EXTRA UPGRADE LEVER: front runners' SUSPENSION and DRIVETRAIN over the limit, by rep
(`FRONT_STEPS`), all 0 now because no event needed it (below). FOLK RACE: front runners (3 of 14,
2 of 12) are road cars fitted ENGINE then BODY up to the Folkrace band's top kW/t; the rest stay
as they were. Defence does move the drivers (racecraft.ts cover, driverTraffic.ts dodge): no dial
was found without an effect.

### Measured (stand-in DECENT at realish, one lap set of 2 laps, season 0..2; the sim is not
### deterministic: read as a trend)
BEFORE = ?frontrunners alone, AFTER = with ?rivalmix2. Grass banger-bash, 6 races a cell:
wins / top 3 / average place, stock then upgraded car:
| rep | before stock | before top | after stock | after top |
|---|---|---|---|---|
| 20 | 2 / 5 / 2.3 | 3 / 6 / 1.5 | 2 / 6 / 2.0 | 4 / 6 / 1.5 |
| 100 | 0 / 2 / 5.3 | 1 / 5 / 2.5 | 1 / 5 / 2.8 | 2 / 6 / 1.7 |
| 400 | 0 / 0 / 6.7 | 0 / 2 / 5.7 | 0 / 0 / 6.7 | 0 / 1 / 6.5 |
| 700 | 0 / 1 / 8.0 | 0 / 0 / 6.5 | 0 / 2 / 7.0 | 0 / 0 / 6.5 |
| 1000 | 0 / 0 / 7.8 | 0 / 1 / 6.5 | 0 / 0 / 7.7 | 0 / 0 / 7.2 |
Circuit cheap-hatch-cup (croughed-club, 15 cars), 3 races a cell, same columns:
| rep | before stock | before top | after stock | after top |
|---|---|---|---|---|
| 20 | 0 / 1 / 3.3 | 3 / 3 / 1.0 | 0 / 1 / 3.7 | 3 / 3 / 1.0 |
| 100 | 0 / 2 / 4.3 | 2 / 3 / 1.3 | 0 / 1 / 4.3 | 3 / 3 / 1.0 |
| 400 | 0 / 0 / 10.7 | 1 / 1 / 3.3 | 0 / 0 / 10.7 | 0 / 1 / 7.0 |
| 1000 | 0 / 0 / 10.7 | 0 / 2 / 6.3 | 0 / 0 / 11.0 | 0 / 0 / 6.7 |
Rallycross club-cross-cup (knobhill, 15 cars), 3 races a cell:
| rep | before stock | before top | after stock | after top |
|---|---|---|---|---|
| 20 | 0 / 0 / 4.0 | 3 / 3 / 1.0 | 0 / 1 / 3.7 | 3 / 3 / 1.0 |
| 100 | 0 / 2 / 3.3 | 2 / 2 / 2.7 | 0 / 0 / 6.3 | 2 / 3 / 1.7 |
| 400 | 0 / 0 / 10.7 | 0 / 1 / 4.7 | 0 / 0 / 11.3 | 0 / 1 / 4.7 |
| 1000 | 0 / 0 / 11.0 | 0 / 1 / 6.7 | 0 / 0 / 13.7 | 0 / 0 / 9.7 |
Contact with the player (new touches a race; a big one = closing speed over 6 m/s): big hits
on the player a race: 0 in every grass and circuit cell after; after, rallycross rep 100 stock 0.3, rep 400 top 0.3, rep 1000 top 0.7; before, circuit rep 100 stock 0.7, rallycross rep 400 top 1.0 and rep 1000 top 0.7 (so none more, 3 races a cell). Touches
with the player after / before: circuit rep 100 stock 73 / 40, rep 400 top 160 / 57, rep 1000 stock
89 / 69; rallycross rep 1000 top 140 / 84; grass 15 to 57 either way (n = 3 to 6, so rough: more
close racing and rubbing, no rams). Incidents a race (spins, big hits, off, resets) about the same:
circuit 5 to 12 either way, rallycross 15 to 29 either way.
READ: a stock car won nowhere from rep 100 up, before or after, in all three; an upgraded car wins
at rep 20 to 100 and not from rep 400 (circuit, rallycross) or 100 (grass) with this stand-in; so
no extra front-runner upgrade levels were needed and `FRONT_STEPS` stays 0. The field is
slightly easier at rep 100 on the grass (stock 1 win against 0). Not measured: mobile and real
difficulty, hill climbs, stages, folk races (only the levels: n27-folklevels), F1 (no event).
