# HEY CLAUDE - read this first, every session

The owner asked for this file (12-15) because the same confusions kept happening. It is the SHORT
version of the rules we have agreed and of where things are. The detail lives in `NOTES.md` (his
rules and decisions, the routine), `CLAUDE.md` (engineering) and `TODO.md`. THE LATEST STATE IS
`TODO.md` SECTION B, "Right now". If anything here disagrees with those, ask the owner and fix
this file.

## 1. The rules we have agreed (one line each)

Working with the owner
- ALWAYS LOOK AT WHAT WE HAVE FIRST (the owner says it again and again): before planning, briefing,
  proposing or building anything, read what exists - the code, the data, the agreed designs and the
  docs - and build on it. Never propose or build from scratch what is already there.
- DISCUSS AND PLAN before anything non-trivial: the shape, the size, the fundamentals; wait for OK.
- NO UNASKED CHANGES: measure, report, ask. Ambiguous reply = ask, never guess.
- VERIFY WHAT THE PLAYER SEES before saying something is in a menu, class or build.
- REPORT NUMBERS, not intentions. Say plainly when something failed or was skipped.
- MEASURABLY BETTER or it is dropped. Same or worse = drop and report.
- DO NOT SET YOUR OWN PASS TARGETS. Report the numbers; the owner's phone test decides.
- REAL-WORLD DETAILS (car specs, track facts, series rules) are Claude's call: the owner cannot
  check facts online, so do not ask him to.
- LINKS: during the day, ONE direct play link plus a short "what to test / what is wrong" list;
  overnight work goes on the morning page (`_listen/morning/` in the served clone).
- No itch.io push unless the owner says yes, every time. No secrets or tunnel URLs in the repo.
- EVERY NEW ASK goes in `TODO.md` the moment it arrives.
- CLEAN UP AFTER EVERY SESSION, at least once a day, on the laptop AND the gaming PC: one true copy
  and a working copy on each. The to-do list, the rules and the notes may get shorter, but no
  information may be lost and a person must still be able to read them. Unsure = ask.

How the game changes
- EVERYTHING NEW GOES BEHIND A `?switch` (src/core/fixes.ts) with a `src/testlist.ts` entry. The
  plain link is the approved game. When the owner passes it: make it default
  (`src/core/standard.ts` lists the switches now standard), delete the old path and the testlist
  entry, note it in TODO.
- NO NEW HUD BANNERS. The game shows it in the world. (Weather banners on mobile difficulty only.)
- ONE SYSTEM FOR EVERYTHING: never a second version of a system; extend the one there is.
- ONE AI SYSTEM: AI rules come from physics, never per track or per category.
- 60 FPS EVERYWHERE; performance fixes are global, not per level.
- SOUNDS: every new sound goes to the owner on a `_listen` page, ONE BUTTON PER SOUND, free
  licence (CC0 / public domain) with credits, before it goes in the game.

Screens and looks
- AGREED DESIGNS FIRST: the menu, garage and upgrade screens follow the claude.ai artifact "RAC3R
  Menu Redesign" (and its siblings: Garage Upgrades, Paint Shop Plan, Pause Clock). Read it before
  any UI work; bring a mockup before building a new screen or look.
- BUTTONS TO TAP, never swiping: "To keep in our menu style. Not swipe".
- GUIDE / WALKTHROUGH CARDS are in the modern menu look (passed 12-14): every card shares ONE paint
  path (src/guidestyle.ts via src/guide.ts). New cards use it automatically; never a second style.
- EVERY NEW EVENT TYPE GETS A THOROUGH FIRST-TIME GUIDE (the RULES cards, shown the first time, and
  replayable from the pause menu): what the goal is and how to achieve it.
- ART: the owner's own pixel art standard (96x96 painted icons). Never ship code-drawn placeholder
  art on the link; ask the owner for images.

Cars
- No duplicate cars. ONE CAR, MANY SPECS: a race version is the road car upgraded.
- CLASSES ARE FIXED; upgrades only decide which SERIES a car may enter (by its real spec and body
  type). Spec changes happen in the Story garage only; the Test-mode garage never changes spec.
- UPGRADES: every car takes all 10 levels of each upgrade and improves at each, up to ITS OWN real
  limit (a 126's limit is low, a Supra's high). Race builds gain cage / 4WD weight, as real ones.
- Keep the original car PIXEL STYLE. Show ONE car first before changing many.
- EVERY CAR HAS 3 COLOURS that each show on a real part (tools/colouraudit.mjs checks).

Tracks and events
- Every new track: a natural line, a props pass, a barrier check. Road circuits at 1/2 scale,
  short courses (rallycross, stadiums) full size. No joker unless the real course has one.
- DRIVING TESTS HAVE NO TIME LIMIT. DRIFT EVENTS run like real ones (judged solo runs, then tandem
  battles; 1-2 cars on track), not by position.
- STREET DRIFT is allowed (a lower-power drift series).

## 2. Where things are

| What | Where |
|---|---|
| Latest state for a new session | `TODO.md` section B |
| Questions waiting for the owner, and his test list | `TODO.md` section C |
| Live queue / finished work | `TODO.md` / `docs/todo-finished-2026-12.md`, older `TODO-DONE.md` |
| Owner rules, decisions, the routine | `NOTES.md` |
| What the game is and how it should feel | `docs/GAME.md` |
| Which source file does what | `docs/code-map.md` (made by `tools/codemap.mjs`) |
| Specs per feature | `docs/specs/` |
| Old handovers, the full old notes and to-do list | `docs/archive/` (a record: never edit) |
| Foreman's working copy | the folder `rac3r-wt` (branch foreman/...) |
| Served clone on the laptop | the folder `rac3r` (checked out detached) |
| Workers' copies | `rac3r/.claude/worktrees/<name>` |
| The owner's link | served from the gaming PC since December (`TODO.md` section B) |
| Laptop ports | 8080 the owner's, 8097 the test build: NEVER touch, stop or restart them |
| Worker ports | 8190-8199, one per worker |
| Owner PHONE REPORTS (`?report=1`) | the live server's own log on the gaming PC |
| Local tool reports (not the owner's) | a log in the machine's temporary folder |
| Sound / picture pages for the owner | the served clone's `_listen` folder (untracked) |
| Switches under test | `src/core/fixes.ts`, `src/testlist.ts` |
| Dev TOOL switches (not on the test list) | `?driftrec=1&report=1`, `?soundtest=1` (below) |
| Git, itch, tunnels, secrets, full paths | `../README.md` (outside the repo) |

`?driftrec=1&report=1` records your drift qualifying runs as "trace" posts (`game/driftrec.ts`, read
by `tools/drifttrace.mjs` / `tools/driftprofile.mjs`); nothing runs or shows without it.
`?soundtest=1` is the listening page over the menu (`audiosoundtest.ts`, with `tools/soundemo.mjs`).

What a phone report holds: the level, the link's switches, weather, frame timings, draw and sound
stats, page errors, the device, and (every post) `run`: the car (id, name), the difficulty, the AI
count, the event (race / stage / rx / highway, staggered or not). At each race end one more post
(`kind: "results"`) holds the RESULTS table: place, car, driver, time, projected or not, gap,
penalties. With `&driftrec=1` (drift event) each of the owner's qualifying runs is one more post
(`kind: "trace"`): the run's header (car, build levels, run number, points, split, how it ended) and
a sample every 0.1 s (course distance, line offset, x/y/heading, speed, slip angle, yaw rate,
inputs, gear, rpm, the judge's running split). `node tools/drifttrace.mjs` lists them and writes one
out as JSON (reads the log only).

## 3. How work is run (foreman and workers)

- Workers do the building in their own worktree and branch; the foreman reviews code, numbers and
  pictures, then merges by hand. Briefs restate the FULL rules every time.
- How many workers: 5 or more at once are allowed (`TODO.md` section D). The machines are the limit:
  two PC jobs at a time, and the laptop is short of memory (about 6 GB): run fewer when it is tight.
- Workers COMMIT ONLY, never push (each push starts a ~50 min CI run).
- Never `git add -A` or a whole folder. After every merge, check fixes.ts and testlist.ts for
  passed switches brought back by the merge, and grep the docs (TODO, NOTES, ENGINE, HEY-CLAUDE)
  for leftover conflict markers (<<<<<<<): tsc only checks the code.
- Proof for every change: `npx tsc --noEmit -p .`, `node tools/lint.mjs`, `npm run -s verify`
  (READ its last line: it can say FAIL and still exit 0), worldhash and simhash SAME with the
  switch off (simhash runs alone), `tools/scratch/_fmload.mjs` with 0 page errors at 844x390 and
  390x844, pictures looked at.
- Stop only your own processes, by PID. One browser at a time per slot
  (`browser-slot.sh NAME`). A drone session shares this laptop: never touch USB/COM ports,
  drivers or the drone's backup folder.
- Anything fetched from the internet uses a GENERIC User-Agent (e.g. `map-tool/1.0`): never the
  game's name, a person's name or email, or a URL.
