# Shark Chase

A swim-time tracker for kids, built by CJ for his teenage son, a New York high school swimmer
(boys, all short course yards). Friends' families use it too, so it must
work for any swimmer, any state, boys or girls. It is a single-page web app (PWA) hosted on
GitHub Pages. There is no server and no account: every phone keeps its own data in localStorage.

The idea: in every event the swimmer chases **the shark**, which is their **goal** for that event.
The shark can be a USA Swimming time standard (B to AAAA), a Sectionals or state cut, cuts the
family pasted in (another state, a club), or the swimmer's own time. Get within a few percent of
the shark and the swimmer turns into their **beast** (Grizzly for sprints, Orca for distance,
picked per event). Beat the shark and they're the **GOAT**.

## Commands

```bash
python3 build.py                      # app/ -> dist/ (one self-contained index.html + sw.js, manifest, icons)
python3 tests/run_all.py              # all browser tests against dist/ (Playwright + Chromium)
python3 tests/run_all.py shark_goal   # one test
TEXT_SCALE=2 python3 tests/layout_audit.py 390   # the layout audit with the text at 2× (LOOK-28; large_text.py runs it too)
python3 tests/ledger.py               # DECISIONS.md + BACKLOG.md check only (no browser): duplicate IDs, bad rows, stale citations
python3 tests/lint.py                 # ESLint on dist/ (build first), reported at app/ file:line; part of the suite (TECH-14)
PRIVATE_WORDS="$(cat list.txt)" python3 tools/word_check.py   # SEC-12: fails if a private word is in the repo (never prints it)
python3 tools/private_words.py        # on CJ's computer: drafts that word list from private/ (never commit the output)
python3 -m http.server -d dist 8000   # preview at http://localhost:8000 (service worker needs http, not file://)
python3 tools/make_test_copy.py       # private/test_index.html: the app with the swimmer's real data preloaded (never publish)
```

Test setup, once: `pip install -r tests/requirements.txt && python -m playwright install chromium` (Playwright is pinned, SEC-07).
The lint needs Node; it runs `npm ci --ignore-scripts` itself the first time (ESLint is pinned in `package-lock.json`,
`node_modules/` is gitignored).
Tests write screenshots to `tests/out/`. **Look at them** after visual changes; the tests check
behavior and layout overlap, not whether a drawing looks right.

Deploying is automatic: `.github/workflows/pages.yml` builds, runs the tests, and publishes `dist/` to
GitHub Pages (https://swim-dad.github.io/shark-chase/) on every push to `main`. Pull requests run the build and
tests as a check without deploying. `dist/` stays out of git. `index.html` and `sw.js` always ship together
(`sw.js` carries the version hash that makes phones fetch the new page, plus `APPVER`, the version number). Phones update
the next time the app opens online; an app left open gets a "New version ready" bar when it comes back (REL-19).

This repo is public: never commit real swimmer data, names, schools or meet schedules. Tests, fixtures and
`docs/screens/` use made-up swimmers (Sam, Alex) and sample meets.

## How we work (CJ's standing instructions)

- **Branch and PR for every change.** Work on a `claude/<topic>` branch, open a PR into `main`, and **don't merge until CJ
  says so** ("merge it"). Merging to `main` deploys to the live site. After merging, wait for the Pages run and say it's live.
- **Mock up first for big visual changes** (new screens, layout reworks); for small fixes, build it and show screenshots.
  Look at the screenshots yourself before saying something works (phone 390px wide and computer 1280px).
- **Every mock-up is a review artifact** (CJ, 2026-12-10), a claude.ai page published with the artifacts tools, made like the
  "Shark Chase: bigger text review": the app's blue header band with the finding/recommendation as the title and a short lede;
  a comparison viewer right under it (today's screen beside the chosen option in phone frames, switched by Screen and Option
  buttons, a one-line note per pairing on what works or breaks); option cards with the recommendation marked; the fixes needed
  whichever option wins; how the mock was made (what's real, what's approximate); and a "Decisions to make" box at the end.
  Use real screenshots of the app (a scratch copy changed for the mock, sample swimmer, 390px), not drawings, and never
  real swimmer data. Give CJ the link.
- **Review before opening a PR:** run `/code-review` on the branch, fix what's real, and say in the PR what it found.
- **Run the full suite before opening a PR**, with `private/` moved out of the repo while it runs, then put it back:
  `mv private /tmp/private_hold && python3 tests/run_all.py; mv /tmp/private_hold private` (check `private/` is back,
  even if the run is interrupted). A test passes when its last line is `[]`. Add or update tests for what you change.
- `private/` holds the real swimmer's data: gitignored, never committed, published, uploaded or quoted.
- **Decisions live in [DECISIONS.md](DECISIONS.md)**, a ledger with an ID per decision (product and technical).
  Read the rows for the area you're touching before building; cite IDs (e.g. GOAL-02) in commits, tests and code
  comments; don't undo a decision without asking. Any PR that changes behavior a row describes updates that row in
  the same PR, or stops and asks.
- **Spot decisions as you work and put them on the ledger**, whether or not `/think-tank` was used. A decision is
  anything that changes what the app does, how it looks or reads, or a technical choice someone could reasonably make
  differently that ripples through the app: calls CJ makes in chat ("make it purple", "drop the chips", picking option b
  from a mockup) and calls you make while building that CJ didn't weigh in on. Not decisions: bug fixes that restore
  intended behavior, refactors, test and tooling changes.
  - Rows go in the same PR as the code (format and ID rules at the top of DECISIONS.md). A real change gets a new ID and
    the old row moves to Replaced. Calls you made yourself still get rows, flagged in the PR as "decided while building,
    please confirm".
  - Every PR description has a **Decisions** section, even if it says "none": rows added, changed (old → new) and
    replaced, by ID. Say the same in a line when you report the PR.
  - Bigger or fuzzier questions (a new feature, a rework) go through `/think-tank` first.
- **Ideas for later live in [BACKLOG.md](BACKLOG.md)** (IDs like `SYNC-L01`, sections by ledger area; rules at the top of
  the file). Check it before proposing a new idea: if it's there, start from its row and card instead of redoing the work.
  Whenever something is parked or ruled out (in `/think-tank` or in chat: "not now", "skip that"), add it in the same PR with
  enough to recall it, plus a card with the options weighed if it was thought through, and list it under a **Backlog** line
  in the PR description. A list of ideas CJ pastes goes in `New` or its areas, deduped against what's there, in its own
  `Backlog: …` PR (silent CHANGELOG entry). When an idea is built, move it to Built with the decision IDs it became.
  Think-tank's "Later" rows go here, not in DECISIONS.md.
- **Before merging, bring the branch up to date with `main`.** With several PRs open, main moves under you. Merge main
  into the branch, fix any conflicts, and rerun the full suite: two PRs can each pass alone and still break together.
  Ledger IDs collide when two PRs both took the "next free" ID from the same main: renumber the newer PR's rows (and any
  commits, tests or comments citing them) and note it in the PR ("renumbered HOME-xx → HOME-yy after #NN merged").
  `tests/ledger.py` (part of the suite) fails on duplicate IDs, malformed rows, and citations of missing or replaced IDs.
- **Every PR adds a `CHANGELOG.md` entry** on top: `## <PR number> · <date> · <silent|normal|big>` (format at the top
  of the file). The PR number is the version the app shows (REL-02), so open the PR first, then add the entry. Visual and
  bug fixes are usually silent; things kids or parents would notice are normal; big features are big (with a `Title:` and
  optionally a screen for "Try it"). When opening a PR, show CJ the `App:` lines word for word and the level in the reply
  (REL-13), not only in the PR body. Before merging: merge `main`, keep this PR's entry on top, set its date to the merge
  day. The PR check fails without an entry (`tools/changelog.py`, REL-15).
- Keep CLAUDE.md current with how-to knowledge (commands, build, files, gotchas) in the same PR as the change.
- Several swimmers per phone (families and teams) is fully built: switcher, Team and comparisons, grown-up setup, sync format 3
  with the review, paste team results (ADD-07/08) and the sample team (SAMPLE-06).
- **Security rules (SEC, SEC-14).** Never add a connection to another site, an outside script or library, loosen the
  page rule (SEC-08), or widen the deploy workflow's permissions without asking CJ first. Anything another family sends
  CJ (a sync file, a screenshot) goes in `private/`, never in the repo (SEC-12). `SECURITY.md` has the checklist of
  GitHub settings only CJ can change; tick items there when CJ says they're done.
- Plain, short replies; say what changed, what was checked, and what CJ needs to do (e.g. reinstall the Home Screen app).

## How the build works

`build.py` assembles `dist/index.html` from `app/index_src.html` by replacing placeholders:

| Placeholder | Filled with |
|---|---|
| `__MAIN_CSS__` / `__MAIN_HTML__` / `__MAIN_JS__` | main.css+event.css+news.css+parent.css+review.css+plain.css+arcade/arcade.css / main.html / news.js+main.js+event.js+card.js+strengths.js+sync.js+team.js+paste_team.js+review.js+sample.js+parent.js+arcade/arcade.js+qr.js, then the vendored QR libraries (app/vendor/, each wrapped in `libQR()`/`libJsQR()` so it only runs on first use, and fenced off from the lint) |
| `__AVJS__` | avatars/avatars.js (the beasts' names and text, `beastFor()`) + sharks/custom.js |
| `__CSFIELD__` | sharks/custom.html (Default shark select + "add your own cuts" editor) |
| `__GBEAST__` | avatars/avatars.html (the row of four beast cards and the hint; arcade.js puts a pixel sprite on each, plain hides the row), placed under the goal date in the pick sheet (`#gs`) in main.html (GOAL-21); the beast % select is in main.html under More options |
| `__NOTES__` | (inside news.js) `CHANGELOG.md` read by `tools/changelog.py`: `[{v, date, level, go, title, pic, app}]`, newest first. The top entry is the app's version (`VER`); `sw.js` gets it as `APPVER` |
| `__LOGO__` | (inside main.html) the computer top bar's fin logo: `icons/icon.svg` turned into a circle by `logo_disc()`, as a data URI (LOOK-23) |
| `__FONTS__` | `@font-face` rules with app/fonts/*.woff2 inlined as data (TECH-11) |
| `__PXART__` | (inside arcade.js) JSON `{name: svg}` of the pixel sprites (VIEW-50): build.py runs app/arcade/gen_px.py first, which writes app/arcade/px_*.svg from the grids in it |
| `__CSP__` | the page rule (SEC-08); `tools/csp_hash.py` `rehash()` fills in the script's sha256 last, after everything else is in |

Extra CSS appended: avatars.css, custom.css. The launch's styles are in arcade.css (LAUNCH-05). There is no comic art in the app or the repo any more (LOOK-27): the only drawings are the pixel sprites (`__PXART__`) and the icons; the old art and its generators are in the git tag `classic`.
The build fails if any `__PLACEHOLDER__` is left. Keep `dist/` generated; edit only `app/`.

Everything runs in one `<script>`. Order matters: code from `__AVJS__` runs **before** main.js,
so it cannot use consts from main.js at load time (e.g. `esc` — custom.js has its own `csEsc`).
Function declarations are hoisted, so calling main.js *functions* from event handlers is fine. news.js runs first in
`__MAIN_JS__` because sync.js and setup use `VER`/`FORMAT` at load. The whole script sits inside a `{ }` block, so its
`const`/`let` and async functions aren't reachable from a test's `page.evaluate`; plain function declarations are.

## Files

```
app/index_src.html   page shell, setup form, data tables (USA, NYSPHSAA, NYSECT), setup logic (SETUP-11/12: the swimmer, this device, Pick a view `.vpick`, More options `.su-opts`), the arcade launch `#launch.alaunch` and the PRESS START title (LAUNCH-05/06, `showTitle()`)
app/main.html        main app markup: three tabs Goals (`#home`) · + Add time · Meets (NAV-09; Results `#races` sits inside Meets; the Goals
                     and Swimmers tabs are hidden, Swimmers `#team` is a row in Settings), Settings (`#more`, from ⚙ `#ab-set`), Sync (`#sync`,
                     the header's `#ab-sync` on every width, SYNC-33), event page (goal ladder lives here)
DECISIONS.md         decision ledger: what the app does and why (read before building)
BACKLOG.md           ideas for later, parked and ruled out (`<AREA>-Lnn`), Built and Renumbered tables
CHANGELOG.md         one entry per PR; the build turns it into the app's version and What's new (REL-04)
app/main.js          state, routing (route() lights the tab: races → Meets, news → Settings), Home (`renderHome()` → renderParHome()), showResults() (→ parResults()/arcResults()), Settings, target()/sharkTime()/sharkOpts()/statusOf(), commit/undo,
                     Swimmers → Your beast (renderMyBeast(), setMyBeast(), CHASE-14)
                     ABOUT: the disclaimer, written once, filled into Settings → About and setup's "Read more" (MORE-04)
app/event.js         event page (plain's List | Chart, `drawChart()`; arcade's lane is arcEvent()), "Your goal" panel, pick sheet (`#gs`, with the ladder of cuts `gsLadder()` and the goal meet or date, GOAL-38), add cuts (`#acut`); meet list
                     (`mtExtra()`: events and "Cut by …" lines), the meet form's events/cut/deadline (`MTX`, `mtxOpen()`, `mtxDraw()`, `mtxVals()`, MEETS-15/16); the goal card is in card.js
                     meet helpers: `allMeets()`, `swimsAt(m,ev)`, `meetCut(m)` (the meet's `cut`, else a name guess), `cutDeadline(m)`, `meetNeeds(m,ev)`
                     the one road (GOAL-31–36), on every event page in the goal panel (`#e-rd`): `roadOf(ev)` works the steps out fresh from the PR
                     (`k`: go | nodate | late | caught), `renderRoad(r)` (arcade: LEVELs, MINI BOSS, BOSS FIGHT, `sharkHP()`; plain: rows and tags), `#e-chg` under it,
                     `goalMeet(g)`/`gBy(g)` (a goal follows its meet, GOAL-35), the benchmark switch `RDB`
app/card.js          the goal card (MEETS-17/18): `cardData()` (PR, season best, goal, the last 3 meets' times, the next meets' aims), `buildSheet()`
                     (the HTML page Print uses), `goalCardPdf()` (writes the PDF itself: Helvetica, ✓ and ★ drawn, no library), `cardButtons()`
                     (Share goal card on a phone that can share files; Print + Download PDF otherwise)
app/strengths.js     backup reminder, install help (the Strengths view is parked: STR-L01, tag `classic`)
app/sync.js          stamps (stamp/snapCols), Send and Get changes buttons, codes, the Sync dot (on ⚙ on a phone), Home's sync strip
                     (`syncStrip()`), Settings' Sync card (`syncCard()`), per-phone access levels, goal-date repair
app/team.js          several swimmers (TEAM): switchTo(), roster(), Team screen, add/remove a swimmer (comparisons are parked: TEAM-L02)
app/paste_team.js    paste team results (ADD-07): tpParse() reads a results page under its event headings, tpMatch() matches names to the
                     swimmers on the phone, tpRender()/tpSave() in Add times → Paste results (TP state; PREV stays for one swimmer's paste)
app/review.js        sync format 3 and the review (SYNC-07–20): payload(), normFile(), buildPlan() → calls, applyPlan(), the review dialog (#rv),
                     files waiting to be checked, who's behind per phone, Undo last load
app/qr.js            same-room sync (SYNC-29–32): the Send / Get chooser (`sxOpen()`, `#sx`), Show a code (`qrShow()`, `#qr`, parts
                     take turns), Scan a code (`qsOpen()`, `#qs`, camera + jsQR or BarcodeDetector), files shared to the app (`shareIn()`)
app/vendor/          the only outside code: qrcode-generator (draws QR) and jsQR (reads QR), copied unchanged; README has versions and
                     hashes, `qr_sync.py` checks them. Updating one needs CJ (SEC-14)
app/news.js          versions and release notes: unseen()/newsDone(), What's new list, update bar (REL); the Home notice is parNews() in parent.js
app/parent.js        plain view (VIEW-42; the code still says "parent", `DEV.view==='parent'`): PAR()/W() for parent words, renderParHome() (plain Home: next meet, one notice, Get going card,
                     the Goals list in `evRank()` order with plainStatus() chips and meter() blocks, HOME-29–33), resNext() (VIEW-48), parResults(), parGoalCard(), parSheet(), the switch, the Event order setting (`DEV.evOrder`, HOME-30),
                     the heat-sheet icon (HEAT, filled into every .heat-ic), the arcade screen names (VIEW-49, in applyView()); parent.css hides swimmer-only parts with body[data-view=parent]
app/arcade/          arcade mode (VIEW-42–50, LOOK-26): arcade.css (`body[data-view=swimmer]`; `data-view` is unset while setup shows, so setup and the launch keep their own look, and plain.css's shared rules use `body[data-view]`: black screens, pixel fonts, square buttons, the
                     stepped lane animations, the cabinet on a computer), arcade.js (px()/pxSwimmer() sprites, arcLanes() for Home, arcEvent() and
                     arcScores() HIGH SCORES for the event page, arcResults() NEW RECORD / STAGE CLEAR, arcMeetTag() BOSS / CLEAR ★ on Meets, the
                     PICK YOUR BEAST sprites), gen_px.py (the sprite grids → px_*.svg, run by build.py)
app/sample.js        sample swimmer "Nitro" (made-up 13-year-old boy) and teammates Jet and Blaze (SAMPLE-06, sampleLoad()) loaded from setup, yellow sample bar, erase back to setup
app/avatars/         avatars.js (the four beasts: names, text, `beastFor()`, CHASE-14/15), avatars.html (the goal sheet's beast cards), avatars.css
app/sharks/          "your own cuts": named sets pasted from anywhere, paste parser csParse()
icons/               app icons (committed) + icons/tools to regenerate them
tests/               Playwright scripts (see run_all.py for the list), fixtures/ (made-up sample data)
eslint.config.mjs    ESLint rules (bugs only, TECH-14); package.json/package-lock.json pin it (dev only, never shipped)
tools/changelog.py   reads CHANGELOG.md for build.py; `python3 tools/changelog.py <PR>` is the PR check
tools/csp_hash.py    the page rule's script hash (SEC-08), used by build.py and test copies
tools/word_check.py  SEC-12 word check (runs in pages.yml with the PRIVATE_WORDS secret); tools/private_words.py drafts the list
app/fonts/           Barlow + Barlow Condensed + Press Start 2P (the pixel logo and arcade titles) + VT323 (arcade text and times, TECH-16) woff2 (Latin) and their license, inlined by build.py (TECH-11)
app/plain.css        plain view's look (LOOK-25): black header with the pixel SHARK CHASE (NAV-10), yellow buttons, the three tabs (NAV-09), Home's chips and 10-block meters (HOME-31/32), the event page's List | Chart (GOAL-22), DESK-06
SECURITY.md          security checklist of CJ's GitHub settings, how to report a problem
tools/make_seed.py   rebuilds private/em_seed.json from private/em_rows.json + old board's schedule
private/             the swimmer's real data (gitignored). Tests use it if present, else tests/fixtures/sample_*.json
```

## Data model (localStorage)

`sharkchase.v1` = `{v, sid, profile, rows, goals, schedule, dismissed, tomb, lastBackup, dirty, backupSnooze, sample?}`: the **open** swimmer
(`sid` = permanent swimmer id, SYNC-07; added on load to phones set up before it, `teamFix()`)
`sharkchase.others` = `{sid: doc}`: the other swimmers on this phone, same shape without `schedule`, plus `goatsSeen` (their
`sharkchase.goats` while they wait). `switchTo(sid)` swaps docs; `schedule` is the team's meet list and moves to whoever is
open (MEETS-07: a meet's `who: [sid]` limits it, no `who` = everyone; read meets through `meetsSorted()`/`meetFor()`).
`sharkchase.team` = `{order, col, next, name?, removed?}`: swimmer order, avatar colors, team name, swimmers removed here (TEAM-12)
(`sample: true` only while the sample swimmer is loaded; sample row ids start with `smp-`)
`sharkchase.device` = `{id, name (the device's name, asked in setup and at the first Send, SYNC-21), access: full|goals|view, view: swimmer|parent, parIntro, parGoat, peers, sentAt, syncSnooze}` (per phone, never synced;
`view` = swimmer or grown-up view (VIEW-42; stored as 'parent', missing = swimmer); `parIntro` 1 = show parent view's one-time line, 2 = closed; `parGoat` = cuts made whose "New cuts made" box parent view already closed (HOME-32; an old `parPb` key is unused);
`gview` from the old Ladder | Road switch is no longer used; `sentAt` = last time this phone sent its changes, for Home's "Mom's phone is missing N swims" strip; `syncSnooze`, and `heroMin`, `favOnly`, `pbSeen` from the parked Home hero and catch cards, are no longer used)
`sharkchase.goats` = `{event: shark seconds}`: GOATs this phone already celebrated (per phone, never synced)
`sharkchase.news` = `{seen, first?, firstFor?}`: the version this phone has caught up to, and when the What's new card
for `firstFor` was first shown (per phone, never synced). Notes above `seen` in CHANGELOG order are new; order, not number,
because PRs can merge out of number order. No key and no swimmer → caught up (REL-16).
Sync files and backups carry `v` (data format, `FORMAT` = 3 in news.js; a file with a higher `v` is refused) and `ver` (app version).
Format 3: `{kind: sharkchase|backup, v, ver, from:{id,name}, sent, got:{phoneId: sent time of the last file from that phone this one
loaded}, swimmers:[{sid, profile, rows, goals, dismissed, tomb, pdel}], schedule, mtomb, mpdel, team?, goats?}`. `normFile()` also reads
format 2 (one swimmer, or a v2 whole-phone backup with `others`) and old race lists. Items can carry `pick` (a call made in the review:
`{by, dev, t, was, of}`), and `pdel` lists removals made by calls, so other phones apply them without asking (SYNC-14).
`DEV.peers[id]` = `{name, got, mergedAt, ver, ack (what that phone has of ours), sentAt, sids}` drives who's behind (SYNC-15).
`sharkchase.undo` = a copy of everything from just before the last load (SYNC-17).
`sharkchase.arr` = `{_start, id: time, 'prof:'+sid: time}`: when items, removals and swimmer details arrived here from other devices, by this
device's clock (per device, never synced). A code (QR or text) carries only items with `chAt(id,u)` after the ticked devices' `ack`
(`codeBase()`); files always carry everything. A code like that has `base` and, for unchanged details, a stub profile with `pskip` (SYNC-29).

- **profile**: `name, birth (YYYY-MM), sex (boys|girls), state (ny|custom|none), customCuts {label,cuts}`
  (custom HS state cut), `course: 'SCY'`, `target` = **default shark** for events with no goal
  (`B..AAAA | sect | state | c:<id>`), `sharks: [{id,label,cuts:{event:time}}]` (your own cuts),
  `beastPct` (default 3), `beast` (the swimmer's beast, CHASE-14; missing = none picked), `bguess` (birth month guessed from pasted results, ADD-08; Edit setup shows it empty), `favs` (favorite events), `u` (last change: the whole profile syncs newest-wins), `avatar` (legacy, unused).
- **rows** (races): `{id, date, event, meet, type, time, note, relay?...}`; times are text like `1:05.20`.
- **goals**, one per event: `{id, event, shark, sharkLabel, target, by (YYYY-MM-DD goal date; '' only on goals saved before GOAL-38), mid? (the goal meet's id, GOAL-35: read the date through `gBy(g)`), start,
  focus, beast: bear|badger|orca|turtle, bown (1 = picked for this event, 0 = follows the swimmer's beast; missing on older goals), beastPct, created, dream?}`. `shark` is a standard key, `'time'` (own time) or `'def'`: a record
  that only keeps a dream (and beast settings) while the event chases its default shark. `target` is the time string at save.
  Goals without `shark` (older) count as own time. `goalOf(ev)` = any record, `pickOf(ev)`/`goalFor(ev)` = a picked goal.
- **schedule** (meets): `{id, date, start, meet, type, where, home, url, evs?, cut?, cutBy?}`. `evs` = `{sid: [events]}` the swimmers swim there
  (MEETS-15; a swimmer missing = every event), `cut` = the cut to get in (`'sect'`, `'state'`, a USA level, `'c:<id>'`, or `''` for none;
  missing = guessed from the name), `cutBy` = a meet id or a YYYY-MM-DD date to make it by (missing = the meet before it), MEETS-16.
- Sync stamps on every item: `u` (updated), `fu` (per-field update times), `c` (created), `dev` (phone id).
  **Never use the name `by` for sync metadata**: `goal.by` is the goal date (that collision was a real bug;
  `fixGoalDates()` in sync.js repairs damaged goals on load).

## Key logic

- The shark is the goal (GOAL-07): `sharkNow(ev)` → `{key,s,t,label,picked}`, the default's key from `defKey(ev)`.
  "Goal" on paper, "shark" in the water (LOOK-08), and a shark carries its event's name in standalone lines (LOOK-09).
- `target(ev)` (main.js): the shark for an event. Goal with a standard → `sharkTime(ev, key)` (live, so USA
  times move with age group); goal with own time → `secs(goal.target)`; no goal → profile default (custom set
  or state/sect cut where one exists, else the USA level, else USA B).
- `statusOf(ev, best)` → `goat | beast | shark` using `pctFor(ev)` (goal's beastPct, else profile, else 3).
- Status per event (the app says PR for any best, LOOK-24; the code says pb/best; p = `pctFor(ev)`): GOAT! (beat the shark), BEAST MODE
  (within p%), POWER UP (a new best this season, `seasonPBs`, still more than p% behind), else Chasing (plain only) (HOME-32, `plainStatus()`,
  `arcTag()`). Arcade lanes put the beast closer the closer the swimmer is, and show the sweating shark within p/3 (VIEW-47).
  After a swim: plain `parResults()`, arcade `arcResults()`: STAGE CLEAR! for a new GOAT (once per device, `goatsSeen()`, GOAT-09),
  else NEW RECORD! for a PR, with the beast's POWER UP and a 10-block meter (VIEW-48).
- `beastFor(ev)` (avatars.js, CHASE-14): the goal's own beast (`ownBeast(g)`: `bown` 1, or on goals saved before `bown` a beast
  other than the distance default), else the swimmer's beast `myBeast()` (`profile.beast`), else `distBeast(ev)`: 50s/100s → bear,
  longer → orca. `defaultBeast(ev)` = the last two. Goals save `...beastRec(ev, picked)` so `bown` stays right; never write `beast` alone.
  `BEASTS`: bear, badger, orca, turtle (CHASE-15); `bestLine(k)` = "Speed: 50 Free, 100 Free".
- First run (LAUNCH-05/06, SETUP-11/12, ONB-25/26): the arcade launch → PRESS START → one setup screen → Home. How it works is the `#htp`
  dialog's two screens (arcade.js): HOW TO PLAY `#htp-p1` (four rules, PICK YOUR BEAST, `#htp-go` Next ›) and Get started `#htp-p2` (`htpSteps()`:
  three `[data-gs]` buttons that close it and go there, `htpGo()`; `#htp-back`, `#htp-end` PRESS START or Done). A new arcade device gets
  `htpOpen(true)` (both), a new plain one `htpOpen(true,2)` (Get started alone) and the Get going card (HOME-33); View only stops after screen 1.
  Settings → How it works (`#m-how`) opens `htpOpen(false)` in that view's look; Done returns to Settings. Settings → Play the intro (`#m-intro`, ONB-25) runs `replayIntro()` (index_src.html): the launch with `#launch.replay` (no setup
  links), PRESS START → `showTitle()`, and `closeTitle()` then calls `replayEnd()` → `htpOpen(false)`.
  Plain's "Goal made" screen is `#res.made` from parResults() (GOAT-09).
- `sharkOpts(ev)`: every standard with a time for that event (drives "Pick your shark" chips).
- Age group: USA standards go by age on the meet day (`agFor`, `ageAt`).
- `csParse(text)` (sharks/custom.js): reads pasted cut lists ("100 Yard Butterfly 54.19"), skips relays,
  joins an event and a time split across two lines, uses the first time when a line has two.

## Gotchas learned the hard way

- **Computer top bar (DESK-04).** The `<nav class="tabbar">` sits inside the header's `.ab-in`: on phones it's `position:fixed` at
  the bottom (fixed inside the fixed header still means the viewport), at 1024px+ it's a flex item in the one blue row, with
  + Add times pushed right by `order`/`margin-left:auto`. The header's DOM order is the computer's left-to-right order (logo, tabs,
  view icons, Sync, chip, ⚙), so keyboard order matches; `--abh` is the header's height on every width. The fin logo (`.ab-logo`,
  LOOK-23) is a data URI that build.py makes from `icons/icon.svg` (`logo_disc()`); change the icon and that function may need updating.
- **Computer page width (DESK-06).** At 1024px+ plain's `.views` is 800px (720px of content, plain.css) and arcade's is a 520px
  cabinet on a dark pixel grid (arcade.css), the same for every tab; don't give one view its own max-width. Meets' two columns (MEETS-10) switch on with `:has(#mt-lh:not([hidden]))`; Settings uses CSS columns (MORE-07). Results:
  `#r-list.one` = one event picked (plain list + Date/Time sort, `RSORT`, MEETS-12), otherwise meet cards on a computer (MEETS-14).
- **Tabs (NAV-09):** the swimmer's details (`#m-facts`, `#m-edit`, team name) and the Shark times table (`#m-std`) live on
  Swimmers (`#tm-me` in `#v-team`), not Settings; `renderTeam()` calls `renderMore()` to fill them. The name chip (`#ab-team`)
  is a button that opens `#ab-menu` (`abMenu()` in team.js), not a link. It shows only with 2 or more swimmers (TEAM-22); with one, Swimmers is reached from Settings and there is no
  name in the header. Tests read the name from `#ab-team` (`text_content` works while hidden) and the age group from the menu's `[aria-current] small`. Tests that need What's new out of the way call `newsDone()`.
- **Plain view (VIEW-42, `PAR()` in code; it was "grown-up view").** Plain keeps the game words in chips (BEAST MODE, POWER UP, GOAT!, VIEW-51) but has no art or
  lanes: `.sw-only` hides a block, `.par-only` shows one, or use a `PAR()` branch. The gamepad (`#ab-view`) flips Plain ↔ Arcade (arcade is `DEV.view` 'swimmer', or missing);
  the Home tab reads Goals, the Goals and Swimmers tabs are hidden in both modes (Swimmers is a row in Settings) and ⚙ lights on `#team`. Plain never marks GOATs celebrated (HOME-32); there is no big What's new
  page in either mode (REL-22). Setup's `input[name=who]` (Pick a view, SETUP-11) starts on Arcade; tests that submit setup call `htp_done(pg)` (tests/_common.py) to close How it works.
- **Sync (SYNC-33).** `#ab-sync` is in the header on every width and carries the "a device is behind" dot; Settings has no Sync card
  (`#m-scard` is hidden). Home's strip `#home-sync` sits first in `#v-home`, above the one Home notice (HOME-35, built in `renderParHome()`), in both modes.
- **View button and device name (NAV-10, SYNC-21–23).** The app bar's `#ab-view` (phone) and the top bar's `.ab-vseg` (computer, two
  icons; the words are hidden with `font-size:0` so screen readers still read them) live in parent.js (`vMenu()`, `devLine()`); on a
  computer the device's name is the last item of the chip menu (`.ab-mdev` in `abMenu()`). `devLine()` fills Sync's `#s-me` and is
  called from `applyAccess()` at load, before parent.js's consts exist, so it must not read `HEAT`/`SWIMI` (the icons are static
  `.heat-ic`/`.sw-ic` in the markup). Tests that Send or Copy on a device with no name get the "Name this device first"
  box (`#s-nmbox`): fill `#d-name` (or `#s-nm`) first. Copy says "device", not "phone" (LOOK-17).
- **The merge (review.js)** never calls `P()` inside functions that take the plan, because the plan variable there is `P`
  (it shadows the profile helper). Concurrency is "has phone B already seen phone A's change?" (`seenBy()`), from the file's
  `got` and this phone's peers; two changes neither phone had seen are a call. Tests that sync two phones built from the same
  data without peers will get a review (SYNC-19): click `#rv-save` if `#rv` is open.
- **Pasting team results** saves into other swimmers without switching: `tpAsDoc()` points `S` at their doc to `stamp()` it, then
  writes `sharkchase.others`. The sample now loads three swimmers, so a sample phone is `body.multi` (Sync icon only, the swimmer chip).
- **Send and Get ask how (SYNC-31).** Home's strip, Settings' Send/Get, Results' "Send them" and `#s-sendback` open `#sx`; tests that
  want a download click `#sx-file` after it (or `#s-send` on the Sync screen, which still shares/downloads straight away). A QR code's
  parts can be read in a test with `libJsQR()` on `#qr-c`; `qr_sync.py` scans with Chromium's fake camera (a .y4m it writes from the
  code). The share target needs the service worker, so that part of the test runs on a local http server, not file://.
- **The goal sheet (GOAL-38).** The event page has no ladder: tests open the sheet with `#e-chg` (a dated goal), `#e-rdq` (no goal
  meet or date yet, or it passed) or `.gm-pick` (a caught shark), tap rungs in `#gs-ladder` (`[data-gk]`, `#e-ladd`, `[data-all]`), and must
  pick a meet in the `#e-gm` dropdown, or its "Pick a date…" (`date`, then fill `#e-by`), before `#e-gsave`, or it says "Pick a goal meet or a date." (`goal_date(pg)` does it). Season goals use `#g-gm` (`w56`/`w84`/`date`).
- **The goal card's PDF (MEETS-18)** is written by hand in card.js: text goes through `pdfStr()` (Windows-1252, anything else prints as ?),
  widths come from the Helvetica tables `HW`/`HBW`, and ✓/★ are drawn because a reader may not have a font with them. `goal_card.py`
  checks the file's structure and, where `pdftoppm` is installed, renders it to `tests/out/goal_card_pdf.png`: look at it after a change.
- `#s-file` only lists files; `#s-check` runs them. `handleIncoming(obj)` (tests) and `#m-import` / `#s-merge` check straight away.
- **Setup's helpers vs main.js:** setup code in index_src.html runs before `__MAIN_JS__`, and `S` is null until setup is saved,
  so setup must not call anything that reads `P()` (e.g. `newSwimmer()`); it builds the extra swimmers' docs itself.
- In `drawChart()` (event.js) `W` is the chart width, so the words helper `W()` can't be called there; use `PAR()?..:..`.
- **Several swimmers:** `S` is always the open swimmer, so code that reads `S` keeps working; anything per swimmer that lives
  outside `S` (like `sharkchase.goats`) must move in `switchTo()`. Sync files and backups must never carry `others`
  except the whole-phone backup (`#m-export`).

- **Duplicate SVG ids paint uncolored.** If the same inline SVG with ids appears twice and the first copy is hidden, the visible
  copy's `url(#…)` resolves to the hidden one and renders without fills. The pixel sprites have no ids; give any new repeated art unique ids.
- **No slow SVG filters (LOOK-27).** `per_event_beast.py` fails if feTurbulence, feDisplacementMap or feMorphology reach the page:
  the old comic aura used them and took a phone up to a second to paint.
- Tests reading text styled with `text-transform` should use `text_content()`: `inner_text()` returns it uppercased.
- Routing: `route()` must pass the **full** hash (`event/100%20Free`) to `showMain`, or reloading an event page lands on Home.
  An old `#road/<event>` link replaces the hash with the event page (GOAL-31); there is no road view.
- **The PRESS START title (LAUNCH-06) is skipped in automated browsers** (`navigator.webdriver`) unless the URL has `?title`,
  so tests land on Home; `first_run.py` loads with `?title` to test it. The first-open launch still shows: tests click `#l-go`.
- iPhone status bar (iOS 26): Safari ignores theme-color and tints the top from the html/body background (both are the
  header blue; #app/#main carry the white page), and a Home Screen app with status-bar-style black-translucent gets a
  system blur over the top since iOS 26.1, so that meta tag is gone. Installs keep the old style until re-added.
  Even without that tag, iOS 26 still blurs a strip just under the status bar in a Home Screen app (Safari is fine), over
  the solid fixed app bar too. So in the Home Screen app (`html.ios-app`, set from `navigator.standalone` in main.js) the
  app bar and setup bar keep their blue but add ~20px above the title (test: `ios_app_header`).
- iPhone: data in Safari and in the home-screen app are separate stores. Downloads (backup/CSV) don't work inside
  the claude.ai artifact viewer, only on the real site.
- **Text sizes (LOOK-28, TECH-18).** No `px` font sizes in the CSS: reading text uses `rem` (the base follows the phone's text
  size, up to 2×), the pixel font, the SHARK CHASE title and arcade numbers use `calc(Npx*var(--art))` (at most 1.4×), other
  numbers 30px and up `calc(Npx*var(--big))` (at most 1.25×). The launch screen keeps px. Rows of text next to each other should
  be able to wrap; `html.bigtext` (1.3× and up) is the hook for large-text layout changes. `large_text.py` checks every main
  screen at 2× and saves `lt_*.png`; look at them after layout changes. In a test, `setTextScale(2)` (or an init script
  calling it on DOMContentLoaded, so it survives reloads) stands in for the iPhone setting.
- Layout audit (`tests/layout_audit.py`) skips controls scrolled out of view inside a sideways scroller.
- Lint (TECH-14): a function a test or main.js calls through `window.x=`  must be listed in
  `eslint.config.mjs` globals, or `no-undef` fails. Don't silence a real `no-undef` that way: it's usually a typo.
- **No network use at all (TECH-11).** The fonts are inlined from app/fonts/; nothing loads from another site.
- **The page rule (SEC-08, `tests/csp.py`).** Only the one inline `<script>` runs, by hash: no `onclick=`-style attributes
  (use addEventListener), no second `<script>`, no `eval`/`new Function`/string timers, no outside URLs in `src`/`url()`.
  Anything that rewrites the built page's script (a test's fake notes, `tools/make_test_copy.py`'s seed) must call
  `rehash()` from `tools/csp_hash.py`, or the page silently does nothing. Changing the policy needs CJ (SEC-14).

## Look, voice and product decisions

All in [DECISIONS.md](DECISIONS.md): look and voice are the LOOK rows, everything decided about how the app works is
in its area. Ideas not decided yet (parked, ruled out, or just ideas) are in [BACKLOG.md](BACKLOG.md).
