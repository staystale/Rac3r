# Car values: research notes (owner 12-01)

The owner asked for two prices per car:
- "gauge it this way for all cars": upgrade prices follow each car's real-world value.
- "new prices too, depending on how a player buys the car; both options will be possible in story".

For every roster car this file records:
- **USED**: its typical UK price today (late 2025 / 2026 market). A classic is at its classic price, a modern car at its used price, and a race car at a running used example's price. This sets the upgrade price multiplier.
- **NEW**: its UK list price when new, as the year and the price then, then that price in today's money. A car still sold uses today's list price.
- A note where parts are notably cheap or dear.

Each figure carries its source, or [E] for an estimate. Most figures are [E], from the market as known and the car's era. Where a web check was made, the source is named.

## Method

- **Used.** A typical sound running example, not a concours car or a project.
- **New, cars.** The UK list price including VAT where the car was sold in the UK; otherwise its home market's price, converted.
- **New, race cars.** The price of a complete new car, or the cost to build one, in £, net of VAT.
- **Today's money.** The price then × an approximate UK inflation factor (CPI / RPI blend, as the Bank of England calculator, to 2025) [E]:
  - 1960 ~28, 1965 ~24, 1970 ~19, 1976 ~8.5
  - 1984 ~4.1, 1985 ~3.8, 1986 ~3.7, 1987 ~3.5, 1988 ~3.4, 1990 ~2.9, 1991 ~2.75, 1992 ~2.65
  - 1994 ~2.5, 1996 ~2.4, 1997 ~2.35, 1999 ~2.25, 2001 ~2.15, 2003 ~2.05, 2004 ~2.0, 2005 ~1.95
  - 2007 ~1.85, 2009 ~1.74, 2010 ~1.68, 2012 ~1.55, 2013 ~1.5, 2014 ~1.47, 2015 ~1.46
  - 2017 ~1.4, 2018 ~1.37, 2019 ~1.34, 2020 ~1.33, 2023 ~1.06

  Check these against the calculator before Story's prices are set.

## Sources used

- **Escort Mk2 RS2000:** recent UK sales £25-50k (Classic.com, The Classic Valuer, Hagerty UK valuation verdict). Unrestored cars from £8.75k.
- **AE86:** UK record £46,250 (Car & Classic, 2021, via Hagerty UK). UK asks £16-30k+ in 2025 (Car & Classic).
- **Celica GT-Four ST205:** UK launch price £29,235 (PistonHeads). 2025 asks £6.75k-50k; sold £7.3k-16.9k (PistonHeads, Car & Classic, Classic.com).
- **MX-5 NA:** UK asks £2.6k-7.5k in 2025 (Car & Classic).
- **Sierra RS Cosworth:** 2025 UK auctions £7.75k (tired) to £35k. Good cars estimated £65-95k; £50,760 in 2024 (Mathewsons, Anglia, Iconic).
- **Delta Integrale Evo:** £60-90k+ for road cars, median £60.8k (Hagerty UK, Classic & Sports Car, The Classic Valuer).
- **205 GTI 1.9:** £11.8k-17.75k in 2025 (Iconic, Classic.com); Hagerty UK 2022 £7.3k-27.4k.
- **Evo VI GSR:** £18k (Iconic, 2025) to £33.75-36k (Classic.com); asks ~£36k.
- **Mini Cooper S Mk1:** median £25.6k, specialists £30k+ (The Classic Valuer, Phil Mires).
- **E46 M3 manual:** UK asks £17-30k; low-mileage auction cars £44-90k (AutoUncle, Autotrader, Classic.com).
- **Golf Mk2 GTI 8v:** ~£7k (Hagerty UK 2025); sold £7.5-9.8k (The Classic Valuer, Classic.com).
- **208 Rally4:** €66,000 ex VAT new (Stellantis press, 2020).
- **BTCC NGTC:** target ~£100k a car less its engine, plus a £25k engine; a first car built for ~£300k (BTCC, Motorbase / evo).
- **JCB Fastrac 8330:** used €119k-158k in Europe (Landwirt).
- **Lancia 037 Stradale:** $500k-775k (Broad Arrow, RM Sotheby's, Classic.com). Works rally cars are far higher.
- **Audi Sport quattro S1 (works):** £1.8m+ (RM Sotheby's London 2022).

## The cars

Format: **USED** £ (source) | **NEW**: year, £ then (source) → £ today | note

### Road: everyday, hatches, family

| id | real | USED | NEW | note |
|---|---|---|---|---|
| pugoat-106 | Peugeot 106 1.1 (1996-2003) | £1,000 [E] | 1997 £7,500 [E] → £17,600 | parts very cheap |
| coarsa-c | Vauxhall Corsa C 1.2 (2000-06) | £800 [E] | 2001 £9,000 [E] → £19,400 | parts very cheap |
| fjord-kar | Ford Ka Mk1 1.3 (2002-08) | £700 [E] | 2003 £7,000 [E] → £14,400 | parts very cheap |
| madza-free | Mazda3 BK 1.6 (2003-06) | £1,200 [E] | 2004 £13,000 [E] → £26,000 | |
| honder-jass | Honda Jazz Mk1 1.4 (2002-08) | £2,000 [E] | 2003 £10,000 [E] → £20,500 | holds value (reliability) |
| yawris-xp90 | Toyota Yaris XP90 1.0 (2005-11) | £2,500 [E] | 2006 £8,500 [E] → £16,200 | |
| kiya-seed | Kia cee'd ED 1.6 (2007-09) | £1,500 [E] | 2007 £12,000 [E] → £22,200 | |
| darcia-sandyro | Dacia Sandero Mk1 1.4 (2008-10; not UK-sold) | £1,500 [E] | 2009 €7,600 (EU) [E] → £10,000 | parts cheap |
| seat-ibiza | Seat Ibiza 6J 1.4 (2008-17) | £3,000 [E] | 2010 £11,000 [E] → £18,500 | |
| fiester-mk7 | Ford Fiesta Mk7 1.25 (2008-17) | £3,500 [E] | 2010 £11,000 [E] → £18,500 | parts very cheap |
| pollo-6r | VW Polo 6R 1.2 60 (2009-14) | £3,500 [E] | 2010 £10,500 [E] → £17,600 | |
| ashtray-j | Vauxhall Astra J 1.6 (2009-15) | £3,500 [E] | 2010 £15,000 [E] → £25,200 | parts cheap |
| octayevia-mk3 | Skoda Octavia Mk3 estate 1.6 TDI (2013-17) | £6,000 [E] | 2014 £19,000 [E] → £27,900 | |
| ordi-a4 | Audi A4 Avant B8 2.0 TDI (2008-15) | £5,000 [E] | 2010 £24,000 [E] → £40,300 | |
| cashcow-j11 | Nissan Qashqai J11 1.5 dCi (2014-21) | £9,000 [E] | 2016 £21,000 [E] → £30,200 | |
| sportsage-ql | Kia Sportage QL 1.6 GDi (2016-21) | £10,000 [E] | 2017 £19,000 [E] → £26,600 | |
| tesla-m3 | Tesla Model 3 LR AWD (2019-20) | £17,000 [E] | 2019 £47,900 [E] → £64,200 | its battery dear; values falling |
| estate-4x4 | Volvo V70 R (2004) | £6,000 [E] | 2004 £37,000 [E] → £74,000 | its AWD and turbo dear |
| saloon-rwd | BMW 330i E46 (2001) | £3,500 [E] | 2001 £28,000 [E] → £60,200 | parts plentiful |
| strange-l322 | Range Rover L322 4.4 V8 (2002-05) | £6,000 [E] | 2003 £60,000 [E] → £123,000 | parts and repairs dear (air suspension, V8) |
| defunder-110 | Land Rover Defender 110 2.2 TDCi (2012-16) | £30,000 [E] | 2013 £28,600 [E] → £42,900 | used near its price new: the last Defenders hold value |
| suzooki-jimminy | Suzuki Jimny JB43 1.3 (2005-18) | £6,000 [E] | 2010 £11,000 [E] → £18,500 | holds value |

### Road: city cars and kei

| id | real | USED | NEW | note |
|---|---|---|---|---|
| citrone-2cv | Citroen 2CV6 Special (1979-90) | £9,000 [E] | 1985 £3,500 [E] → £13,300 | classic now; parts cheap |
| fyat-126 | Fiat 126 650 (1977-87) | £4,000 [E] | 1985 £2,600 [E] → £9,900 | parts cheap |
| trabunt-601 | Trabant 601 | £4,000 [E] | 1989 GDR 12,000 M (not UK-sold) [E] → ~£6,000 | parts cheap (Germany) |

### Road: hot and sports

| id | real | USED | NEW | note |
|---|---|---|---|---|
| mxfiver-na | Mazda MX-5 NA 1.6 (1989-97) | £5,000 (Car & Classic asks £2.6-7.5k) | 1990 £14,249 [E] → £41,300 | parts very cheap, everywhere: stays cheap |
| saxo-vtr | Citroen Saxo VTR (2001-03) | £3,000 [E] | 2001 £11,500 [E] → £24,700 | parts cheap |
| cleo-rs200 | Renaultsport Clio 200 Cup (2009-12) | £7,000 [E] | 2010 £18,995 [E] → £31,900 | |
| hatch-fwd | VW Golf GTI Mk7 (2013) | £12,000 [E] | 2013 £25,845 [E] → £38,800 | |
| hatch-rwd | BMW M135i F20 (2012) | £11,000 [E] | 2012 £29,995 [E] → £46,500 | |
| focust-st | Ford Focus ST Mk4 (2019) | £20,000 [E] | 2019 £31,995 [E] → £42,900 | |
| civvic-fk8 | Honda Civic Type R FK8 (2017-20) | £28,000 [E] | 2017 £30,995 [E] → £43,400 | holds value |
| wrz-awd | Subaru Impreza WRX STI GD (2005) | £12,000 [E] | 2005 £24,995 [E] → £48,700 | values rising |
| em3-e46 | BMW M3 E46 coupe manual (2000-06) | £25,000 (asks £17-30k: AutoUncle, Autotrader) | 2001 £41,000 [E] → £88,200 | values rising; S54 parts dear |
| lanced-evo6 | Mitsubishi Lancer Evo VI GSR (1999-2001) | £33,000 (Classic.com £33.75-36k; Iconic £18k) | 1999 £31,000 (UK Ralliart) [E] → £69,800 | parts dear (imports) |
| seven-420r | Caterham Seven 420R (2015) | £35,000 [E] | 2015 £33,000 [E] → £48,200 | Caterhams hold value |
| lambo-awd | Lamborghini Huracan LP610-4 (2014) | £150,000 [E] | 2014 £180,720 [E] → £265,700 | everything dear |

### Classics and hot classics

| id | real | USED | NEW | note |
|---|---|---|---|---|
| mini-fwd | Mini Cooper S 1275 Mk1 (1964-67) | £30,000 (The Classic Valuer, specialists) | 1965 £850 [E] → £20,400 | parts cheap (Mini) but the S's are dear |
| muscle-rwd | Chevrolet Chevelle SS 454 LS6 (1970; not UK-sold) | £75,000 [E] | 1970 $4,300 (~£1,800) [E] → £34,000 | US parts plentiful |
| escourt-rs2000 | Ford Escort Mk2 RS2000 (1975-80) | £35,000 (Classic.com, The Classic Valuer, £25-50k) | 1976 £2,857 [E] → £24,300 | values high; parts dear for originals |
| truenoh-ae86 | Toyota Corolla GT / Trueno AE86 (1983-87) | £25,000 (Car & Classic, £16-46k) | 1984 £7,400 (UK Corolla GT) [E] → £30,300 | parts scarce and dear |
| gulf-mk2 | VW Golf II GTI 8v (1984-87) | £8,000 (Hagerty UK ~£7k; sold £7.5-9.8k) | 1985 £8,500 [E] → £32,300 | parts getting dear |
| novice-gte | Vauxhall Nova GSi / GTE 1.6 (1988-92) | £8,000 [E] | 1988 £8,000 [E] → £27,200 | parts scarce |
| cinq-gtturbo | Renault Super 5 GT Turbo (1985-87) | £10,000 [E] | 1986 £7,600 [E] → £28,100 | parts scarce |
| pugoat-205 | Peugeot 205 GTI 1.9 (1986-92) | £15,000 (Iconic, Classic.com 2025: £11.8-17.75k) | 1987 £10,000 [E] → £35,000 | |
| sierrah-cossie | Ford Sierra RS Cosworth 3-door (1986-87) | £45,000 (2025 auctions £7.75-35k, good cars estimated £65-95k) | 1986 £15,950 [E] → £59,000 | parts dear |
| silica-st205 | Toyota Celica GT-Four ST205 (1994-99) | £12,000 (PistonHeads, Classic.com: sold £7.3-16.9k, asks to £50k) | 1994 £29,235 (PistonHeads) → £73,100 | parts scarce and dear |

### Commercial and big

| id | real | USED | NEW | note |
|---|---|---|---|---|
| transfit-swb | Ford Transit Mk7 SWB 2.2 (2006-13) | £4,000 [E] | 2008 £20,000 [E] → £35,600 | parts very cheap |
| transfit-van | Ford Transit Mk8 290 L2H2 (2019) | £15,000 [E] | 2019 £30,000 [E] → £40,200 | |
| transfit-custom | Ford Transit Custom 2.0 130 (2019) | £15,000 [E] | 2019 £28,000 [E] → £37,500 | |
| transfit-lwb | Ford Transit Mk8 350 L3H3 RWD | £18,000 [E] | 2019 £35,000 [E] → £46,900 | |
| sprintah-w906 | Mercedes Sprinter W906 313 CDI (2009-13) | £8,000 [E] | 2010 £28,000 [E] → £47,000 | |
| skool-bus | IC Bus CE school bus (US) | £25,000 [E] | ~2015 $110,000 (~£85,000) [E] → £124,000 | an import |
| routemonster | AEC Routemaster | £25,000 [E] | 1960 £8,000 [E] → £224,000 | classic bus; parts specialist |
| scanyah-r450 | Scania R 450 tractor unit | £40,000 [E] | 2018 £110,000 [E] → £150,700 | |
| tractor | JCB Fastrac 8330 | £120,000 (Landwirt: €119-158k used) | 2020 £250,000 [E] → £332,000 | farm parts dear |

### Rally

| id | real | USED | NEW | note |
|---|---|---|---|---|
| mikra-r1 | Nissan Micra R1 rally car | £18,000 [E] | ~2010 €45,000 [E] → £63,000 | |
| sixcento-kit | Fiat Seicento Kit Car (1998-2001) | £25,000 [E] | 1999 €60,000 [E] → £94,000 | |
| sharade-gtti | Daihatsu Charade GTti Group A (1988-96) | £20,000 [E] | 1990 £30,000 build [E] → £87,000 | |
| adumb-r2 | Opel Adam R2 | £35,000 [E] | 2014 €60,000 [E] → £75,000 | |
| pugoat-208r4 | Peugeot 208 Rally4 | £60,000 [E] | 2020 €66,000 ex VAT (Stellantis) → £75,000 | |
| saxo-kit | Citroen Saxo Kit Car (1997-99) | £70,000 [E] | 1998 £150,000 build [E] → £315,000 | |
| swiff-s1600 | Suzuki Swift S1600 JWRC | £70,000 [E] | 2004 £150,000 [E] → £300,000 | |
| pumah-s1600 | Ford Puma S1600 (2000-02) | £80,000 [E] | 2001 £150,000 [E] → £322,000 | |
| coupay-kit | Hyundai Coupe Kit Car Evo 2 (1998-2000) | £90,000 [E] | 1999 £200,000 build [E] → £450,000 | |
| meggarn-maxi | Renault Megane Maxi (1996-99) | £120,000 [E] | 1997 £250,000 build [E] → £587,000 | |
| kit-2l | Peugeot 306 Maxi (1996) | £180,000 [E] | 1996 £250,000 build [E] → £600,000 | |
| flabia-r5 | Skoda Fabia R5 (2015-19) | £150,000 [E] | 2016 €220,000 [E] → £260,000 | |
| delta-integrale | Lancia Delta HF Integrale Evo, Group A works (1992) | £400,000 [E] | 1992 £150,000 build [E] → £398,000 | its road car £60-90k+ (Hagerty UK, The Classic Valuer) |
| lunchia-037 | Lancia 037 Rally Evo 2, works (1984) | £1,500,000 [E] | 1984 £150,000 build [E] → £615,000 | the Stradale $500-775k (Broad Arrow, RM Sotheby's, Classic.com) |
| rally-4x4 | Audi Sport quattro S1 E2, works (1985) | £2,000,000 [E] | 1985 £300,000 build [E] → £1,140,000 | a works S1 £1.8m+ (RM Sotheby's 2022) |

### Rallycross

| id | real | USED | NEW | note |
|---|---|---|---|---|
| volvoh-240folk | Volvo 240 folkrace | £1,000 [E] | 1985 £9,000 (the 240 GL) [E] → £34,000 | a banger; parts very cheap |
| volvoh-740folk | Volvo 740 folkrace | £1,000 [E] | 1988 £11,000 (the 740 GL) [E] → £37,400 | a banger; parts very cheap |
| sarb-900folk | Saab 900 folkrace | £1,000 [E] | 1990 £13,000 (the 900i 16v) [E] → £37,700 | a banger |
| olsbugs-rxlite | Olsbergs MSE Supercar Lite | £40,000 [E] | 2015 £75,000 [E] → £110,000 | |
| larder-kalina | Lada Kalina Super 1600 | £25,000 [E] | 2012 £80,000 build [E] → £124,000 | |
| citrone-c2s16 | Citroen C2 Super 1600 | £40,000 [E] | 2005 £120,000 [E] → £234,000 | |
| fyat-puntos16 | Fiat Punto Super 1600 | £40,000 [E] | 2002 £120,000 [E] → £252,000 | |
| volvoh-c30rx | Volvo C30 RX Supercar (2010-12) | £100,000 [E] | 2011 £300,000 build [E] → £480,000 | |
| citrone-ds3rx | Citroen DS3 RX Supercar (2013) | £150,000 [E] | 2013 £400,000 build [E] → £600,000 | |
| rx-super | Ford Fiesta RX (World RX supercar) | £250,000 [E] | 2015 £500,000 [E] → £730,000 | |
| ordi-s1rx | Audi S1 EKS RX quattro (2016-17) | £300,000 [E] | 2016 £600,000 [E] → £864,000 | |

### Stock, grass, drift, oval, trucks

| id | real | USED | NEW | note |
|---|---|---|---|---|
| drift-s13 | pro drift Nissan Silvia S13 | £35,000 [E] | 2020 £70,000 build [E] → £93,000 | S13 parts getting dear |
| naffcar | NASCAR Cup Next Gen | £200,000 [E] | 2022 $350,000 (~£280,000) [E] → £322,000 | |
| effing-tt | Ford F-150 Trophy Truck | £400,000 [E] | 2020 $1,000,000 (~£780,000) [E] → £1,040,000 | |
| bmv-e36peak | BimmerWorld E36 M3 Pikes Peak (one-off) | £300,000 [E] | 2021 £500,000 build [E] → £575,000 | a one-off |

### Circuit race

| id | real | USED | NEW | note |
|---|---|---|---|---|
| cleo-cup | Renault Clio III Cup (2006-13) | £15,000 [E] | 2009 €50,000 [E] → £75,000 | one-make spares cheap |
| toyoter-corolla | Toyota Corolla BTCC (NGTC, 2019 on) | £150,000 [E] | 2019 £250,000 build (BTCC: £100k target less engine, £25k engine; ~£300k first builds) [E] → £335,000 | |
| civvic-btcc | Honda Civic Type R FK8 BTCC (2018-21) | £150,000 [E] | 2018 £250,000 build [E] → £342,000 | |
| bmv-m4gt3 | BMW M4 GT3 (G82, 2022 on) | £330,000 [E] | 2022 €430,000 ex VAT [E] → £420,000 | |
| porch-gt3r | Porsche 911 GT3 R (992, 2023) | £400,000 [E] | 2023 €511,000 ex VAT [E] → £465,000 | |
| f2-rwd | Dallara F2 (2018) | £250,000 [E] | 2018 €500,000 [E] → £600,000 | |
| ts010 | Toyota TS010 (Group C, 1992) | £2,000,000 [E] | 1992 £1,000,000 build [E] → £2,650,000 | historic racer, very rare |
| rebelion-r13 | Rebellion R13 LMP1 (2018-20) | £1,000,000 [E] | 2018 £2,000,000 build [E] → £2,740,000 | |
| track-rwd | Formula 1 car (2022 rules) | £10,000,000 [E] | 2022 £12,000,000 build [E] → £13,800,000 | the top: stays x8 |

### The road versions (?roadversions: the rally / RX cars as their road cars)

With ?roadversions on, each of these ids is its road car (docs/specs/upgrades.md "Rally and RX cars
are road cars plus levels"), priced by the road car's value; off, by its rally / RX build's above.

| id | road car | USED | NEW | note |
|---|---|---|---|---|
| sixcento-kit | Fiat Seicento Sporting 1.1 | £1,500 [E] | 1999 £7,000 [E] → £15,800 | parts cheap |
| sharade-gtti | Daihatsu Charade GTti | £6,000 [E] | 1988 £8,500 [E] → £28,900 | parts scarce |
| adumb-r2 | Vauxhall Adam S 1.4T | £6,000 [E] | 2015 £18,000 [E] → £26,300 | |
| pugoat-208r4 | Peugeot 208 1.2 PureTech 130 | £10,000 [E] | 2020 £20,000 [E] → £26,600 | |
| swiff-s1600 | Suzuki Swift Sport 1.6 | £3,500 [E] | 2006 £12,000 [E] → £22,800 | |
| pumah-s1600 | Ford Puma 1.7 | £3,500 [E] | 1998 £15,000 [E] → £33,000 | |
| meggarn-maxi | Renault Megane Coupe 2.0 16V | £2,000 [E] | 1997 £16,000 [E] → £37,600 | |
| coupay-kit | Hyundai Coupe 2.0 | £1,500 [E] | 1997 £15,000 [E] → £35,300 | |
| flabia-r5 | Skoda Fabia 1.0 TSI 110 | £9,000 [E] | 2019 £16,500 [E] → £22,100 | |
| delta-integrale | Lancia Delta Integrale Evo | £65,000 (The Classic Valuer median £60.8k; Hagerty UK) | 1992 £26,000 [E] → £68,900 | parts dear |
| lunchia-037 | Lancia 037 Stradale | £500,000 (Broad Arrow, RM Sotheby's, Classic.com: $500-775k) | 1982 £30,000 [E] → ~£135,000 | parts very dear |
| ordi-s1rx | Audi S1 quattro (2014) | £13,000 [E] | 2014 £25,000 [E] → £36,800 | |
| citrone-ds3rx | Citroen DS3 Racing | £9,000 [E] | 2011 £22,000 [E] → £35,200 | |
| volvoh-c30rx | Volvo C30 T5 | £5,000 [E] | 2007 £21,000 [E] → £38,900 | |
| citrone-c2s16 | Citroen C2 VTS 1.6 | £2,500 [E] | 2004 £11,500 [E] → £23,000 | parts cheap |
| larder-kalina | Lada Kalina Sport 1.6 | £2,000 [E] | 2009 ~£7,000 (Russia) [E] → £12,200 | |
| fyat-puntos16 | Fiat Punto HGT 1.8 | £2,000 [E] | 2001 £12,500 [E] → £26,900 | |
| volvoh-240folk | Volvo 240 GL 2.3 | £3,500 [E] | 1985 £9,000 [E] → £34,000 | parts cheap |
| sarb-900folk | Saab 900 2.0i 16v | £4,000 [E] | 1990 £13,000 [E] → £37,700 | |
| volvoh-740folk | Volvo 740 GL 2.3 | £2,500 [E] | 1988 £11,000 [E] → £37,400 | parts cheap |

### Car batch 13 (12-12, behind switches; the pairs' rally builds first)

| id | car | USED | NEW | note |
|---|---|---|---|---|
| hiyundai-i20n | Hyundai i20 N Rally2 (2021-) | £180,000 [E] | 2021 €190,000 [E] → £190,000 | the rally build of the road i20 N below |
| citrone-see3 | Citroen C3 Rally2 (2021-) | £170,000 [E] | 2021 €190,000 [E] → £190,000 | the rally build of the road C3 below |

| id | road car | USED | NEW | note |
|---|---|---|---|---|
| hiyundai-i20n | Hyundai i20 N 1.6 T-GDi | £20,000 [E] | 2021 £25,000 [E] → £30,000 | |
| citrone-see3 | Citroen C3 1.2 PureTech 110 | £8,000 [E] | 2017 £15,500 [E] → £21,700 | |
| seat-leeon | SEAT Leon Cupra 290 | £15,000 [E] | 2015 £28,000 [E] → £40,900 | |
| hiyundai-i30n | Hyundai i30 Fastback N Performance | £17,000 [E] | 2018 £29,000 [E] → £39,700 | |
| mershady-amggt | Mercedes-AMG GT S | £70,000 [E] | 2015 £110,000 [E] → £160,600 | parts dear |
| aston-vantage | Aston Martin Vantage (2018-) | £85,000 [E] | 2018 £120,000 [E] → £164,400 | parts dear |
| maclaren-720s | McLaren 720S | £150,000 [E] | 2017 £218,000 [E] → £305,200 | parts dear |
| mershady-190e | Mercedes 190 E 2.5-16 Evolution II (1990) | £120,000 [E] | 1990 £40,000 [E] → £116,000 | 502 built; parts dear |
| renolt-cinqt2 | Renault 5 Turbo 2 (1983-86) | £90,000 [E] | 1984 £11,000 [E] → £45,100 | 3,167 built; parts dear |

### Car batch 18: the WRC class's road twins (12-21; every figure [E], no page opened)

| id | Car (as a road car) | Used (road: the game's price) | Its WRC car | Used (a running example) |
|---|---|---|---|---|
| citrone-see4 | Citroen C4 Coupe VTS 2.0 (2004-10) | £2,500 | Citroen C4 WRC | £220,000 |
| lanced-evo9 | Mitsubishi Lancer Evolution IX (2005-07) | £30,000 (parts dear) | Lancer WRC05 | £200,000 |
| flabia-vrs | Skoda Fabia vRS 1.9 TDI (2003-07) | £1,800 (parts cheap) | Fabia WRC | £180,000 |
| focust-rs | Ford Focus RS Mk2 (2009-10) | £17,000 | Focus RS WRC | £250,000 |
| yawris-gr | Toyota GR Yaris (2020-) | £30,000 (parts dear) | GR Yaris Rally1 | £600,000 |
| hiyundai-i20c | Hyundai i20 Coupe 1.0 T-GDI (2015-18) | £5,500 | i20 Coupe WRC | £400,000 |

Chunk 2 (the Rally2 / Group A cars, same notes, every figure [E]):

| id | Car (as a road car) | Used (the market's and the upgrade price) | Its race car | Used (a running example) |
|---|---|---|---|---|
| imprezah-gc8 | Subaru Impreza Turbo 2000 GC8 (1993-96) | £14,000 (parts dear) | Impreza 555 Group A | £250,000 |
| escourt-cossie | Ford Escort RS Cosworth (1992-96) | £60,000 (parts dear) | Escort Cosworth Group A | £220,000 |
| pollo-gti6c | Volkswagen Polo GTI 1.8 TSI (6C, 2014-17) | £8,500 | Polo GTI R5 | £150,000 |

The "Used" price in the first table above is the road car's, and it is the price in the game
(CAR_VALUES and ROAD_VALUES both: Story sells every road car, a twin of a race car too, by its
road price; the race car's value is here for the record only). The six WRC cars of roster road
cars (Impreza, Fiester, Xsarah, DeeEss3, Pollo R, Countryman) and the Evo VI, ST205 and
Fiester R5 keep their roster values.

Chunk 3 (the BTCC cars' road twins, same notes, every figure [E]; the price is the game's: CAR_VALUES and ROAD_VALUES):

| id | Car (as a road car) | Used |
|---|---|---|
| bmv-g20 | BMW 330i G20 (2019-) | £22,000 |
| civvic-tourer | Honda Civic Tourer 1.8 (2014-17) | £8,000 |
| levvorg-gt | Subaru Levorg 1.6 GT (2015-) | £14,000 |
| avensiss-t27 | Toyota Avensis 2.0 (T27, 2009-18) | £4,500 |
| emgee-six | MG6 GT 1.8 T (2011-16) | £3,000 (parts cheap) |
| mershady-aye | Mercedes-Benz A 250 (W176, 2013-18) | £13,000 |
| corolla-gr | Toyota Corolla GR Sport 2.0 Hybrid (2019-) | £24,000 |

Chunk 4a (the GT3 cars' road twins, same notes, every figure [E]; the price is the game's):

| id | Car (as a road car) | Used |
|---|---|---|
| bentlee-contigt | Bentley Continental GT V8 (2018-) | £95,000 (parts dear) |
| freeari-488 | Ferrari 488 GTB (2015-19) | £170,000 (parts dear) |
| honder-nsx | Honda NSX (2016-) | £90,000 (parts dear) |
| chevvy-z06 | Chevrolet Corvette Z06 C8 (2023-) | £120,000 (parts dear) |
| porch-911-992 | Porsche 911 GT3 (992, 2021-) | £180,000 (parts dear) |
| bmv-m4-comp | BMW M4 Competition (G82, 2021-) | £55,000 |
Chunk 4b (the RX Supercars' road twins, same notes, every figure [E]; the price is the game's: CAR_VALUES and ROAD_VALUES):

| id | Car (as a road car) | Used | Its RX car |
|---|---|---|---|
| pugoat-208gti | Peugeot 208 GTi 1.6 THP (208 I, 2012-15) | £5,500 | 208 WRX |
| focust-rs3 | Ford Focus RS Mk3 (2016-18) | £28,000 | Focus RS RX |
| hiyundai-velostar | Hyundai Veloster Turbo 1.6 (2013-17) | £6,500 | Veloster RX |
| doge-dartt | Dodge Dart GT 2.4 (2013-16) | £6,000 | Dart GRC |
| subaroo-wrxsti | Subaru WRX STI (VA, 2014-21) | £22,000 (parts dear) | WRX STI GRC |
| renolt-meggarnrs | Renault Megane IV RS 280 (2018-) | £21,000 | Megane RS RX |
| ordi-aye1 | Audi A1 1.4 TFSI 140 (8X, 2010-18) | £5,000 | A1 quattro EKS RX |

Chunk 11 and the drift cars (batch 19: the new road twins and the pure hill climb cars; READ or RECALL in roadrows32.ts, the price is the game's):

| id | Car | Used |
|---|---|---|
| toyoter-gt86 | Toyota GT86 (2012-21) | £13,000 |
| sylvya-s14 | Nissan Silvia S14 (1994-96) | £18,000 (parts dear) |
| madza-rx8 | Mazda RX-8 (2003-12) | £5,000 (parts dear) |
| mustung-s550 | Ford Mustang GT 5.0 (S550, 2015-17) | £26,000 |
| suzooki-escoodo | Suzuki Escudo / Grand Vitara 2.0 (2005-) | £4,500 (parts cheap) |
| normal-m20 | Normal M20 (real: Norma M20 FC, hill climb prototype) | £180,000 (parts dear) |
| ohsella-pa30 | Oh-Sella PA30 (real: Osella PA30, hill climb prototype) | £260,000 (parts dear) |

Chunk 5 (batch 19: the club rally cars' road twins, same notes, every figure [E] or read as marked in roadrows31.ts; the price is the game's: CAR_VALUES and ROAD_VALUES):

| id | Car (as a road car) | Used | Its rally car |
|---|---|---|---|
| pugoat-107 | Peugeot 107 1.0 (2005-14) | £2,500 (parts cheap) | 107 R1 (Junior / J1000) |
| citrone-c1 | Citroen C1 1.0 (2005-14) | £2,500 (parts cheap) | C1 R1 (J1000) |
| renolt-twingo1 | Renault Twingo I 1.2 (1993-2007) | £1,200 (parts cheap) | Twingo 1.2 R1 (Twin'Cup) |

Chunk 6 (batch 19: the Rally4 / R3T / S1600 cars' road twins, same notes, every figure [E]; the price is the game's):

| id | Car (as a road car) | Used | Its rally car |
|---|---|---|---|
| renolt-cleo5 | Renault Clio V 1.3 TCe 130 (2019-) | £12,000 | Clio Rally4 |
| coarsa-f | Opel Corsa F 1.2 Turbo 100 (2019-) | £11,500 | Corsa Rally4 |
| fyat-500abarth | Abarth 500 1.4 T-Jet 135 (2008-14) | £6,500 | 500 R3T |
| renolt-cleo2 | Renault Clio II 1.6 16V (2001-05) | £1,500 (parts cheap) | Clio S1600 |

Chunk 7 (batch 19: the 2.0 kit cars' and Group B cars' road twins, same notes, every figure [E]; the price is the game's):

| id | Car (as a road car) | Used | Its rally car |
|---|---|---|---|
| seat-ibiza6k | Seat Ibiza Cupra 2.0 16V (6K, 1996-99) | £3,500 | Ibiza Kit Car |
| escourt-rs2000z | Ford Escort RS2000 16V (1991-96) | £6,000 | Escort Kit Car |
| delta-s4 | Lancia Delta S4 Stradale (1985-86) | £450,000 (parts dear) | Delta S4 |
| pugoat-205t16 | Peugeot 205 Turbo 16 (1984-86) | £350,000 (parts dear) | 205 T16 |
| emgee-6r4 | MG Metro 6R4 Clubman (1985-86) | £130,000 (parts dear) | Metro 6R4 |
| citrone-bx4tc | Citroen BX 4TC (1985-86) | £150,000 (parts dear) | BX 4TC |

## Buying a car (owner 12-02; Story, recorded only)

- NEW is generally dearer than used.
- A car can be bought NEW only if it is still manufactured, at today's list price. A car out of
  production is used-only (FLOGGER, the classifieds, the dealers' used stock).
- A classic carries its real appreciated value (its USED figure above), so it can cost more than it
  did new (the RS2000: £2,857 in 1976, ~£24k in today's money, £35k now).

### Still on sale new (purchasable new; every other car is used-only)

The model as the roster has it, or its maker's current version of it where that is the same car
moved on (marked). Today's UK list price, [E] unless a source is named.

| id | on sale new as | NEW today |
|---|---|---|
| seven-420r | Caterham Seven 420R | £45,000 [E] |
| tesla-m3 | Tesla Model 3 Long Range AWD (the current, facelifted car) | £50,000 [E] |
| transfit-van | Ford Transit 290 L2H2 (the current Transit) | £38,000 ex VAT [E] |
| transfit-lwb | Ford Transit 350 L3H3 RWD (the current Transit) | £42,000 ex VAT [E] |
| scanyah-r450 | Scania R 450 4x2 | £120,000 [E] |
| tractor | JCB Fastrac 8330 | £300,000 [E] |
| porch-gt3r | Porsche 911 GT3 R (992, now its Evo) | €570,000 ex VAT [E] |
| bmv-m4gt3 | BMW M4 GT3 (now its Evo) | €500,000 ex VAT [E] |
| pugoat-208r4 | Peugeot 208 Rally4 | €70,000 ex VAT [E] |
| naffcar | NASCAR Cup Next Gen | $400,000 [E] |
| effing-tt | a Trophy Truck, built new | $1,000,000 [E] |

With ?roadversions (the road cars): pugoat-208r4 (the Peugeot 208 1.2 PureTech, ~£22,000 [E]) and
flabia-r5 (the Skoda Fabia 1.0 TSI 110, ~£19,000 [E]) are on sale new too; the rest used-only.

## The mapping to the upgrade multiplier (AGREED, owner 12-02)

Built (?upgradeprice: src/carvalues.ts, src/upgradeprice.ts). It replaces the class tier:

    multiplier = (USED / £4,000) ^ k,   with k = ln 8 / ln(£10m / £4,000) ≈ 0.27

It is anchored on an everyday £3-5k car at x1 and the F1 car at x8. It gives about:

| USED | multiplier |
|---|---|
| £800 | 0.65 |
| £2k | 0.83 |
| £4k | 1.0 |
| £8k | 1.2 |
| £15k | 1.43 |
| £35k | 1.8 |
| £100k | 2.4 |
| £300k | 3.2 |
| £2m | 5.4 |
| £10m | 8 |

Where parts are notably cheap or dear (the note column), x0.9 or x1.1 (AGREED, owner 12-02). A race car's BODY stays at most x1 (its panels are cheap, as the old tier had it).
