# Story stage 1: the save, the start, the gating (?story)

Foundation only (owner 12-20, TODO "STORY MODE - BUILD ORDER" stage 1). Everything is behind
`?story` (`FIX.story`). With it off the main menu is as before (STORY locked, TEST MODE open).
Not here: the licence chapter (stage 2), hub, money loop, cars, events. After the start the player
lands on a plain placeholder in the existing menu style.

## 1. The save

Code: `src/story/save.ts` (pure, no DOM, node-testable). Stored under its own key
`carsim.story.v1` (never `carsim.profile.v1`, so Test mode and Story stay apart):
`{ v: 1, save: StorySave | null, backedOut: boolean }`.

```
StorySave {
  v: 1                 // save shape version
  diff: 'mobile'|'game'|'realish'|'rich'|'real'   // ai/traits.ts DIFFICULTIES ids; LOCKED per save
  money: integer pounds >= 0
  rep: integer >= 0
  licences: string[]   // whitelist: 'driving' | 'advanced' | 'ards'
  owned: string[]      // car ids; EMPTY for now (stage 5 fills it)
  done: string[]       // event ids done (stage 2+ fills it)
  tried: boolean       // started the Test Centre missions in Story
  started: boolean     // the start (difficulty + name + number) was finished
}
```

Name and race number are NOT in the save: they stay `profile.name` / `profile.raceNum` (the
Settings ones). The SAVE CODE carries a copy of both (foreman 12-21): on paste they are written into
the profile, the name run through `checkName` again (a hand-edited code cannot bring a blocked name
in; a refused name is simply not applied), the number kept only as a whole 1-99.

Start money by difficulty (owner 11-22): mobile 3000, game 2200, realish 1600, rich 1200, real 900.

Auto-save: every change goes through `commit(save)` which writes the store at once. Storage that
throws (private window) is swallowed; the game keeps the in-memory save.
Reading a stored value never throws: bad JSON, wrong shape or wrong version = "no save" and the
store is left untouched until the player starts again.

### Save code

`R3S1-<payload>-<check>`
- payload: base64url (A-Z a-z 0-9 - _) of the UTF-8 of the compact JSON of the save plus `name` and `num` (the identity
  copy), with the version inside (`v`).
- check: 8 hex digits, FNV-1a 32 of the payload text. Catches a cut or mistyped paste.
- Safe to paste: whitespace and line breaks stripped first; length cap 2000 chars checked BEFORE
  any decoding; only `[A-Za-z0-9_-]` allowed, a fixed prefix; decode in try/catch; the result is
  never trusted: every field is re-built by `sanitise()` (diff must be one of the five, numbers
  clamped to whole numbers 0..99,999,999, licences must be in the whitelist, car and event ids must
  match `[a-z0-9-]{1,40}`, lists capped at 200; unknown keys dropped). No code is run, no markup
  is ever written to the page from it (shown with textContent only).
- Versions: `migrate()` upgrades older versions (only v1 exists). v < 1 = "too old", v > 1 =
  "newer than this game", both give a message and change nothing.
- Failures give a reason (`prefix`, `chars`, `long`, `check`, `json`, `shape`, `old`, `newer`);
  the menu shows a short line and keeps the current save.

## 2. The screens (menu/story.ts, menu style: pane, h2, `.sub`, `.row`, addButton)

Main menu: STORY (green, `go`) replaces the locked one when `?story`.

1. STORY pressed, no save: **START** screen
   - "CHOOSE YOUR DIFFICULTY. IT IS LOCKED FOR THIS SAVE." Five buttons, each with its start money
     (MOBILE GAME  £3,000 ... REAL  £900). A tap marks one (`on`), then CONFIRM ▶ (the "are you
     sure": it cannot be changed after). Also PASTE A SAVE CODE ›, and ◀ BACK (counts as backing
     out of Story).
2. After CONFIRM the save is created (money = start money, `started:false`) and written.
   **NAME AND NUMBER** screen: the Settings widgets `addNameField` + `addRaceNumberRow` (profile),
   one START ▶ saves both (the name check applies) and sets `started:true`. An empty name stays
   YOU, number NONE. Closing the game here resumes at this screen.
3. **STORY (placeholder)**: "STAGE 1 DONE · THE REST IS COMING". Shows difficulty, money, rep,
   licences. Buttons: DRIVING TEST ›, SAVE CODE ›, RESTART STORY ›, ◀ BACK (to the main menu).
   - DRIVING TEST ›: the existing Test Centre mission list (`showMissionList`), launching a mission
     sets `tried:true` first. (Stage 2 replaces this with the real chapter; it is the hook that makes
     the gate testable now.)
4. **SAVE CODE**: the code in a read-only box, COPY (clipboard, fallback = the box selected),
   a paste box, LOAD ›. A good code asks "REPLACE YOUR SAVE?" (CONFIRM ▶ / CANCEL), a bad one shows its
   reason line. Also reachable from the START screen (no replace question there).
5. **RESTART STORY**: "ARE YOU SURE? You keep only your LICENCES. Money, rep, cars, events and
   trophies go." The five difficulty buttons (the current one marked) so it can be changed, then
   RESTART ▶ / CANCEL. Result: money = start money of the chosen difficulty, rep 0, owned and done
   emptied, licences kept, `tried` kept, `started` true (name and number stay).

## 3. Gating (main menu), as code

```
gate(story on?, save, backedOut):
  !FIX.story                              -> 'open'    (nothing changes)
  save.licences includes 'driving'        -> 'open'    (everything open)
  save.tried || backedOut                 -> 'tc-only' (Test mode holds only the Test Centre)
  else                                    -> 'locked'  (TEST MODE greyed)
```

| state (story on) | TEST MODE | Test mode content | Settings / Accolades / Credits |
|---|---|---|---|
| never opened Story | greyed (LOCKED) | - | open |
| opened Story and backed out (any BACK to the main menu) | open | Test Centre only | open |
| started the driving test in Story | open | Test Centre only | open |
| driving licence earned | open | everything | open |
| `?story` off | open | everything | open |

`backedOut` is a device flag in the store (set by any BACK from a Story screen to the main menu).
A restart keeps `tried`, and the licences, so the gate never closes again. Test mode's Test
Centre-only filter lives in `levelsOfCat` (menu/tracks.ts); direct links (`?level=...`, tools) are not
gated, only the menu.

## 3b. The licence and the missions done

Passing Mission 5 (id `tc5`, the driving test) with a Story save adds `'driving'` to `licences`
(`story/save.ts recordMissionPass`, written at once); the gate opens. `done` holds the Test Centre
mission ids passed (`tc1`..`tc6`) as well as event ids later (same id shape, sanitised the same).
The sheet's first row says DRIVING LICENCE EARNED. A licence is never removed by a later fail. The
mission list (Story save present only) shows a passed mission blue with a tick and PASSED, the test
LICENCE HELD; every mission can still be played again. RESTART STORY empties `done`, keeps the
licences.

## 4. Reused

`Profile.name` / `raceNum`, `addNameField`, `addRaceNumberRow`, `checkName`; `addPane`,
`addButton`, `addElement`, `lockButton`, `.namein`, `.msg`, `.picker`, `.sub`; `DIFFICULTIES`
(ai/traits.ts) for the names; `showMissionList` (menu/missionsheet.ts); `FIX` switch + testlist.

Not decided / yours: the difficulty names' casing on buttons (as DIFFICULTIES, upper-cased); that
the Story difficulty does not yet drive the AI (stage 4+).
