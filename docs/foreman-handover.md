# Foreman handover

Kept current as the work goes (owner 11-12: "update the handover as we go"). Last updated
2026-12-19. Read `CLAUDE.md`, then `NOTES.md` (the owner's rules and the Routine at its end,
not repeated here), then `TODO.md`, then this page. The 11-07 version of this page is in git.

## Where we are (12-19, owner awake)

- READ HEY-CLAUDE.md FIRST, then TODO.md section 0 (the order of work) and NOTES Decisions (the 12-16/12-17 lines).
- SERVED: foreman/round300 head (the served clone, detached). DEFAULT HASHES: worldhash 2f814c13..., simhash 0bac57ad687ebd25859eebcb637001526f04f281902e2024d8f1897e9d8629c9 (lorries 8 % default, 12-20)... (12-19, axlegrip default; was 5543fbb6).
- DONE 12-16/17: thumbnails for every level + track line (passed); the Test Centre on the menu, traffic slider, minimap, busy traffic, rules of the road, frame-rate fixes (all passed); 22-switch pass; tyre range (passed); garage keeps the picked version, tyres only via the shop; ?tcfault DROPPED (any car contact is your fault); THE GLOBAL TYRE-TRACK STORE (?tracks, on test: tracks of the cars ahead kept as world lines, drawn in view, aged per pass, lazy wear replay; marks last longer: rubber x3, loose ruts x8).
- ON TEST (owner link + switches): tcmissions2 + tcexaminer (the examiner speaks in mission 5), buildlist, racegrip, tracks.
- STOPPED by the weekly limit: ES worker/linevary (AI line variety on open ground, ?linevary) - resume it with SendMessage or a fresh worker from its branch.
- TODO TOP: Dakar mud patches popping on zoom (use the terrain zoom fix); track length on every card.
- LINKS: during the day ONE direct play link with the switches under test (never a _listen page; _listen is for mornings and sounds only). Tunnel URLs are never written in the repo; a quick tunnel can die - start a fresh one to localhost:8080 with GamesStudio/tools/cloudflared.exe.
- MEMORY: laptop is short; run 1-2 workers, heavy checks on the PC (pc-run.sh, explicit sha, cmd.exe: no tail/grep).

## Where we are (12-15 afternoon, owner awake)

- READ HEY-CLAUDE.md FIRST (new 12-15): the agreed rules and where things are. Owner phone reports land in GamesStudio/tools/logs/rac3r-phone-report.jsonl and now carry the car, difficulty, AI count and results.
- PASSED 12-15: every car's 3 colours on real parts (default; colouraudit in verify). Owner picks: start sounds DL1 petrol / DL3 diesel (?startsound), rotary A1 (?rotary), no time limit on driving tests, street drift allowed, real drift event format, upgrades to each car's own limit (all 10 levels), race weight stays real.
- ON TEST (owner link): aiwide (THE AI FIX: real line spacing on stages; corners were read 1.4-2x too wide; top AI now within ~1 % of the owner on Croatia), projtime (unfinished AI times from their own run), upvariety, driftevent (qualifying + Formula Drift judging), startsound, rotary, tcmissions (no time limit), hockenheim, mugello, batch 16/17 cars, racegrip, stones/softedge/saltwear/fluidsoak, estonia jumps, tctraffic/tcpark, buildlist, wrclabel and the rest in fixes.ts.
- DROPPED by measurement: aicorner (not better once aiwide fixed the spacing), airecover, the crest model.
- RUNNING: DA worker/drifthud (drift HUD score box, sheet, guide), CY worker/driftai round 2 (angle at the safe speed, judged line).
- NEXT: tandem battles (the drift final), then the queue in TODO.md section 0. OPEN QUESTIONS: pass turinirework? lower-difficulty spread OK?
- MEMORY: laptop 5.8 GB; run 2 workers, use the PC (pc-run.sh) for heavy runs; closing DuckDuckGo/Signal is OK if needed.

## Where we are (12-14 night, owner asleep)

Foreman round300 head; SERVED. Order of work: TODO.md section 0 and the "OWNER 12-14 EVENING" block.
PASSED + DEFAULT today: walkstyle, car batch 14, and the 27-switch pass (loosemass ... the 8 WRC stages;
simhash now f92a864b..., worldhash b52a80c3...). Still on test: see section 0 STILL ON TEST.
OWNER RULES TODAY (NOTES): one AI system (physics only); real-world details are the foreman's call;
classes fixed, series by spec, no duplicate cars; spec changes only in the Story garage; morning page for
mornings, a direct link during the day; parked = engine off, one system; Test Centre uses TRAFFIC, parking
is a shared skill of traffic and racers.
WORKERS: CB racegrip (abeabfd39a0e62974; tyres via the tyre system, aero per race row); CA startsounds
(a1f44a39c6ae409a8; 5 downloaded CC0 + 5 made, _listen/start-sounds); BZ stones (a6bfe697f0363579e;
?stones2 ?softedge ?saltwear ?fluidsoak).
QUEUE (owner-agreed order): Estonia crests steeper -> upgrade variety step 1 (measure + proposal) -> drift
controller + a DRIFT TRACK (AI drift only there, skill = drift quality) -> AI tuning across every track type
and weather (after the drift controller) -> Test Centre learner traffic (traffic system + shared park core,
racer AI off there) + parkedsys step 6 possession -> missions/licence. Overnight gap work: car batch 16
(drift cars), batch 17 (thin classes + Twingo R2), tracks (Mondello, IoM, Hockenheim, Mugello, Portimao, F1).
LESSON: never tell the owner where a thing is without checking what the player sees (memory
verify-before-claiming). Merges from older bases resurrect passed switches: grep after every merge.

## Where we are (12-14 day, owner awake)

Foreman round300 head; SERVED. Order of work: TODO.md section 0. Morning page (untracked, served):
_listen/morning/ (PLAY link with every switch under test, SOUNDS, pictures); keep its link current.
OWNER 12-14: passed walkstyle (default, foreman), car batch 14 (default, BF, [sim]: simhash now
f67964e9), L-plate design (stays behind ?lplates until the Test Centre wires it). Sounds picked:
engine-death-3, reverse-beep-1, airbrake-5. Engine death plan OK'd + oil light on at a leak (BE
building). Spikes Peak left (never steep AND snowy). dirtbank kept. 3 tip rewordings in (23 tips).
WORKERS: BE a674123383f0dd2f1 enginedeath; BA a02e55d15623a4100 dakar456 follow-up (salt lake resets);
BG a91355859d05b1331 overbrake (AI drops the brake in an over-slide on stages).
LESSONS: worker branches are LOCAL - briefs say DO NOT PUSH (every push = a 50 min CI run; 5 cancelled).
Never `git add` a whole folder in rac3r-wt (my untracked scratch got swept into a merge; untracked
again in 516029a1). Merges from older bases resurrect passed switches (walkstyle came back twice):
grep fixes.ts/testlist.ts after every merge.

## Where we are (12-14 01:30, owner asleep since ~23:00)

Foreman round300 head; SERVED on the owner's link at c35cc4de (a3b45d11/3cbf4647 add only tools and
TODO). Order of work: TODO.md section 0.

MERGED TONIGHT, ALL BEHIND SWITCHES, FOR THE MORNING LINK: stubtuck rigs (AP), draworder (AQ),
jokercost + jokeridx (AR), resultspen (AT: TIME as driven, PEN, place from both; stage-prediction
spread so capped-pace AI stop tying), chevronsound (AU: 4 silent causes fixed; plus the phone report's
crash/part/liquid "sound" line under ?report=1), menudenied (AS: tone B, the bake's 40 ms end fade
added so verify's soundclicks passes; source copied to tools/sounds/rec/sfx, untracked). _fmload with
all of them on: 0 page errors both sizes.
SOUNDS TO APPROVE: _listen/missing-sounds/ (AV): engine-death 1-3, airbrake 1-3, reverse-beep 1-4,
one button each. Gaps seen, no candidates: Test Centre stings, police busted/wanted, reset, horn,
joker taken.
HILLS (read from the old hillcheck worker's data): Spikes Peak 27.6 % max in game vs 15 % raw (13
apexes flattened); Acropolis fine, never snows. Recommendation in TODO HILLS: Turini's grade dial on
Spikes at ~0.55. ASK THE OWNER.

WORKERS NOW:
- AW a4a4d7aaec346a00b worker/loadtips (worktree loadtips, port 8188) - ?loadall + ?loadtips.
- AX a9d4ac8bf97120993 worker/nookwedge (worktree nookwedge, port 8189) - the Nitrous Nook joker wedge.
- AY aba8907062f48f731 read-only - car batch 14 class table + 8-10 proposals (I pick; names to the
  owner).
Worktree hillcheck kept (its untracked data under tools/scratch/hillcheck).

MORNING LINK SWITCHES: &stubtuck=1&turinirework=1&draworder=1&jokercost=1&jokeridx=1&resultspen=1
&chevronsound=1&menudenied=1&report=1 (+ whatever AW/AX deliver).

## Where we are (12-13 21:30, owner awake)

Foreman round300 head after this commit; SERVED on the owner's link at 09b203c0+ (the passes since
then are default code, served at the next serve). The order of work is TODO.md section 0 "NOW AND
NEXT" - start there.

TODAY: passed and made default by the foreman (switch, gates and test entry removed each time, PC
hash proof): soundlevels + oiltanker (dd109249), rigstart (ff6ca17a), rigfollow (7db72119), airework
(9c283cb7). Merged under test: turinirework (10db815a, worker AN), stubtuck (cars). Not passed:
stubtuck (lorries/trailers -> AP), turinigrade/turiniprops (superseded by turinirework).

WORKERS (Sonnet, briefs restate the full rules; the app kills them whenever the owner sends a
message - resume each with SendMessage to its id, clear only its own stale lock first):
- AP a3490a34d4813e35a worker/stubrigs (worktree stubrigs) - stubtuck on lorries + trailers.
- AQ a3c0dadfa78f46959 worker/draworder (worktree draworder) - sparks / headlights draw order.
- AR a886139eb77808adf worker/jokercost (worktree jokercost) - per-track joker cost + joker index.
- Done today (worktrees kept until checked): AL airework, AM rigreset, AN turinirework, AO rigstart.

LESSONS TODAY:
- Workers' auto-mode safety check refused new background runs after repeated app stops ("undermining
  oversight"). Only the owner's explicit go-ahead unblocks it; never route around it.
- I set the direction from workers' data; never pass a worker's options to the owner as the
  choice (memory worker-plans-and-review). Decide on 12+ seeds: races are noisy (a 3-seed "worse"
  on rigs was noise at 12).
- PC pass proofs: one-command chains (checkout base, save ON, checkout new, compare). The airework
  run's save half printed nothing - re-run with markers. Laptop simhash agreed with the PC twice.
- Sounds to the owner: the _listen page, ONE BUTTON PER SOUND; never a sequence/compare file (I sent
  one for the denied tones - owner picked B anyway).
- Scratch pictures stay OUT of the repo (git rm --cached at merge when a worker commits them).

OWNER DECISIONS TODAY (all in TODO / NOTES): Turini 2 stages, 0.35, names, tighter push; joker cost
per track; Test Centre (elaborate map, skid pan, parking areas, roads, roundabouts, low traffic of
test cars, 5 missions, fail 5 = resit 5, L plates in test mode until the licence, greyed menus,
licence accolade); AI parking forwards/reverse/parallel; loading-screen tips list approved with
edits; walkthrough restyle + thorough first-time intros + Story mission briefings (NOTES); demolition
derby UK style, 3 event types; engine dies on severe damage (plan first); track queue (WRC 9, Dakar
4-6, F1 minus Baku, Mondello, IoM, Hockenheim, Mugello, Portimao, more hill climbs); sounds: penalty
= denied B, no lap sound, engine death = pops + smoke + silence, air brake = a puncture hiss,
reverse beeper synth; denied tone B on greyed buttons.

## Where we are (12-13 02:15, owner asleep)

Foreman round300 at 669f54a5, SERVED on both links (owner + test), page errors none. Switches under
test: b12traffic, aitrailers, loosesolid, stubkink, feltgrip (+ soundtest tool). 12-12 evening: 32
switches PASSED and made default (worker S, 7f502c19). Owner phone tests waiting: loosesolid, stubkink,
feltgrip, b12traffic; recheck lorry pull + Dakar compass ticks (rigpull/dakarhint now default).
OPEN QUESTIONS to the owner: (1) container restitution 0.45 -> car-car 0.25? (2) rolled trailer keeps
its upright collision width (invisible wall) - fix? (3) clear the ~185 old worker folders (each checked
merged first)? (4) a real Fiat 500 F licensed figure?
WORKER U (worker/rigdrive 72e38b28, NOT merged): ?pinsnap PROVEN (reset() sets car.rigReset; wasReset
reads it; a cab roll's push no longer rights the trailer). AI rig line (ai/rigLine.ts: speed at the
trailer axle 0.6 of tip point, lean, keep-on) gives fewer offs / more laps / slightly fewer folds BUT
rolls doubled (Thruston 1.11 -> 2.42, oval 0.69 -> 2.13) and hits up -> not merged (measurably-better
rule). RETASKED 02:15: root cause of a lone rig entering R17 at 10 m/s vs a 7 m/s plan, then the
bunching, lean 6-seed keep/drop, full tables vs base. Second PC on overnight for the batteries.
U SECOND PASS (worker/rigdrive 58977057, code 9173d478, NOT merged): a lone rig does NOT overrun its plan (R17 v 6.5-7.0 vs plan 6.4-6.9); causes: the bodies feel 1.7-2.3x the plan's v^2/R (lone box cab yaws at R~53 on the R80 line), a heavy trailer's pin pull tips the CAB, a lifted trailer was never saved (only the cab), packs shove rigs alongside in R17. Fix added: felt-pull speed ease, tipping-trailer save, cab-tip cap. Tables (180 s, 3 seeds, 90 rigs): Thruston rolls base 1.11 / U1 2.42 / U2 1.98, folds 24/20/37, hits 2.5/3.1/4.4, offs 9.3/5.2/4.9 = still WORSE than base; oval rolls 0.69/2.13/1.10, folds 35/30/21, hits 1.4/1.5/0.7, offs 4.8/3.5/1.9 = mostly better. Lean kept (offs -33-37 % on 6 seeds, Thruston folds/hits worse). Pack jams at p100-200 and R17 open. RETASKED 12-13 ~04:30: split ?pinsnap to worker/pinsnap (merge alone) + MEASURE ONLY why the cab runs R~53 on an R80 line (weave / pin push / aim). Owner to choose the rig-driving route in the morning.
U THIRD (measure only): the cab's real path is 12-15 % tighter than the line WITH OR WITHOUT a trailer (63 vs 61 m on the line's own 72 m; the plan's per-point R reads 80) - the AI's STEERING JITTER (0.6-0.9 s period, peak yaw 1.6x mean, all AI) plus R read ~10 % high; the trailer adds ~24 kN pin force to the cab (+3 m/s2). ?pinsnap MERGED ee782ba5 + SERVED. Rig driving: OWNER OPTIONS in the morning (A keep P's merged version / B take U's 9173d478 / C go deeper: steering jitter = all AI, needs the owner's OK).
FOLDERS 12-13 (owner "yes, but check first"): 119 merged + clean worktrees removed (junction first; node_modules intact, 79). KEPT (68 left): 20 NOT merged (i-aitrailers, j-arms, g2-crashpass, i-finish, g2-beetle2*, g2-passsstt, i-impacts, h-killder, i-missing, h-nanhunt*, rigdrive*, h-rigpull, g2-rimdrag, i-season-shots, g2-snowedge, c-sound1, i-splashsfx, i-surfaces, g2-tapfade, i-tyreliquid; * = uncommitted changes), 10 merged but with uncommitted changes (grassfix, hwlorries, resetload, ripplefix, rollstart, safari, soundfix4, turini3, turiniclear, vanishbase, wh2), 5 with untracked one-off tools (acropolis venueaudit2.mjs, tm-* testmodetap.mjs), 28 plain ref/base/patch folders (not worktrees; not checked one by one yet), testbuild + the 3 active. Disk 9.7 -> 60 GB free.
CI b1d2b678 (12-13): verify GREEN; checks RED on 2 only: laplengths (the 13 levels passed 12-12 had no stored length -> table regenerated 4917a7bd, additions only) and propcheck TURINI: 9 solid props on the road (7 blocks 5x5, an 18 m board, a marshal; mid-stage, trackDist 2247-5466; never checked while ?turini was a switch). Worker W fixed it: ?turiniprops MERGED 615f4725 and SERVED on both links (page errors none). CI propcheck stays red until the owner passes ?turiniprops (switch off = old Turini). No new CI run tonight.
Disk: ~10.9 GB free after deleting 3 ref copies + 15 merged worktrees (junction first).

## Where we are (12-12 morning)

12-10 08:38 to 12-12: no Rac3r work (12-11 was the local AI setup). Laptop rebooted in between:
server + tunnel restarted 12-12 06:49 (PIDs file; RAC3R_REPORT_LOG = logs/rac3r-phone-report.jsonl;
new link in the session). Serves the rac3r clone at 57e5c797 (bow wave passed). Second PC OFF
(ssh timeout). ~590 MB RAM free: one browser job at a time.
CI RED on the last 3 round300 runs: settingscheck 44/44 FAIL "tapGate: got null, want undefined";
simhash/worldhash DIFFERENT on 7 levels (brands-snatch, naffcar, gen-forest, sahara-sandpants,
highway-ai, highway-traffic, crash-thruston). Foreman to trace each before refreshing refs.
OWNER 12-12 06:48: 1 restart server YES; 2 fix CI first YES; 3 start J (4 transporter faults) and K
(commit batch 12 + name sheet) YES; 4 plan the batch 13 list today YES; 5 keep the cargo test build
(testbuild worktree, test/bow-cargo) until the transporter is rebuilt, then put the rebuild on it;
6 kei three: "pretty sure it should have culled like 3-5 cars" - CULLED so far: F2 Stocker, Autograss
Special, Beetle (3); kei three (Capuchino, Beet, Copenn) HELD since 12-08 23:21 -> asked to confirm.
K's batch 12 list (12-09 23:34, names PROPOSED): Jagwar XJR-9, Sowber-Mershady C9, Ordi R18 TDI,
Pugoat 908 HDi FAP, Chevvy Silverardo TT, Bigfut Monsta, Fent 942 Varrio, Massie Fergusson 8S.265,
Fyat Nova 500 F, Renolt Four GTL, Mershady Citarro.
OWNER 12-12 ~07:20 "Sure and yes": (a) trace the two objects-count simhash diffs (gen-forest-medium-
mixed-1001 1065->1016, stage-sahara-sandpants 2066->2020), then push the settingscheck fix + a commit
tagged [sim] [world] [look] naming the passes since main, then move main to round300 once checks
pass; (b) CULL THE KEI THREE (Capuchino, Beet, Copenn; the Smurt Roadstar stays, alone in Sports up
to 1.2 L) - queued for after K (same car files).
DONE 12-12: settingscheck fix e926222d (tapGate default null; 45 links ok). J (cargodeck, 4 faults)
and K (batch 12 finish) started 06:55, Sonnet.
DONE 12-12: objects-count diff TRACED (node bisect, tools-free): 2875330f fair rules (owner 12-07);
NOT the Pembreezy onFloor filter (0 objects outside the floor on both stages). Pushed c50917dd
([sim] [world] [look] tag + settingscheck fix); CI watching; main moves to round300 when it passes.
Position shifts (brands, naffcar, highway, crash, cones-lab) NOT bisected (browser): likely audio rng
split + clockfix.
BATCH 13 LIST PROPOSED to the owner 12-12 (not built): road bases -> series by upgrades: Hiyundai i20 N
(Rally2), Citrone See3 1.2 (Rally2), Renolt Cleo V 1.3 TCe (Rally4), Seat Leeon 2.0 TSI (BTCC/TCR),
Hiyundai i30 N (BTCC/TCR), Mershady-AMG GT (GT3), Aston Martyr Vantage (GT3), MacLaren 720S (GT3);
limited-run own cars: Fjord RS200, Renolt Cinq Turbo 2, Mershady 190E 2.5-16 Evo II, Subaroo 22B;
optional Sports up to 1.2 L padding (classics, non-kei): Triumf Spitfire 1147, Em-Gee Midgit 1098.
OWNER 12-12: batch 13 list OK (the 12 above, names still proposed); NO Spitfire/Midget ("Sports up
to 1.2 L I'm not worried about"); no repeats (no Fiesta Mk7 / Corsa F). K builds it after batch 12
and the kei cull.
CI c50917dd: verify + 12 renderhash GREEN, simhash/worldhash reported (tag works), settingscheck OK;
checks FAILED only on menucheck 390x844: "[car sim] audio.update threw: Cannot read properties of
undefined (reading 'x')" (game/sim.ts updateAudio catch; menu demo -> session naffcar rally-4x4).
Same src as 57e5c797 where menucheck passed -> intermittent. Candidates read .x of a maybe-missing
object: crashsounds (note.part / slide.part / smash.at / note.at), sirens, aiengines, crowdscene,
moresounds. The catch logs no stack. Re-ran the failed job once (12-12). main NOT moved yet.
DONE 12-12: the re-run PASSED (menucheck flaky: the audio throw is intermittent, still a real bug;
asked the owner to log its stack). Every check-run on c50917dd green -> MAIN MOVED to c50917dd
(fast-forward from e9dcbb7b); served clone on origin/main c50917dd (src same as 57e5c797).
J DONE 12-12 (worker/j-cargodeck 3ea68faa, pushed, not merged; reviewed: code reuses drawRolledBody,
strips j-before2 vs j-fix1 checked by me): (2) side fixed (wrapped lean, unsigned cross), (3) cars
drawn rolled with the tipping trailer, (4) = test link lacked &cargoroll=1 (added). (1) NO BUG: freed
cars slide at 0.3 g friction, so only a roll (~32 m/s, 3/3) or a lorry-size rear hit (+5.6 m/s)
frees/moves them; braking slides them to the headboard. OWNER DECISION asked. Frame: simMs+drawMs
+0.5/+1.3/+1.9 ms (mean +1.2) with cargoloose, p95 35 ms in 2 of 3 rounds; rolled-state cost not
measured. TEST LINK: testbuild worktree now test/cargo2 = 3ea68faa, port 8097 + tunnel (PIDs file).
K DONE 12-12: batch 12 (worker/k-batch12 c6358d5b; 11 cars, switches xjr9 c9 r18tdi p908 silverardo
bigfut fent942 mf8s nova500 renolt4 citarro; checks + worldhash/simhash SAME off). Reviewed the sheet:
the four prototypes share ONE planform (colour only) - asked the owner. MERGED bda0e576 (verify OK,
classcheck OK), round300 pushed (one CI run) and SERVED on the owner's link (clone at bda0e576).
K (new, Sonnet) on the KEI THREE CULL: worker/k-keicull, keicull worktree from bda0e576.
DONE 12-12: KEI THREE CULLED (k-keicull 3695fd91, removal only, reviewed) merged fb0825a6 [sim]:
highway-traffic simhash differs because the three were in BATCH5_TRAFFIC (licensed 122/187/965);
worldhash SAME; profiles owning them fall back to hatch-rwd. Pushed (bda0e576 run cancelled, one
run) and SERVED. No worker running. Waiting on the owner: batch 12 names, prototype shapes,
transporter roll-off A/B/C, audio-throw stack logging, the cargo test link.
K DONE 12-12: batch 13 PLAN only (worker/k-batch13 c69b2d47, docs/specs/batch13-plan.md). My list had
mistakes: the Fjord RS200 is ALREADY in (fjord-rs200 "Fjord Arr-Ess 200", newcars10.ts:88) and the
Cleo V repeats the Clio (Clio I + III in). Borderline: Cinq Turbo 2 (other car, same family), 22B
(other Impreza generation). Rally2 i20 N + See3 fit the existing pair route (Flabia pattern). GT3/BTCC
via pairs hit gaps G1-G5 (slicks, aero row fields, literal tables, bodykit looks, cls-based fuel/pit);
AMG GT3 is an engine swap. Asked the owner: drops, borderlines, GT3/BTCC route (rec. C: road cars
now, series versions later as their own approved job).
OWNER 12-12 "Yes and then fix the issue": YES = the 9-car list, route C (road cars now). K building
batch 13 (worker/k-batch13): pairs i20 N + See3 (Rally2, Flabia pattern), plain road Leeon, i30 N
Fastback, AMG GT, Vantage, 720S, 190E Evo II, Cinq Turbo 2. "fix the issue" AMBIGUOUS -> asked which
(GT3/BTCC pairing gaps = route B after; or the sound throw; or the transporter roll-off).
OWNER 12-12 (transporter): "If a transporter rolls and emits cars - they should emit / release at the
same angle the transporter trailer is at / with momentum". Today dropCar starts the car upright
(phi 0), adds a FALL_SIDE_MPS knock along the heading, random heading, no yaw rate. J (Sonnet) on it
(cargodeck worktree): release at the trailer's roll angle + rate, drawn spot, point velocity incl.
yaw x lever arm, no knock; same for flatbed pieces on a roll; per-step dump across the release.
Roll-off A/B/C (freed cars rolling on wheels) still NOT answered.
OWNER 12-12 (screenshot: the C9 after a crash, two bare arm pairs sticking out where the wheels were):
"New cars ok but wishbones still seen in crash they should deform or come off". Cause: world/debris.ts
suspensionOff - a closed car's torn wheel takes its wishbone only from hit size WISHBONE_FROM 0.65;
below that render/cars.ts armLines draws the arms rigid, full length, to the empty hub. Plan PROPOSED
(not built): below 0.65 the arms are drawn bent (hub end pulled in and swept back by the frame rail's
existing bend, carcorners.ts bendDeg); from 0.65 thrown as now. "New cars ok" -> asked whether
that is a PASS (batch 12 standard + names).
OWNER 12-12: "B is what i meant" = the SOUND error; stack logging added (3bdd98f1, local), menucheck
x3 running to catch it. Cargo test link (3ea68faa): "Much better but the cars should roll if the
transporter rolls, not just come off on their wheels" -> sent to J (part of the roll-release job).
OWNER 12-12 ANSWERS: (1) BENT WISHBONES: YES (torn wheel, arms not thrown: bent in and back by the
frame rail's bend; big hits throw them as now) -> worker H. (2) BATCH 12 PASSED ("yes": all 11 standard
with the current names; switches xjr9 c9 r18tdi p908 silverardo bigfut fent942 mf8s nova500 renolt4
citarro deleted) -> foreman. (3) ROLL-OFF ON WHEELS: "only if straps are broken - otherwise no": a car
whose strap has broken rolls on its wheels (rolling resistance, not crate friction) so pulling away /
uphill rolls it off the back; a strapped car never moves -> J after the roll-release job. Also told
the owner about ?longcam (waits for the phone test; cargo link + &longcam=1).
DONE 12-12: H (Sonnet) on BENT ARMS (worker/h-bentarms, bentarms worktree, ?bentarms). J told the
roll-off-on-wheels job (after roll-release). BATCH 12 PASS committed 4991663d (local; switches gone,
testlist/TODO/NOTES) + 24 DEAD switches of batches 8-11 removed (passed 12-07 in b4eaf57e, resurrected
by a later merge, no reader). Load check queued behind the browser lock, then push + serve.
FOLLOW-UP (owner rule, no need to ask): batch 12's road cars (Fyat Nova 500 F, Renolt Four GTL, maybe
the Citarro) are NOT in the highway traffic ("no licensed counts offline") -> add their DVLA share
after K's batch 13 (same files).
SOUND THROW HUNT 12-12: menucheck x3 locally (with the stack logging) all clean, 6 sessions; the phone
report logs (17k lines) have no "audio.update threw". Seen once only (CI 12-12). The stack logging
ships with the next push; the next CI or phone hit names the line. Cargo link I sent lacked
&cargospill (owner: "fuel not leaking") - full all-switches link sent.
OWNER 12-12 ~09:05: all-switches test link "crashes if I go back from track selection menu to main
menu". Phone report: a 14.2 s frame (tap waited 14196 ms) then a page restart; next session a 33 s
frame; canvas memory 257-274 MB. CAUSE: 13 switch-gated levels have NO shipped thumbnail (sst-* x5,
dakar-1..3, turini, ouninpohja, sardinia, safari, acropolis) -> the phone light-builds each to paint
it (menuflow paintAll), then rebuilds the old level. thumbcheck misses them (it runs with switches
off). FIX running: tools/thumbs.mjs for the 13 with their switches (foreman, rac3r-wt), then copy to
the test build. TODO: thumbcheck with every live level switch on.
ALSO FOUND: the SST pass (owner passed the five tracks 12-08; worker/g2-passsstt 155c7cda) was NEVER
merged - ?sst is still a switch. Merge it by hand next.
OWNER 12-12 09:04 screenshot (all-switches link, sandy stage): "the tanker leaked this not fuel": the
rolled trailer drawn as a grey curtainsider, ~40 grey crates round it (curtain layout = 8 pallets),
no pool. Suspects: tanker choice not reaching the race, or cargoloose LAYOUTS[cargo || 'curtain']
fallback, plus repeated spawning. Sent to J as PRIORITY (before roll-release).
OWNER details: a remembered earlier trailer choice ("leaving and re-entering the race fixed it"); the
pieces were "heavy metal boxes" (= BOX trailer freight); the tanker normally leaks. Fallback fix OK'd
(asked "can we fix that"; I recommended fixing): no 'curtain' default, liquid/unknown = no pieces.
Sent to J. OWNER 12-12: FLATBED PALLETS "needs to emit more pallets / stacks that split with
impacts" - plan given: 26 spaces (13 x 2, real 13.6 m flatbed), each a pallet STACK splitting by the
tyrestack burst rule, single pallet breaks as now, cap 48 to measure. OWNER: 2 PER STACK (52 pallets).
Queued for J after the tanker bug + two transporter jobs.
DONE 12-12: 13 thumbnails painted (tools/thumbs.mjs, 57.5 s, page errors none) + thumbcheck now sets
every atLoad switch (proven: fails with turini hidden) - 442c9c8c (local). Copied into the testbuild
worktree (untracked + index.json) and the served clone moved to 442c9c8c (both links serve them).
Not re-measured on a phone-size page (browser busy); menuflow paintAll now has nothing to paint.
Batch 12 pass + thumbs still to PUSH (after fb0825a6's renderhash shards finish).
PUSHED a484f086 (batch 12 pass, thumbs, thumbcheck, scratch _terrainvar) - one CI run. fb0825a6 CI:
checks + verify + 11/12 renderhash green.
OWNER 12-12: (a) "Lorries with trailers always seem to pull to the left ... fix it"; (b) "Sardinia,
and maybe some of the WRC new levels, don't seem to have terrain texture ... all levels should have
terrain, even if subtle ... quite flat"; "other than that Sardinia and the WRC changes seem good".
Node measure (_terrainvar): WRC slope spread is NOT below textured levels (sardinia 0.045/0.034,
knobhill 0.049/0.128, llanfair 0.038/0.037) -> look/painter question. Both queued to H after bent
arms (worker/h-rigpull): measure drift solo vs each trailer, find the cause; terrain: pictures +
cause + proposal, no build before my reply.
OWNER 12-12: TERRAIN "still not enough terrain change ... more steep hills and pits, a bit more
extreme, not everywhere, randomly sprinkled"; "small stones move with impacts on all levels" (=
?looserocks, built, every level). Plan given (seeded hump/dip/bowl Level.bumps off the road, hills
2-6 m, pits 1-3 m, behind a switch); ASKED: off-road only? sizes? looserocks standard?
OWNER 12-12: results screen silent after Sardinia ("win fanfare should play here"; then: "we've
already agreed them all" - YES, set D 12-07, wired 12-08: audiosfx finish-*, finishJingleOf). BUG:
flow.myPlace only set by lapped races (crossing order) + highway; stages never. FIXED ?finishplace
9f50c83a (raceflow endRace from the results row; _finishplace.mjs proof), served on the main link.
H bent arms d631e184 REVIEWED: too subtle (arms already snapped at SNAP_SHARE 0.6; the rail bend is 0
below 0.5 and ~28% max before the 0.65 throw -> ~1 px). Rework sent: share 0.5..1 over 0..WISHBONE_FROM
(every torn corner visibly bent), sweep 6 px, new strips; then H's jobs 2-3.
OWNER 12-12: hills/pits = DAKAR ONLY; small stones on all levels ("needed on off-road or rally levels;
side of highways sometimes"). Measured (LOOSEROCKS=1): loose stones only on spikes-peak + 5 WRC; gen
stages, RX, hill climbs, highways have NONE. Plans asked: A) looserocks standard + seeded small stones
on stages/RX/hill climbs/grass track + highway verge patches; B) Dakar seeded hills 2-6 m / pits 1-3 m.
J DONE (cargodeck 6a52091d) MERGED 345c28ee (TODO conflict by hand; verify OK, thumbcheck OK), served
on BOTH links (testbuild + clone at 345c28ee). Roll release: dphi = dw = 0 at release (30 cars); BUT
cars leave late (after the trailer stops: slideAcross thresholds) and roll.ts SETTLE brings 4/6
upright. The ~40 "boxes" were lorry CURTAIN SECTIONS from ?truckdebris (cap 40), not load: tanker
now sheds none (fixed); flatbed/haulage/military/transporter still shed curtain panels. Stale pick
NOT reproduced (garage keys TRAILER by viewed car vs setup reads active car - candidate). Freed
cars roll (0.015 g): pull away / climb / 6.6 % grade -> leave one at a time; strapped = 0 movement.
FINDINGS for the owner: FALL_REAR_MPS pushes a rear-exiting car FORWARD; a rolling pin-free trailer
gets re-lined-up to the cab (hitchTrailer wasReset). Pallet stacks NOT started (payload check).
OWNER 12-12 ~09:55: "Didn't hear the finish result sounds" on the main link ?finishplace=1 (no
report=1, no phone data) -> foreman testing in the browser (_finishsound.mjs: SFX_LOG at results),
waiting for the lock. SMALL STONES: "make standard on every level movable ... only off-road on
highways and not on racetracks, only off-road or rally stages" + "Yes plan B for Dakar" -> worker I
(Sonnet, worker/i-stones, stones worktree): A1 pass ?looserocks, A2 ?morestones (stages, Dakar,
highway verge patches; no race tracks), B ?dakarhills. Cargo decisions 1-5 still unanswered.
OWNER 12-12 cargo answers: (1) YES cars released during the roll so they tumble (low-side cars
free while the trailer rolls); (2) YES no curtain panels from trailers without curtains (flatbed,
haulage, military, transporter); (3) FALL_REAR_MPS "I guess so, I don't understand" -> re-asked in
plain words; (4) YES fix the rolling pin-free trailer re-lined-up behind the cab; (5) stale trailer =
owner closed the page mid-save, NOT a gameplay bug, dropped. Queued for J (with the pallet stacks)
when a worker slot frees (K, H, I running = 3).
FINISH SOUND: browser (_finishsound.mjs): finish-2nd asked at the results and its 1.3 s buffer
starts -> game side OK. Phone silent unknown: report now carries sfx asks + heard flag (713a81c0,
served). Asked the owner to retest with &report=1.
K DONE batch 13 (3cc19854): 9 cars + 2 Rally2 builds, switches i20n see3 leeon i30n amggt vantage s720
w190evo2 cinq2; sheet sent; MERGED 9e9d925f by hand (branch carried batch 8-12 switches back: dropped;
carclass whileOn restored for batch 13); verify/classcheck/thumbcheck OK; load check + serve queued.
J resumed on worker/j-cargo2 (cargo2 worktree): roll-time release, no curtain panels on non-curtain
trailers, no re-line-up of a rolling trailer, pallet stacks. FALL_REAR_MPS: owner "Yes" remove it (sent to J).
Workers now: H, I, J.
Batch 13 names APPROVED 12-12; FALL_REAR_MPS removal YES (to J). Batch 13 merge load-checked clean,
served + pushed df6e581e (one CI run).
I DONE (i-stones 7b398617) MERGED d3dd7d3e (clean auto-merge, no resurrected switch, verify/thumb/class
OK), SERVED both links: looserocks PASSED (standard); ?morestones 150/km on stage-*, gen-*,
sweaty-lamb, killder, Dakar topped up (240 -> ~880), highway verge patches 12/km; 0 on circuits/ovals/
RX; ?dakarhills 8-10 hills + 14-16 pits per stage (slope-clamped), clear of gates 28 m; frame +0.6 ms on
a stage. Found (not touched): pebbles ON the road at Spikes Peak (17) and Turini (35), stones inside
solids on Turini/Ouninpohja/Sardinia/Safari/Acropolis (old placements) -> asked the owner.
Workers now: H, J (I free).
H DONE: bentarms rework (83bf8df3; strip clearly bent 0.2-0.64, thrown at 0.8) MERGED 434abb9f
(testlist by hand), SERVED. LORRY PULL (worker/h-rigpull 71c040dc, scratch only): NOT a rig bug -
flat ground 0.00 m drift for every cab/trailer; on the motorway the 3% crown (src/highway.ts:512)
puts all three player lanes on one side: slopeLat ~-2.4 kN (3% weight) -> zero-steer drift solo
-10.8 m / rig -14.5 m in 8 s at 60 km/h; trailer amplifies ~1.4x (stepBody ignores the trailer's own
slope force). WRC FLAT LOOK: roadRiseAt levels use the CLIMB shade (glshade.ts:229, tilesShade
cellShade climb=true): height term dropped, only slope in 12 soft bands -> shade range +-0.1 vs
knobhill +-0.36. Fix options asked (local height vs nearest road height / higher slope gain).
Workers now: J (H and I free).
J round 2 DONE (j-cargo2) MERGED 2ae46ed5 (TODO by hand), SERVED: cars freed mid-roll (CAR_FREE_W 2.4,
spinOut): release steps 115-189 (was 187-577), 0.5-1.3 half-turns, ~5/12 still settle upright (roll.ts
SETTLE, not touched - ask the owner if wanted); no curtain panels/doors off tanker, flatbed, haulage,
military, transporter; rolling trailer no re-line-up (noteTowed; reset/restart still re-hitch); rear
exit keeps momentum only (no knock, no damage). Pallet stacks NOT built -> J restarted on
worker/j-pallets (pallets worktree): generalise the stack burst, palletstack -> 2 pallets, 26 x 2.
Workers now: J (H, I free). Waiting on the owner: lorry pull A/B/C, WRC shading A/B, pebbles on road.
12-12: the owner started a drone session ("Acer Matek F4 firmware update") on this laptop. Ground rules
sent: it leaves ports 8080-8097, tunnels, node/Edge runs (PIDs only, never by image name) and the
rac3r/GamesStudio folders alone; it messages first before heavy apps (Configurator: pause my browser
jobs) and before any reboot/driver restart; I never touch USB/COM, drivers or its files. It AGREED; it uses
the drone COM port (COM3), the STM32 bootloader, Documents\Drone-Backups; Configurator later in the
owner's normal browser - it will message before (I pause browser runs + tell workers) and after.
OWNER 12-12: "the transporter and lorry trailers seem to be working now" (asked: a PASS of the cargo
switches? and was "yes" for cars landing roof/side more often? - unanswered). Lorry trailer test:
"most looks really good", liquid trailers good; LOGS leave out of the side and the baked log picture
vanishes at a count -> draw each log on the deck like the transporter cars, leave over the rear;
CONTAINERS too small/light when off, trailer picture unchanged -> one real-size, real-mass container
drawn as a deck piece. Sent to J as job 5 after the pallet stacks.
CONFIGURATOR (RESUMED 12-12 by the owner: "carry on ... use the browser"): the drone session asked to pause ->
.browser-busy = PAUSED-CONFIGURATOR (mine), J told; REMOVE it when the drone session says closed.
OWNER 12-12 answers: (1) cargo "Mostly [pass] other than what I asked for" -> PASS cargo, cargospill,
cargoroll, truckdebris, rollsound (and the transporter) AFTER J's logs/containers merge (J edits the
same gates; avoid conflicts); cargomore + cargoloose pass with the logs/containers fix. (2) transporter
cars' landing: fine, no change. (3) lorry pull: A. (4) WRC shading: "we already have a standard" = the
standard stepped look -> regular shade path with height relative to the nearest road, Spikes Peak
keeps its climb shade. (5) pebbles: "yes mostly, a few is ok".
WORKERS: J (pallets, then logs + containers), H (worker/h-rigcrown: ?rigpull crown 0.015 + trailer
slope force; ?wrcshade), I (worker/i-pebbles: ?pebblefix - stones out of solids, ~1 in 5 on-road
pebbles kept).
J (worker/j-pallets, NOT pushed): 27b5aa0e pallet stacks (STACK_BURSTS table: tyrestack unchanged,
palletstack -> 2 pallets; 26 stacks, 14000 kg; full spill 35-46 objects, cap 48 kept; frame no cost at
vsync) + 321f89fc job 5 (rolled flatbed draws the bare deck + pieces aboard; container 40 ft 12.19 x
2.44 m, 18 t) - job 5 browser-UNTESTED; logs: side exits all at once on a rolled deck -> told J to
stagger like the cars and let logs/pipes roll. J waits for "resume" (Configurator pause).
H (worker/h-rigcrown fb0a16af + 04180108, pushed): ?rigpull crown 0.015 on every highway type + trailer
slopeLat/slopeYaw in stepBody: mean |drift| 8 s rig 60 km/h 6.3 -> 2.6 m, 90 km/h 7.9 -> 4.1 m; solo
5.0 -> 3.3 / 6.7 -> 4.8; flat 0.00; saloon 0.7 -> 0.5 m; highwaycheck same; walled trafficcheck 8 FAILs
both (pre-existing; contacts 913 -> 1267, judge). ?wrcshade: regular path + height from the nearest
road (render/roadheight.ts) for roadRiseAt levels except spikes-peak: bands +-0.15 -> +-0.36 on all
WRC + Shelsley (Shelsley 79% top two bands - check pictures). Browser items (shots, frame, fmload,
simhash) sent back to H after the resume.
I DONE ?pebblefix (i-pebbles 2b8c0691) MERGED 5aa0888a: stones out of solids (0 left), on-road pebbles
Spikes 17 -> 3, Turini 35 -> 4 (500 m apart, straights only); worldhash off SAME; simhash not run by I.
H DONE browser items: Sardinia/Ouninpohja/Safari/Acropolis step like Knobhill (seen by me: sardinia
off/on), Shelsley banks fine, Turini too dark (night) to judge cliffs; Sardinia frame 66.6 -> 50.0 ms
median (cheaper, no blur); fmload clean; simhash off SAME. MERGED 2a078f5a (rigpull + wrcshade),
SERVED both links. Workers now: J (pallets/logs/containers browser checks).
J DONE (j-pallets 655aab93) MERGED 68efabd8, SERVED: pallet stacks 26 x 2 (STACK_BURSTS), logs/pipes
one at a time per row 0.3 s apart and rolling (strip checked by me: logs drawn per piece on the deck,
roll off singly), rolled flatbed draws only pieces aboard, container 40 ft 12.19 x 2.44 m 18 t (stays
aboard in 6/8 rolls). Stale blank lock (H emptied it) cleared; memory note: delete, never empty.
H (Sonnet) on worker/h-passcargo: PASS cargo, cargospill, cargoroll, truckdebris, rollsound (cargomore +
cargoloose stay until the owner tests logs/containers).
DONE 12-12: cargo pass (h-passcargo f8a793b1) MERGED + SERVED: cargo, cargospill, cargoroll, truckdebris,
rollsound standard; worldhash/simhash SAME; every car's crash-part cap is now LORRY_PART_CAP 40 (was 24
without truckdebris - the tested behaviour). No workers running. Open with the owner: Shelsley's road
stepped (rec keep); logs/containers phone test -> then pass cargomore + cargoloose.

## Where we are (12-09 evening, after the reboot)

The session stopped about 02:00 and the laptop went down about 05:59 (rebooted 18:26). All four
workers (G2, H, I, J) were subagents of that session and are gone; their branches are pushed.
Cleaned: stale .browser-busy (H) and .browser-busy-2 (FOREMAN) removed; no node/test processes
were left. Server + tunnel restarted 18:43 (PIDs file; new link in the session, not here).
Served still bb248440. round300 local ca052b9a (camslide merge) NOT pushed: needs its _fmload
browser check, then push + serve (the check was killed by low memory at 01:36).
CI: GitHub only started the backlog 12-09 17:57; 33 queued, many for old round300 heads and
merged branches (cancel asked of the owner).
Left per worker (nothing running):
- J: cargodeck adebf018 (node-only; needs browser strips + frame time); flyin stall measurement
  (_flystall.mjs on worker/j-flyin); recheck the .hard error on the current build.
- G2: base gridcheck in worktree g2base (stock-car, 549db727), simhash on g2-cull c07d9ff1,
  _fmload for g2-passsstt 155c7cda; Beetle (g2-beetle 2cb422db) waits for the owner.
- H: landscape sweep 74/75 clean; _wind2 test (NaN wallDt guard; uncommitted in nanhunt and
  vanishbase); step 4 PC hash refs on newest round300.
- I: trafficcheck sameLevel filter run (uncommitted in the hwlorries worktree), all-on vs base x3
  timing, aitrailers 349d6321 proofs (unproven).
Memory: about 750 MB free at the restart; the browser queue stays one job at a time.
12-09 owner: CI only on the foreman build (no run per worker push; settings change still to ask).
Owner PASSED earlier (bookkeeping not merged): the new cars (12-08 17:14) and SST (21:56).
DONE 12-09: 16 superseded CI runs cancelled. Beetle option A PASSED by the owner and merged (b3cc1ce5, ?beetlefix
deleted). Load check clean (plain + longcam, both sizes); round300 b3cc1ce5 pushed and SERVED.
Worker H (Sonnet) on worker/h-smokepop: job 1 smoke pops (measure, report, fix), job 2 bow wave
after my go (plan, picture to the owner before merge).
Owner 12-09: Beetle A "not a beetle shape" -> redrawn on worker/g2-beetle2 (g2redo, committed, not
pushed): 4 separate round wings, narrow round lids between them, oval dome, running boards. Sent.
Owner 12-09 later: CULL THE BEETLE ("we aren't getting it right"; the redraws abandoned).
Worker G2 (Sonnet) on worker/g2-cull2 (cull2 worktree): merge g2-cull (F2 Stocker, Autograss
Special, Stock car + Grass track classes) + cull the Beetle, proofs, one push.
H found the smoke pops: a negative wallDt (pacing.ts step) -> NaN puffs, the whole pool removed.
A (render guard) GO; B (clamp the clock in pacing.ts) OWNER OK 12-09, behind ?clockfix=1, after A.
Owner OK 12-09: cargodeck real-game test + picture strips (worker J, cargodeck worktree adebf018) starts when G2 finishes.
DONE 12-09 ~22:40: smokepop merged + SERVED (586c92ff): render guard (negative frame time -> NaN puffs,
the whole pool removed), puff counters in ?report=1, ?clockfix=1 under test. Load check clean.
H on job 2 bow wave (?bowwave, plan first, picture to the owner before merge).
OWNER PASSED 12-09 ~23:00: smoke puffs (played 4 levels on ?clockfix=1&report=1: 45748 frames, notNumber 0,
negative frames 0). Phone reports since the restart are in %TEMP%ac3r-phone-report.jsonl (server
started without RAC3R_REPORT_LOG). clockfix pass and bow wave picture: asked. Car-draw counter said
33781 of 79304 not drawn = about the menu frames (79304 - 45748 puff frames); to confirm.
DONE 12-09 ~23:30: clockfix PASSED (owner "Yes"; switch deleted, default). Culls merged (Beetle, F2
Stocker, Autograss Special, Stock car + Grass track classes; simhash SAME; the gridcheck stock-car
crash was the tool's cold first load, not the cull). round300 251c5866 verify OK, load clean, SERVED.
Owner on the bow wave: keep the spray; a subtle real-life ripple ahead; when you slow below the wave
it carries on ahead. H reworking (?bowwave, WAVE_MPS 1.2, spray start clamped to the real nose).
J (Sonnet) on cargodeck: merge 251c5866, real-game scenes + strips, .hard error recheck, frame time.
OWNER ASLEEP 12-09 ~23:45 ("work thru the todo list ... cook up some more cars to fill out classes"):
K (Sonnet) on car batch 12 (worker/k-batch12, batch12 worktree): Group C +2, LMP1 +2, trophy truck,
monster truck, tractors +2, City hatch +2, Bus +1; names PROPOSED, a switch each. Queue after H:
I's leftovers (aitrailers proofs, trafficcheck filter run), wide regression sweep for itch, gridcheck
cold-load wait fix. Morning: bow wave + cargo strips, batch 12 sheet + names, every question.
Owner 12-09 ~00:00 NEXT BATCH (13): "more just road cars that can be upgraded and maybe some race cars
or limited run cars" (road bases whose race/rally/RX specs come by upgrades; limited-run cars sold
already modified are their own cars). Plan the list after K, show the owner before building.
Owner 12-09 ~00:05: "nearly out of tokens, don't start anything new": H, J, K finish their current jobs;
the night queue (aitrailers proofs, trafficcheck run, wide sweep, gridcheck fix, batch 13 list) WAITS.
~00:20 all three workers STOPPED by the owner's interrupt (token limit). Saved: worker/h-bowwave 7ecf98c1
(rework built, strips + frame-time pair committed, NOT reviewed by me); worker/j-cargodeck 43c4f839 (2 real
bugs fixed: far-side roll keeps its load, rear exit popped back half a length; worldhash SAME; simhash,
frame time, strips NOT done); batch12 worktree: K's cars UNCOMMITTED (src/newcars.ts etc. modified).
TEST SERVER for the owner: test/bow-cargo (251c5866 + bowwave + cargodeck, load clean) in worktree
testbuild on port 8097 + its own quick tunnel (PIDs GamesStudio/tools/logs/rac3r-test-pids.txt).
Stop both by PID when the test is done.
DONE 12-10 ~00:45: BOW WAVE PASSED (owner), merged, switch deleted; round300 SERVED. Transporter
faults from the owner's test logged in TODO.md (cars won't roll off; wrong side after jackknife+roll;
cars vanish when the trailer tips) - next session, worker J.
NEW from the owner 12-09 (plans given, waiting for go): smoke puffs still pop (must fix before any
itch push; suspect framesafe skipping the effects stage on a throw, or the pool); bow wave should
be ONE ripple pushed ahead of the nose, not per-wheel V (the front spray too far forward = same).

## Where we are (12-08 night)

Served: round300 77bb002d. Since the afternoon: PASSED + default: gritty/older sound checks, aiupgrades,
fairstages, f1spread (engines capped 9; verify checks no stock 10), Pembreezy C (objects outside the
floor dropped; only Pembreezy/RX), SST trucks rebuilt (sstlook), tapstart2, rollstart2 (bend cap),
watersplash + ford B4, smokefade2. FIXED: car vanish (h-vanishfix: a NaN water puff made groundAt
throw inside drawPuffsCheap -> the frame aborted; guards + render/framesafe.ts per-stage try/catch);
?report=1 now carries carDraw (missed frames, sprite rebuilds, canvas memory); audio and render fx
draw their own randoms (sim stream no longer shifted by sound/fps). Seasongrass black-ground bug
fixed (glpaint palette upload in place). REJECTED: hwyshade/circuitshade (stepped shading is the
wanted look), carredo1 car redraws (awful; memory car-art-style).
UNDER TEST: cargo set (cargoloose with real-flow roll release, transporter of 6 roster cars,
resetload, truckdebris, rollsound, cargoroll), longcam, trafficgone, ttfeel, safari/safariford,
WRC 5, dakar, looserocks, carredo removed.
OVERNIGHT: J camslide (props slide + jerky start; longcam must feed the EXISTING camera) then
cargodeck (per-piece straps, deck slots, one at a time, chains; plan reviewed vs owner words).
I: hwlorries walled-road contact spike, frame time, cargoreal re-proof, PC proofs; then aitrailers
(same trailer type as player). G2: paint/damage support for the 11 generic cars (looks unchanged),
Beetle fix in ORIGINAL style (before/after for owner, no merge), g2-cull (banger-f2 + Stock car
class + grass-special + Grass track class/family), pass ?sst tracks. H: 150 s rain drive, NaN
producer hunt, wide regression sweep (all levels, both sizes, car-draw), PC hash refs at 77bb002d.
MORNING FOR OWNER: remind kei-three cull (held; Roadstar left alone), WRC + Dakar tests, Beetle
before/after, links for everything merged overnight.
STORY: owner answers in TODO (save code, 3-5 rounds, real-time clock, rep-based loan, rival = a
blacked-out car with jeers, hub = pixel-art garage scene + drive to events, licences: driving + ARDS).

## Where we are (12-08 afternoon)

Served: round300 cb001310 (+ 90f67bdf TODO only). PASSED today, now default: f1teams (names approved),
gritty menu sounds, localseason, seasongrass (after the black-ground fix), soundtwins, surfacevar,
tapstart2 (TAP TO START on the loading page; old START pane deleted), rollstart2 (rolling starts
pre-rolled under the cover, trailers lined up, formation slows in bends for rigs), watersplash
(+ ford sound B4, live), smokefade2, new cars (nextgen1-3, sst1/sst2, batch 7). No whoosh lines on
rolls (owner: never). REJECTED: ?hwyshade/?circuitshade - the stepped height/slope shading IS the
wanted terrain look (memory terrain-shading-look).
FIXED: black ground tiles (glpaint bindPalette deleted/re-made the palette texture; now uploads in
place; grass tint moves only grass colours). Truck rolls had light thuds (?rollsound, mass-scaled).
UNDER TEST (switches): cargo, cargomore, cargospill (leak from one hole, impact spray), cargoroll
(per-type roll looks), truckdebris, rollsound, cargoloose (straps, loose pieces, transporter throws
real driverless cars via game.traffic.wrecks), f1spread (owner: keep the 1 s gap; engines capped 9;
verify now checks no stock level 10), safari/safariford, WRC 5, dakar, looserocks, sst tracks,
aiupgrades, older sound entries, fordsound (confirm B4 in game).
IN PROGRESS: H - car invisible for a while after the Safari ford (still drivable, comes back;
cars have NO wet/dirt look, so not a rebuild); then the small fixed grey/black tile (bottom-left of
the screen, world-fixed per J). G2 - audio used the sim's seeded Math.random (sound timing changed
random outcomes): moving all audio to its own generator + simhash/renderhash proof.
OWNER TO ANSWER: Pembreezy C (page _listen/pembreezy, worker/h-killder 6b0ec4d7 held), WRC/Dakar
tests, AI upgrades and old sound entries pass?, which unfinished level next (H's list given).
LESSON: never use the keep-both merge helper on testlist/fixes/NOTES when entries were deleted on
either side (it resurrected passed switches 3 times today).

## Where we are (12-08 morning)

Served: round300 f1a6b987. Merged since 12-08 early: cargofix (garage trailer choice reaches the race;
trailer solid to AI/traffic; roll leak; Volvoh FH tows), soundtwins (?soundtwins), turiniclear,
Acropolis (?acropolis; all 5 WRC built), smokefade2, tree leaves load fix, F1 teams (?f1teams, 2008,
names PROPOSED), spill look (oil/fuel/milk colours). worldhash reference refreshed on the PC (all 13
changes traced to the fair-stage rules merge).
HELD for the owner: worker/h-killder d0957694 (Pembreezy RX mapped tyre walls outside the world:
today snap into a row / fix leaves them diagonal past the edge / suggest trimming them).
All workers idle or waiting on owner picks: splash sfx (_listen/splash-sfx), spill sfx
(_listen/spill-sfx), Story page answers, START-tap fade-in, WRC names/widths, Safari splash tint,
grass tint, F1 names, the unfinished-levels list (H's report), Pembreezy still roughest for AI.
PC note: under load the PC's page loads time out at 30 s (gotoGame); rerun checks when it's quiet.

## Where we are (12-08 early)

Served: round300 00bbd891. Merged overnight: soundfix3-5 (no first-tap parse lag, TAP TO START gate in
the menu style, audio rebuilt on return, hisses -10, approved levels, limiter + aisqueal default,
surface variation with the owner's picks + mud foley behind ?surfacevar, gritty menu, finish jingles,
rock/bush/tree/fence impacts), checkpoint beep only at Dakar gates, cargo phase A (?cargo,
?cargomore, ?cargospill), Safari (?safari) + barelimbs (PASSED, default), watersplash +
safariford, local seasons (?localseason, ?seasongrass), Next Gen NASCAR, batches 8-11 standard.
Story plan page (owner answers there, db "answers"): https://claude.ai/artifact/3kcpcQke6JeUk4JBDR5P54
Deep check: runall --full on the PC: 20 pass, 4 known-fail, worldhash DIFFERENT only vs a stale
reference (stages changed on purpose); a "sillystone finish drop meets no road" warning to look at.
All test flags together load with no page errors.

Workers:
- G2: surfacevar demos (sand/grass/mud), soundlevels report on impacts + gritty menu, smokefade2.
- H: Acropolis checks (worker/h-acropolis c3a0cfae), recount stage dressing on the racing line.
- I: ?soundtwins (G1 lightning, G2 accolade at lap + gold best, G3 pit jobs on the sound clock,
  G4 gate flag blink).
- J: cargofix (worker/j-cargofix b5c6f09b: checks + real-game trailer pass-through), spill look
  (worker/j-spilllook), F1 teams (worker/j-f1teams; order upside down, spread 2.4 %: fixing).

Morning questions: Story page answers; splash sound picks (_listen/splash-sfx/); START-tap first
draw (fade-in?); WRC dressing on the road (Turini etc., counts from H); Safari tint, width, name;
grass tint strength; F1 team names; tropical/desert trees OK.

## Where we are (12-07 late)

Served: round300 897a35fc (tunnel: quick tunnel, see scratchpad tunnel.log; restart if the laptop slept).
Merged today: Brands Indy SST (5 SST tracks done); batches 8-11 standard; J's look-alikes; Next Gen NASCAR
(?nextgen1/2/3); soundfix3 (first-tap parse in slices, a context that won't resume rebuilt); checkpoint
beep only at Dakar gates.

Workers:
- G2: URGENT first-button (test mode) lag: bisect round300 heads, fix the cause; rebuild the audio
  context on show. Then the queue: surface variation with the owner's picks (gravel-1/3 low speed +
  quiet high, grass-2 also in gravel, dirt-2, snow-2/3 random, rare stone pings, heavy-4 under-thump;
  mud/sand pending), hisses -10, six -1.5 / brake squeal +4 / tyre knock +4, pass limiter and
  aisqueal, menu v5 GRITTY family, finish jingles (PICKS.txt on worker/i-finish), impacts wiring
  (PICKS.txt on worker/i-impacts), then smokefade2 (WIP on worker/g2-smokefade2).
- H: worker/h-safari (Safari + ?barelimbs) finishing checks; then Acropolis. Owner questions on Safari:
  road section, width 7.5 m, the name, splashes.
- I: holding on the mud/sand verdict (_listen/surfaces2/).
- J: cargo phase A (no fire).

Owner open: mud/sand page; F1 team-car season (2022 / 2024-25 / 2026); Safari questions; Turini cut
and name; batch 7 standard?; the lag and the sound return to retest after G2's fix.

## Where we are (12-07 night)

- Served foreman/round300 (cd10ebd8). Under test (switches): ?moresounds (every picked missing
  sound), ?limiter (master clipping guard, recommended), ?dakar (v2) + ?dakarhint, ?sst (L.A.
  Lively SST), car batch 7 (hylux discoverer patroll p405 zx16v countryman kamass unimug; names
  approved, RR Classic dropped, low range added), aiupgrades (old).
- Passed 12-06/07 (defaults): ducking 6 dB + level changes (sound polish), all crash/part/layer
  sounds, tyre/liquid (player only), rims, snow edge (contrast), torn corners, bare-tree shadows,
  siren, distance law, AI engines.
- Owner's listening page /_listen/: moresounds group demos (A-D), final-pass proposals (E six -1.5,
  F brake squeal +4, G tyre knock +4), H the limiter A/B.
- Running: H Dakar v3 gaps (dakar-2 stall, boulders off the line, map placeability, checks) then
  Turini (paused, worker/h-turini WIP); G2 SST tracks 2-3 (Nitrous Nook, Wobbly); J batch 9 finish
  (proofs, Quattro sheet, look-alike saloons) - not merged yet.
- Morning questions: batch 9 names/classes; Dakar (drops/pits shading, gates from afar vs hint,
  dakar-2); SST (track list, two trucks, ramps, format); sound (E-H, win fanfare, menu UI level in
  the menu race); itch only when ALL sound is in + batches passed + wide check, then ASK.

## Where we were (12-06 evening)

- Served foreman/round300 (8faad079), pushed; main not yet moved. Owner link: plain / (NO switches
  left under test). Listening page /_listen/ shows only what waits (now: nothing pending).
- PASSED + DEFAULT 12-06 (all in TODO-DONE): crash sounds (option A tiers, tyre thud from the
  object, 0.15 s tail fade, CRASH_MASTER 0.8), car part sounds, bits after heavy crashes (a), crash
  layers by material (crashmaterials.ts: rail = scrape slice, car-2, wood-2, pole-2/4, smash-3/1,
  glass-2, roll-1; concrete/plastic silent), tyre and liquid sounds (player ONLY - other cars only
  engines + crashes/impacts), rim/stub-axle sounds (set 1, player only), crowd and wind (V2, W3),
  the distance law (audiodistance.ts gainAt), other cars' engines (6 voices, 65 m, Doppler),
  siren (gain 0.6), menu-race sound at 0.5 + sounds prefetched before the first tap, rain loads
  first, sound after leaving the page (wakeAudio), even wheels (half-pixel), torn-off corners
  (thrown parts not drawn, rail bend 40 deg), snow edge (one band, shade by contrast), bare-tree
  shadows. Blow-off -6 dB with fades, pops and squeal -2 dB.
- Running: G2 sound polish pass (part 2 click fixes merged, soundclicks in verify; part 1 level
  table and part 3 ducking ?duck=1 to come, proposals only); J car batch 7 (Dakar/off-road road
  cars, newcars9.ts, switches); H the Dakar level (docs/specs/dakar.md then ?dakar=1). I idle.
- Infra: PC jobs via C:/Users/Admin/Desktop/G/pc-run.sh NAME BRANCH "cmd" (two slots, own ports
  8191/8192); laptop browser slots via browser-slot.sh NAME [timing] (slot 2 non-timing only).
  startServer refuses a port already serving. Workers must use their own worktrees only.
- Owner's work order for idle time: levels (Dakar, WRC stages, SST) on one worker and cars
  (batches 7-9) on another, in parallel.

## Where we were (12-06 midday)

- Served foreman/round300 (4eb34f46), pushed; main not yet moved (renderhash differs BY DESIGN on the
  passes: no drip puffs, crash spills, car batch 6 in traffic/grids - simhash/worldhash SAME where
  the change is render-only). Owner link: /?roadsfx=1&siren=1 (everything else passed is default).
- PASSED + DEFAULT 12-06: car batch 6 (20 cars; pace fixes R8/GT-R/Supra/Atom; Atom springs inboard),
  aipuffs, crashspill, upgradepops (lift-off pops only ENGINE 8+), nodrips (no coloured drip puffs),
  soundmix -> ONE SOUND MENU (pause SOUND + SETTINGS > SOUND, same store), CREDITS page (one data
  list src/creditsdata.ts -> tools/creditsmd.mjs -> CREDITS.md; verify checks it), newsound (baked
  engines are the only engine sound; old live voice + generated gear/blow-off/whoosh/siren deleted).
- Sounds in the game: engine families i4/v8/diesel + NEW six/ten/five/three/twin/twostroke/ev
  (G2 12-06, every roster car covered, tools/soundfamilycheck.mjs fails on a gap; owner to approve
  box K); gear = Mustang recording; turbo = turbo 3 (pitch follows revs, gain 0.29); dump valve 1
  (petrol turbo only, never diesel); pops = generated r2 pops (louder/sharper 12-06); siren = siren 6
  ping-pong loop. ?roadsfx (H, owner picks): squeal by slide kind (skid 1/3/6/5), hard surfaces
  only; gravel/grass loops; kerb thumps per 2 m stripe; tarmac roll (roll-1); rain 1/2 by WEATHER.rain.
- Listening page /_listen/ (untracked, served clone): ONLY what is waiting, lettered boxes (memory
  sound-tests-to-owner). Now A-F (roadsfx + turbo retune, owner not answered yet), G-J round 5
  (crash layered like G1 heavy, scrapes from H4/H5, snow from real crunches, ice = original slide
  hiss + soft high notes), K new engine families. Candidate sets in _listen/rec2..rec5 (list.json
  each, licences + credit text). Owner rules: free + legal, credits fine, no payment.
- Open owner questions: fadesteps drop?; crash layering plan (by what hit what) OK?; crowd plan
  (venue 1, stadium intro zoom only, quieter at rally spectator corners) OK?; wind 2: air rush at
  speed or future weather?; A-K answers.
- Workers idle: G2 (sound code), H (roadsfx), I (sound search/generation, rec2-5), J (carpass).
  Lock rule: the browser lock is written by name; only remove your own.

## Where we were (12-05 night)

- Served round298 (foreman/round298 = ef45a6fd): round297 (gotap cleanup, ?crashspill) + sound round 3.
  Link adds &crashspill=1&newsound=1&soundmix=1. Listening page (untracked, served clone): /_listen/
  (round 3 WAVs; old rounds in _listen_old, _listen_r1 - delete when the sound passes).
- Sound (Worker C, worker/c-sound1): baked samples, families i4 / v8 / diesel; the version follows
  the engine level (MEATIER_FROM_LEVEL i4 6, v8 8, diesel 8); pops + blow-offs OK'd by the owner;
  gear change = brief soft grind + tick (round 3, awaiting verdict); turbo whoosh raised +11 dB
  (awaiting). Next families: six, flat-4, three, twins, EV. Then step 2 (other cars, Doppler).
- crashspill: owner chose "leave it" (the crash's oil covers its own water). puffscreen built and
  PARKED (owner can't test on a PC yet; foreman recommends drop). A silent phone stays silent.
- gotap: atPace never ran (stepStart before stepAI); deleted as dead code, simhash SAME.
- OVERNIGHT 12-06 (owner asleep; "carry on with sound when I wake up"): SOUND PAUSED - the recordings
  worker (gear change, dump valve, turbo candidates, owner chose real recordings) was stopped by
  the app; restart it when the owner is up. CAR BATCH 6 (owner: fill the thin classes): Worker E
  (pitline, worker/e-batch6a, newcars7.ts): Cavalier GSi, Mondeo 2.0, MR2 Mk1, Ariel Atom 3,
  Volvo FH; Worker F (nodrips, worker/f-batch6b, newcars8.ts): Mustang GT 1968, Charger R/T 1969,
  350Z, Supra Mk4 TT, Shogun 3.2 DI-D. Road cars, one switch each; names PROPOSED (owner approves).
  Owner: up to 20 - then E: Volvo 850 T-5R estate, Peugeot 406 2.0 estate, Dacia Logan MCV 1.6,
  Nissan Juke 1.6, ADL Enviro400 bus; F: Audi R8 V10, Nissan GT-R R35, BMW M5 E39, Honda S2000,
  Smart Roadster. Sound RESUMED (owner: keep working, they check in the morning): Worker D,
  recordings -> _listen/rec. Hourly foreman check (cron, session-only).
- RECORDINGS DONE (Worker D, 54752f36 CREDITS.md): 6 gear, 5 dump valve, 6 turbo, all CC0 Freesound
  PREVIEWS (lossy; originals need a login), on /_listen/ under REAL RECORDINGS. Only dumpvalve-1 and
  turbo-1 are real turbo recordings (quiet, hissy); 2-5 are air releases; turbo-5 is a jet. Worker
  D suggests: gear-2 / gear-1 / gear-6; dumpvalve-4 / -2 / -1; turbo-1 / turbo-5. Owner to pick.
- CAR BATCH 6 DONE (20 cars, each behind its own switch; E: worker/e-batch6a 5d46ba7c, F:
  worker/f-batch6b cff39243), merged as foreman/round299 e9dcbb7b (union of rows; trafficCtx takes
  both batches' shares). verify OK. The laptop simhash was killed for low memory (0.2 GB free), so
  CI round299 proves it. NOT yet served. Open: names (all proposed except Doge / Aerial), EST
  traffic counts in E's batch (Mondeo, 406, Logan, Juke), R8 ~10 % quick, GT-R 14 % slow, Supra
  10 % slow, Atom 12 % slow; GT-R class, Showgun class, Enviro weight from the Routemonster,
  FH / Enviro limiters.

## Where we were (12-05 afternoon)

- Served round294 (foreman/round294 = cccca751; CI running). On the link: nodrips, pitafterline,
  rollgrid (circuits + highway flying start, both stages done), aipuffs, fadesteps. Workers A, B idle.
  Defaults 12-05: liftfirst (no Moanaco fix, owner: seed noise is fine), testreset.
- Owner 12-05: every car released on the same instant on all starts; ROLLING START under the reds;
  close Signal / DuckDuckGo / Copilot / Teams on the laptop for memory when needed.
- Dropped 12-05 (measured worse): makeRoom least-life-left pick (patch in the nodrips worktree,
  tools/scratch/_makeroom-least-FULL.patch). Left: the all-cars-smoking worst case still cuts some
  on-screen AI puffs on wide screens (only a bigger pool would fix it; owner not asked yet).
- PASSED + DEFAULT 12-05: rollgrid (rollspeed and greenrelease deleted), pitafterline.
- Round295 (4fc0e2e1) served; page load clean at both sizes.
- Owner 12-05 evening: (1) REMOVE the atPace tap brake on the green step, as a default ("they
  should race as soon as the lights go green") - Worker A, worker/a-gotap, measured: atPace NEVER RAN (stepStart sets green before stepAI) - dead code deleted, simhash SAME.
  (2) ?crashspill: crashes spill more by severity + what was hit; max 8 cells (was 4); oil full at
  the engine's end, about half elsewhere; a radiator crack bursts 1-8 water cells OUT OF the car's
  own water; rolls 1-3 cells - Worker B, worker/b-crashspill. (3) Do NOT change how oil/water look.

## Where we were (12-05 morning)

- Weekly limit reset 12-05. Old session's workers (A, F, P) are not resumable from a new session:
  their worktrees are clean (A worker/a-rollspeed2 f3a998fa, F worker/f-testresetall 28cb1496,
  P worker/p-pass1202 ae82b4ec), all already stacked in round290. New workers = Sonnet + step plans.
- wA170 (liftfirst at Moanaco, PC) half ran: rain 1-3 off/lift logs good; rain 4 and dry 1-4
  failed at once (MODULE_NOT_FOUND). Logs in rac3r-proof/wA170-*.log; repo2 clean at e82cac55.
- Server and tunnel had stopped 12-05 01:29; restarted (PIDs file). Main = 4cee18b7 (round290).
- Queue (agreed 12-02): pit stop only after the first line crossing; no coloured smoke; the
  rolling grid held as one + 3-2-1 every race + highway flying start; the trail-pop pass. Also
  defaults: testreset now, liftfirst after the Moanaco fix.
- Running 12-05 (Sonnet, foreman plans): A ?pitafterline (worktrees/pitline, a2a6ef85d416363be;
  measures on the PC repo), B ?nodrips (worktrees/nodrips, ae221cd01f82772e2). PC repo2: wA170b
  (the 5 failed Moanaco pairs). Old worker worktrees removed 12-05 (branches kept).

## Where we are (12-02 afternoon)

- WEEKLY USAGE LIMIT hit 12-02 (resets Dec 5, 06:00 London): workers A, F, P stopped. Resume them by
  SendMessage (A acca6bcac1927cc88, F a828a5441c1009e8e, P a6338582de379b9a4); max 2-3 at once.
- Served round290 (foreman/round290; round289 on origin is a bad docs-only stack, ignore). Passed
  and default 12-01/02: upgrades + faults, every stat on every car, pitpick, pittiming, aisight,
  classes, gravelwear/spin, wallshoulder, upgradelooks, rustgrade, paintlock (rims Q3/B2, paint
  Q5/B3), springcolours, upgradeprice (per-car real value, docs/specs/car-values.md), roadversions,
  hairpinfollow (a), pitstuck, cooldownplain, car batches 3-5. Under test: liftfirst (passed, waits
  for A's Monaco fix: +32% contacts there), testreset (all test cars reset on leaving; OPEN: does
  RESTART reset too? recommended keep), rollspeed (highway rolling start at 90 km/h, green at a line;
  after-green bumps 4/0 -> 10/6 with traffic: A offered a longer clear road), aiupgrades (inert until
  event specs). Dropped: pitsafe, wornbrake held.
- A's wA170 (liftfirst at Moanaco diagnosis) may still be running on the PC repo2; collect its logs
  and tidy repo2 when resuming. PC repos otherwise at e82cac55.
- Story design recorded in TODO (venues and names, flavours, auctions, new vs used, CAR NOT IN SPEC).

## Where we were (11-30 night)

- OWNER ASLEEP ~23:30 11-30: finish only planned jobs, stop, save questions for the morning. Max 2-3
  workers (owner). Link (tunnel restarted 11-30): in the session and the tunnel log (never in the repo).
- Served round267 (foreman/round267; 266 = F toughness past 10 + every car has stats, 267 = P ?cooldownplain, simhash SAME): upgrades steps 1-3 (ENGINE, DRIVETRAIN, SUSPENSION, BODY,
  QUALITY; the blended screens; the owner's icons, owner-art/upgrades), ?faults (drips, depth roll),
  ?pitpick, ?gravelwear + ?gravelspin, ?wallshoulder v3. Under test: all of those + classes2 (PASSED
  11-30, default pass not yet done), pitstuck, car batches. HELD: ?wornbrake (P, 704618e5, mixed;
  owner "no" for now). Main still round233.
- Running: A ?pittiming (a27a4564, PC wA153) then ?aisight matrix (wA154, overnight); F toughness
  past 10 + levels for every purpose-built car (F1 included); P cool-down lap = the normal driver,
  slower. Then all stop.
- Recorded 11-30 (TODO): Story economy (FLOGGER marketplace, sponsors, entry fees, field lean random,
  branching after the driving licence, ADL optional), BODY & AERO, classes from current spec.
- Later: rally/RX road twins (21 cars, plan in docs/specs/upgrades.md) after the owner tests
  upgrades; highway "AI wait too much" diagnosis (C); classes2 default pass.

## Where we were (11-30 morning)

- Served round258 8a5a8fae: + upgrades step 0-1 (D), wallshoulder v2 (C). Parked: hillstart (P, worker/p-hillstart 49833d2e, RWD gain but FWD stalls). Pit-lane plan (A, worker/a-pitqueue) awaits OK. Morning message sent with all questions.

## Where we were (11-30 early)

- OWNER ASLEEP from ~02:30 11-30: finish only approved jobs (hillstart, upgrades steps 0-1, wallshoulder v2; pit-lane plan only), start nothing new, save questions for one morning message. Second PC available from 3pm 11-30 (owner).

- Served round256 bc644fc4 (CI pushed per round). Main still round233 2ab8b5c7. Under test: classes2, pitstuck, car
  batches 3 (rally, 11), 4 (RX, 10), 5 (beginners, 12). Passed 11-29e-h: nanguard, drycoats, hillgrade+hillflat,
  flowtraffic, wallmoves flash, looseline, shelsley, tunnelskew. DROPPED: climbends (owner disliked).
- OWNER 11-30: batches 3/4 BREAK "ONE CAR, MANY SPECS" (NOTES): rally/RX cars must be their road car upgraded.
  Proposed (awaiting yes): build road cars, keep rally/RX specs as upgrade targets, TEST MODE SPEC picker; RX Lite own.
- Workers: A done (aisight chain.sh armed for the PC). C: ?wallshoulder v2 (shoulder/slip/verge as options).
  F (agent a828a5441c1009e8e): batch 5 done. P (a6338582de379b9a4): passes + drops. D (a7debe22939276c0e): classes.
  Open to the owner: RWD AI stuck on loose stages; busy pit lane misses (3/20).

## Where we were (11-29 evening)

- Served round239 ab9813d9 (pushed for CI up to round238): passes 11-29c/d/e (resets, fuel, gauge, 7 cars, nanguard)
  + page errors in the phone report (Worker F). Link: report, pbzline, hillgrade, shelsley. Main still round233.
- THE HIGHWAY FREEZE (owner): ?hillgrade's ground off the road was NaN -> steepClamp NaN -> contact spread -> traffic
  throw every frame. Fixed (nanguard, passed). hillgrade still hitches (hillside laying ~2 ms/point): option (B)
  road-height ground approved -> Worker F (?hillflat), then ?drycover (dry days soaked by phantom snow/ice melt).
- Worker A: ?pitstuck (beached watch fires in the pit lane) -> ?climbends REWORK (owner: keep the map, only a longer
  road, no extra tree band) -> ?tunnelskew.
- Worker C: ?looseline form B SPREAD 0.2 (seeded checks first) -> ?wallmoves flash -> shoulder/squeeze/nudge.
  ?flowtraffic parked (not measurably better; walls), WIP fix 2.
- Browser lock queue is the bottleneck; the PC is still off.

## Where we were (11-29 afternoon)

- Main = 2ab8b5c7 = round233 (owner yes; all 14 checks green). Served: round233. ITCH: NOTHING until the owner says
  ("No itch until I say / current issues / tests waiting on me cleared"); the bridge hotfix waits with it.
- Passed 11-29c (Worker P): beached, nitrousnook, nnarmco, limiters, cooldown, pitmouth, crossovercross, reachskip,
  driftbrake. Monaco reset fix in ?resetfollow (8b815498). ?flowtraffic in the build but OFF the link (not better yet).
- Worker A: ?climbends (1.5 km ends, 558f54b0) - fixing a +70 % ground-tile cost before the link; then ?tunnelskew.
- Worker C: loose measuring -> ?flowtraffic fix -> ?looseline plan (margin by skill, replaces ?pbzline) -> wall moves
  one at a time (flash, shoulder, squeeze, nudge; racer flashes MAY anger traffic; NO HORN - owner never asked).
- PC off. Owner tests: resets (Monaco), fuel gauge (b, as built), fuelstart, the 7 cars.

## Where we were (11-29, owner's answers)

- Main = 8fe65fdf (round226; owner yes; pushed the CI-verified sha, the ruleset needs `verify` on it). Served: round227.
- PASSED 11-29: pitlanes, resetfollow, aispeed, aiexit, aipedals, spikestones, spikerocks, spikespeak, spikeshort,
  spikemarks, spikescree, spikeshadow, spikehaze -> Worker C pass batch (worker/c-pass1129).
- Fuel gauge: owner chose B (2% reads ~20%, same burn) -> Worker C builds. Highway lanes: owner rejects lane-locked
  (a)+(b): "move fluidly ... shouldn't be locked to lanes" -> Worker C new plan.
- NEW from the owner: Shelsley road stops dead (like the earlier hill climbs); the Crossover RX tunnel sticks out of
  the ground, so all tunnels should be drawn one way; does the AI use the same controls/cars, no cheats? -> Worker A diagnoses all three.
- PC off (owner). Not passed: shelsley, hillgrade, climbshade, hillnotape (Shelsley bug).

## Where we were (11-29 00:15)

- Served: round226 8fe65fdf (CI green): the 11-28 passes (debrisgrid, venuegrid, prescot, shelsleywoods, stonesolid,
  the Spikes drops, understeer, pitentry) + ?resetfollow (under test). Main still 65108919: fast-forward to round226
  needs the owner's OK (the classifier refused the push).
- Worker A: ?pitlanes 9226ae46 (65/66 stops in node; real game + photos = wA146, waiting on the PC);
  ?aisight2 (Moanaco better; wA145 obvious set + matrix on the PC). chain.sh on the laptop runs wA146/wA147.
- Worker C: idle. Lane-change plan (highway only, a + b) waits on the owner.
- Owner questions open: fuel gauge A/B; pass aispeed/aiexit/aipedals; pass spikestones/spikerocks; where/what traffic
  for the lane waits; OK for lane plan; OK to move main.

## Where we were (11-28)

- 11-23 15:34 the usage limit cut off the foreman and both workers; resumed 11-28 ~10:00 in a new session.
- Owner's server + tunnel restarted 11-28 (PIDs in GamesStudio/tools/logs/rac3r-pids.txt); served clone = round223 dea28874.
- Bridge hotfix (foreman/hotfix-bridges 2cbeec5d): proven, CI green, NOT on itch - wide regression check, then ask.
- New Worker A (worktree bugfix, PC repo/8094): ?aisight diagnosis (sight on: put-backs 57 -> 214, incidents 472 -> 651),
  then the owner's 11-23 pit-lane list (weaving, traffic in the lane, repair/fuel/tyres; wA131 logs still on the PC),
  then braking for nothing.
- New Worker C (worktree workerc, PC repo2/8093): the reset bug on Snottertons' biggest layout (owner's top priority),
  then ?debrisgrid (exact or drop), then the owner's question whether the terrain causes the random stops.
- Briefs: this session's scratchpad briefA8.md / briefC2.md + rules-common.md. All diagnosis first; plans to the owner
  before builds.

## Where we were (11-21)

- **ITCH** = build #2471815, `2026-11-22-65108919` (push #6, owner yes: "where we are at now but no
  further", "keep incomplete stuff off itch"; switches under test off, the TESTING list only with ?report=1). Ask before #7.
- **Main** = 65108919 (round209, 11-22 21:50, CI green). Serve locally; push only for CI.
  CI LESSON: a round carrying passes needs an (empty) commit tagged [sim] [world] [look], or the hashes fail.
  LESSON: a level made plain needs tools/laplengths.mjs re-run (CI failed on it twice).
- **The owner's link** = round199 0aee39d4 (= main's content): under test ?revroom, ?stagedone.
- **NOISE (w86/w87):** off alone moves up to 51 incidents/track and 22 km/h on the motorway between
  4-seed sets. 4-seed sweeps cannot judge AI changes; the owner's phone decides (or ~16 seeds/side).
  PC jobs: ONE detached wmic launch each (scratchpad/launch1.sh confirms start); the laptop memory
  reaper kills long laptop loops. Foreman uses CronCreate one-shots to check PC jobs.
- **Worker A** (a2fab314deb77a72b, PC repo, port 8091): ?ghost (test mode only, per car, any lap incl.
  resets, its own setup switch, off by default with AI) + ACCOLADES in Settings (trophies placeholder for
  Story, fastest test laps). ?revroom on the link.
- **Worker C** (a60bdb17a2f902ec3, PC repo2, port 8092): rally stages first (?stagedone times (a) then (b),
  start check + suggestions, cheap painted tyre tracks of earlier cars, no jump starts, ?stagepos live
  position from splits), then SPIKES PEAK as its own track type: real OSM road + Open Topo Data heights
  (worker/c-hillroad 7d011207), full course at half scale (~10 km), one run up only, tight but smooth
  hairpins. c18 DROPPED.
- **PARKED, the owner's next list:** PIT STOPS (the owner has IMAGES - ask for them, then discuss);
  the AI rework (circuits' off-track and first-corner pile-ups, Pembreezy); a hill climb stage for
  the E36; Glen Hellish, Swapsies; Story mode / upgrades (race conversions, the repair bill: pay or
  debt); the sound pass.
- **Owner rules added 11-16/17** (NOTES.md + memory): plan first, briefly, expand on request; every
  car its own real parts; road cars always in traffic at their real share; every link carries all
  under test and the pause TESTING list holds it; no idle workers; keep this page current.
- **Lessons:** prove looks with REAL crashes at the GAME'S zoom (close-ups hid the arms bug three
  times); two workers on one base collide in rows - merge by patch; push only the latest round. SERVE
  WITHOUT PUSHING: the served clone Desktop/G/rac3r IS the main repo (rac3r-wt is its worktree), so
  `git -C ../rac3r checkout --detach <sha>` is enough; every push queues a 14-job CI run.

## How the owner works

- Every change behind a `?switch`, measured, then a test link. On "pass": the default, the switch
  and old path deleted, TODO moved to TODO-DONE, CI, main, the served clone moved.
- Test at each logical stage: hand each piece over as soon as it works.
- NEVER change anything the owner has not asked for (the AI included); measure, report, ask.
- Use the project's prebuilt tools (`tools/`, `tools/scratch/`) before writing new ones.
- The owner answers on the phone, often mid-turn: answer each message. Ask questions plainly,
  each one standing alone with a recommended answer.
- Worker briefs restate the FULL rules every time, never "rules as before" (owner 11-12).
- One worker at a time. The worker does not push. The foreman stacks its commits on one branch
  and runs CI once (CI is shared and queued: see NOTES Routine).

## Picking up

- Worktrees: `Desktop/G/rac3r-wt` (the foreman's) and the worker's under
  `rac3r/.claude/worktrees/`. The served clone is `Desktop/G/rac3r`.
- Server and tunnel PIDs are in `GamesStudio/tools/logs/rac3r-pids.txt`. Server on
  port 8080, tunnel 15060. The owner's link is the cloudflared quick tunnel's URL, which is in that
  log folder and in the session, never in the repo. If it stops resolving, restart cloudflared
  (`GamesStudio/tools/cloudflared.exe tunnel --url http://localhost:8080`, stderr to
  `rac3r-tunnel.err`), update the PIDs file and give the owner the new link.
- Ports: 8080 is the owner's (never touch it), 8097 the foreman's, 8090 the worker's.
- Browser tools: one at a time, holding `Desktop/G/.browser-busy`. A lock left by a killed session
  is stale once no browser runs.
- A session cut off mid-task: read the tail of the newest large transcript in
  `~/.claude/projects/C--Users-Admin/`, then `gh run list`, the lock, and `git status` here.
- gh: `C:/Users/Admin/tools/gh/bin/gh.exe -R staystale/Rac3r`.
- **Second test PC** (owner 11-14 OK; on only when the owner turns it on): `ssh billj@192.168.1.13`
  (key, cmd shell). It has 8 GB, Node 24, Git and Edge. The game is cloned from a git bundle at
  `C:\Users\billj\work\rac3r-proof\repo`, with `npm ci` done. Touch nothing else there. Use it for
  jobs SPLIT from the worker's list, never copies of them (owner: "don't double do work").

## itch.io push (owner says when)

`npm run build` in the worktree. Stage in a new `GamesStudio/ready-to-play/rac3r-<date>/`:
- `dist/index.html`, `dist/game.js`
- the repo's `manifest.webmanifest` (the build does not copy it)
- `dist/assets/`, minus `fonts/README.md` and `game.js.map`

Then:
1. `node tools/scratch/_staticcheck.mjs <folder>`: both phone sizes, nothing missing, no errors.
2. `BUTLER_API_KEY=<the wharf line of Desktop/ITCH-API-KEYS.txt, read inline, never printed>
   GamesStudio/tools/butler/butler.exe push <folder> fuzzlepun/rac3r:html5 --userversion
   <date>-<commit>`.
3. `butler status fuzzlepun/rac3r:html5` until the build is up.
