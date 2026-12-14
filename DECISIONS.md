# Shark Chase decisions

Decision ledger for Shark Chase. Each row is one decision with a permanent ID. Before building, read the
rows for the area you're touching; cite IDs in plans, commits, tests and code comments ("per GOAL-03").
Don't undo or change a decision without asking CJ. Any PR that changes behavior a row describes updates
that row in the same PR. How to build (commands, gotchas, file map, working rules) lives in CLAUDE.md.

IDs are permanent: never renumber or reuse one. A real change gets a new ID and the old row moves to
Replaced. Status: `live` (built), `to build` (decided, not built), `partly`. Since: date and the PR that
built it. Test: the browser test in `tests/` that covers the area (`—` if none yet). Ideas not decided yet live in
[BACKLOG.md](BACKLOG.md).
`tests/ledger.py` checks this file on every PR: no duplicate IDs, well-formed rows, and no citations of missing or
replaced IDs.

## Areas

| Prefix | Area | Covers |
|---|---|---|
| TECH | How it's built | no server, data on the phone, single page, hosting, updates, public repo |
| CHASE | The chase | the shark, beast mode, GOAT, beast %, new-best stages |
| CUTS | Time standards | USA, NY state and Sectionals cuts, your own cuts |
| LAUNCH | Launch | the comic launch screen |
| ONB | Walkthrough | the three-page How it works after Get started, and from Settings |
| SETUP | Setup | first-run setup form |
| NAV | Navigation | tabs, header, phone status bar |
| HOME | Home | Home screen, notices, event cards |
| STR | Strengths | the Strengths view on Home: the scouting report and the numbers under it |
| ADD | Adding times | Add tab, paste, results screen |
| GOAL | Goals | goal planner, Goals view, season goals |
| GOAT | GOAT | GOAT art, banner, celebration page |
| SYNC | Sync | two-phone sync, access levels |
| SAMPLE | Sample swimmer | Nitro, the sample bar |
| MEETS | Meets | the meet schedule |
| MORE | More | backup, replay intro |
| DESK | Computer layout | 1024px and wider |
| LOOK | Look and voice | colors, type, art style, copy |
| REL | Versions and release notes | version numbers, CHANGELOG.md, What's new in the app, updating old copies |
| SEC | Security | who can change the live app, keeping data safe on the phone, privacy of what families share |
| VIEW | Plain and arcade | the two modes of one app (until E is built: swimmer and grown-up view), switching, the arcade screens |
| TEAM | Several swimmers | more than one swimmer on a phone (a family or a coach's team), switching, the Team screen, comparing swimmers |

## TECH · How it's built

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| TECH-01 | No server and no accounts. Each phone keeps its own data in localStorage. | Free, private, nothing to run or secure. | `sharkchase.v1` in main.js | `two_phone_sync.py` | live | 2026-12-03 · #1 |
| TECH-02 | A web app installed from the browser to the Home Screen, hosted on GitHub Pages. An App Store version waits until later (TECH-L01). | Free to host, updates instantly, no App Store review. | `.github/workflows/pages.yml` | — | live | 2026-12-03 · #1 |
| TECH-05 | Merging to `main` deploys to the live site; pull requests run the build and tests without deploying. | Every change is reviewed and tested before kids see it. | `.github/workflows/pages.yml` | — | live | 2026-12-03 · #1 |
| TECH-06 | `index.html` and `sw.js` always ship together; `sw.js` carries the version hash, so phones fetch the new page the next time the app opens online. | Installed apps otherwise keep an old copy. | `build.py`, `sw.js` | — | live | 2026-12-03 · #1 |
| TECH-07 | Phones sync by sending a file to each other, never through a server. Items merge field by field using update stamps. | Keeps TECH-01: no server, no accounts. | `sync.js` | `two_phone_sync.py` | live | 2026-12-03 · #1 |
| TECH-08 | Some state belongs to one phone and is never synced: its name, access level and peers (`sharkchase.device`), which GOATs it has celebrated (`sharkchase.goats`) and which release notes it has seen (`sharkchase.news`). | Each person sees their own celebrations and settings. | `sync.js`, `main.js` | `goat_celebration.py` | live | 2026-12-04 · #9 |
| TECH-09 | The repo is public, so no real swimmer data, names, schools or meet schedules are ever committed. Tests, fixtures and screenshots use made-up swimmers (Sam, Alex, Nitro). | Privacy of a real kid. | `.gitignore` (`private/`), `tests/fixtures/` | — | live | 2026-12-03 · #1 |
| TECH-10 | Works for any swimmer, any state, boys or girls, not just the swimmer it was built for. | Friends' families use it too. | — | `sample_swimmer.py` | live | 2026-12-03 · #1 |
| TECH-11 | No network use beyond the app's own site. The fonts (Barlow 400/500/600, Barlow Condensed 600/700, the weights Google served) ship inside `index.html` as inline data (77 KB of Latin letters; free SIL Open Font License, `app/fonts/OFL.txt`) instead of loading from Google Fonts; the look doesn't change. Letters outside Latin-1 (like ł or ş) fall back to the phone's font, as Google's split files would have loaded them separately (decided while building). | Works offline from the first launch, no tracking, and setup's "nothing is sent anywhere" is true. Inline keeps TECH-15's one self-contained page. | `app/fonts/`, `build.py` (`__FONTS__`) | `csp.py` | live | 2026-12-06 · #45 |
| TECH-12 | The app is hosted from a GitHub organization, not CJ's personal account, so CJ's name isn't in the address: `<org>.github.io/shark-chase` (CJ picks the org name). CJ keeps the `csjudy` account so nobody else can take the old address. Never rename the account instead: Pages doesn't redirect, each phone's data stays under the old address, and whoever took the freed name could serve a page there that reads it. | Privacy; a plain rename would break installs and expose data. | repo settings, CLAUDE.md URLs | — | to build | 2026-12-06 |
| TECH-13 | Move to the new address now, while only CJ and a couple of testers use the app: testers save a backup at the old address and load it at the new one; the old address shows a one-line "Shark Chase moved" note with a link, from a tiny repo kept in the `csjudy` account. No one-tap move page. | No real users yet, so a simple move is enough. | `csjudy/shark-chase` (note repo) | — | to build | 2026-12-06 |
| TECH-14 | Every PR runs ESLint on the built app (the page's one script and `sw.js`), set to catch bugs only: an undefined or misspelled name, duplicate keys, unreachable code. Style rules stay off; an unused variable is a warning. ESLint is a dev tool pinned in `package-lock.json`, installed with install scripts off, and never ships in the app (TECH-15). | All the code runs as one script, so a typo in a name only breaks when that line runs, which the browser tests can miss. | `eslint.config.mjs`, `tests/lint.py`, `.github/workflows/pages.yml` | `lint.py` | live | 2026-12-06 |
| TECH-15 | The app ships as one self-contained `index.html` built from `app/`, with no frameworks and no runtime libraries except the two QR code libraries for same-room sync (SYNC-30), copied unchanged into `app/vendor/`, checked by hash, and inlined like everything else. `dist/` stays out of git. | Fast, works offline, nothing to update or break; reading a QR code from a camera is too much to write by hand. | `build.py`, `app/vendor/README.md` | all (they run against `dist/`), `qr_sync.py` | live | 2026-12-08 · #79 |
| TECH-16 | Two pixel fonts for arcade mode, Press Start 2P (titles, buttons) and VT323 (text, times), ship inside `index.html` like Barlow (TECH-11): Latin letters only, free SIL Open Font License. | Nothing loads from another site; VT323 keeps arcade times readable. | — | — | live | 2026-12-10 · #83 · #85 |
| TECH-17 | Designs and features taken out of the app are parked outside it: the git tag `classic` (the last app before E) plus a BACKLOG card per piece with what it did, where it lives in the tag and its old IDs. No old screens or art stay in the app behind a switch. | Hidden code still downloads and parses on every open; the tag keeps every file exact. | — | — | live | 2026-12-10 · #83 · #85 |
| TECH-18 | The phone's text size is read in script: Safari reports it through the system font `-apple-system-body` (17px at the default size), so `textScale()` measures it at load, on `pageshow` and whenever the app comes back to the screen, and sets the page's base size and the `--art`/`--big` scales. Other browsers keep 16px. Every font size in the CSS is relative to that base (`rem`) or to the scales; new CSS keeps it that way. Tests force a scale with `setTextScale()`. | CSS alone can't cap the growth or scale the art separately; Chromium can't report an iPhone text size, so tests need the switch. Decided while building. | index_src.html | `large_text.py` | live | 2026-12-10 · #88 |

## CHASE · The chase

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| CHASE-01 | In every event the swimmer chases the shark, which is their goal for that event. The shark can be a USA Swimming standard (B to AAAA), a Sectionals or state cut, cuts the family pasted in, or the swimmer's own time. | One clear target per event. | `target()`, `sharkTime()` | `shark_goal.py` | live | 2026-12-03 · #1 |
| CHASE-02 | Each event has one of three states: shark (behind), beast mode (within the beast % of the shark), GOAT (beat the shark). | — | `statusOf()` | `sample_swimmer.py`, `lane_colors.py` | live | 2026-12-03 · #1 |
| CHASE-03 | The beast % is set per event in the goal planner, default 3%. | Close enough to feel within reach. | `pctFor()`, `avatars/avatars.html` | `per_event_beast.py` | live | 2026-12-03 · #1 |
| CHASE-05 | An event with no goal uses the default shark from setup: your own cut set, or the state or Sectionals cut where one exists, else the USA level, else USA B. | — | `target()` | `shark_goal.py` | live | 2026-12-03 · #1 |
| CHASE-06 | USA standards go by the swimmer's age on the meet day (10 & under, 11-12, 13-14, 15-16, 17-18), so the shark gets faster when they move up an age group. | That's how USA Swimming standards work. | `agFor()`, `ageAt()` | — | live | 2026-12-03 · #1 |
| CHASE-10 | The beast % can be set from 2% to 5% per event. | — | beast % select in `avatars/avatars.html` | `per_event_beast.py` | live | 2026-12-05 (recorded) |
| CHASE-11 | Swimmers 19 and older use the 17-18 USA times. | Oldest USA age group. | `agFor()` | — | live | 2026-12-05 (recorded) |
| CHASE-14 | Each event's beast is the one its goal picked for it, else the swimmer's beast, else the Grizzly for 50s and 100s and the Orca for longer races. The swimmer picks their beast on the walkthrough's Pick your beast page (ONB-22; it becomes theirs when they set up as Swimmer, grown-up setups pick none) or on Swimmers → Your beast (Meet it opens its page). Changing it moves every event that has no beast of its own; Swimmers lists the ones that do. A goal saved with the swimmer's beast keeps following it (`bown` 0); goals saved before this count as the event's own only when their beast isn't the distance default. Grown-up view has no beast picker (VIEW-16). | Kids pick a beast once and it's theirs everywhere, and one event can still differ. CJ picked option 2 from the mockups ("Pick your beast" canvas). The rule for older goals, tap again to unpick, and the Swimmers list were decided while building, please confirm. | `profile.beast`, `myBeast()`, `ownBeast()`, `beastFor()`, `beastRec()` in `avatars.js`, `renderMyBeast()`, `#m-bpanel` | `per_event_beast.py`, `walkthrough.py` | live | 2026-12-07 · #67 |
| CHASE-15 | Four beasts, each with a swimming type and events (none longer than the 500 Free): Grizzly, The Powerhouse ("Explodes off the blocks and overpowers the water."; Speed: 50 Free, 100 Free); Honey the honey badger, The Fighter ("Never backs down. Fights for every hundredth."; Gritty 100s: 100 Fly, 100 Breast, 100 Back); Orca, The Distance Hunter (Middle distance: 200 Free, 200 IM); Turtle the sea turtle, The Long Hauler (Distance: 500 Free, 400 IM). The beast pages show the type as a gold chip before the events. All four have a beast page, chase-lane art and hunt art. | Grizzly and Honey were both sprinters; now raw power vs grit. CJ picked names option A from the mockups. | `BEASTS`, `AV`, `bestLine()` in `avatars.js`, `LANEBEAST` in `chase_assets.js` | `walkthrough.py`, `per_event_beast.py` | live | 2026-12-07 · #67 |

## CUTS · Time standards

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| CUTS-01 | Short course yards (SCY) only. Long course is listed as "coming later" (CUTS-L01). | Matches high school season. | `profile.course` | — | live | 2026-12-03 · #1 |
| CUTS-02 | USA Swimming motivational times for boys and girls, B to AAAA. | — | data tables in `index_src.html` | `shark_goal.py` | live | 2026-12-03 · #1 |
| CUTS-03 | NYSPHSAA state cuts for boys and girls. | — | data tables in `index_src.html` | — | live | 2026-12-03 · #1 |
| CUTS-04 | NY Sectionals (Division 1) cuts are boys only for now, from CJ's photo of the Section 2 sheet. Girls and other sections are CUTS-L02. | Only sheet available. | data tables in `index_src.html` | — | live | 2026-12-03 · #1 |
| CUTS-05 | Families can add their own cuts: named sets pasted from anywhere (another state, a club). The paste reader takes lines like "100 Yard Butterfly 54.19", skips relays, joins an event and time split across two lines, and uses the first time when a line has two. | Works for any state without us typing every table. | `csParse()` in `sharks/custom.js` | `custom_cuts.py` | live | 2026-12-03 · #1 |

## LAUNCH · Launch

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| LAUNCH-05 | First open: an arcade launch: "1UP NEW PLAYER", SHARK CHASE in big pixel letters, "SET YOUR GOAL. CATCH THE SHARK.", the shark with the Grizzly chasing it across a lane, PRESS START (to setup), "FREE · NO ACCOUNT · STAYS ON THIS PHONE", "Already use it on another phone?" and "Prefer it plain? Pick that next." | The name is a game; the first screen is the hook. | — | — | live | 2026-12-10 · #83 · #86 |
| LAUNCH-06 | Later opens: arcade devices get a short PRESS START title screen (skips after 2 seconds or a tap); plain devices open straight on Home. | — | — | — | live | 2026-12-10 · #83 · #86 |

## ONB · Walkthrough

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| ONB-26 | No walkthrough. How it works is two screens. 1 HOW TO PLAY: the shark is your goal time, every PR powers you up, within 3% is beast mode, beat it and you're the GOAT; PICK YOUR BEAST; Next ›. 2 Get started ("2 of 2", Back): "Tap one to start there. You can come back here from Settings." and three steps you can tap: Add a meet (opens Meets with Add meet open), Pick a goal (Goals), Add a time (+ Add time); a step already done shows ✓ (decided while building). The last button is PRESS START on a first run, Done from Settings. A new arcade device gets both after setup; a new plain device gets Get started alone (no Back), and keeps the Get going card (HOME-33). A View only device stops after How to play. | CJ picked option C from the Get started review, 2026-12-14: one screen explained the game but not how to start using the app. | `htpOpen(first,page)`, `htpSteps()`, `htpGo()` in `arcade.js` | `first_run.py` | live | 2026-12-14 · #98 |
| ONB-25 | Setup goes straight to Home (no "You're all set" screen). Settings › How it works has two buttons: How it works opens HOW TO PLAY in either view, in that view's look, and Done returns to Settings; Play the intro replays the start in either view: the first-open launch (LAUNCH-05, as NEW PLAYER, without the setup links), PRESS START → the title screen with the swimmer's name and GOATs (LAUNCH-06: 2 seconds or a tap), then How it works (HOW TO PLAY and Get started, ONB-26), Done back to Settings. | CJ, 2026-12-14: "I'd also like to be able to see the title screen and the whole intro". The replay order and the hidden setup links decided while building. | `replayIntro()` in index_src.html, `htpOpen()` in `arcade.js` | `first_run.py` | live | 2026-12-14 · #97 |

## SETUP · Setup

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| SETUP-02 | High school state defaults to None. | Works outside NY (TECH-10). | `index_src.html` | — | live | 2026-12-05 (recorded) |
| SETUP-04 | "Joining from another phone?" sets up from the other phone's sync file or pasted text. | — | `restoreFrom()` | `two_phone_sync.py`, `workflow.py` | live | 2026-12-04 · #11 |
| SETUP-06 | Setup has "Default goal" (hint: "your shark in every event") and "+ Add cuts from another state or club". | LOOK-08 wording. | `sharks/custom.html` | — | live | 2026-12-06 · #33 |
| SETUP-07 | Setup has a second small card under the privacy note (ⓘ): "Built by a swim dad with the help of AI. It's for setting goals and tracking progress, not coaching or medical advice." Its "Read more" opens the full note (MORE-04) in place. On a computer it sits in the side column under the privacy note. | Parents decide at setup; the details are there without leaving it. | `#su-about` in `index_src.html` | `disclaimer.py` | live | 2026-12-05 · #31 |
| SETUP-11 | Setup is one screen: swimmer's name, birth month and year, boys or girls, high school state, this device's name, and Pick a view (Plain and Arcade cards, Arcade picked to start), then Start. Plus "Just looking? Try the sample swimmer" and "Joining from another phone?". Every event starts on USA B (changed on the ladder). | One screen, and the view replaces "Who uses this device?". | — | — | live | 2026-12-10 · #83 · #86 |
| SETUP-12 | Setup's order: "1 · The swimmer", "2 · This device", Pick a view, then a closed "More options" with the default goal and your own cuts. "+ Add another swimmer" shows in either view; with two or more the card reads "1 · Who's swimming?" with the team hint, the TEAM-13 note and "Start with N swimmers". On a computer the form is a card beside the side column (Just looking?, Already use Shark Chase?, privacy); the header stays solid. | Most families never touch the default goal; the ladder sets goals now. Decided while building. | `suMode()` in `index_src.html` | `setup_team.py`, `first_run.py` | live | 2026-12-10 · #86 |

## NAV · Navigation

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| NAV-08 | Details of the new tabs: Settings is ⚙ in the app bar on every device, on a computer too (DESK-04); Meets and Results are both titled "Meets" with the switch underneath; on Swimmers, Compare comes before the open swimmer's details and Shark times. | Keeps every screen's main thing at the top; the computer's top bar has room for ⚙, so Settings is in the same place everywhere. | `main.html`, `main.css` | `nav_tabs.py` | live | 2026-12-08 · #76 |
| NAV-02 | The phone header (app bar, setup bar) is flat, with no drop shadow. | — | `main.css` | — | live | 2026-12-04 · #16 |
| NAV-03 | On iPhone the status-bar area is the header blue, from the page background; the Home Screen app doesn't use the translucent status bar style. | iOS 26 tints from the page and blurs translucent bars. | `index_src.html`, `main.css` | — | live | 2026-12-05 · #19 |
| NAV-04 | In the iPhone Home Screen app, the app bar and setup bar keep their blue but add about 20px above the title, so the title clears the strip iOS 26 blurs under the status bar. Safari is unchanged. | iOS 26 blurs that strip even over a solid bar. | `html.ios-app` in `main.css` (set from `navigator.standalone` in main.js) | `ios_app_header.py` | live | 2026-12-05 · #21 |
| NAV-09 | Three tabs: Goals (the Home screen), + Add time and Meets (Results inside). Settings is the gear; Swimmers move into Settings. Same tabs in plain and arcade (arcade: GOALS, + TIME, MEETS). | VIEW-L02: a much simpler app. | — | — | live | 2026-12-10 · #83 · #85 |
| NAV-10 | The header, in both modes, on phones and computers: SHARK CHASE on one line in the pixel font, yellow with a red shadow (2px), then the swimmer chip (2 or more swimmers, TEAM-22), the Arcade switch, the Sync button and the gear. Arcade's chip reads "1UP NITRO ▾". | One look ties the two modes together; the header is what you see on every screen. | — | — | live | 2026-12-10 · #83 · #85 |
| NAV-11 | The SHARK CHASE title is the same size in arcade and plain: 16px on a computer, 13px on a phone (11px at 374px wide and narrower), and 10px on a phone with the swimmer chip (2 or more swimmers, TEAM-22). | CJ: make the title bigger and the same in both views. Decided while building: family phones keep 10px, because a bigger title squeezes the chip down to one letter. | `.ab-name` in `plain.css` | `team.py` | live | 2026-12-10 · #90 |

## HOME · Home

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| HOME-07 | A notice warns before a birthday that moves the swimmer up an age group: the shark gets faster then. | Avoids a surprise when cuts change (CHASE-06). | `#home-bday` | — | live | 2026-12-03 · #1 |
| HOME-08 | Events not swum in the last 365 days fold under "Older events". | Covers a full season plus summer. | `renderHome()` cutoff | — | live | 2026-12-05 (recorded) |
| HOME-09 | The birthday notice (HOME-07) shows within 120 days of moving up an age group. | Enough time to chase the old cuts. | `renderHome()`, `#home-bday` | — | live | 2026-12-05 (recorded) |
| HOME-10 | "How did <meet> go?" only shows on phones with Everything access. | Only those phones can add times. | `meetDue()` | `workflow.py` | live | 2026-12-05 (recorded) |
| HOME-24 | A Goals line links to the Goals view: "Goals · 4 set · 3 on the default", or "Set your season goals" when none are set. | LOOK-08 wording. | `#home-goals` | `workflow.py` | live | 2026-12-06 · #33 |
| HOME-25 | After 5 races, a phone using the app in a browser tab (not installed) gets a Home card: "Add Shark Chase to your Home Screen so your swims stay safe." It opens the install help; "Later" hides it for 30 days. | Safari can erase a site's data after 7 days without a visit; installed apps are safer (SEC-09, MORE-02). | `main.js`, `strengths.js` | — | to build | 2026-12-06 |
| HOME-29 | Home (the Goals tab) is the next meet line and a Goals list: one row per event swum, with its picked goal or the default goal ("USA B · default"). Events never swum sit behind "N events not swum yet · Set goals ›". | Every event already has a shark (GOAL-07); the list stays short. | — | — | live | 2026-12-10 · #83 |
| HOME-30 | Goals go in standard event order: stroke then distance (free, back, breast, fly, IM, short to long). Settings › Event order switches a device to high school meet order: the 8 high school events in meet order, the rest after in stroke order. Arcade lanes follow the same order. | CJ, 2026-12-10. Settles Q-02 and HOME-L01 (option b). | — | — | live | 2026-12-10 · #83 · #85 |
| HOME-31 | A plain Goals row: the event, a status chip, the time to go ("0.51 to go (0.8%)", "Made it" in purple, VIEW-51), a 10-block meter filled to how close it is, and "Best 1:00.80 · Goal 1:00.29 · by Jan 18". | — | — | — | live | 2026-12-10 · #83 |
| HOME-32 | Status chips, same colors in both modes: BEAST MODE (yellow, within the beast %), POWER UP (cyan, a new best this season but not in beast mode yet), GOAT! (purple, goal beaten), Chasing (grey, plain only: far, no new best this season; arcade shows no tag). | Same color, same meaning in both modes, so either one reads at a glance. | — | — | live | 2026-12-10 · #83 · #85 |
| HOME-33 | A new plain device's Home starts with a "Get going" card: Set up ✓, Check the goals (to the ladder), Add a few best times. Steps tick themselves off; the card goes once all three are done. | Plain mode has no walkthrough (ONB-26). | — | — | live | 2026-12-10 · #83 |
| HOME-34 | Favorite events stay: the ☆ on an event page marks a favorite and favorites sync with the profile. Nothing on Home filters by them any more (the All / ★ Favorites switch went with the catches). | Keeps the families' picks for later; costs nothing. | `toggleFav()` main.js | — | live | 2026-12-10 · #85 |
| HOME-35 | Home shows one notice at a time, most important first: "How did <meet> go?" (for 2 days after a scheduled meet with no times yet, until times from it are in; "Not this one" is remembered per meet), What's new (REL-22), backup, things to check, birthday. The sync reminder is its own strip above everything (SYNC-33). | One thing to do, not a wall of alerts. | `renderParHome()` in parent.js, `meetDue()`, `meetHide()` | `workflow.py`, `release_notes.py` | live | 2026-12-10 · #87 |

## STR · Strengths

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|

## ADD · Adding times

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| ADD-01 | Times can be typed as plain digits: "2835" → 28.35, "10235" → 1:02.35. | Faster on a phone keypad. | `normTime()` | `workflow.py` | live | 2026-12-04 · #11 |
| ADD-02 | The Add form has one-tap chips for scheduled meets from the last 10 days and the next 2, and for the swimmer's 6 usual events. | — | `#a-meets`, `#a-evs` | `workflow.py` | live | 2026-12-04 · #11 |
| ADD-03 | Two ways to add: One race, or Paste results. The paste review groups races under one editable meet/date heading per meet and flags "PR" and "Beats the shark" (LOOK-24). | Parents paste whole meet results. | `#p-one`, paste review | `workflow.py` | live | 2026-12-04 · #11 |
| ADD-05 | Seasons start September 1 (for "this season" drops and badges). | High school season. | `seasonStart()` | `workflow.py` | live | 2026-12-04 · #11 |
| ADD-06 | With 2 or more swimmers, Add has a swimmer picker at the top, set to the swimmer who is open. | Adding for a sibling or teammate shouldn't mean switching the whole app. | `#a-who` | `team.py` | live | 2026-12-06 · #1 |
| ADD-07 | Paste team results: paste a meet results page in Add times → Paste results, the app matches swimmer names to the team, you check the matches, then save them all. Names not on the team can be added as new swimmers; they show "Add birth month for USA cuts" until someone fills it in. Results pages are read under their event headings ("Event 3 Boys 100 Yard Freestyle": name, age, then the last time on the line), not with `csParse`; relays, diving and meter events are left out (the app is yards only). A one-swimmer paste keeps the usual review (ADD-03). | Typing 30 swimmers' times one by one is what would make a coach quit. | `paste_team.js`: `tpParse()`, `tpMatch()`, `tpSave()` | `paste_team.py` | live | 2026-12-07 · #48 |
| ADD-08 | Details of pasting team results: a name matches a swimmer on the phone by full name, then by first name ("Sam" or "Sam S." on the phone), and a first-name match says "Check it's them". Two names that could be the same swimmer both wait for a pick. When any name matches, names not on the team start as "Don't add" (they're probably other teams), with "Add all N new names as swimmers"; when none match, they all start as new swimmers. A new swimmer gets boys or girls from the event heading and a birth month guessed from the age in the results, marked as a guess (Home and Team say "Add birth month for USA cuts"; Edit setup shows the month empty). Saving lands on Team with Undo, which also removes swimmers the paste added. | A coach pasting a whole meet must not add the other teams, and a guessed age keeps USA cuts close until a parent fills in the month. | `tpMatch()`, `tpBirth()`, `profile.bguess`, `#h-birth` | `paste_team.py` | live | 2026-12-07 · #48 |
| ADD-09 | + Add time on an event page opens Add a time with that event filled in, and the meet filled in when a meet is on the schedule today. Both can be changed. From anywhere else it opens as before. | CJ: poolside you sit on the event page, then add the swim. Was GOAL-L02. | — | — | live | 2026-12-10 · #83 |
| ADD-10 | Pasting results stays (one swimmer from SwimCloud, ADD-03; a team results page, ADD-07), behind "Paste results from a meet" on Add a time, styled for each mode. | The fastest way to fill a season. | — | — | to build | 2026-12-10 · #83 |

## GOAL · Goals

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| GOAL-02 | A goal set to a standard follows it live, so USA times move with the age group; a goal set to an own time stays fixed. | — | `target()` | `shark_goal.py` | live | 2026-12-03 · #1 |
| GOAL-05 | Beaten cuts are ticked ("✓ USA B · 1:04.99 · beaten"), never greyed out. | They're wins, not disabled options. | `.rung.done` in `renderGoal()` | `workflow.py` | live | 2026-12-04 · #16 |
| GOAL-07 | The shark is the goal: every event has exactly one shark, either the default (CHASE-05) or one the family picked. A goal is never a second target on top of the shark. | One thing to chase per event; "Chasing" plus "Plan my…" read as two things. | `pickOf()`, `sharkNow()`, `target()` | `shark_goal.py` | live | 2026-12-06 · #33 |
| GOAL-10 | "Change goal" under the road ("PICK YOUR SHARK ▶" in arcade), or "Pick a meet or date" on a road with no date, opens the goal sheet (GOAL-38) on the cut the event chases, or for an event on its default shark the next cut faster than it, else the closest cut faster than the PR: "Make USA A (51.99) your 100 Free goal?", the ladder of cuts to pick from, the goal meet or date, the beast row (GOAL-21), More options (beast %), and Save goal (arcade START ►). "Chase the next 50 Fly shark ›" from the GOAT celebration opens it with the next cut picked. | One step for shark and date; an accidental tap changes nothing. | `openSheet()`, `sheet()`, `saveSheet()`, `pickKey()`, `#gs` | `shark_goal.py`, `goat_celebration.py` | live | 2026-12-06 · #33 |
| GOAL-13 | Catching the shark is only ever called GOAT: "You caught the 50 Fly shark · You're the GOAT" with "Pick your next shark ›". No "Goal hit!" and no "Clear this goal". The caught shark stays until a new one is picked. | One name for one moment. | `renderGoal()`, `.gm-caught` | `shark_goal.py` | live | 2026-12-06 · #33 |
| GOAL-14 | When the goal date passes before the shark is caught, the shark stays and the card says "The date passed. Every race still counts. New date?" with a date picker; the countdown and "How hard?" hide until a new date is set. | A slipped plan gets a gentle nudge, not a silent change. | `renderGoal()`, `#e-newby` | `shark_goal.py` | live | 2026-12-06 · #33 |
| GOAL-15 | For 30 days after a birthday moves the swimmer up an age group (decided while building), a picked USA shark's card adds "New age group: USA A is now 59.89" (GOAL-02 still applies). | So the faster shark doesn't look like a bug. | `renderGoal()`, `.gm-age` | — | live | 2026-12-06 · #33 |
| GOAL-16 | A "+ Add a shark" rung at the top of the ladder offers "My own time" (type a time, with the Comfortable / Realistic / Stretch suggestions; it becomes a rung and your goal) and "Cuts from a club or state" (a name and a paste box with the same reader as setup, CUTS-05; the new set shows on every event's ladder). Editing a set stays in setup (GOAL-L01). | New club cuts show up mid-season, when you're looking at the event. | `#e-ladd`, `#acut`, `csParse()` | `shark_goal.py` | live | 2026-12-06 · #33 |
| GOAL-21 | The goal sheet shows "Your beast for this event" under the goal date: one row of four small beast cards with the event's beast picked. A tap picks one, the line under it says what that means ("Honey is your beast. Get within 3% of the 100 Breast shark and you turn into Honey." or "Orca just for the 100 Breast. Your other events keep Honey."), and "Meet Orca ›" opens its page. More options keeps focus and the beast %. Grown-up view hides the row (VIEW-16). | Choosing the beast is part of setting a goal, and it was hidden under More options. CJ picked option 2. | `#gs .avpick`, `beastHint()`, `avatars/avatars.html` | `per_event_beast.py`, `shark_goal.py` | live | 2026-12-07 · #67 |
| GOAL-22 | Plain event page: Best / Goal / To go, the status chip and meter, the goal kind and date with Change goal, then Swims with a List \| Chart switch. The chart is today's (swims, goal line, goal date circle, PR) plus a yellow "Beast mode zone" band for the beast % above the goal. Arcade's event page is a big lane and a HIGH SCORES table, no chart. | CJ, 2026-12-10. | — | — | live | 2026-12-10 · #83 · #85 |
| GOAL-24 | The event page has no bridge line in either mode: plain's goal card says it in words, arcade's lane shows the time to go. The Goals view and season goals keep the bridge line: "Your goal is the 100 Free shark. Catch it and you're the GOAT." | The lane and the card already say it; one less sentence on E's screens. | `#e-bridge` arcade.css, parent.css | shark_goal.py | live | 2026-12-10 · #85 |
| GOAL-26 | One dream per event, saved and synced, shows as a dashed rung at the top of the ladder ("Dream · 49.50 · around Feb 2029") that can't be picked. It is never the shark: the lane, beast mode and GOAT ignore it. Setting or changing a dream (Dream bigger and the dream mapper) is parked (GOAL-L04), so only dreams saved before show; "Back to the default" keeps the dream. | Keeps dreams families already saved without bringing back the mapper. Decided while building. | `goal.dream`, `dreamWhen()`, `.rung.dream` | `shark_goal.py` | live | 2026-12-10 · #87 |
| GOAL-28 | The road's (GOAL-31) "Show benchmark times" switch ("Other cuts, for reference"), off each time the app opens. On: the other cuts sit on the road as dashed lines where their time falls (every cut between the PR and the goal, plus the two next faster than the goal), the cuts already made fold into one line under the PR ("✓ Made: USA B 1:04.99"), and the note adds "Dashed lines are other cuts, for reference." | CJ: a toggle to see the benchmarks, off to start, so the road stays simple. Decided while building, please confirm: which cuts show, and that the switch isn't remembered. | `RDB` in `event.js`, `#rd-bsw` | `road.py` | live | 2026-12-11 · #91 |
| GOAL-31 | One road on every event page, in the goal panel: no Ladder \| Road switch and no ladder on the page (the cuts to pick from are in the goal sheet, GOAL-38). Titled after the goal meet or date ("Road to NY Sectionals", "Road to League Champs", "Road to Mar 1"). Top to bottom: the goal meet (or a goal date that isn't a meet), the cut deadline when the goal meet needs a cut (GOAL-33), then one row per meet from today with an "Aim for" time, the first tagged Next up, then the PR. Its meets are the ones the swimmer swims that event at (MEETS-15; a meet with no events set counts for every event). Even steps from the PR, worked out fresh each time (never saved or synced). Plain tags: Next up, Make the cut, Goal meet, Goal date. The benchmark switch stays (GOAL-28). Under the road: "Change goal" (plain) or "PICK YOUR SHARK ▶" (arcade). An old `#road/<event>` link opens the event page. | CJ: collapse the ladder and the road and show it for every event, as simple as possible, keeping arcade's levels (think tank 2026-12-14, questions 1, 2, 6, 11, 19, 21, 23). Kept from GOAL-29: even steps worked out fresh. Decided while building, please confirm: the no-date road shows up to 6 upcoming meets. | `roadOf()`, `renderRoad()` in `event.js` | `road.py` | live | 2026-12-14 · #93 |
| GOAL-33 | Arcade's road: LEVEL 1, 2, 3 from the next meet, each with a TARGET, LEVEL 1 blinking ▶ NEXT; START · YOU with the swimmer sprite at the bottom. When the goal meet needs a cut (MEETS-16), the cut deadline is the MINI BOSS (a smaller shark, "JAN 30 · LAST CHANCE", MAKE THE CUT and the cut to BEAT) and the goal meet is the BOSS FIGHT on top (the big shark), locked ("LOCKED · BEAT THE MINI BOSS TO GET IN") until the cut is made, then "YOU'RE IN". A goal faster than the cut puts the goal time on the BOSS FIGHT, and any meets between the deadline and the goal meet step from the cut to the goal. With no cut there is no MINI BOSS: the goal meet or date is the BOSS FIGHT. The row that holds the shark has the 10-block SHARK HP bar (seconds still to cut since the goal was set; full with no start time, at least one block until caught). Plain says the same in words (GOAL-31). | CJ: the goal meet is the boss and the meet to get the cut by is the mini boss; no mini boss without a cut (questions 7, 8, 20). Kept from GOAL-30: the sprites, the HP bar. | `renderRoad()`, `sharkHP()` in `event.js`, `.rd-stage` in `arcade.css` | `road.py` | live | 2026-12-14 · #93 |
| GOAL-34 | A cut meet's goal reached or missed. The cut made early, and the goal is the cut: the GOAT moment as usual (GOAL-13); the road's MINI BOSS shows CLEAR ★ and the boss YOU'RE IN, and "Pick your next shark ›" opens the sheet with that meet already the goal meet. A goal faster than the cut: the MINI BOSS clears and the levels step from the PR to the goal. The deadline passes without the cut: "The cut deadline passed. Every race still counts. Pick a new goal meet or date." and the road shows its meets with no times until a new one is picked. | Questions 13, 14. | `renderGoal()`, `roadOf()` | `road.py` | live | 2026-12-14 · #93 |
| GOAL-35 | A goal picked on a meet follows that meet: a new date moves the goal date and its road; a deleted meet leaves the goal on the date it had, as a plain date. | Families fix meet dates all the time (question 16). Decided while building, please confirm: goals saved before this keep finding their meet by its date, and an old goal on the cut of a later Sectionals or States meet uses that meet as the boss, as GOAL-30 did. | `gBy()`, `goalMeet()` in `event.js` (goal `mid`) | `road.py` | live | 2026-12-14 · #93 |
| GOAL-36 | An event with no goal meet or date (its default shark, or an older goal saved without a date) still shows the road: its upcoming meets with no times ("--.--" in arcade, "–" in plain) under a dashed card: "Your starting shark: NY Sectionals 58.50. Pick a meet or date to get a time for each meet." (an undated goal: "Your goal: …") with "Pick a meet or date" ("BOSS ?" and "PICK A MEET OR DATE ▶" in arcade). There is no separate default-shark card. | Questions 2, 3, 24. | `renderRoad()` in `event.js` | `road.py` | live | 2026-12-14 · #93 |
| GOAL-38 | One goal per event: its shark (a standard, your own cuts or your own time), a goal meet or date, the beast, the beast % and an optional dream (GOAL-17). A goal needs a goal meet or a date. The goal sheet ("Make NY Sectionals (58.50) Alex's 100 Free goal?") holds the ladder of cuts to pick from (+ Your own time or cuts, the dream rung, the cuts faster than the PR, You · PR, made cuts folded) and "Goal meet or date": one dropdown that starts on "Choose a meet…", then every upcoming meet this swimmer swims the event at (or with no events set), soonest first, a cut meet marked "· cut", then "Pick a date…", which opens the date box. The goal's own meet is always listed. Save waits for one. Picking a meet that needs a cut adds "NY Sectionals needs a cut to get in: 58.50 by League Champs (Jan 30)."; a goal slower than that cut switches to the cut: "NY Sectionals needs 58.50 to get in, so that's the goal." A faster time can still be picked. Arcade titles the sheet PICK YOUR SHARK with a PICK YOUR BEAST row. No focus chips, "How hard?" or Dream bigger (parked, GOAL-L04); a focus saved before stays on the goal, unseen. Goals saved before with no date keep working (GOAL-36). | CJ: all the meets should be there; a dropdown instead of chips (2026-12-14). Replaces the chips, which were cut at 8 meets. Kept from GOAL-32: everything else. | `openSheet()`, `sheet()`, `saveSheet()`, `#gs`, `#e-gm` | `shark_goal.py`, `road.py` | live | 2026-12-14 · #94 |
| GOAL-39 | Season goals: one goal meet or date for every event picked, in one dropdown like the goal sheet's (GOAL-38), starting on the first meet that needs a cut, is 2 weeks or more away and whose cut deadline hasn't passed, else the championship meet, else none (needed before Save all); no "No date". An event the swimmer doesn't swim at that meet (MEETS-15) gets its date only, with no cut. The dropdown lists every upcoming meet, then "In 8 weeks", "In 12 weeks" and "Pick a date…". A goal slower than the meet's cut becomes the cut (GOAL-38). Every goal, its shark, time left to cut and days left; caught goals show as GOAT. | CJ: the same dropdown for season goals (2026-12-14). Kept from GOAL-37: everything else. | `openSeason()`, `renderGoals()` in `main.js`, `#g-gm` | `workflow.py` | live | 2026-12-14 · #94 |

## GOAT · GOAT

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| GOAT-09 | A new GOAT, per beaten shark, once per device (like GOAT-08): arcade plays STAGE CLEAR after the swim and the Home lane's K.O. and confetti once, then the GOAT rests over the flipped shark. Plain shows a "Goal made" screen with a GOAT! chip and the next goal to pick. | — | — | — | live | 2026-12-10 · #83 · #85 · #86 |

## SYNC · Sync

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| SYNC-01 | Two phones (parent and swimmer) sync by sending a file (TECH-07). | — | `sync.js` | `two_phone_sync.py` | live | 2026-12-03 · #1 |
| SYNC-02 | Each phone has an access level: Everything, Goals and notes, or View only. No PIN. | Simple; it's family phones. | `DEV.access` | `two_phone_sync.py`, `edit_meet.py` | live | 2026-12-03 · #1 |
| SYNC-07 | Every swimmer has a permanent ID. Send asks which swimmers go in the file (ticked to match the devices it's for, SYNC-23); team meets travel only for those swimmers. Files say which swimmers they carry, and merge into the matching swimmer by ID. The file format goes to 3; older copies refuse it and ask to update (REL-18). | A file from Alex's phone must land in Alex, and a coach must never hand one family another family's data. | `payload()`, `normFile()`, `matchSw()` in `review.js`, `#s-sw` | `sync_review.py`, `team.py` | live | 2026-12-06 · #47 |
| SYNC-08 | A file never adds a swimmer the phone doesn't have: they're skipped, and the summary says "This file also has Max, who isn't on this device. Skipped." New swimmers come in from a file only through Team → "+ Add a swimmer" → "From a file", or setup's "Joining from another phone?" (SETUP-04). The Send screen names who's in the file: "This file has Max's swims. Only send it to Max's family." | A file sent to the wrong family can't quietly add someone else's kid. | `matchSw()`, `planSummary()`, `#s-who`, `#tm-file` | `sync_review.py`, `team.py` | live | 2026-12-06 · #47 |
| SYNC-09 | Get changes takes several files at once (pick several, or "+ Add another file"), then "Check N files" runs one review across all of them (a file opened from the Get chooser is checked straight away, SYNC-31). It covers everything that syncs: races, goals, team meets, swimmer details, own cut sets, and removals of any of them. Changes that need no call merge without asking. | After a meet several phones send at once; one review asks each question once. | `#s-file` (several), `#s-flist`, `#s-check`, `runCheck()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-10 | Only these go to review: conflicts (the same race, goal, meet or setting changed on more than one phone since they last synced), likely duplicates (same swimmer, event and day with a different time or meet name), removals, and swimmer details that move the cuts (birth month, boys or girls, state). Suspicious times stay in Results' "things to check". | Each of these silently changes a kid's bests or sharks today; clean new swims shouldn't need a tap. | `buildPlan()`, `planColl()`, `planDupes()`, `planGoals()`, `planProfile()` | `sync_review.py`, `two_phone_sync.py` | live | 2026-12-06 · #47 |
| SYNC-11 | In the review, the version most phones have is picked to start with; on a tie, the newest. Any other version is one tap away. | Two people writing the same time from the scoreboard beats whoever typed last. | `defPick()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-12 | The review on a phone: calls grouped under each swimmer's name ("Sam · 2 calls"), each call a vertical list of versions labelled with the phones that have them ("58.21 · Mom's · Dad's"). "Use the picks for everything", then Save or Cancel. Nothing is left pending: Cancel drops the files. The same layout is used for one file. | Works for two versions or five in one column; nothing half-decided sits on the phone. | `#rv`, `renderReview()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-13 | The review on a computer is a grid: one row per call, grouped by swimmer, one column per phone (Yours, then each file with when it was sent). Click a cell to keep that version; cells with the same value light up together. "Needs a call (N) \| Everything coming in (N)" shows the clean changes too. Past 5 phones the phone columns scroll sideways and What stays put. | Seeing what every phone has side by side is how a grown-up works out which time is right. | `renderReview()` (`.rv-grid`) | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-14 | Calls made in the review become this phone's newest changes and record which versions they beat, so other phones take them without asking again and say so: "Dad's phone chose 58.21 for 100 Free at Winter Classic (yours was 58.12)." After Save: "Send to Mom, Dad and Alex" sends to all of them at once (it asks how, SYNC-31; one file in a group text works). The latest decision wins; no phone outranks another. | The fix has to reach everyone, and nobody should wonder why their time changed. | `applyPlan()` (`pick` on items, `pdel`), `#s-sendback` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-15 | Each file also says what its phone has received. The Sync screen lists each phone: "Mom's phone · has your changes" or "Alex's phone · 4 changes since Dec 3", and Send can pick "everyone who's behind". The orange dot shows while any phone is behind, and Home's reminder names those phones and counts what they're missing. | With several phones, "last time I sent" no longer tells you who's behind. | `got` in files, `DEV.peers[].ack/sentAt`, `behindOf()`, `#s-phones`, `syncDot()`, `unsent()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-17 | Loading sync files (one or several, SYNC-09), a code or a backup first saves a copy of everything. The result message has Undo, and the Sync screen keeps "Undo last load" until the next load. | A wrong or mischievous file can change the profile, delete races and overwrite goals. | `undoSnap()`, `undoLoad()`, `#s-undo` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-18 | If a file would delete 5 or more swims, goals or meets, ask first: "This file deletes 12 swims from this phone. Delete them / Keep them." Built inside the review: every removal is already a call there (SYNC-10); at 5 or more the review adds this line with both buttons. | Sync passes deletes along; a kid may not read the result. | `.rv-bulk` in `renderReview()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-19 | How the review decides what to ask (confirmed by CJ): a removal starts on "Remove it" (a removal is always newer than every change to what it removes). A likely duplicate is only between swims typed on different phones (two swims of the same event on one day from one phone are prelims and finals) and always offers "Keep both". Two phones setting different goals for the same event is a call; the same goal set twice is kept once quietly. When several files come from the same phone, only the newest is used. Two phones that have never synced treat every difference both of them changed as a call. | Asks only when the answer isn't obvious, and never quietly drops a real swim. | `buildPlan()`, `defPick()`, `planDupes()`, `planGoals()` | `sync_review.py` | live | 2026-12-06 · #47 |
| SYNC-20 | Send and loading (confirmed by CJ): the Sync screen lists the known phones with ticks (the ones behind are ticked); sending counts the ticked phones as caught up, since a phone can't see who opens the file. Pasted text loads straight away (with any files already chosen), and More's "Load a backup" checks straight away. A load that only changes one other swimmer opens that swimmer. A whole-phone backup opens the swimmer who was open when it was saved. | Keeps one-file syncing as quick as before; the dot clears when you send. | `markSent()`, `#s-merge`, `#m-import`, `finishLoad()` | `sync_review.py`, `team.py` | live | 2026-12-06 · #47 |
| SYNC-21 | Every device has a name, and files say who they're from with it. Setup asks "Name for this device" right under "Who uses this device?" (also when joining from another device): on a swimmer's setup it's filled in as "<name>'s phone" (iPad, tablet or computer, by the device) until someone types; on a grown-up's it starts empty, with the example "Mom's phone, Family computer". It can be left empty; then the first Send or Copy asks "Name this device first" before it goes. The name can be changed under Sync → This device. | CJ: families switch between phones and computers, and sync needs to say who sent what. The device's name is the only identity there is (no accounts, SEC-04), and it's the same in either view. | `#f-dev`, `#f-jdev`, `devAuto()`, `needName()`, `#s-nmbox` | `parent_view.py`, `workflow.py` | live | 2026-12-07 · #65 |
| SYNC-22 | The Sync screen starts with this device: "This device: Mom's phone" (or "This device has no name yet"), its view and access level, and Edit (Name it), which jumps to This device. With 2 or more swimmers, each device in the list names the swimmers it has ("Nitro, Jet and Blaze · has your changes"). | Shows at a glance who this device is and which swimmers each one carries. | `#s-me`, `devLine()`, `devSw()` | `workflow.py`, `team.py` | live | 2026-12-07 · #65 |
| SYNC-23 | Send ticks the swimmers to match the devices ticked: each device gets the swimmers it has (from its last file). If a ticked device has never sent a file, or none is ticked, everyone is ticked. Ticking swimmers by hand sticks until the devices change. "Only send it to X's family" shows only for swimmers ticked by hand. | CJ: the family computer has Em and Nitro; Nitro's phone only needs Nitro. | `swFromDevices()` in `sync.js` | `team.py` | live | 2026-12-07 · #65 |
| SYNC-28 | On a computer the top bar's Sync button is icon only (with its dot), just before the swimmer chip when it shows (TEAM-22, DESK-04). | Same reason as before: the word "Sync" doesn't fit beside a long name. | `.ab-sync` in `main.css` | `team.py`, `desktop_layout.py` | live | 2026-12-08 · #76 |
| SYNC-29 | A code (QR or copied text) carries only what changed since the devices it's for last confirmed having this device's changes (what their last file says they got); with no device ticked, a ticked device that never sent a file, or one that doesn't have a swimmer in it, the code carries everything. Files always carry everything. Each device notes when things arrived from other devices by its own clock (never synced), so something merged here after that confirmation is still sent. A device that missed earlier changes is told ("Some earlier changes from Mom's phone aren't in this code. On Mom's phone, show the code again and tap Show everything.") and keeps its record of what it got where it was, so the next code fills the gap. Setup's "Joining" refuses a partial code. Decided while building. | A meet's worth of changes fits in one QR code; files have no size limit, and a file may reach a device nobody ticked. | `payload({since})` in review.js, `codeBase()`, `ARR`/`chAt()` in sync.js (`sharkchase.arr`), `gapOf()` | `qr_sync.py` | live | 2026-12-08 · #79 |
| SYNC-30 | Show a code: the changes as a QR code, scanned in Shark Chase on the other device (Scan a code opens the camera). A code too big for one QR takes turns as parts (500 characters each, a new part every 0.35 s, "Part 2 of 5 · keep it steady"); the scanner collects them in any order with a progress bar. Up to 30 parts; past that it says to share a file instead. "Show everything instead" sends it all. Done counts the ticked devices as sent (SYNC-20). The screen stays on while the code shows. Drawing and reading QR codes use two open-source libraries (qrcode-generator, MIT; jsQR, Apache-2.0), copied unchanged into the page and checked by hash; nothing loads from another site (TECH-11, SEC-08 unchanged). CJ asked for QR sync (2026-12-08); the sizes and wording were decided while building. | Most syncing happens in the same room; a scan skips Files, AirDrop and pasting. | `qr.js`, `app/vendor/`, `#qr`, `#qs` | `qr_sync.py` | live | 2026-12-08 · #79 |
| SYNC-31 | Send changes and Get changes (Settings' Sync card), Home's sync strip, the results screen's "Send them" and "Send to …" after a review open a chooser. Send: Show a code (first, highlighted), Share a file (AirDrop, Messages or email), Copy as text; a device with no name names itself there. Get: Scan a code (first), Open a file (checked straight away), Paste text (reads what's copied; with nothing copied it opens the Sync screen's paste box). The Sync screen keeps every way (Show a code and Scan a code first), and its Load pasted changes reads what's copied when the box is empty. Decided while building. | One tap to the way that fits, and fewer steps on the device getting the changes. | `sxOpen()`, `#sx` in qr.js | `qr_sync.py`, `sync_strip.py`, `workflow.py` | live | 2026-12-08 · #79 |
| SYNC-32 | On Android, the installed app is in the share sheet: a changes file or code shared to Shark Chase opens the app and loads it. iPhone doesn't let a web app receive files or AirDrop (Apple allows that only for App Store apps, TECH-L01), so iPhones use a code or Open a file. Decided while building. | Quick Share and Messages attachments go straight in on Android. | `share_target` in `manifest.webmanifest`, `sw_src.js`, `shareIn()` | `qr_sync.py` | live | 2026-12-08 · #79 |
| SYNC-33 | A Sync button in the header on phones and computers opens Sync in one tap; the "a device is behind" dot sits on it. Settings has no Sync row. | CJ, 2026-12-10: one click to sync phones. | — | — | live | 2026-12-10 · #83 · #85 |
| SYNC-34 | Home's sync strip has an × at its right end that hides it until the app is next opened (kept in memory only: moving between tabs keeps it hidden, a fresh open or reload shows it again if a device is still behind). The Sync button's dot stays. | CJ, 2026-12-14: "I want to dismiss when I see it"; fine if it comes back each open. | `syncHid`, `#home-sync-x` in sync.js | `sync_strip.py` | live | 2026-12-14 · #97 |

## SAMPLE · Sample swimmer

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| SAMPLE-01 | Setup offers "Explore with a sample swimmer": Nitro, a made-up 13-year-old boy in NY, built relative to today so he stays 13 and his meets stay upcoming. | Try it before typing anything in. | `sample.js` | `sample_swimmer.py` | live | 2026-12-04 · #6 |
| SAMPLE-02 | Nitro shows every state (GOAT, beast with bear and orca, a 5% range, shark) and every goal type. | — | `sample.js` | `sample_swimmer.py` | live | 2026-12-04 · #5 |
| SAMPLE-04 | The sample box only shows when no swimmer is saved. | — | `index_src.html` | `sample_swimmer.py` | live | 2026-12-04 · #5 |
| SAMPLE-05 | A yellow bar on every tab invites trying things and has Reset sample (back to the original Nitro), Erase sample (back to setup) and "Try grown-up view" / "Try swimmer view" (VIEW-19). Reset and Erase need a second tap if the person added races. | — | `sample.js` | `sample_swimmer.py`, `parent_view.py` | live | 2026-12-06 · #35 |
| SAMPLE-06 | The sample swimmer comes with two lighter made-up teammates (fewer races; a girl and an older boy): Jet, 11, in club meets, and Blaze, 16, in high school meets, two goals each. Nitro opens first. Reset sample puts all three back; Erase sample removes all three. | Families and coaches deciding if the app fits get to see Team (TEAM-07). | `sampleMates()`, `sampleLoad()` in `sample.js` | `paste_team.py` | live | 2026-12-07 · #48 |

## MEETS · Meets

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| MEETS-01 | The Meets tab keeps the schedule: date, start time, meet, type, where, home or away, link. | — | `S.schedule` | `edit_meet.py` | live | 2026-12-03 · #1 |
| MEETS-02 | Meets can be edited after they're added; text that wasn't touched (date ranges, odd start times) is kept as typed. No editing on "Goals and notes" or "View only" phones. | — | Meets tab | `edit_meet.py` | live | 2026-12-03 · #3 |
| MEETS-03 | The Meets tab goes, top to bottom: a short intro, a big yellow "+ Add meet", the goal card (MEETS-17), then "Upcoming meets" heading the list. Add meet opens the form in place (no pop-up) with One meet / Team calendar tabs and Close; adding a meet or importing a calendar closes it. No Add meet on "Goals and notes" or "View only" phones. | Adding meets is the main job here; the heading belongs with the list it names. Replaces the form that sat open at the bottom. | `#mt-open`, `#mt-form`, `mtForm()` | `meets_tab.py` | live | 2026-12-05 · #29 |
| MEETS-06 | With only past meets, the list says "No upcoming meets. Turn on Show past meets to see earlier ones." With Show past meets on, the heading reads "All meets". | The list never looks empty when meets exist. | `renderMeets()` (`.mt-none`, `#mt-lh`) | `meets_tab.py` | live | 2026-12-05 · #29 |
| MEETS-07 | Meets belong to the team, not to one swimmer: one meet list per phone, and each meet has "Who's swimming" ticks (everyone ticked by default). Each swimmer's Meets tab, goal card, goal dates, Home meet reminder and Add's one-tap meets show only that swimmer's meets. | A coach enters a meet once; a sibling at another school just unticks it. | `meetFor()`, `whoBoxes()` | `team.py` | live | 2026-12-06 · #1 |
| MEETS-09 | The intro explains why meets matter (goal dates, one-tap picks when adding times, the Home reminder, the goal card) while there are no meets; once there are, it shrinks to one line: "Your meets set goal dates and fill your goal card." | New families need the why; returning ones need the list. | `MT_INTRO`, `MT_LINE` | `meets_tab.py` | live | 2026-12-07 · #69 |
| MEETS-10 | On a computer the Meets tab is two columns: "Upcoming meets" and the list on the left, and the intro, + Add meet (and the Add a meet form when open) and the goal card in a 360px column on the right. With no meets yet it's one 720px column. Phones keep MEETS-03's order. | CJ picked option B from the mockups: a 1100px-wide yellow button looked heavy, and the whole list fits on screen. | `#v-meets` in `main.css` | `meets_tab.py`, `results_sort.py` | live | 2026-12-08 · #78 |
| MEETS-12 | Results with one event picked is a plain list, one row per swim (date, meet, PR tag, time), with two sort buttons: Date (newest first; tap again for oldest first) and Time (fastest first; tap again for slowest first). DQ and NS stay at the bottom of a time sort. It starts at newest first and keeps the last pick while the app stays open. 720px wide on a computer. Same on phones. | CJ: with one event the cards each had one row, and CJ asked to sort by date or by time either way. Decided while building, please confirm: phones get the same list and buttons, the sort isn't saved for next time. | `renderRaces()`, `RSORT`, `.rs-h` | `results_sort.py` | live | 2026-12-08 · #78 |
| MEETS-14 | On a computer, Results with All events is a card per meet, newest first reading left to right; a short card leaves a gap under it rather than reordering. Plain's 720px column (DESK-06) fits two across; the arcade cabinet stacks them in one. Phones keep the list under meet headings. | Three across needed the old 1100px page. | `#r-list` main.css, arcade.css | results_sort.py | live | 2026-12-10 · #85 |
| MEETS-15 | The meet forms (Add a meet and Edit) say what each swimmer swims there: chips under each swimmer for the events they have swims or goals in, and "+ more events" for every other individual event. None picked means every event counts the meet (as before). The meet list shows them under the meet: "50 Free · 100 Free" with one swimmer, "Alex: 50 Free, 100 Free · Sam: 200 IM" with more; nothing for a swimmer with none picked. Only those events get the meet on their road (GOAL-31) and as a goal meet (GOAL-38). | CJ: add the events the swimmer will swim at a meet and flow them to the road (questions 5, 10, 22). | `evChips()`, `meetEvs()`, `swimsAt()` in `event.js` (meet `evs`) | `meet_cuts.py` | live | 2026-12-14 · #93 |
| MEETS-16 | A meet can need a cut to get in: "Cut to get in" (No cut needed, Sectionals cuts, State cuts, a USA level, or the swimmer's own cut sets) and "Make the cut by" (an earlier meet, starting on the last one before it, or a date). A meet named …Sectionals or …States fills in its cuts until changed. One setting per meet; each swimmer's time comes from their own sex and age group, and a swimmer without that cut set gets no MINI BOSS there. The list adds "Cut by League Champs, Jan 30"; arcade tags an upcoming cut meet BOSS. Meets saved before keep the name guess (Sectionals, State champ) until edited. | CJ: build in the cut time logic when the goal meet has a cut to get in (questions 4, 12, 17). Decided while building, please confirm: older meets keep the name guess. | `meetCut()`, `cutDeadline()` in `event.js` (meet `cut`, `cutBy`), `#mt-cut`, `#mted-cut` | `meet_cuts.py` | live | 2026-12-14 · #93 |
| MEETS-17 | The **goal card** is one landscape page, "<name>'s goal card", with the swimmer's age group, sex and season (since Sep 1, ADD-05) at the top right. Per event with races: Event, PR, Season best and Goal (the shark's time and its name, shaded yellow), then 8 meet columns: "This season so far", the last 3 meets this season with the time swum (the fastest if swum twice; bold with a ✓ when it beat every earlier swim; hatched where the event wasn't swum), and "Coming up", the next meets with the road's time to aim for (GOAL-31), "cut" on the cut deadline, ★ on the goal meet, hatched where the event isn't swum (MEETS-15), and room to write the time. Fewer than 3 past meets gives more coming up; two blank rows at the bottom; a key; "Made <date> · Shark Chase v<version>" at the bottom right. "Goal card", never "meet sheet" (a meet sheet is the heats and lanes). With no meets, or no races yet, the card on Meets is a dashed placeholder that says what it'll be. | CJ: "can you also have the times the swimmer has swum for previous meets in the season?" and picked the last 3 past + next 5, "make sure the goal is still there", "add a date generated tag". The season tag per meet is parked (MEETS-L01). Decided while building: past meets come from the swims themselves (the meet name and date on each swim), so they show even if the meet was never on the list; a first-ever swim isn't marked as a PR. | `cardData()`, `buildSheet()`, `goalCardPdf()` in card.js; `#mt-sheet` (`.wait`), `renderMeets()` | `goal_card.py`, `meets_tab.py` | live | 2026-12-14 · #95 |
| MEETS-18 | On a phone that can share files the goal card's button is **Share goal card**: it makes the card as a PDF ("Alex goal card.pdf") and opens the phone's share sheet (Messages, Mail, AirDrop, Print, Save to Files); if sharing fails it downloads. A computer (or a phone that can't share files) gets **Print goal card** and **Download PDF**. The PDF is written by the app itself, with the PDF's own fonts and the ✓ and ★ drawn, so it needs no library or font file (SEC-14). | CJ: on a phone "nothing happens" (a Home Screen app can't print); a PDF can be texted, emailed or printed from the share sheet. Decided while building: a phone is a touch screen that can share a file. | `cardButtons()`, `#mt-print`, `#mt-pdf` (card.js) | `goal_card.py` | live | 2026-12-14 · #95 |

## MORE · More

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| MORE-01 | Home reminds the family to save a backup file, because everything lives only on the phone. | Data can't be recovered otherwise (TECH-01). | `backupNotice()` | `strengths_backup.py` | live | 2026-12-03 · #1 |
| MORE-02 | More has install help for adding the app to the Home Screen. | — | `#m-install` | — | live | 2026-12-03 · #1 |
| MORE-03 | The backup reminder starts at 5 races. It then asks when there's never been a backup, after 30 days with changes, or after 25 changes. "Remind me next week" snoozes it. | — | `backupNotice()` | `strengths_backup.py` | live | 2026-12-05 (recorded) |
| MORE-04 | More has an "About Shark Chase" panel next to What's new: "Built by a swim dad, not a swim coach, with help from Claude, an AI. It's for setting goals and tracking progress." then four bullets with bold leads: Not coaching (goals, focus tips and Big goal timelines are estimates; your coach knows your swimming best), Not medical advice (ask a doctor about health, injuries or diet), Check official cuts (copied by hand, can be wrong or out of date), Not official (not connected to USA Swimming, NYSPHSAA or any team). The same text is used by setup (SETUP-07). Announced once with a normal What's new card. | One honest place for what the app is and isn't. | `#m-about`, `ABOUT` in main.js | `disclaimer.py` | live | 2026-12-05 · #31 |
| MORE-05 | Under the Shark times table (on Swimmers since NAV-07): the cut times were copied by hand and can be wrong or out of date, so check the official sheet before a meet that counts. | That's where families look up cuts. | `#m-std-check` in `main.html` | `disclaimer.py` | live | 2026-12-05 · #31 |
| MORE-06 | A backup is one file for the whole phone: every swimmer and the team's meets. The backup reminder (MORE-03) counts races across everyone. Restoring a backup goes through the same review as a sync file (SYNC-10). | One reminder and one file to keep; single-swimmer phones see no difference. | `payload({backup:true})`, `restoreFrom()`, `#m-import` → review | `team.py`, `sync_review.py` | live | 2026-12-06 · #47 |
| MORE-07 | On a computer Settings' cards sit in two columns (How it works, Swimmer info, Event order, Backup on the left; Start over, About, What's new on the right; MORE-09). | CJ picked it from the mockups: one 1100px column of short cards wastes the width. | `#v-more` in `main.css` | `results_sort.py` | live | 2026-12-08 · #78 |
| MORE-09 | Settings, top to bottom: How it works (How it works and Play the intro, ONB-25), Swimmer info (a Swimmers row: name, birthday and cuts, add or switch a swimmer), Event order (HOME-30), Backup, Start over, About, What's new. Every card has the same kind of heading. There's no View card: the header's Arcade switch does that (NAV-10), and the Sync screen shows the device's view. Arcade calls it OPTIONS. | CJ, 2026-12-14: How it works first, swimmer info next under a heading like the others, and no view section since the header switches. | `#v-more` in `main.html` | `parent_view.py`, `nav_tabs.py` | live | 2026-12-14 · #99 |

## DESK · Computer layout

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| DESK-04 | At 1024px and wider the app bar is one blue bar across the top: the fin logo (LOOK-23) and SHARK CHASE, the tabs (Home, Goals, Meets, Swimmers; the current one underlined in yellow; icons from 1200px wide), then on the right + Add times (yellow pill), the view switch as two icons (VIEW-41), Sync (SYNC-28), the swimmer chip (2 or more swimmers, TEAM-22) and ⚙ for Settings (NAV-08). The sample bar runs full width under it. On a computer the chip's menu ends with "This device · <name> ›" (opens Sync). The next meet is no longer in the header: Home's catch cards and Meets show it. Phones and tablets keep the bottom tabs. Resizing switches live. | CJ picked option A from the mockups (one top bar, two rows, light bar): five tabs don't need a whole column, the pages get the width back, and it's the phone's app bar and tabs laid out flat. | `@media(min-width:1024px)` in `main.css`, `.ab-vseg` in `parent.css`, `abMenu()` | `desktop_layout.py`, `nav_tabs.py`, `team.py` | live | 2026-12-08 · #76 |
| DESK-02 | It's the same elements moved by CSS, so routing and handlers don't change. | One app, not two. | `main.css` | `desktop_layout.py` | live | 2026-12-04 · #10 |
| DESK-06 | On a computer, plain has one black top bar (logo, Goals and Meets tabs, + Add time on the right, Arcade, Sync, the chip, the gear) and a 720px content column; Goals rows spread into three columns. Arcade is the phone screen as a centered cabinet on a dark pixel grid with score panels either side. | Keeps the top bar families know (DESK-04) without stretching pixel screens. | — | — | live | 2026-12-10 · #83 · #85 |

## LOOK · Look and voice

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| LOOK-01 | Colors: header blue `#0a4f8f`, yellow `#ffd166` ("CHASE", buttons), ink `#06090f` for comic outlines. | — | `main.css` | — | live | 2026-12-03 · #1 |
| LOOK-02 | Title "SHARK" white + "CHASE" yellow in Barlow Condensed 700 italic uppercase. Body text in Barlow. | — | `main.css` | — | live | 2026-12-03 · #1 |
| LOOK-06 | Copy is plain, short, kid-friendly and in the second person ("you"). It should appeal to all kids, girls included. | — | — | — | live | 2026-12-03 · #1 |
| LOOK-07 | No jargon in the app: "cuts" and "time standard" are fine; never "PWA" or "localStorage". | — | — | — | live | 2026-12-03 · #1 |
| LOOK-08 | "Goal" on paper, "shark" in the water. Planning says goal: the Goals view, the Home Goals line, "Set your season goals", the goal date, the goal progress bar, the "Make … your goal?" sheet, setup's "Default goal". The chase says shark: the lane, the ladder, the status line, catch cards, catching (GOAT), "Chase the next shark", "Pick your shark", the toast "New 100 Free shark: USA A 51.99". Both words mean the same thing (GOAL-07); GOAL-08 ties them together. | Both words carry a feeling: a goal is planned, a shark is chased. A rule, so new screens get it right too. | copy in main.js, event.js, main.html, `sharks/custom.html` | `shark_goal.py` | live | 2026-12-06 · #33 |
| LOOK-09 | A shark carries its event's name wherever a line could be read on its own ("the 100 Free shark", "You caught the 50 Fly shark"): toasts, results, the status line, the default copy and the sheet. On the event page the event is named once, in the title; the rungs just say "USA A". Home rows are already per event. | Each shark belongs to one event; that's what makes it a goal. | `#e-status`, `showResults()`, `parResults()`, `arcResults()` | `shark_goal.py`, `goat_celebration.py` | live | 2026-12-06 · #33 |
| LOOK-10 | The disclaimer covers four things: not coaching, not medical advice, cut times copied by hand, and no connection to USA Swimming, NYSPHSAA or any team. Short lines say "built by a swim dad with the help of AI"; the full note (MORE-04) names Claude. It never names CJ. | Honest about who made it and how, while keeping the family private (TECH-09). | `ABOUT` in main.js | `disclaimer.py` | live | 2026-12-05 · #31 |
| LOOK-12 | No tap-through "I understand" screen, no terms or privacy policy page (those come with an App Store version, TECH-L01), and nothing in the walkthrough. | Keeps the first run fun; with no accounts a click-through records nothing; setup already shows the line. | — | `disclaimer.py` | live | 2026-12-05 · #31 |
| LOOK-17 | Instructions say "device", never "phone": "This device", "Who uses this device?", "Joining from another device?", "Sync with other devices". The names people give their devices are theirs ("Mom's phone", "Family computer"). Lines that say what kind of device it is ("stays on this phone", from the browser) keep saying so. | CJ: families switch between computers and phones. | all copy | `workflow.py`, `parent_view.py`, `team.py` | live | 2026-12-07 · #65 |
| LOOK-24 | A personal best is a **PR** in everything the app says, both a new one and the current one: "You PR'd!" (results and Home hero stickers), "You PR'd in the 50 Free! 0.30s faster." (toast), "2 PRs!", "PR · 0.70s faster" tags, grown-up "PR −0.70" tags and "1 PR" summaries, "3 PRs in the last 90 days", Strengths' lines, "Latest swim was a PR!", "Circle it if you PR'd!" on the goal card; and for the current best: the "PR" tag on Results and All swims, "PR · Nov 14, 2026 · v. Riverside" under the event's time and on Home cards, "PR 1:00.80" on the chart ("★ PR" in its tip), "You · PR" on the shark ladder, "PR now:" in the pick sheet, the PR column on the goal card and in Compare, grown-up "PR 1:00.80 · goal 1:00.29", "Tied your PR", "your PR" in the goal card's line, "the closest cut faster than your PR" and "faster than the PR before it". Words like "best stroke" that aren't a time stay. The code still says pb/best. | CJ: swimmers say PR ("you got a PR, you PR'd"), and CJ asked for every "best" to say PR. | all copy | `workflow.py`, `home_hero.py`, `parent_view.py`, `results_sort.py` | live | 2026-12-08 · #78 |
| LOOK-23 | On a computer the top bar's logo is the app icon's fin and water in a round badge with a thin white ring and a soft drop shadow, right before SHARK CHASE. The SHARK CHASE title has a light drop shadow everywhere: the app bar on every device and the setup bar. Phones and tablets show the title without the logo. | CJ picked treatment 5c from ten mocked ones (white ring + drop shadow, lighter shadow on the words), confirmed the logo on computers only (the phone's app bar has no room), and asked for the title's shadow on phones too. | `logo_disc()` in `build.py` (from `icons/icon.svg`), `.ab-logo`, `.ab-name` in `main.css`, `.setbar h1` | `desktop_layout.py` | live | 2026-12-08 · #77 |
| LOOK-25 | Plain look: white pages, the black header (NAV-10), arcade blue `#1c38a8` for links and selection, yellow `#fcd840` main buttons with black text, Barlow for text and section labels, status colors (HOME-32), purple for made goals, cyan for PRs. | Option 5 of the canvas: clean, but clearly the same app as arcade. | — | — | live | 2026-12-10 · #83 |
| LOOK-26 | Arcade look: black screens, Press Start 2P and VT323 (TECH-16), an 8-bit palette (blue `#1c38a8`, cyan `#3cbcfc`, yellow `#fcd840`, red `#f83800`, purple `#6844fc`, green `#58d854`), chunky square buttons and pixel sprites with crisp edges. Motion jumps in steps like an 80s game. | — | — | — | live | 2026-12-10 · #83 · #85 |
| LOOK-27 | No comic art in the app: the launch scene, beast and shark art, results heroes, powering-up and nerves art, Maya, beast pages and the GOAT celebration art are parked (LOOK-L02, tag `classic`). The app icon stays. | Plain has no art and arcade is pixel; nothing would use it. | — | — | live | 2026-12-10 · #83 · #85 · #86 · #87 |
| LOOK-28 | Text follows the phone's text size (iPhone Dynamic Type): reading text grows with it up to 2× (the iPhone's AX2 setting), never smaller than today. The pixel-font labels, buttons and headings, the SHARK CHASE title and the arcade numbers (times, "1.40 TO GO") grow at most 1.4×; other big numbers (plain's event time, the shark ladder's times) at most 1.25×. Small round badges (the swimmer's initial, numbered steps) grow with their glyph, at most 1.4×. The launch screen and the pixel sprites stay their size. | CJ asked; families with large text settings couldn't read the app. Option B of the review (art fixed left the words kids need most the smallest; art at 2× broke the header and buttons). 2× covers the example phone (AX2). | `textScale()` in index_src.html; CSS sizes in `rem`, `var(--art)`, `var(--big)` | `large_text.py`, `layout_audit.py` | live | 2026-12-10 · #88 |
| LOOK-29 | With large text (1.3× and up, `html.bigtext`) the layout makes room: the swimmer chip shows only the initial, form pairs (Date/Event, Event/Search) stack on a phone, the event title puts "Add to favorites" under it, and plain's phone tab bar grows like the pixel labels (at most 1.4×) so "+ Add time" stays on one line. Goal rows and lane titles wrap at any size instead of running off the screen. Decided while building. | Keeps every screen readable at 2× on a 390px phone with nothing running sideways. | main.css, plain.css, arcade.css (LOOK-28 blocks) | `large_text.py` | live | 2026-12-10 · #88 |

## REL · Versions and release notes

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| REL-01 | Release notes have two audiences: short kid-friendly lines in the app for families, and a plain changelog in the repo for CJ. Each PR writes both. | Families want "what's new for me"; CJ wants a record of what shipped. | `CHANGELOG.md`, `app/news.js` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-02 | The version is the PR number, shown as "Version 23 · Dec 5, 2026". | Known before merging, matches GitHub, never bumped by hand, easy for a kid to say. | `tools/changelog.py`, `VER`, `verTxt()` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-03 | The version shows at the bottom of More with "What's new ›" (the full list of in-app notes), and small on the Sync screen. | Sync is where two phones' versions matter (REL-18). | `#m-news`, `#news` (`renderNews()`), `#d-ver` (`syncVer()`) | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-04 | One `CHANGELOG.md` at the repo root, newest first, one entry per PR. `build.py` reads it to build the in-app notes and the version. | One source, so the app and the repo can't drift apart. | `CHANGELOG.md`, `tools/changelog.py`, `build.py` (`__NOTES__`) | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-05 | The changelog starts fresh with the PR that built it (#27); earlier PRs are not backfilled (REL-L03). | — | `CHANGELOG.md` | — | live | 2026-12-05 · #27 |
| REL-06 | Every merge gets an entry at one of three levels: silent (repo only, e.g. visual fixes), normal (Home card, REL-07) or big (full-screen page, REL-11). | About half of PRs are fixes nobody needs to read about; big ones deserve a moment. | `tools/changelog.py` (levels) | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-09 | The card stays until closed, or 7 days after this phone first showed it, whichever comes first. | Doesn't block the reminders under it for long. | `newsShown()`, `sharkchase.news` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-10 | A phone that skipped versions gets one combined card, "What's new since you last looked", with up to 4 lines, then See all. | One card, nothing lost. | `newsNotice()` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-13 | Claude writes both lines and proposes the level (and the screen for a big one) in every PR, and shows them word for word in the Claude Code reply when opening the PR. CJ edits them in a reply before "merge it". | CJ never has to open the PR body on GitHub. | CLAUDE.md (How we work) | — | live | 2026-12-05 · #27 |
| REL-14 | In-app lines: plain, second person, what you can do now, one line on a phone, no jargon (LOOK-06/07). Only the big page title gets comic flair ("New moves!"). | Matches the app's voice; the beasts don't talk anywhere else. | CLAUDE.md (How we work) | — | live | 2026-12-05 · #27 |
| REL-15 | The PR check fails if `CHANGELOG.md` has no entry for that PR's number. A silent entry counts. | A rule gets forgotten; a failed check doesn't. Every version in the app has an entry. | `.github/workflows/pages.yml`, `tools/changelog.py` | — | live | 2026-12-05 · #27 |
| REL-16 | A new phone starts caught up: first install, fresh setup, joining from another phone, restoring a backup. The list in More still shows the history. | Nothing to compare against; the walkthrough covers the basics. | `news.js` (first load) | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-17 | Neither the card nor the big page shows during the launch screen, the walkthrough or setup. With the sample swimmer they show as normal. | Someone exploring Nitro is still a real user who got an update. | `newsNotice()` runs only from `renderHome()` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-18 | Sync files carry the sender's version. An older phone still merges, then says "Mom's phone has a newer Shark Chase (Version 25). Open the app online to update." The Sync screen shows both versions. If the file's data format number is newer than the phone understands, it refuses the file and asks to update. | Keeps syncing working across versions without mangling data from a newer format. | `payload()`, `mergeIn()`, `describe()`, `restoreFrom()`, `FORMAT` | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-19 | When the app comes back to the screen and a newer version is out, a small yellow bar shows "New version ready · Update"; tapping it reloads, then What's new shows as usual. No automatic reload. | iPhones keep Home Screen apps alive for days; an automatic reload could wipe a half-typed time. | `checkUpdate()`, `#updbar`, `sw_src.js` (`APPVER`) | `release_notes.py` | live | 2026-12-05 · #27 |
| REL-22 | What's new keeps the update bar (REL-19), the list in Settings and the small Home card, styled per mode. There is no big-update page (parked, REL-L04). | The full-screen takeover clashes with E's simplicity. | — | release_notes | live | 2026-12-10 · #83 · #85 |

| REL-21 | Version numbers continue past the old repo (`csjudy/shark-chase`, last version 36). #1 and #3 merged here first and keep versions 1 and 3; then closed placeholder issues (#5–#39) moved the counter to #40, and the PRs still open were reopened as #40 and up. REL-02 (version = PR number) stays. | Versions don't go backwards again, and new PRs never clash with old CHANGELOG.md entries. | GitHub issue counter | — | live | 2026-12-06 |

## SEC · Security

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| SEC-01 | Security covers three things: who can change the live app, keeping data safe on the phone, and privacy of what families share. Designed against honest mistakes and random internet attacks (stolen passwords, bots, a hijacked build tool), not someone targeting a family, except that meet places and times are handled with care. | With no server, the deploy pipeline is the real way in; losing data is likelier than theft. | — | — | live | 2026-12-06 |
| SEC-02 | `SECURITY.md` holds a click-by-click checklist of the GitHub settings only CJ can change (SEC-05, SEC-06, SEC-12, SEC-13, TECH-12, TECH-13), ticked off as done, so later sessions know what's in place. | Settings are easy to forget; sessions read the repo. | `SECURITY.md` | — | live | 2026-12-06 |
| SEC-03 | The repo stays public. The site is public either way; the code holds no secrets (TECH-09). | Pages stays free; nothing to hide in the code. | — | — | live | 2026-12-06 |
| SEC-04 | No server, accounts, PIN or lock, or encrypting data on the phone (TECH-01, SYNC-02). Security works within the current design. | A lock adds a way to get locked out and protects little beyond the phone's own lock. | — | — | live | 2026-12-06 |
| SEC-05 | `main` is protected by a GitHub rule: changes only through a PR whose build and tests pass, no force-pushes, no deleting `main`, and no bypass for anyone, admin included (turn it off for a minute in an emergency). | Merging deploys to every phone; this makes "don't merge until CJ says so" enforced, for Claude sessions too. | repo ruleset | — | live | 2026-12-06 |
| SEC-06 | CJ's GitHub login uses two-factor with an authenticator app, recovery codes saved somewhere safe, and old tokens and apps removed. | The GitHub login is the key to the app on every phone. | CJ's GitHub account | — | to build | 2026-12-06 |
| SEC-07 | The deploy's GitHub Actions are pinned to exact commit fingerprints and the test library (Playwright) to an exact version (`tests/requirements.txt`), as is ESLint (`package-lock.json`, TECH-14); Dependabot opens one grouped PR a month per kind (actions, pip, npm) to update them, so packages that must move together (eslint and @eslint/js) land together (grouping decided while building). Dependabot's PRs need no CHANGELOG entry (REL-15), since they change nothing families see. Checkout doesn't keep the repo token around (decided while building). | A hijacked action or library could otherwise ship code on the next deploy. | `.github/workflows/pages.yml`, `.github/dependabot.yml`, `tests/requirements.txt`, `package-lock.json` | — | live | 2026-12-07 · #45 |
| SEC-08 | The page carries a Content Security Policy: nothing loads from or is sent to another site, and only the one script the app ships runs (by its hash, filled in by `build.py`; no inline handlers, no eval). Styles may be inline (the app has ~190 style attributes), images and fonts come from the page itself or inline data, forms never submit anywhere. A test fails if it's missing or loosened. Any future feature that needs a website opens it on purpose (and asks CJ). | Second line of defense if an escaping bug slips in. Doesn't guard against a bad deploy (SEC-05–07 do). | `app/index_src.html`, `build.py`, `tools/csp_hash.py` | `csp.py` | live | 2026-12-06 · #45 |
| SEC-09 | The app asks the browser once, silently, to keep its data (persistent storage). | Browsers can clear site data when space is low. | `main.js` | — | to build | 2026-12-06 |
| SEC-10 | The Sync screen has a line under Send: "Only send this to your own family's phones. It has Sam's swims and meet schedule." It names every swimmer on the phone (TEAM). | Sending is the one place a family hands its data to someone; meet times and places are the sensitive part (SEC-01). | `#sync` in main.html | — | to build | 2026-12-06 |
| SEC-11 | Backup file names keep the swimmer's name (`shark-chase-backup-Sam-….json`). | The name is inside the file anyway; families with two swimmers can tell backups apart. | `m-export` in main.js | — | live | 2026-12-06 |
| SEC-12 | Real names never reach the public repo: CJ keeps a private word list (names, school, club, town) as the `PRIVATE_WORDS` GitHub secret, and the check on every PR and every deploy fails if a word appears anywhere in the repo (any letter case, whole words, phrases even when wrapped over two lines, file names too), without printing the word; in CI it doesn't list the places either, since the log is public and a place would point at the word (run it locally to see them). With no list set it passes with a note. `tools/private_words.py`, run on CJ's computer, drafts the list from `private/` (its JSON, CSV and text files, meet links' sites and phone names included); CJ edits it. Anything another family sends CJ goes in `private/`, so the next run picks up their words. GitHub secret scanning and push protection are on. | TECH-09 relied on care; cloud sessions never see `private/`. Other families' data stays on their phones and only reaches the repo if they send it to CJ. | `tools/word_check.py`, `tools/private_words.py`, `.github/workflows/pages.yml`, repo secret | `words.py` | partly | 2026-12-07 · #45 |
| SEC-13 | GitHub private vulnerability reporting is on, and `SECURITY.md` says how to report a problem. | A public issue would tell everyone how to attack the app before it's fixed. Free. | repo settings, `SECURITY.md` | — | live | 2026-12-06 |
| SEC-14 | Claude sessions never add a connection to another site, an outside script or library, loosen the page rule (SEC-08) or widen the deploy's permissions without asking CJ first. | Keeps SEC-05–08 from being quietly undone by a "small fix". | CLAUDE.md | — | live | 2026-12-06 |

## VIEW · Swimmer and grown-up view

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| VIEW-03 | The view and the access level (SYNC-02) are separate settings: the view is what you see, access is what you can change. | A kid on swimmer view can still add their own times. | `DEV.view` and `DEV.access` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-07 | More says "Syncing works the same in either view: phones share everything, whichever view each one uses." and the Sync screen says "This device: Plain view. Views don't affect syncing." | Parents would otherwise wonder if a plain-view phone still gets the kid's swims. | `#m-view`, `#d-view` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-16 | The goal planner in grown-up view has no beast choice (the event keeps its own or the swimmer's beast, CHASE-14; Swimmers → Your beast is hidden too). The beast % stays as a plain "Beast mode within" 2–5% dropdown with the hint "On <name>'s device, beast mode starts this close to the goal." | Picking the beast is the kid's part of the goal; parents can still tune how close is close. | `parSheet()`, `#gbp-par` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-19 | The sample swimmer opens in swimmer view; the sample bar has "Try plain view" (and "Try arcade mode" to go back). | Just looking is when a parent decides if the app fits their family. | `#sb-view` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-21 | Grown-up view talks to the grown-up about the swimmer by name: "Nitro's goals", "3 new swims aren't on Nitro's phone". An exception to LOOK-06 for grown-up view only. | "Your best" reads oddly to a parent. | `poss()` in `parent.js` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-23 | The heat sheet icon also shows on setup's Plain choice and the header's switch. (The Settings View card that carried the heat-sheet joke is gone, MORE-09.) | Setup keeps the short wording (VIEW-04). | `.heat-ic` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-26 | "Joining from another phone?" needs Swimmer or Plain picked before loading the file or text. Restoring a backup doesn't ask; the phone keeps its view. Edit setup shows the question with the phone's view picked. | A backup restore is the same phone; joining is a new one. | `joinWho()`, `fill()` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-29 | In grown-up view the times chart labels the cut line "Default cut" when there's no goal and leaves it off when there is one (the goal line already has its label). The results screen's "Set next goals" shows after a new best or a cut. | — | `drawChart()`, `parResults()` | `parent_view.py` | live | 2026-12-06 · #35 |
| VIEW-42 | Each device is in Plain or Arcade: the same data, screens and buttons; arcade is the same app as a pixel game ("Does everything Plain does, but way more fun"). The switch is in the header (and the Sync screen), per device, never synced (TECH-08); Settings has no View card (MORE-09). | VIEW-L02. One app with two looks, not two apps. | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-51 | Plain uses the game words in chips and lines (BEAST MODE, POWER UP, GOAT!, "Beast mode 0.17 away"); both modes say the time to go with how far that is as a share of the goal time, in brackets: "0.51 to go (0.8%)" ("0.51 TO GO (0.8%)" in arcade, the % a little smaller), and "Made it" ("MADE IT"). The % has one decimal ("<0.1%" when it's tiny) and shows wherever "to go" does: Home's goal rows and lanes, the plain event page's goal line, and the line under a new PR. | Same words in both modes; a parent can read the kid's screen. CJ, 2026-12-14: "also include the percentage maybe in parentheses". Decided while building: an arcade row too full for it puts the time to go on its own line. | `pctTxt()` main.js, `renderParHome()`, `resNext()`, `parGoalCard()` (parent.js), `arcLane()` (arcade.js) | `parent_view.py`, `shark_goal.py` | live | 2026-12-14 · #96 |
| VIEW-44 | Devices set up before E: grown-up view opens in Plain, swimmer view opens in Arcade. | Each device keeps the spirit of its choice. | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-45 | Arcade Home: a pixel pool lane per event with its tag. Beast lanes flash their border, show speed lines and a flickering aura, and the beast lunges at a dodging shark; a powering-up lane has the swimmer stroking. All motion stops when the device asks for reduced motion. | Cheap stepped CSS, so it won't slow phones. | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-46 | Before beast mode the lane shows one pixel swimmer, its cap in the swimmer's chip color (TEAM-11). | Siblings look different for free. | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-47 | Two shark sprites: the normal shark, and the sweating shark once within a third of the beast % (about 1% at the default 3%). | The hunt (CHASE-08) at pixel size. | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-48 | After a swim: plain shows the time, NEW PR / POWER UP chips, the meter and the next step; arcade shows NEW RECORD!, the beast's POWER UP and a 10-block meter to beast mode, CONTINUE? Add another or Done. | — | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-49 | Arcade names: OPTIONS (Settings), LEVEL SELECT (Meets, a meet that needs a cut as the BOSS (MEETS-16), past meets CLEAR with a star per PR), LINK PHONES (Sync), PICK THE WINNERS (the review, as rounds with VS), PICK YOUR SHARK (the goal sheet, GOAL-38), HIGH SCORES (an event's swims). | — | — | — | live | 2026-12-10 · #83 · #85 |
| VIEW-50 | Pixel sprites for the shark, the sweating shark, the swimmer (two stroke frames), Grizzly, Honey, Orca, Turtle and the GOAT, drawn as small SVGs with crisp edges. | — | — | — | live | 2026-12-10 · #83 · #85 |

## TEAM · Several swimmers

| ID | Decision | Why | Where | Test | Status | Since |
|---|---|---|---|---|---|---|
| TEAM-01 | One phone can hold more than one swimmer: a family's swimmers or a coach's team. Still no server and no accounts (TECH-01); phones still sync by file (TECH-07). | Siblings and coaches asked for it; the rules that keep it free and private stay. | `app/team.js` | `team.py` | live | 2026-12-07 · #48 |
| TEAM-02 | One swimmer at a time: each swimmer has their own profile, races, goals, favorites, own cut sets and default shark, and every screen shows the swimmer who is open. Only meets are shared (MEETS-07). | Every screen keeps working as it does today; kids want their own screen. | `switchTo()`, `sharkchase.others` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-17 | The Swimmers tab is on every phone. It lists the swimmers (tap one to switch), "+ Add a swimmer", Remove (2 or more), Compare in grown-up view (TEAM-07), then the open swimmer's details ("Edit Sam's details" opens setup for them, the team name) and the Shark times table. With one swimmer it shows that swimmer, their details and cuts, and invites adding a brother, sister or teammate. "+ Add a swimmer" also stays on the Sync screen. | One place for everyone on the phone, the same for one swimmer or many. | `renderTeam()`, `#v-team`, `#tm-me` | `nav_tabs.py`, `team.py` | live | 2026-12-07 · #51 |
| TEAM-04 | Everyone on the phone is the team. The team can have an optional name, set in More; without one the screen is called "Team". Groups inside a team wait (TEAM-L01). | One list covers families and most coaches. | `#m-team`, `sharkchase.team` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-09 | In swimmer view, Team shows only the switcher (names and "+ Add a swimmer"); comparing swimmers is grown-up view only. | Each kid chases their own shark; comparing is a grown-up tool. | `renderTeam()` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-10 | The chase screens are the same on every phone, a coach's included. A coach who wants plain stats uses grown-up view (VIEW-01). | A coach showing a kid their Orca is part of the fun. | — | — | live | 2026-12-06 · #1 |
| TEAM-11 | Swimmers show as colored initial circles, colors given out in order as swimmers are added. | Plain enough for grown-up view; two Grizzly kids would look alike as beasts. | `TCOL`, `tav()` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-12 | "Remove from this phone" removes a swimmer from this phone only and never travels as a deletion. Later files skip that swimmer, and the summary says "Skipped Alex (removed from this phone) · Add back". | A coach dropping a kid who left must never wipe that family's data. | `removeSwimmer()`, `team.removed` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-13 | A note: "Shark Chase is made for one swimmer or a family. It works for a team too, but phones share by passing files, so a big team means a lot of sending." It shows in grown-up setup always (SETUP-09) and on the Team screen once there are 6 or more swimmers. | Honest about where file sharing gets heavy, without nagging small families. | `#tm-note`, `#su-note` | `setup_team.py` | live | 2026-12-06 · #44 |
| TEAM-14 | Things a phone remembers per swimmer, like which GOATs it has celebrated (`sharkchase.goats`) and which new bests it has shown, are kept per swimmer. Phones set up before this ship keep their swimmer as the first one, with nothing visible changing; two older phones holding the same swimmer are matched by name and birth month on their first sync, asking only when that's unclear. CJ confirmed 2026-12-07. | Sam's GOAT shouldn't use up Alex's celebration; nobody re-enters anything. | `teamFix()`, `renameSid()`, `switchTo()` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-15 | Adding and removing swimmers is for phones set to Everything (SYNC-02); other phones can switch between swimmers. A new swimmer opens on their Home with "No races yet". CJ confirmed 2026-12-07. | Who is on the phone is a bigger change than a race. | `renderTeam()` | `team.py` | live | 2026-12-06 · #1 |
| TEAM-16 | Details of the grown-up comparisons: "Closest goal" is the swimmer's picked goal with the least % to go; a swimmer with no goal picked shows their closest default cut greyed with "no goal yet". "Fastest" shows only for one event (All events has no single time to order by). Swimmers who haven't swum the event in the last year are counted under the table. Tapping a row opens that swimmer: their event page, or their Home from All events. On a phone the table drops the initial circles. | Keeps every row useful and gets from a stat to the swimmer in one tap. | `renderTeamCmp()` | `team_compare.py` | live | 2026-12-06 · #44 |
| TEAM-21 | Several swimmers stay: the chip switches, Settings › Swimmers adds and removes. Team comparisons are parked (TEAM-L02). | Families need switching; comparisons were for coaches. | — | — | live | 2026-12-10 · #83 · #85 |
| TEAM-22 | The swimmer chip ("Sam ▾") and its switch menu show in the header only with 2 or more swimmers on the device. The menu lists each swimmer (the open one with its age group and boys/girls, ✓ on it; tap another to switch, staying on the same screen), then "All swimmers ›" (Swimmers), "+ Add a swimmer" (Full access only) and, on a computer, "This device · <name> ›". With one swimmer the header is the title, the view button, Sync and ⚙; Swimmers (to see details or add a swimmer) is under Settings (NAV-09), and the device's name is on the Sync screen. | CJ: the chip only earns its space when there's someone to switch to. | `#ab-team`, `#ab-menu`, `abMenu()`, `teamUI()` | `team.py`, `nav_tabs.py` | live | 2026-12-10 · #89 |

## Later

Ideas for later, parked and ruled-out ideas live in [BACKLOG.md](BACKLOG.md) (`<AREA>-Lnn` IDs). The old
LATER-02 to LATER-10 were renumbered there on 2026-12-08 (its Renumbered table).

## Open questions

Questions still to settle. Q-01 and Q-03–Q-08 (found in the code) were kept as built on 2026-12-05.

| ID | Question | Raised |
|---|---|---|

## Replaced

| ID | Old decision | Replaced by | When |
|---|---|---|---|
| MORE-08 | Settings: Arcade mode, Swimmers, This device (name, access), Event order (HOME-30), Back up and restore, Shark times table, How it works (HOW TO PLAY in arcade) and Play the intro (ONB-25), What's new, Edit setup, About. Arcade calls it OPTIONS. | MORE-09 | 2026-12-14 |
| ONB-23 | No walkthrough. Arcade gets one HOW TO PLAY screen after setup (the shark is your goal time, every PR powers you up, within 3% is beast mode, beat it and you're the GOAT; PICK YOUR BEAST; PRESS START). Plain gets the Get going card (HOME-33). Settings › How it works opens that one screen. | ONB-26 | 2026-12-14 |
| ONB-24 | Setup goes straight to Home (no "You're all set" screen). Settings › How it works opens HOW TO PLAY in either view, in that view's look, and Done returns to Settings; there is no "Replay the intro". | ONB-25 | 2026-12-14 |
| VIEW-43 | Plain uses the game words in chips and lines (BEAST MODE, POWER UP, GOAT!, "Beast mode 0.17 away"); both modes say "0.51 to go" ("0.51 TO GO" in arcade) and "Made it" ("MADE IT"). | VIEW-51 | 2026-12-14 |
| MEETS-08 | The printable page of every event, best time, shark and boxes to write times at the next meets is the **goal card** ("Meet sheet" is a real thing at meets: the heats and lanes). It's a blue card with a page drawing and a yellow "Print goal card"; the printout is titled "<name>'s goal card". With no meets, or meets but no races yet, it shows as a dashed placeholder without Print that says what the card is and that it'll be ready once a meet (or races) are added. | MEETS-17 | 2026-12-14 |
| MEETS-13 | The printable goal card (MEETS-08) stays on Meets as "Print goal card", plain style. | MEETS-18 | 2026-12-14 |
| GOAL-09 | The event page panel is titled "Your 100 Free goal" and shows a shark ladder: the next 2–3 faster cuts above your best, the shark (highlighted, wherever it is), your best, the beaten cuts folded into one rung ("✓ 3 caught · show") and "Show all cuts". Beaten cuts stay ticked (GOAL-05). No separate Sectionals/States line. On view-only phones the ladder shows but can't be tapped (decided while building). Replaces the Big goal panel with "Dream bigger ›" under the ladder (GOAL-17). | GOAL-31 | 2026-12-14 |
| GOAL-32 | One goal per event: its shark (a standard, your own cuts or your own time), a goal meet or date, the beast, the beast % and an optional dream (GOAL-17). A goal needs a goal meet or a date. The goal sheet ("Make NY Sectionals (58.50) Alex's 100 Free goal?") holds the ladder of cuts to pick from (+ Your own time or cuts, the dream rung, the cuts faster than the PR, You · PR, made cuts folded) and "Goal meet or date": the upcoming meets this swimmer swims the event at (or with no events set), a cut meet marked "· cut", and Pick a date. Save waits for one. Picking a meet that needs a cut adds "NY Sectionals needs a cut to get in: 58.50 by League Champs (Jan 30)."; a goal slower than that cut switches to the cut: "NY Sectionals needs 58.50 to get in, so that's the goal." A faster time can still be picked. Arcade titles the sheet PICK YOUR SHARK with a PICK YOUR BEAST row. No focus chips, "How hard?" or Dream bigger (parked, GOAL-L04); a focus saved before stays on the goal, unseen. Goals saved before with no date keep working (GOAL-36). | GOAL-38 | 2026-12-14 |
| GOAL-37 | Season goals: one goal meet or date for every event picked, starting on the first meet that needs a cut, is 2 weeks or more away and whose cut deadline hasn't passed, else the championship meet, else none (needed before Save all); no "No date". An event the swimmer doesn't swim at that meet (MEETS-15) gets its date only, with no cut. The meets and 8 or 12 weeks are the other chips. A goal slower than the meet's cut becomes the cut (GOAL-38). Every goal, its shark, time left to cut and days left; caught goals show as GOAT. | GOAL-39 | 2026-12-14 |
| GOAL-12 | A default shark gets a "default" tag and "USA B is your starting 100 Fly shark. Ready for a faster one? USA BB is 3.1s away." with a Pick your shark button. A picked shark shows its date ("by Champs · 40 days"), a goal progress bar from the best on the day it was picked, and "Back to the default (USA B 1:04.99)" (no "Remove goal"). | GOAL-36 | 2026-12-14 |
| GOAL-18 | The Goals view is "Your goals": every goal with its shark, time left to cut and days left (or no date). "Set your season goals" puts every event on one screen with the closest faster cut, one goal date defaulting to a championship meet from the schedule plus a "No date" chip, and Save all. Caught goals show as GOAT, not "Goal hit!". | GOAL-39 | 2026-12-14 |
| GOAL-23 | The goal screen is the ladder: "+ Your own time or cuts" on top, the dream as a dashed rung that can't be picked, the cuts faster than the best, "You · best", made cuts ticked below; tap a rung, then Save goal. Arcade is PICK YOUR SHARK with a PICK YOUR BEAST row. No focus chips, "How hard?" or Dream bigger (parked, GOAL-L04). | GOAL-38 | 2026-12-14 |
| GOAL-25 | One goal per event: its shark (a standard, your own cuts or your own time), an optional goal date, the beast, the beast % and an optional dream (GOAL-17). There are no focus chips and no "How hard?"; a focus saved before stays on the goal, unseen. | GOAL-38 | 2026-12-14 |
| GOAL-29 | The road to a goal sits in the event page's goal panel, under a Ladder \| Road switch ("Ladder" \| "Road · 4 meets"; arcade "LADDER" \| "ROAD MAP"). An event gets the switch when it has a road: a picked goal dated today or later, a PR slower than it, and a meet by then; other events show only the ladder. The panel opens on Road, and each device remembers the last pick (`DEV.gview`, never synced). The Ladder side ends with one line for the next meet ("Next up Holiday Invite · Dec 16 · Aim for 1:02.77"), which opens Road. A picked goal with no road yet gets one line under the ladder saying how to get one ("Give this goal a date on one of your meets to see the road…", or "Add your meets before the goal date…"). The road: "Road to NY Sectionals" ("Road to your goal" for your own time), then one step per meet from today to the goal date, latest on top: even steps from the PR to the shark as "Aim for" times, the first tagged Next up; the goal date's meet is the shark rung, tagged Last chance (when the cut's meet is on the list) or Goal date; a goal date that isn't a meet gets one more row on top. The PR at the bottom. When the shark is the Sectionals or state cut and that meet is on the list after the goal date, it sits on top, locked: "Make the cut by League Champs to swim here". Steps are worked out from the PR each time (never saved or synced), so they move after every meet; every meet the swimmer is ticked for counts. An old `#road/<event>` link opens the event page on Road. | GOAL-31 | 2026-12-14 |
| GOAL-30 | Arcade's road is a game: each meet is LEVEL 1, 2, 3 (from the next meet) with a TARGET, LEVEL 1 blinking ▶ NEXT; the meet the big goal is for (Sectionals or States) is the BOSS FIGHT on top, with the big pixel shark, locked ("LOCKED · BEAT THE MINI BOSS TO GET IN"); the goal-date meet is the MINI BOSS, a smaller shark, "MAKE THE CUT" and the time to BEAT, with a 10-block SHARK HP bar for the seconds still to cut since the goal was set (full when the goal has no start time, at least one block until it's caught); START · YOU with the swimmer sprite at the bottom. With no Sectionals or States meet on the list, the goal-date meet is the BOSS FIGHT itself (big shark). The Ladder side's line names the meet the same way (LEVEL 1, or MINI BOSS / BOSS FIGHT when the next meet is the goal meet). Plain keeps the words of GOAL-29. | GOAL-33 | 2026-12-14 |
| GOAL-27 | The road to a goal (`#road/<event>`): an event with a picked goal dated today or later, a PR slower than it, and a meet by then gets a road, opened from "See the road ›" under the ladder (arcade: "Road map ▶"). "Road to NY Sectionals" ("Road to your goal" for your own time), then one step per meet from today to the goal date, latest on top: even steps from the PR to the shark as "Aim for" times, the first tagged Next up; the goal date's meet is the shark rung, tagged Last chance (when the cut's meet is on the list) or Goal date; a goal date that isn't a meet gets one more row on top. The PR at the bottom. When the shark is the Sectionals or state cut and that meet is on the list after the goal date, it sits on top, locked: "Make the cut by League Champs to swim here". ‹ › switch between events with a road. Steps are worked out from the PR each time (never saved or synced), so they move after every meet; every meet the swimmer is ticked for counts. The same screen in both modes. | GOAL-31 | 2026-12-11 · #92 |
| TEAM-20 | The chip with the swimmer's initial circle and name ("Sam ▾") sits after the SHARK CHASE title (in the top bar on a computer, DESK-04) on every device, one swimmer or many; the plain "Sam · 13-14" line after ⚙ is gone. Tapping it opens a short menu: each swimmer (the open one first in the list order, with its age group and boys/girls under the name (just boys/girls while the birth month is only guessed, ADD-08); with 2 or more, ✓ on the open one, tap another to switch, staying on the same screen), then "Swimmer details ›" with one swimmer or "All swimmers ›" with more (the Swimmers tab), then "+ Add a swimmer" (opens Swimmers' Add a swimmer form; Full access devices only). | TEAM-22 | 2026-12-10 |
| GOAL-08 | A bridge line, worded the same every time, ties the two words together at the top of the event page's goal panel, the Goals view and season goals: "Your goal is the 100 Free shark. Catch it and you're the GOAT." (event page, LOOK-09) / "Your goal is the shark. Catch it and you're the GOAT." (lists). | GOAL-24 | 2026-12-10 · #85 |
| GOAL-17 | One dream per event, saved and synced, shows as a dashed rung at the top of the ladder: "Dream · 49.50 · around Feb 2029". It is never the shark: the lane, beast mode and GOAT ignore it. "Dream bigger ›" sets or changes it with the dream mapper; making a step your goal goes through the GOAL-10 sheet, which says what it replaces. | GOAL-26 | 2026-12-10 · #87 |
| LOOK-05 | Backgrounds: Grizzly orange, Honey gold honeycomb, Orca blue, Turtle teal, Shark teal underwater, GOAT the Sea Stack (GOAT-01). | LOOK-27 | 2026-12-10 · #87 |
| LOOK-11 | Disclaimer lines kids see next to tips use the app's voice ("Your coach knows your stroke best"); the full note is plain and written for parents. | MORE-04 | 2026-12-10 · #87 |
| LOOK-03 | Art for the launch, beasts, shark and GOAT: cartoon but cool and intense. Thick dark outlines, flat colors with cel shading and hatching, halftone dots, sunburst rays. | LOOK-27 | 2026-12-10 · #87 |
| LOOK-04 | The shark has black eyes with slanted brows, and the launch and the Shark page match. | LOOK-27 | 2026-12-10 · #87 |
| LOOK-14 | Grizzly's and Honey's fur runs from the torso into the legs as one piece, outlined only down the sides and inner thighs, so it never reads as shorts. | LOOK-27 | 2026-12-10 · #87 |
| LOOK-15 | In the chase lanes Honey wears her silver back stripe as a crown, not a swim cap. Still lanes (reduced motion) keep the beast visible. | LOOK-27 | 2026-12-10 · #87 |
| LOOK-16 | Beast cards, beast pages and results art show the beasts swimming: Grizzly freestyle, Honey butterfly, Orca backstroke, Turtle head-on underwater. They wear only a swim cap (no goggles, no clothes). Beast mode shows as a soft glow hugging the beast with three wispy lines of light floating off it (drawn lines, not a live filter; Grizzly and Honey keep a dark edge under each line; none in the water below an above-water beast), focus lines and glowing locked-in eyes (Honey keeps her lightning). | LOOK-27 | 2026-12-10 · #87 |
| LOOK-20 | Beast and shark pages put their fun fact in a box with a lightbulb and "Did you know?". They end with the Choose / Make it your beast button: no link or card to the next beast ("See Orca ›", "Longer races? Meet Orca."). | LOOK-27 | 2026-12-10 · #87 |
| GOAT-01 | The GOAT is "Sea Stack": proud on a rock pillar in the sea under a purple sunburst and fireworks, with goggles and a gold medal, the beaten shark's fin below, and its own falling confetti. | LOOK-27 | 2026-12-10 · #87 |
| REL-07 | The What's new card on Home: a small beast face, "New in Version N", 1–3 short lines, "See all ›" (opens the list in More) and × to close. | REL-22 | 2026-12-10 · #87 |
| REL-11 | A big update opens one comic page over Home, once, on the first open after the update: sunburst background, a beast holding a "NEW!" sticker, a title with flair, 2–4 lines, an optional picture. It replaces the Home card for that version. The same art every time. | REL-22 | 2026-12-10 · #87 |
| REL-12 | On the big page, "Try it" opens the screen the notes name and a small "Later" closes. With no screen named, the button says "Let's go" and just closes. | REL-22 | 2026-12-10 · #87 |
| HOME-15 | For 2 days after a scheduled meet with no times yet, a "How did <meet> go?" panel with "Add my <meet> times" takes the hero's place, then the hero comes back. It goes as soon as times from that meet are in. "Not this one" is remembered per meet. | HOME-35 | 2026-12-10 · #87 |
| HOME-28 | Home shows one notice at a time, most important first: What's new (REL-07), backup, things to check, birthday. New GOATs and the meet prompt live in the hero (HOME-15, HOME-16); the sync reminder is a strip of its own above everything (SYNC-24). | HOME-35 | 2026-12-10 · #87 |
| REL-20 | The What's new card is the first Home notice, before backup, things to check and birthday (HOME-28). New GOATs and the meet prompt no longer compete with it: they're in the hero. | HOME-35 | 2026-12-10 · #87 |
| ADD-04 | Adding ends on a results screen: new bests, sharks caught (→ See the GOAT), beast mode, and the season's total drop. One-race mode batches everything added until "Done adding". Every new best gets a confetti burst. | VIEW-48 | 2026-12-10 · #87 |
| DESK-03 | Home cards go 3+ across. The event page has two columns and shows the lane and the times chart together; All swims sits in the left column under the chart (on a phone it stays last). | DESK-06 | 2026-12-10 · #87 |
| GOAL-11 | One goal per event: its shark (a standard, your own cuts or your own time), an optional goal date, an optional focus, the beast, the beast % and an optional dream (GOAL-17). With no date there is no countdown and no "How hard?". | GOAL-38 | 2026-12-10 · #87 |
| LAUNCH-01 | Comic pool scene: a fin approaches head-on down lane 4, then the shark's head rises. Tagline "Set your goal. Catch the shark." | LAUNCH-05 | 2026-12-10 · #86 |
| LAUNCH-02 | The title, Get started and "Free. No account." fade in together as the head rises (7.6s). | LAUNCH-05 | 2026-12-10 · #86 |
| LAUNCH-03 | Get started is a yellow pill with a shadow and no outline; the small text sits on a white pill. | LAUNCH-05 | 2026-12-10 · #86 |
| LAUNCH-04 | The walkthrough opens underneath the fading launch screen, so setup never flashes through. | LAUNCH-05 | 2026-12-10 · #86 |
| VIEW-18 | The launch and walkthrough are the same for someone setting up as a grown-up. | LAUNCH-05 | 2026-12-10 · #86 |
| ONB-06 | More → "Replay the intro" replays the launch and walkthrough without erasing anything. | ONB-26 | 2026-12-10 · #86 |
| ONB-12 | After Get started: a three-page swipeable walkthrough, "How it works · 1 of 3" to "3 of 3": Set and track goals, Chase the shark, Pick your beast; then setup. The Meet the shark, The chase, GOAT and What you do pages are gone. | ONB-26 | 2026-12-10 · #86 |
| ONB-17 | Settings has a "How it works" panel: a "How it works" button opens the three pages straight away (no launch screen) and Done comes back to Settings; "▶ Replay the intro" sits beside it (ONB-06). Nothing is erased. | ONB-25 | 2026-12-10 · #86 |
| ONB-18 | Page 1 "Set and track goals": "Shark Chase keeps your swim times and your goals in one place. Every goal is a shark. You chase it.", the shark card (The shark · Your goal · it swims your goal time and never slows down · "Meet the shark ›", ONB-21), then two groups: **Set it up** · What you do (1 Add your times, 2 Set your goals, 3 Add your meets) and **The shark chase** · What happens (Chase the shark: "Every swim shows how far behind it you are. Get close and you lock in: you go into beast mode."; Catch it), the last two marked with the shark's and the GOAT's faces instead of numbers. | ONB-26 | 2026-12-10 · #86 |
| ONB-19 | Page 2 "Meet Maya" (kicker "How it works · 2 of 3 · Chase the shark"): "She's a 13-year-old swimmer. Her goal in the 50 Free is 28.19. That's her shark. Follow her season, one meet at a time, to see how Shark Chase works." A row of her five meets (Sep 30.40, Oct 29.30, Dec 28.95, Jan 28.40, Feb 28.10) drives it: seen meets outlined gold, the current one filled, tap any meet or the big "Maya's next meet ›" button (last meet: "Watch it again ↺"). Each meet has a comic picture (Maya calm, powering up "She PR'd: 29.30", the Hulk-style change into Honey when she locks in and goes into beast mode, the sweating shark with Honey's shadow behind it, the GOAT scene), a heading, a line about her, and the real chase lane under the words. Lanes have a light border and glow; the GOAT lane is purple with a gold edge like the app's. On a computer the words, meets and lane sit left of the picture; on a phone: title, picture, meets, words, lane. Grown-up view reads the same (it's Maya's story). The change keeps its shake, flash, GRRR… RIIIP! RAAAH! and "↻ Again", none with reduced motion. Meet 1 ends "Also, yes, the shark is pooping in the pool. Gross." | ONB-26 | 2026-12-10 · #86 |
| ONB-20 | Next names the next page ("Chase the shark ›", "Meet the beasts ›", "Set up your swimmer ›" on a computer; "Chase ›", "Meet the beasts ›", "Set up ›" on a phone). The first time (no swimmer set up yet), Meet the beasts is dimmed and disabled, not hidden, until all five of Maya's meets have been seen, with a line under her button: "See all five of Maya's meets to meet the beasts."; the dots, swipes and arrow keys stop at page 2 too. When a swimmer is already set up nothing is locked and the last one says "Done ›". Back shows on computers. Skip hides on the last page. | ONB-26 | 2026-12-10 · #86 |
| ONB-21 | "Meet the shark ›" on page 1's shark card opens the shark's full page over the walkthrough: Your goal · The Shark, stats (Hunger 5, Patience 5, Mercy 0, Unc 5), Pick it for each event, How the chase works, the fun fact, and "‹ Back". No card to another page at the bottom. | ONB-26 | 2026-12-10 · #86 |
| ONB-22 | Page 3 "Pick your beast": "Which beast are you going to unleash? Pick yours here to get started. You can choose a different beast for each event when you set your goals." (grown-up view: "Every swimmer picks a beast to unleash to get started. They can choose a different beast for each event when they set their goals.") A card for each of the four beasts: tapping a card makes it your beast (gold border, "✓ Your beast"; tap again to unpick; CHASE-14), and the line under the cards starts "Tap a beast to make it yours." "Meet it ›" opens that beast's full page over the walkthrough (BEAST MODE tag) with "‹ All beasts" and a "Make <beast> your beast" button; no hand-off card to the next beast. On a replay the pick saves to the open swimmer; in grown-up view a card only opens its page. | ONB-26 | 2026-12-10 · #86 |
| LOOK-21 | The walkthrough's swimmer is Maya, a made-up girl with medium-brown skin, in a purple cap with goggles up, a navy suit and a ponytail, drawn in the beasts' comic style, in three stages: calm (blue rays), powering up (gold rays, glowing eyes, sweat) and half-changed (black fur, silver mantle, Honey's ears and claws bursting out). The change ends on Honey's standing art. | ONB-26 | 2026-12-10 · #86 |
| SETUP-05 | Solid blue header (no pool texture or rope). On a computer the form is a card with "1 · The swimmer" (two-column fields) and "2 · The shark", plus a side column: How it works, Just looking? (sample), Already use Shark Chase?, privacy note. On a phone, sample and already-use sit above the form, How it works and privacy below. | SETUP-12 | 2026-12-10 · #86 |
| SETUP-08 | Setup asks for name, birth month and year (two dropdowns), boys or girls, high school state, the default goal (SETUP-06), and "Who uses this phone?" (VIEW-04). It doesn't pick a beast (the walkthrough and Swimmers do, CHASE-14) or a beast % (per event, CHASE-03). | SETUP-11 | 2026-12-10 · #86 |
| SETUP-09 | Grown-up setup asks "Who's swimming?" with the hint "Add your swimmer. Have more than one, or coach a team? Add everyone now, or later from Team. You'll switch between them with a tap." A card per swimmer (name, birth month and year, boys or girls) with Remove, "+ Add another swimmer", then "For everyone": high school state and default goal ("Every swimmer starts here; change it per swimmer anytime."). The TEAM-13 note sits above the button, ending "Coaching a big team? After setup, paste your team's results in Add times and we'll add each swimmer for you." (ADD-07). The button reads "Start", or "Start with 3 swimmers". Swimmer-view setup is unchanged (one swimmer). There is no separate Coach choice: grown-up covers parents and coaches. | SETUP-12 | 2026-12-10 · #86 |
| SETUP-10 | "Who uses this device?" is the first question in setup ("1 · This device", with the device's name, SYNC-21), then the swimmer, then the shark ("3 · For everyone" in grown-up setup). Extra swimmer cards show only on a new phone; Edit setup edits the open swimmer. The ready screen uses plain words in grown-up view and, with several swimmers, names everyone with their age group. | SETUP-11 | 2026-12-10 · #86 |
| VIEW-04 | Setup (and "Joining from another phone?", SETUP-04) asks "Who uses this device?": Swimmer ("The full Shark Chase: chase the shark, beast mode, GOATs.") or Plain ("The same app, plainer: goals, meets and results, without the game."), then "You can do everything in either view and switch anytime at the top of the app." (VIEW-37) Both suggest Everything access. Nothing is pre-selected, on phones or computers. | SETUP-11 | 2026-12-10 · #86 |
| GOAL-19 | Under the focus chips in the goal sheet (GOAL-10): "Ideas to try. Your coach knows your stroke best." | GOAL-31 | 2026-12-10 · #85 |
| GOAL-20 | Under a Dream bigger result (GOAL-17; only when a path is shown): "A rough guess from your past times, not a promise. Every swimmer grows at their own pace." | GOAL-31 | 2026-12-10 · #85 |
| MEETS-11 | On a computer, Results with All events is a card per meet, three across, newest first reading left to right; a short card leaves a gap under it rather than reordering. Phones keep the list under meet headings. | MEETS-14 | 2026-12-10 · #85 |
| CHASE-08 | Already in beast mode → the hunt: within the beast % the shark glances back, within a third of it the shark sweats, within a sixth it panics with the beast's shadow behind it (GULP!). | VIEW-47 | 2026-12-10 · #85 |
| CHASE-09 | Beating the shark shows the GOAT screen, not a beast hero. When a results screen has several stages, it shows the strongest: unlocked, then hunt, then powering up (CHASE-12). | GOAT-09 | 2026-12-10 · #85 |
| CHASE-12 | New bests that don't catch the shark still celebrate with the event's own beast. Still more than the beast % behind → powering up: the beast, calm and locked in, inside a gold charge ring with its first wisps of light; "Your <beast> is powering up!", a meter "<event> · powering up to beast mode", and a "<beast> powering up" tag. Crossing into the beast % → beast mode unlocked. | VIEW-48 | 2026-12-10 · #85 |
| NAV-07 | Tabs: Home, Goals, Add times, Meets, Swimmers, the same whether the phone has one swimmer or thirty. The Add tab reads "Add times" (with its plus) and the screen it opens is titled "Add times"; on a computer the yellow button reads "+ Add times". Results lives inside Meets ("Coming up \ | NAV-09 | 2026-12-10 · #85 |
| HOME-03 | A card per event: best time, a small lane, the gap to the shark, the shark's time, the latest swim, and the goal bar if there's a goal. | VIEW-45 | 2026-12-10 · #85 |
| HOME-12 | Home opens on the Shark chase view (all lanes). It is the first of three view buttons: Shark chase, Cards, Strengths. The choice isn't saved. | HOME-29 | 2026-12-10 · #85 |
| HOME-13 | No greeting line or stat pills ("11 events", "62 swims", …) at the top of Home; the hero (HOME-22) does that job. | HOME-29 | 2026-12-10 · #85 |
| HOME-16 | New GOATs and new bests are slides in the hero, first, in the same 5-second cadence: one slide for new GOATs ("New GOAT!", or "Rare air." for two or more; "See the GOAT ›" opens the celebration, then the slide goes), then one per event with a new best in the last 7 days, newest first ("See your swim ›"). Gold edge, rays, a tilted sticker, star dots. The regular GOAT and "last meet" messages skip what an alert already says (decided while building). | HOME-29 | 2026-12-10 · #85 |
| HOME-17 | The hero minimizes (˄) to a one-line bar that keeps showing the message and opens it again; remembered per phone. While a new GOAT is unopened or a new best hasn't been shown, the bar turns gold with "See it ›" and opens the hero on that slide. | HOME-29 | 2026-12-10 · #85 |
| HOME-19 | Favorite events: a star on each catch card and on the event page. Favorites sync with the swimmer's profile (the whole profile syncs newest-wins). | HOME-34 | 2026-12-10 · #85 |
| HOME-20 | An All / ★ Favorites switch above the catches, per phone, starting on All, filters the catches, the shark chase lanes and Cards, with "Showing your N favorites. Show all events". Strengths always shows every event. | HOME-34 | 2026-12-10 · #85 |
| HOME-22 | Home starts with a hero: a full-width band (a rounded card on a computer) with the beast, shark or GOAT art and one motivating message at a time, changing every 5 seconds; a tap shows the next. Messages: GOAT events, the events where the shark is sweating, by name ("The shark is sweating in your 100 Free"; CHASE nerves level 2+, closest first; 3 or more show a count and list them), else the beast-mode events by name, last meet's biggest drop, the season's drop, days to the next meet, "Keep it up, <name>". Home opens on the first slide. With reduced motion it doesn't change on its own (decided while building). | HOME-29 | 2026-12-10 · #85 |
| HOME-23 | "Your next catches": a swipeable card per event swum in the last year whose shark isn't caught, closest by % first ("Chasing the 100 Free shark · USA BB 53.79", time to catch it, the next meet, then the goal date and progress bar with a gear, or "Pick your shark" for a default shark), then a card for each GOAT event, whether its shark was the default or picked (decided while building): "You caught the 50 Fly shark. Pick your next one." with Pick your next shark. Stars and buttons hide on view-only phones. | HOME-29 | 2026-12-10 · #85 |
| HOME-26 | Shark cards with a new best this season get a "Powering up" badge and "Xs more for <beast> mode"; beast cards add "It's sweating." or "You're on its tail." | HOME-32 | 2026-12-10 · #85 |
| HOME-27 | The hero's "This season" and "Keep it up" slides show the swimmer's own beast: the beast of most of their events (CHASE-14), ties in the order Grizzly, Honey, Orca, Turtle; not always Grizzly. | HOME-29 | 2026-12-10 · #85 |
| STR-01 | Strengths opens on a scouting report card (dark, like the beast page). Today's panels (closest, strokes, most improved, USA levels, Sectionals, recent bests) fold under "All the numbers", closed at first and kept open across redraws while the app is open. | TECH-17 | 2026-12-10 · #85 |
| STR-02 | The report names one profile from the last 12 months of swims and goals, the first that fits in this order: The Rookie (under 10 swims), Apex (2+ GOATs), The Climber (a drop of 5%+ in an event), Hot Streak (new bests at the last 2+ meets in a row, within 90 days), Big-Meet Swimmer (3+ of the year's bests at championship meets, at least half of them), The Specialist (best stroke 8+ points closer than the next), The All-Rounder (4+ strokes within 5%), The Engine (200s and up closer than 50s/100s, two closest of each), else The Rocket. Each has a tagline (Apex: "Two sharks beaten. Top of the food chain now."). The headline talks to the swimmer (LOOK-06): "You're an apex freestyle sprinter on a big climb." | TECH-17 | 2026-12-10 · #85 |
| STR-03 | Five stat bars, 0–5 pips like the beast page: Sprint speed and Endurance (two closest 50s/100s or 200s+: ahead 5, within 2% 4, 5% 3, 10% 2, else 1), Momentum (biggest drop: 10%+ 5, 5% 4, 2% 3, any 2), Range (strokes within 5% of their shark), Hot streak (new bests in 90 days: 8+ 5, 5 4, 3 3, 2 2, 1 1). Each has a short note ("2 GOATs", "30.94s faster"). | TECH-17 | 2026-12-10 · #85 |
| STR-04 | Report lines, each only when there's data: Superpower (GOAT events, else the best stroke), Secret weapon (closest event in another stroke), Biggest climb, Next frontier (the stroke farthest from its shark), Shark to hunt (closest shark not beaten, with its beast-mode line). Lines about one event open that event. | TECH-17 | 2026-12-10 · #85 |
| STR-05 | The card ends with the beast the profile swims like: sprinters Grizzly (freestyle) or Honey (other strokes), distance Orca, or Turtle when their closest event is 400 or longer. It describes; it never changes the swimmer's beast (CHASE-14). | TECH-17 | 2026-12-10 · #85 |
| GOAT-02 | GOAT lanes in the shark chase are purple with a gold edge, a "GOAT!" sticker, a gold halo, speed lines and a confetti burst in the same six colors. | VIEW-45 | 2026-12-10 · #85 |
| GOAT-04 | "See the GOAT" opens a celebration page (not the stats page) where the GOAT leaps over its rock. | GOAT-09 | 2026-12-10 · #85 |
| GOAT-05 | One new GOAT: "You're the GOAT!", the time, a motivating line, and the next shark (closest faster cut) with "Chase the next shark", which opens that event's "Make … your goal?" sheet with it picked (GOAL-10). | GOAT-09 | 2026-12-10 · #85 |
| GOAT-06 | Two or more: "Rare air", an "N new GOATs!" sticker and a swipeable card per GOAT. On a computer it goes full screen: art on the left, every card side by side on the right, no swiping. | GOAT-09 | 2026-12-10 · #85 |
| GOAT-07 | Goal buttons hide on view-only phones. All the motion stops for reduced motion. | GOAT-09 | 2026-12-10 · #85 |
| GOAT-08 | A new GOAT shows as a hero slide on Home (HOME-16) once per beaten shark on each phone, until opened; beating a faster shark later counts again. | GOAT-09 | 2026-12-10 · #85 |
| SYNC-24 | On a phone or tablet the app bar has no Sync button: Sync is in Settings (SYNC-25) and the view menu (SYNC-26), and the orange dot that says a device is behind sits on ⚙. On a computer Sync stays in the top bar, with its dot (SYNC-28). Home has a sync strip, full width under the app bar (a rounded bar on a computer), in both views, until it's done (no Later): "Mom's phone is missing 3 swims · Send ›" (asks how, SYNC-31; never on View only devices), else, for a device that has sent files here before but nothing for 7 days, "Nothing from Mom's phone in 9 days · Get ›" (asks how, SYNC-31). A device silent for 60 days is taken as gone: no strip or dot for it (decided while building). Send from the strip ticks the devices it names; Send changes in Settings ticks every device that's behind. The strip isn't one of the one-at-a-time notices (HOME-28). Plain view instead has a Sync button in the header with the dot (SYNC-33). | SYNC-33 | 2026-12-10 · #85 |
| SYNC-25 | Sync is the first card in Settings: "This device: <name> · <access>" (or "Name it ›"), each device that has sent files here with what it's missing ("missing 3 swims", "missing 2 changes") or "has your changes", Send changes and Get changes (each asks how, SYNC-31), then "More sync options ›" for the Sync screen. Before any device is known it says what syncing does. | SYNC-33 | 2026-12-10 · #85 |
| SYNC-26 | The view menu (VIEW-37) has a "Sync ›" item, with the orange dot when a device is behind, between the views and "This device"; it opens the Sync screen. ⚙ lights up on the Sync screen. | NAV-10 | 2026-12-10 · #85 |
| DESK-05 | On a computer every page is the same width: 1100px of content, centered, with at least 40px each side, so the left and right edges stay put when switching tabs (grown-up Home and Compare too, which were 1000px). Inside that, forms stay 720px against the same left edge: Add times, Results' Event and Search boxes and its one-event list (MEETS-12). Swimmers uses the full width. | DESK-06 | 2026-12-10 · #85 |
| VIEW-01 | Each phone shows one of two views: Swimmer (the app as it is today: the chase, beasts, hero, GOATs) or Grown-up (the same data and the same actions, without the game). The view belongs to the phone and never syncs (TECH-08). | VIEW-42 | 2026-12-10 · #85 |
| VIEW-02 | Grown-up view has its own plain Home, results screen, event page and goal planner (VIEW-09–16). Add, Results, Meets, Goals, Sync and More are shared by both views. | VIEW-42 | 2026-12-10 · #85 |
| VIEW-05 | The switch is a "View [ Swimmer \ | NAV-10 | 2026-12-10 · #85 |
| VIEW-08 | Phones already set up when this ships stay in swimmer view; a What's new line tells parents they can switch in More. | VIEW-44 | 2026-12-10 · #85 |
| VIEW-41 | The app bar has a round yellow button showing the view this device is in: a freestyle swimmer (orange cap, goggles, arm over the water) for swimmer view, the heat sheet (VIEW-23) for grown-up view. Tapping it opens a menu: "Swimmer view", "Grown-up view" (✓ on the one in use; tap to switch) and "This device · <name> ›" (or "Name this device ›"), which opens Sync. On a computer the top bar shows the two views as icons side by side instead (the words show as a tooltip and are read by screen readers), and the device's name is in the swimmer chip's menu (DESK-04). Settings and Sync keep their switches (VIEW-05). Same in both views. Plain view shows a gamepad instead, and it switches straight to swimmer view, no menu (NAV-10). | NAV-10 | 2026-12-10 · #85 |
| VIEW-40 | On a phone 420px or narrower the SHARK CHASE title is a little smaller (23px), in both views, so the swimmer chip (TEAM-20) still shows the name next to the view button and ⚙. | NAV-10 | 2026-12-10 · #85 |
| TEAM-07 | The Team screen in grown-up view uses plain words: no shark, beast or GOAT (like VIEW-20). A picker switches between All events (one row per swimmer: name, age, goals set, goals made, closest goal with event and time to go, last meet) and one event (one row per swimmer who swam it in the last year, with the events-table columns of VIEW-10: best, goal with where it comes from, time to go in seconds and %, goal date, last swum; "✓ made" when beaten). On a computer the swimmer list and the event table sit side by side. | TEAM-21 | 2026-12-10 · #85 |
| TEAM-08 | Team lists are ordered by how close each swimmer is to their own goal (% to go), with a "Fastest" toggle that orders by best time. | TEAM-21 | 2026-12-10 · #85 |
| VIEW-25 | Each to-do and the cuts-made box have the same way out as its swimmer-view notice: the meet "Not this one", unsent swims "Later" (a day), backup "Next week", What's new and cuts made ×. "N events have no goal", things to check and the birthday stay until they're done. | HOME-29 | 2026-12-10 |
| STR-06 | Grown-up view shows no report card: an "At a glance" panel (Strongest, Most improved, Room to grow) in plain words, then the numbers, not folded. | HOME-29 | 2026-12-10 |
| VIEW-06 | The first switch into grown-up view on a phone shows a one-time line on Home: "This is grown-up view: the same app without the chase. Switch back with the heat sheet at the top." ("with the swimmer icon at the top" on a computer, where the view switch is two icons, DESK-04) with the joke line (VIEW-23), and ×. | VIEW-42 | 2026-12-10 |
| VIEW-12 | A new cut made shows in grown-up view in the green "New cuts made ✓" box under Last meet (VIEW-34) and as "✓ Made" in the goals (VIEW-35), with no celebration page. It doesn't count as celebrated on that phone, so swimmer view there still celebrates it (GOAT-08). | HOME-32 | 2026-12-10 |
| VIEW-13 | In grown-up view What's new is a small line at the bottom of Home ("New in Shark Chase:" and its lines, cut to two lines, See all ›, ×), outside Coming up and its to-dos (VIEW-33), never the big comic page (REL-11). | REL-22 | 2026-12-10 |
| VIEW-14 | After adding times in grown-up view, the results screen is a plain summary: "4 swims added", each swim with its drop and "PR" / "Made USA BB" tags (LOOK-24), and Done. No art or confetti. | VIEW-48 | 2026-12-10 |
| VIEW-15 | The event page in grown-up view: the times chart, a plain goal card ("Goal 1:00.29 (USA BB) by Jan 14 · 0.51 to go") and all swims. No lane, no beast art. | GOAL-22 | 2026-12-10 |
| VIEW-20 | Grown-up view says "goal", "cut" and "made it", never shark, beast mode or GOAT (except the beast % setting, VIEW-16). The Strengths view says "goal" there too. | VIEW-51 | 2026-12-10 |
| VIEW-28 | The one-time line (VIEW-06) stays on parent Home until it's closed with ×. Choosing Grown-up in setup doesn't show it. | VIEW-42 | 2026-12-10 |
| VIEW-32 | Grown-up Home is three parts, each under a big heading: **Coming up** (VIEW-39), **Last meet** (VIEW-34) and **This season's goals** (VIEW-35), then "Strengths: which strokes are strongest ›" (the Strengths view in plain words). What's new, when there is one, is a small line at the very bottom (VIEW-13). No hero, catches, lanes or beast art. | HOME-29 | 2026-12-10 |
| VIEW-39 | Coming up holds the next meet (day, date, how many days away, name, type, time, home or away; "No meet on the schedule" when there isn't one), the birthday age-up line when it's within 120 days, then the to-dos, always open, under "Before then · N things to do" ("To do · N things to do" when there's no meet or one of them is adding times from a past meet). Each to-do has an orange button: "Add times from <meet>" (Add), backup (Back up), "Check N results" (Review), "Set goals for N events" (Set goals). There's no separate progress list: new bests show in Last meet and cuts made in its green box. Unsent swims aren't a to-do: the sync strip above Coming up says it (SYNC-24). | HOME-29 | 2026-12-10 |
| VIEW-34 | Last meet shows the latest meet's name and date, a summary ("3 swims", "1 PR", "N cuts made" in green), every swim with its drop and PR / cut tags (LOOK-24), "All results ›", then a green "New cuts made ✓" box (VIEW-12) with ×; a cut made at an earlier meet names it ("50 Free USA BB at Fall Classic"). | HOME-29 | 2026-12-10 |
| VIEW-35 | This season's goals: one row per goal, closest first (by %), each with a colored tag naming the kind of goal and its level: blue a USA standard ("USA BB"), purple Sectionals or a state cut ("NY Sectionals"), teal your own cuts (the set's name), grey "Own time". A key at the top lists the kinds shown. Each row has "X to go", a bar from where the goal started, "Best · goal" and the goal date. Goals already made come last with "✓ Made"; a goal with no time right now (e.g. its standard has none for this age group) still shows, as "No goal time for 13-14 · tap to change it". Events swum in the last year with no goal are one row, "N events with no goal yet · Measured against USA B for now", that opens to list them with Set goals. Tapping a goal opens its event page. | HOME-31 | 2026-12-10 |
| VIEW-36 | On a computer (1024px and wider) grown-up Home has two equal columns: Coming up and Last meet on the left, This season's goals on the right; the What's new line runs under both. | DESK-06 | 2026-12-10 |
| LOOK-22 | On a computer the top bar's logo is the app icon's fin and water in a round badge with a thin white ring and a soft drop shadow, right before SHARK CHASE; the title gets a lighter shadow to match. Phones and tablets keep the title alone. | LOOK-23 | 2026-12-08 |
| NAV-06 | Details of the new tabs: on a computer Settings is a sidebar link instead of the ⚙ (the sidebar has no room for a third icon next to the name chip); Meets and Results are both titled "Meets" with the switch underneath; on Swimmers, Compare comes before the open swimmer's details and Shark times. CJ confirmed 2026-12-07. | NAV-08 | 2026-12-08 |
| SYNC-27 | On a computer the sidebar's Sync button is always icon only, level with the swimmer chip (TEAM-20) at the right of the sidebar. | SYNC-28 | 2026-12-08 |
| DESK-01 | At 1024px and wider the app bar becomes a blue sidebar on the left: Add (yellow pill), Home, Results, Meets, More, the next meet, and the sample bar at its foot. Phones and tablets keep the bottom tabs. Resizing switches live. | DESK-04 | 2026-12-08 |
| LOOK-19 | A new personal best is a **PR** in everything the app says: "You PR'd!" (results and Home hero stickers), "You PR'd in the 50 Free! 0.30s faster." (toast), "2 PRs!", "PR · 0.70s faster" tags, grown-up "PR −0.70" tags and "1 PR" summaries, "3 PRs in the last 90 days", Strengths' "PRs at three meets in a row", "2 PRs, 90 days" and "Every race is a PR waiting to happen.", "Latest swim was a PR!", "Circle it if you PR'd!" on the goal card. The code still says pb. | LOOK-24 | 2026-12-08 |
| VIEW-37 | The app bar has a round yellow button showing the view this device is in: a freestyle swimmer (orange cap, goggles, arm over the water) for swimmer view, the heat sheet (VIEW-23) for grown-up view. Tapping it opens a menu: "Swimmer view", "Grown-up view" (✓ on the one in use; tap to switch) and "This device · <name> ›" (or "Name this device ›"), which opens Sync. On a computer the sidebar shows "[Swimmer \| Grown-up]" with the icons and words, and "This device: <name>" under it. Settings and Sync keep their switches (VIEW-05). Same in both views. | NAV-10 | 2026-12-08 |
| TEAM-18 | With 2 or more swimmers, the chip with the swimmer's initial circle and name ("Sam ▾") sits after the SHARK CHASE title (top of the sidebar on a computer). Tapping it opens a short menu: each swimmer (✓ on the one open; tap to switch, staying on the same screen) and "All swimmers ›" (the Swimmers tab). | TEAM-22 | 2026-12-07 |
| ONB-13 | Page 1 "Set and track goals": "Shark Chase keeps your swim times and your goals in one place. Every goal is a shark. You chase it.", the shark card (The shark · Your goal · it swims your goal time and never slows down) and "How you use it" in five numbered steps: Set your goals, Add your meets, Add your times, Chase the shark, Catch it. | ONB-26 | 2026-12-08 |
| ONB-14 | Page 2 "Chase the shark": a girl turns into Honey over five "Drop time ›" steps against a 28.19 50 Free shark (30.40 You, 29.30 Powering up, 28.95 Beast mode, 28.40 The hunt, 28.10 GOAT). Each step has a comic picture, a short line, and the real chase lane underneath (Honey as the beast, "Goal 28.19" tag over the shark). Stepping into beast mode plays a Hulk-style change (shake, flash, GRRR… RIIIP! RAAAH!, about 3 seconds; "↻ Again" replays it; none with reduced motion). The hunt is the sweating shark picture; GOAT is the GOAT celebration scene. Step 1 ends "Also, yes, the shark is pooping in the pool. Gross." ‹ steps back; the last step's button is "See it again ↺". | ONB-26 | 2026-12-08 |
| ONB-16 | Next names the next page ("Chase the shark ›", "Pick your beast ›", "Set up your swimmer ›" on a computer; "Chase ›", "Beasts ›", "Set up ›" on a phone). When a swimmer is already set up, the last one says "Done ›". Back shows on computers. Skip hides on the last page. | ONB-26 | 2026-12-08 |
| ONB-15 | Page 3 "Pick your beast": "Which beast are you going to unleash? Pick yours here and it's your beast in every event. You can change it for any event in Goals." A card for each of the four beasts: tapping a card makes it your beast (gold border, "✓ Your beast"; tap again to unpick; CHASE-14), and the line under the cards starts "Tap a beast to make it yours." "Meet it ›" opens that beast's full page over the walkthrough (BEAST MODE tag) with "‹ All beasts", a "Make <beast> your beast" button and a hand-off card to the next one (Grizzly → Honey → Orca → Turtle → Grizzly). On a replay the pick saves to the open swimmer; in grown-up view a card only opens its page. | ONB-26 | 2026-12-08 |
| LOOK-18 | The walkthrough's swimmer is a made-up girl in a purple cap with goggles up, a navy suit and a ponytail, drawn in the beasts' comic style, in three stages: calm (blue rays), powering up (gold rays, glowing eyes, sweat) and half-changed (black fur, silver mantle, Honey's ears and claws bursting out). The change ends on Honey's standing art. | ONB-26 | 2026-12-08 |
| VIEW-38 | On a phone 420px or narrower with 2 or more swimmers, the SHARK CHASE title is a little smaller (23px), in both views, so the chip still shows the name next to the view button and ⚙. | NAV-10 | 2026-12-07 |
| MEETS-04 | The meet sheet is a blue card with a page drawing and a yellow "Print meet sheet". With no meets, or meets but no races yet, it shows as a dashed placeholder without Print that says what the sheet is and that it'll be ready once a meet (or races) are added. | MEETS-17 | 2026-12-07 |
| MEETS-05 | The intro explains why meets matter (goal dates, one-tap picks when adding times, the Home reminder, the meet sheet) while there are no meets; once there are, it shrinks to one line: "Your meets set goal dates and fill your meet sheet." | MEETS-09 | 2026-12-07 |
| CHASE-04 | The beast is per event: Grizzly for 50s and 100s, Orca for longer events, unless the goal picks one. | CHASE-14 | 2026-12-07 |
| CHASE-13 | Four beasts to pick per event: Grizzly (the sprinter), Honey the honey badger (the fearless sprinter), Orca (the distance hunter) and Turtle the sea turtle (the long hauler). Unpicked events keep CHASE-04 (Grizzly or Orca). All four have a beast page, chase-lane art and hunt art. | CHASE-15 | 2026-12-07 |
| ONB-02 | Page 1 "What you do": a four-step cycle with arrows and nothing in the middle: Set a goal, Swim a meet, Add your times, Celebrate your drops. | ONB-26 | 2026-12-07 |
| ONB-07 | After Get started: a five-page swipeable walkthrough (What you do, The chase, Meet the shark, Pick your beast, Become the GOAT), then setup. | ONB-26 | 2026-12-07 |
| ONB-08 | Page 2 "The chase": "The shark swims at your goal time. Beat the shark." with three real chase lanes captioned Powering up, Beast mode, GOAT, a "Goal 28.19" tag over each shark, and the "Gross." pooping note. | ONB-26 | 2026-12-07 |
| ONB-10 | Next names the next page ("Meet the shark ›" on a computer, "Shark ›" on a phone; then Beasts, GOAT, Set up). Back shows on computers. | ONB-26 | 2026-12-07 |
| ONB-11 | The shark and GOAT pages are overviews (a card plus three short points). Pick your beast shows a card for each of the four beasts: tapping a card makes it your beast (gold border, "✓ Your beast"; tap again to unpick; CHASE-14), and the line under the cards says what that means. "Meet it ›" opens that character's full page over the walkthrough (stats: the shark has Unc 5, the GOAT has Aura; BEAST MODE / GOAT tags) with "‹ All beasts" or "‹ Back", a "Make <beast> your beast" button on beast pages, and a hand-off card to the next one (Grizzly → Honey → Orca → Turtle → Grizzly). On Replay the intro the pick saves to the open swimmer; in grown-up view a card only opens its page. | ONB-26 | 2026-12-07 |
| ONB-09 | The shark and GOAT pages are overviews (a card plus three short points); Pick your beast shows a card for each of the four beasts. A card opens that character's full page over the walkthrough (stats: the shark has Unc 5, the GOAT has Aura; BEAST MODE / GOAT tags) with "‹ All beasts" or "‹ Back", and a hand-off card to the next one (Grizzly → Honey → Orca → Turtle → Grizzly). | ONB-26 | 2026-12-07 |
| VIEW-22 | In grown-up view a yellow "Grown-up view" pill with a heat sheet and highlighter icon sits next to the logo (comic style, LOOK-03). Tapping it opens the switch in More. | NAV-10 | 2026-12-07 |
| VIEW-27 | In grown-up view on a narrow phone (420px or less) the swimmer's name and age group leave the app bar and the title gets a little smaller, to make room for the pill. | NAV-10 | 2026-12-07 |
| TEAM-06 | With 2 or more swimmers the app bar saves room: Sync shows its icon only (SYNC-16) and grown-up view shows only the heat-sheet icon, without the words "Grown-up view" (VIEW-22). One-swimmer phones keep the words. | SYNC-33 | 2026-12-07 |
| VIEW-09 | Parent Home, top to bottom: To do and <name>'s progress (VIEW-30, VIEW-31), Next meet, Recent swims (VIEW-17), the events table (VIEW-10), then "Strengths ›" (the Strengths view in plain words). What's new, when there is one, is a small line at the very bottom (VIEW-13). No hero, catches, lanes or beast art. | HOME-29 | 2026-12-07 |
| VIEW-30 | Parent Home splits its notices in two. **To do**, the things to act on, each with its button: "Add times from <meet>" (Add), unsent swims (Send), backup (Back up), things to check (Review), "N events have no goal" (Set goals). **<name>'s progress** ("Nitro's progress"), right under it, with blue dots instead of orange: cuts made (VIEW-12), new bests at the latest meet ("New best at Holiday Invitational: 200 IM 2:33.10 (−2.30)"), the birthday age-up line; it only shows when there is some. App updates are not progress: What's new is its own line at the bottom (VIEW-13). Swimmer view keeps one notice at a time (HOME-21). | HOME-29 | 2026-12-07 |
| VIEW-31 | To do and <name>'s progress are big buttons (22px bold title, a count bubble: orange for To do, blue for progress, and an arrow) that start closed; tapping one opens its list (items at 17px). An open one stays open until it's closed or the app reloads. With nothing to do, the To do bar says "Nothing right now" and doesn't open. | HOME-29 | 2026-12-07 |
| VIEW-17 | Recent swims on grown-up Home shows the latest meet's swims (all of them, with drops and new-best / cut tags), then "All results ›". | HOME-29 | 2026-12-07 |
| VIEW-10 | The events table lists every event swum in the last year: best, goal with where it comes from ("1:00.29 · USA BB", "2:11.00 · Sectionals", "1:10.00 · Own time", a cut set's name), time to go ("✓ made" when beaten) and goal date when there is one (GOAL-11). Events with a goal come first; events without one show the default cut greyed as "no goal yet". Tapping a row opens that event's page with its times chart. | HOME-31 | 2026-12-07 |
| VIEW-24 | On a computer (1024px and wider) grown-up Home has two columns: To do, progress, Next meet and Recent swims on the left; the What's new line runs under both, the events table on the right. | DESK-06 | 2026-12-07 |
| TECH-03 | The app ships as one self-contained `index.html` built from `app/`, with no frameworks and no runtime libraries. `dist/` stays out of git. | TECH-15 | 2026-12-08 |
| SYNC-16 | Sync is a pill in the app bar on every screen (in the sidebar on a computer) that opens the Sync screen: send and receive changes, plus "This device" (name, access level, view, VIEW-05/07; its name also at the top, SYNC-22). More keeps a link to it. With 2 or more swimmers on the phone it shows the sync icon only, without the word (TEAM-19). | SYNC-33 | 2026-12-07 |
| SYNC-05 | The unsent-swims reminder: "Later" hides it for a day, and it never shows on View only phones. | SYNC-33 | 2026-12-07 |
| TEAM-19 | With 2 or more swimmers the app bar saves room: Sync shows its icon only (SYNC-16). One-swimmer devices keep the word. | SYNC-33 | 2026-12-07 |
| HOME-21 | Home shows one notice at a time, most important first: What's new (REL-07), unsent swims, backup, things to check, birthday. New GOATs and the meet prompt live in the hero (HOME-15, HOME-16). | HOME-35 | 2026-12-07 |
| VIEW-33 | Coming up holds the next meet (day, date, how many days away, name, type, time, home or away; "No meet on the schedule" when there isn't one), the birthday age-up line when it's within 120 days, then the to-dos, always open, under "Before then · N things to do" ("To do · N things to do" when there's no meet or one of them is adding times from a past meet). Each to-do has an orange button: "Add times from <meet>" (Add), unsent swims (Send), backup (Back up), "Check N results" (Review), "Set goals for N events" (Set goals). There's no separate progress list: new bests show in Last meet and cuts made in its green box. | HOME-29 | 2026-12-07 |
| NAV-05 | Tabs: Home, Goals, Add, Meets, Swimmers, the same whether the phone has one swimmer or thirty. Results lives inside Meets ("Coming up \| Results" at the top of both; the route stays `#races`). More becomes Settings, opened from ⚙ in the app bar (on a computer, a Settings link at the bottom of the sidebar): view, sync, intro, install help, backup, start over, About, What's new. Rows that say "More" now mean Settings, except the Shark times table (MORE-05), which moved to Swimmers. | NAV-09 | 2026-12-07 |
| NAV-01 | Tabs: Home, Add, Results, Meets, More. The Results tab keeps the route `#races`. | NAV-09 | 2026-12-07 |
| TEAM-03 | Nothing changes until a second swimmer is added. "+ Add a swimmer" sits in More and on the Sync screen. | TEAM-17 | 2026-12-07 |
| TEAM-05 | With 2 or more swimmers, a chip with the swimmer's initial circle and name ("Sam ▾") sits after the SHARK CHASE title; on a computer it's at the top of the sidebar. Tapping it opens Team, which lists the swimmers (tap one to switch) and "+ Add a swimmer". | TEAM-22 | 2026-12-07 |
| TECH-04 | The only network use is Google Fonts (Barlow, Barlow Condensed). Everything else is inline. | TECH-11 | 2026-12-06 |
| GOAL-01 | One goal per event: a shark (a standard or the swimmer's own time), a goal date, an optional focus, the beast and the beast %. | GOAL-38 | 2026-12-05 |
| GOAL-03 | The goal planner starts at the closest faster cut. Focus and beast are under "More options". | GOAL-10 | 2026-12-05 |
| GOAL-04 | "Pick your shark" shows one shark card and a "Change shark" dropdown grouped USA Swimming / High school / Your cuts / Custom ("My own time…"). | GOAL-31 | 2026-12-05 |
| GOAL-06 | The Goals view lists every goal with time left to cut and days left. "Set season goals" puts every event on one screen with the closest faster cut, one date (a championship meet from the schedule by default), and Save all. | GOAL-39 | 2026-12-05 |
| HOME-06 | A Goals line links to the Goals view: "N set · N events without one", or "Set your season goals" when there are none. | HOME-24 | 2026-12-05 |
| HOME-18 | "Your next catches": a swipeable card per shark not caught yet (swum in the last year), closest by % first: time to catch it, the next meet, then the goal with a progress bar and a gear to edit it, or "Plan my <event>" (opens the goal planner) when there is no goal. GOAT events get no card. Stars and buttons hide on view-only phones. | HOME-29 | 2026-12-05 |
| SETUP-03 | Setup has "Default shark" and "+ Add cuts from another state or club". | SETUP-06 | 2026-12-05 |
| HOME-01 | Home shows one notice at a time, most important first: new GOAT, "How did <meet> go?", unsent swims, backup, things to check, birthday. | HOME-35 | 2026-12-05 |
| HOME-02 | "How did <meet> go?" shows for a scheduled meet in the last week with no times yet. Hiding it ("Not this one") is remembered per meet. | HOME-35 | 2026-12-05 |
| HOME-05 | Home switches between Cards, Shark chase (all lanes) and Strengths. | HOME-29 | 2026-12-05 |
| HOME-14 | Home starts with a hero (art and one rotating message); messages included the beast mode count ("Beast mode in N events. It's sweating."). | HOME-29 | 2026-12-05 |
| HOME-11 | Home shows one notice at a time, most important first: new GOAT, "How did <meet> go?", What's new (REL-07), unsent swims, backup, things to check, birthday. | HOME-35 | 2026-12-05 |
| GOAT-03 | Home shows a "New GOAT!" banner once per beaten shark on each phone; beating a faster shark later counts again. | GOAT-09 | 2026-12-05 |
| REL-08 | The What's new card comes after "New GOAT!" and "How did <meet> go?" and before unsent swims, backup, things to check and birthday (HOME-11). | HOME-35 | 2026-12-05 |
| SETUP-01 | Setup asks for name, birth month and year (two dropdowns), boys or girls, high school state, and the default shark. It doesn't pick a beast or beast % (those are per event, CHASE-03/04). | SETUP-11 | 2026-12-05 |
| SYNC-03 | Sync is a pill in the app bar on every screen (in the sidebar on a computer) that opens the Sync screen: send and receive changes, plus "This phone" (name, access level). More keeps a link to it. | SYNC-33 | 2026-12-05 |
| SAMPLE-03 | A yellow bar on every tab invites trying things and has Reset sample (back to the original Nitro) and Erase sample (back to setup). Both need a second tap if the person added races. | SAMPLE-05 | 2026-12-05 |
| LATER-01 | Siblings: more than one swimmer per phone. Planned, on hold. | TEAM-01 | 2026-12-06 |
| SYNC-04 | An orange dot shows while swims added on this phone haven't been sent, and Home reminds: "N new swims aren't on Mom's phone yet". | SYNC-15 | 2026-12-06 |
| SYNC-06 | Sync is a pill in the app bar on every screen (in the sidebar on a computer) that opens the Sync screen: send and receive changes, plus "This phone" (name, access level, view, VIEW-05/07). More keeps a link to it. | SYNC-33 | 2026-12-06 |
| CHASE-07 | New bests that don't catch the shark still celebrate, with the same beast and no new characters. Still more than the beast % behind → in training (Grizzly curls a dumbbell, Orca jumps a hurdle, a meter shows how far to beast mode). Crossing into the beast % → beast mode unlocked. | VIEW-48 | 2026-12-07 |
| HOME-04 | Shark cards with a new best this season get an "In training" badge and "Xs more for <beast> mode"; beast cards add "It's sweating." or "You're on its tail." | HOME-32 | 2026-12-07 |
| ONB-01 | After Get started: a six-page swipeable walkthrough, then setup. | ONB-26 | 2026-12-07 |
| ONB-03 | Page 2 "The chase": "The shark swims at your goal time. Beat the shark." with three real chase lanes captioned Training, Beast mode, GOAT, a "Goal 28.19" tag over each shark, and the "Gross." pooping note. | ONB-26 | 2026-12-07 |
| ONB-04 | Then a page each for the Shark, Grizzly, Orca and GOAT: stats (the shark has Unc 5, the GOAT has Aura), BEAST MODE / GOAT tags, a hand-off card to the next character, and a lane rope under the art (vertical on a computer). | ONB-26 | 2026-12-07 |
| ONB-05 | Next names the next page ("Meet the shark ›" on a computer, "Shark ›" on a phone). Back shows on computers. | ONB-26 | 2026-12-07 |
| VIEW-11 | Parent Home shows every notice at once as a To do list, each with its action button: "How did <meet> go?" (Add), unsent swims (Send), backup (Back up), things to check, birthday, What's new (VIEW-13), cuts made (VIEW-12), plus "N events have no goal" (Set goals). Swimmer view keeps one at a time (HOME-21). | HOME-29 | 2026-12-07 |
| LOOK-13 | Beast cards, beast pages and results art show the beasts swimming: Grizzly freestyle, Honey butterfly, Orca backstroke, Turtle head-on underwater. They wear only a swim cap (no goggles, no clothes). Beast mode shows as thin white wisps of light around the beast, focus lines and glowing locked-in eyes (Honey keeps her lightning). | LOOK-27 | 2026-12-07 |

## Log

### 2026-12-14 · Settings: How it works first, Swimmer info, no View card
- PR: https://github.com/swim-dad/shark-chase/pull/99
- CJ: "Move how it works to the top of settings; add a swimmer info section next that has the same heading of other sections; take out the plain/arcade view section as you can do that from the header"
- Added: MORE-09; decided while building, please confirm: the section is "Swimmer info" with the Swimmers row inside; the heat-sheet joke went with the View card
- Replaced: MORE-08 → MORE-09
- Changed: MORE-07 (left column), VIEW-23 (no Settings joke), VIEW-42 (switch in the header, not Settings)

### 2026-12-14 · Get started, How it works' second screen
- PR: https://github.com/swim-dad/shark-chase/pull/98
- CJ picked option C from the Get started review (three steps you can tap); yes to first run in both modes, meets → goals → times, and View only skipping it
- Added: ONB-26; decided while building, please confirm: done steps show ✓, plain keeps the Get going card, plain's first run shows only Get started
- Replaced: ONB-23 → ONB-26 (rows it replaced now point at ONB-26)

### 2026-12-14 · Dismiss the sync reminder, play the intro again
- PR: https://github.com/swim-dad/shark-chase/pull/97
- CJ: "I'd like to be able to dismiss the sync reminder. Fine if it pops up each time I open but I want to dismiss when I see it"
- Added: SYNC-34 (× hides the strip until the next open); decided while building, please confirm: in memory only, the Sync button's dot stays
- CJ: "I'd also like to be able to see the title screen and the whole intro, add this to settings near how it works"
- Added: ONB-25 (Settings › Play the intro: launch → title → HOW TO PLAY); decided while building, please confirm: the replayed launch hides the setup links and shows NEW PLAYER
- Replaced: ONB-24 → ONB-25
- Changed (wording only): MORE-08 (lists Play the intro)

### 2026-12-10 · Bigger text
- PR: https://github.com/swim-dad/shark-chase/pull/88
- Added: LOOK-28 (text follows the phone's text size, 2× cap, art 1.4×, big numbers 1.25×; option B of the review), LOOK-29 (large-text layout), TECH-18 (how the size is read; relative CSS sizes)
- Backlog: LOOK-L03 (Android and computers), LOOK-L04 (iPad's computer layout)

### 2026-12-14 · The time to go shows its %
- PR: https://github.com/swim-dad/shark-chase/pull/96
- CJ: "On the goals where it shows seconds to go, also include the percentage maybe in parentheses"
- Added: VIEW-51 ("0.51 to go (0.8%)" in both modes). HOME-31's example now shows the %.
- Replaced: VIEW-43 → VIEW-51

### 2026-12-14 · The goal card shows the season, and a phone shares it as a PDF
- PR: https://github.com/swim-dad/shark-chase/pull/95
- CJ: on a phone "nothing happens" when you tap the goal card; asked for a PDF to email or text, the season's past meets with times, the goal kept, and the date it was made
- Added: MEETS-17 (what the card shows), MEETS-18 (Share goal card on a phone; Print and Download PDF on a computer)
- Replaced: MEETS-08 → MEETS-17 (the button part → MEETS-18); MEETS-13 → MEETS-18; MEETS-04 now points at MEETS-17
- Parked: MEETS-L01 (a season tag on each meet)

### 2026-12-14 · The goal meet is a dropdown
- PR: https://github.com/swim-dad/shark-chase/pull/94
- CJ: not all the meets were in the goal sheet (the chips stopped at 8); a dropdown instead
- Added: GOAL-38 (the goal sheet's meet dropdown), GOAL-39 (season goals' dropdown)
- Replaced: GOAL-32 → GOAL-38; GOAL-37 → GOAL-39

### 2026-12-14 · Meets with events and cuts, one road for every event
- PR: https://github.com/swim-dad/shark-chase/pull/93
- Think tank, 4 rounds, questions 1–24, every recommendation taken
- Added: GOAL-31 (one road, no switch), GOAL-32 (a goal needs a meet or date; the ladder moves into the sheet), GOAL-33 (MINI BOSS = cut deadline, BOSS = goal meet), GOAL-34 (cut made early or missed), GOAL-35 (a goal follows its meet), GOAL-36 (the road with no date yet), GOAL-37 (season goals without No date), MEETS-15 (events per swimmer), MEETS-16 (cut to get in, make the cut by)
- Changed (same ID): GOAL-10 (the sheet's date part follows GOAL-32), GOAL-28 (on the one road)
- Replaced: GOAL-09, GOAL-29 → GOAL-31; GOAL-23, GOAL-25 → GOAL-32; GOAL-30 → GOAL-33; GOAL-12 → GOAL-36; GOAL-18 → GOAL-37
- Backlog: GOAL-L06 built (MEETS-15)

### 2026-12-11 · The road in the goal panel, levels and bosses in arcade
- PR: https://github.com/swim-dad/shark-chase/pull/92
- Added: GOAL-29 (the Ladder | Road switch, CJ picked plain A), GOAL-30 (arcade levels, MINI BOSS and BOSS FIGHT, CJ picked A1); decided while building, please confirm: opens on Road and remembered per device, the Next up line, the meet count on the switch, no event switch, the HP bar's scale, the goal meet as the boss when the big meet isn't listed
- Replaced: GOAL-27 → GOAL-29
- Backlog: GOAL-L09 (Next-up road card above the ladder), GOAL-L10 (world-map road), GOAL-L11 (crowned boss shark)

### 2026-12-11 · The road to a goal
- PR: https://github.com/swim-dad/shark-chase/pull/91
- Added: GOAL-27 (the road, CJ picked plain D from the season-plan mockups), GOAL-28 (the benchmark switch, CJ's call); decided while building, please confirm: even steps worked out fresh, every meet counts, how the cut's meet is found, which benchmark cuts show, the switch not remembered
- Backlog: GOAL-L03 built; parked GOAL-L05 (a big goal with milestones), GOAL-L06 (which events at which meet), GOAL-L07 (bigger steps at rested meets, change a step), GOAL-L08 (the steps elsewhere: Home, goal card, ladder, a season table)

### 2026-12-10 · Swimmer chip only with 2 or more swimmers
- PR: https://github.com/swim-dad/shark-chase/pull/89
- Added: TEAM-22 (CJ's call); decided while building, please confirm: with one swimmer on a computer, the device's name is only on the Sync screen
- Changed (wording only): SYNC-28, NAV-10, DESK-04 (the chip shows with 2 or more swimmers)
- Replaced: TEAM-20 → TEAM-22

### 2026-12-10 · Cleanup (build 4 of 4 for VIEW-L02)
- PR: https://github.com/swim-dad/shark-chase/pull/87
- Built: LOOK-27 (the comic art, its generators and the old launch scene are out of the repo; tag `classic` keeps them)
- Added: HOME-35 (Home's one-notice order, now built by plain Home in both modes), GOAL-25 (a goal without focus chips or How hard), both recording what the app already does after builds 1–3; GOAL-26 (saved dreams still show on the ladder, no way to set one), decided while building
- Replaced: LOOK-03, LOOK-04, LOOK-14, LOOK-15, LOOK-16, LOOK-20, GOAT-01 → LOOK-27; REL-07, REL-11, REL-12 → REL-22; HOME-15, HOME-28, REL-20 → HOME-35; ADD-04 → VIEW-48; DESK-03 → DESK-06; GOAL-11 → GOAL-25; GOAL-17 → GOAL-26; LOOK-05 → LOOK-27; LOOK-11 → MORE-04; LOOK-09 reworded (no hero or GOAT screens)

### 2026-12-10 · First run (build 3 of 4 for VIEW-L02)
- PR: https://github.com/swim-dad/shark-chase/pull/86
- Built: LAUNCH-05, LAUNCH-06, SETUP-11, ONB-23, GOAT-09 (plain's Goal made screen); partly: LOOK-27 (the comic art files leave the repo in build 4)
- Added: SETUP-12, ONB-24; both decided while building
- Replaced: LAUNCH-01–LAUNCH-04, VIEW-18 → LAUNCH-05; ONB-06, ONB-12, ONB-18–ONB-22, LOOK-21 → ONB-23; ONB-17 → ONB-24; SETUP-08, SETUP-10, VIEW-04 → SETUP-11; SETUP-05, SETUP-09 → SETUP-12

### 2026-12-10 · Arcade mode (build 2 of 4 for VIEW-L02)
- PR: https://github.com/swim-dad/shark-chase/pull/85
- Built: TECH-16, TECH-17, NAV-09, NAV-10, HOME-30, HOME-32, GOAL-22, GOAL-23, SYNC-33, DESK-06, LOOK-26, VIEW-42–VIEW-50, TEAM-21, REL-22 (What's new is the one Home notice in both modes, no big page); partly: GOAT-09 (plain's "Goal made" screen still to build), LOOK-27 (the comic art left Home, results and the goal sheet; the launch and walkthrough keep theirs until build 3)
- Added: HOME-34 (favorites stay on the event page), MEETS-14 (meet cards two across in plain's column, one in the cabinet), GOAL-24 (no bridge line on the event page); all decided while building
- Replaced: CHASE-08 → VIEW-47, CHASE-09 → GOAT-09, VIEW-48, CHASE-12 → VIEW-48, NAV-07 → NAV-09, HOME-03 → VIEW-45, HOME-12 → HOME-29, VIEW-45, HOME-13 → HOME-29, HOME-16 → HOME-29 (hero parked, HOME-L02), HOME-17 → HOME-29 (hero parked, HOME-L02), HOME-19 → HOME-34, HOME-20 → HOME-34, HOME-22 → HOME-29 (hero parked, HOME-L02), HOME-23 → HOME-29 (carousel parked, HOME-L02), HOME-26 → HOME-32, VIEW-45, HOME-27 → HOME-29 (hero parked, HOME-L02), STR-01 → TECH-17 (Strengths parked, STR-L01), STR-02 → TECH-17 (Strengths parked, STR-L01), STR-03 → TECH-17 (Strengths parked, STR-L01), STR-04 → TECH-17 (Strengths parked, STR-L01), STR-05 → TECH-17 (Strengths parked, STR-L01), GOAT-02 → VIEW-45, GOAT-09, GOAT-04 → GOAT-09, GOAT-05 → GOAT-09, GOAT-06 → GOAT-09, GOAT-07 → GOAT-09, VIEW-45, GOAT-08 → GOAT-09, SYNC-24 → SYNC-33, SYNC-25 → SYNC-33, SYNC-26 → NAV-10, DESK-05 → DESK-06, VIEW-01 → VIEW-42, VIEW-02 → VIEW-42, VIEW-05 → NAV-10, VIEW-08 → VIEW-44, VIEW-41 → NAV-10, VIEW-40 → NAV-10, TEAM-07 → TEAM-21 (comparisons parked, TEAM-L02), TEAM-08 → TEAM-21 (comparisons parked, TEAM-L02)

### 2026-12-10 · A pared-down app: Plain and Arcade (VIEW-L02, option E)
- PR: https://github.com/swim-dad/shark-chase/pull/83
- Added (to build): TECH-16, TECH-17, NAV-09, NAV-10, HOME-29–HOME-33, ADD-09, ADD-10, GOAL-22, GOAL-23, GOAT-09, SYNC-33, MEETS-13, MORE-08, DESK-06, LOOK-25–LOOK-27, VIEW-42–VIEW-50, LAUNCH-05, LAUNCH-06, SETUP-11, ONB-23, REL-22, TEAM-21
- Answered: Q-02 (HOME-30: standard event order, high school order as a setting)
- Parked: STR-L01, HOME-L02, GOAL-L04, TEAM-L02, LOOK-L02, ONB-L01, REL-L04 (all in tag `classic`, TECH-17)
- Rows these replace stay live until the build PR that changes them moves them to Replaced (the code still cites them).

### 2026-12-08 · Product backlog
- PR: https://github.com/swim-dad/shark-chase/pull/80
- The Later table moved to its own file, BACKLOG.md: sections by ledger area, IDs `<AREA>-Lnn`, statuses idea / shaped /
  parked / ruled out, a card per idea that was already worked through, Built and Renumbered tables. `tests/ledger.py`
  checks it.
- Renumbered: LATER-02–10 → CUTS-L01, CUTS-L02, GOAL-L01, ADD-L01, TECH-L01, REL-L01, REL-L02, REL-L03, TEAM-L01; citations
  here and in the log updated.
- Built: ADD-L01 (was LATER-05) → ADD-03, ADD-07.
- Backfilled from the log: TECH-L02, TECH-L03, SEC-L01, SEC-L02, SYNC-L01 (parked); SETUP-L01, SYNC-L02, SYNC-L03, VIEW-L01
  (ruled out).
- Process (CLAUDE.md): anything parked or ruled out goes on the backlog in the same PR, listed under a Backlog line in the
  PR description; a pasted list of ideas gets its own silent PR. No decision rows: this is how the repo works, not the app.

### 2026-12-08 · Same-room sync: QR codes, a Send/Get chooser, Android share
- PR: https://github.com/swim-dad/shark-chase/pull/79
- CJ: sync is clunky; asked what could make it seamless, "like actually enabling AirDrop". Options were fewer taps to get
  changes, Android's share sheet, QR codes in the same room, a sync server, or an App Store app. CJ: do the first three;
  most sharing is in the same room. The QR option meant copying in two QR libraries, which CJ okayed with it (SEC-14).
- Added: SYNC-29, SYNC-30, SYNC-31, SYNC-32. Decided while building, please confirm: codes carry only what changed (SYNC-29),
  500-character parts every 0.35 s up to 30 (SYNC-30), the chooser and its order (SYNC-31), Android share (SYNC-32).
- Replaced: TECH-03 → TECH-15 (no runtime libraries → except the two QR libraries).
- Changed (wording): SYNC-09 (a file opened from the chooser is
  checked straight away), SYNC-14 and SYNC-24 (Send to … and the strip ask how instead of sending a file), SYNC-25.

### 2026-12-08 · Computer page widths, Results cards and sorting, PR for best
- PR: https://github.com/swim-dad/shark-chase/pull/78
- CJ: on a computer Meets and Swimmers looked narrower than Home and Goals. Measured: Home, Goals, event page, Sync were 1100px;
  Meets, Results, Swimmers, Add times, Settings 820px against the left; grown-up Home 1000px. CJ agreed to 1100px everywhere
  from mockups, picked Meets option B, Settings in two columns and Results cards, then asked for a plain list with Date and
  Time sorting when one event is picked, and for every "best" to say PR.
- Added: DESK-05, MEETS-10, MEETS-11, MEETS-12, MORE-07. Decided while building, please confirm: MEETS-12 on phones too, the sort isn't remembered;
  Meets with no meets yet is one 720px column (MEETS-10).
- Replaced: LOOK-19 → LOOK-24.
- Changed (wording only): ADD-03, VIEW-14, VIEW-34 cite LOOK-24.
- Renumbered LOOK-23 → LOOK-24 after #77 merged.

### 2026-12-08 · SHARK CHASE title shadow on phones too
- PR: https://github.com/swim-dad/shark-chase/pull/77
- CJ confirmed the fin logo on computers only and asked for the title's shadow on phones as well. Decided while building, please
  confirm: the setup bar's title gets it too.
- Replaced: LOOK-22 → LOOK-23

### 2026-12-08 · Computer layout: one top bar instead of the sidebar
- PR: https://github.com/swim-dad/shark-chase/pull/76
- CJ asked for header options for the computer in place of the left sidebar. From three mockups (one blue top bar, two rows,
  light bar) CJ picked A, then the fin logo in a circle with treatment 5c (white ring + drop shadow, lighter shadow on the words).
- Added: DESK-04, LOOK-22 (computer only: decided while building, please confirm).
- Replaced: DESK-01 → DESK-04, NAV-06 → NAV-08, VIEW-37 → VIEW-41, SYNC-27 → SYNC-28.
- Changed (wording only): SYNC-24, TEAM-20, VIEW-06 (sidebar → top bar).
- Renumbered LOOK-19 → LOOK-22 after #74 merged.

### 2026-12-08 · How it works: Meet the shark, Meet Maya, PRs
- PR: https://github.com/swim-dad/shark-chase/pull/74 (mockups on the "How it works: Meet the shark + Meet Maya" design canvas, round 2 clickable)
- CJ asked for a Meet the shark link, page 1's steps split into setting up and the chase, and a swimmer (Maya) to follow instead of
  "you", with a clearer way through than Drop time; then "lock in", darker skin, no hand-off pills, a lightbulb on facts, Honey's
  shadow in the hunt, lanes that stand out, PR instead of new best everywhere, and Meet the beasts locked until her season is seen.
- Added: ONB-18, ONB-19, ONB-20, ONB-21, ONB-22, LOOK-19, LOOK-20, LOOK-21. Decided while building, please confirm: faces instead of
  numbers on the chase steps (ONB-18), the meet row with months and "Maya's next meet ›" / "Watch it again ↺" (ONB-19), the lightbulb
  and "Did you know?" (LOOK-20), the line under Maya's button while Meet the beasts is locked (ONB-20).
- Replaced: ONB-13 → ONB-18, ONB-14 → ONB-19, ONB-16 → ONB-20, ONB-15 → ONB-22, LOOK-18 → LOOK-21
- Changed (wording only): ADD-03, VIEW-14, VIEW-34 (PR, LOOK-19); CHASE-14 cites ONB-22. Strengths copy from #72 says PR too (LOOK-19).

### 2026-12-08 · Strengths scouting report
- PR: https://github.com/swim-dad/shark-chase/pull/72
- CJ asked for profiles from past swims and goals, like the beasts' taglines. From three mockups (swimmer card, earned traits,
  scouting report) CJ picked the scouting report with the card's stat bars, and Apex over Shark Hunter.
- Added: STR-01, STR-02, STR-03, STR-04, STR-05, STR-06. Decided while building, please confirm: the profile thresholds (STR-02),
  the pip thresholds (STR-03), the "swims like" beast (STR-05). CJ chose second person for the headline (STR-02).
- Confirmed by CJ after merging: the profile thresholds (STR-02), the pip thresholds (STR-03) and the "swims like" beast (STR-05).

### 2026-12-07 · How it works in three pages
- PR: https://github.com/swim-dad/shark-chase/pull/70
- CJ asked for a page that explains beast mode and iterated on mockups: the first page says what Shark Chase is and how you use it,
  then a girl turns into Honey over five drops with the real chase lane under her, then Pick your beast. The shark, GOAT and What you
  do pages are gone. A How it works button in Settings opens it again.
- Added: ONB-12, ONB-13, ONB-14, ONB-15, ONB-16, ONB-17, LOOK-18. Decided while building, please confirm: "Done ›" as the last button
  when already set up (ONB-16), the How it works panel in Settings (ONB-17), the girl's pose and colors (LOOK-18).
- Replaced: ONB-07 → ONB-12, ONB-02 → ONB-13, ONB-08 → ONB-14, ONB-11 → ONB-15, ONB-10 → ONB-16
- Changed (wording only): CHASE-14 cites ONB-15

### 2026-12-07 · The swimmer chip for everyone; the meet sheet is now the goal card
- PR: https://github.com/swim-dad/shark-chase/pull/69 (mockups on the "Shark Chase: header options + new name for the meet sheet" design canvas)
- CJ: the name with one swimmer was off, and "meet sheet" is a real thing that ours isn't. CJ picked header option A (the chip, always) and the name Goal card.
- Added: TEAM-20, VIEW-40, MEETS-08, MEETS-09, SYNC-27. Decided while building, please confirm: the age group (with boys/girls) moved
  into the chip menu; "+ Add a swimmer" is in the menu for families too; the computer sidebar's Sync button is icon only for everyone (SYNC-27).
- Replaced: TEAM-18 → TEAM-20, VIEW-38 → VIEW-40, MEETS-04 → MEETS-08, MEETS-05 → MEETS-09
- Changed (wording only): MEETS-03, MEETS-07, SYNC-24

### 2026-12-07 · Sync moves out of the header
- PR: https://github.com/swim-dad/shark-chase/pull/68
- CJ asked to free up the header: Sync moves into Settings with reminders on Home. From the mockups CJ picked the strip (B),
  the "get changes" reminder after 7 days, and a Sync item in the view menu.
- Added: SYNC-24, SYNC-25, SYNC-26, HOME-28, VIEW-39. Decided while building, please confirm: a device silent for 60 days isn't
  asked about; the strip shows in grown-up view too, so unsent swims left grown-up Home's To do; ⚙ carries the dot; the computer
  sidebar keeps its Sync button; the title stays 23px on narrow phones with 2+ swimmers (VIEW-38) so the name gets the room.
- Replaced: SYNC-16, SYNC-05 and TEAM-19 → SYNC-24, HOME-21 → HOME-28, VIEW-33 → VIEW-39
- Changed (wording only): NAV-07, VIEW-38, REL-20, VIEW-32

### 2026-12-07 · Pick your beast once, change it per goal
- PR: https://github.com/swim-dad/shark-chase/pull/67
- CJ asked where swimmers pick their beast; picked option 2 from the mockups (pick it in the walkthrough, a beast row in the goal sheet, Your beast on Swimmers), then names option A (Grizzly the Powerhouse, Honey the Fighter) and best-for lines as a swimming type with events up to the 500 Free.
- Added: CHASE-14 (old-goal rule, tap again to unpick, Swimmers list decided while building, please confirm), CHASE-15, ONB-11, GOAL-21
- Replaced: CHASE-04 → CHASE-14, CHASE-13 → CHASE-15, ONB-09 → ONB-11
- Changed in place: GOAL-10 (beast out of More options), SETUP-08, HOME-27, VIEW-16

### 2026-12-07 · View button in the header, naming devices
- PR: https://github.com/swim-dad/shark-chase/pull/65
- CJ picked option B from the mockups (button with a menu), the swimmer and heat-sheet icons, asking the device's name in setup,
  "device" everywhere, and the file's swimmers following the devices.
- Added: VIEW-37, SYNC-21, SYNC-22, SYNC-23, LOOK-17. Decided while building, please confirm: VIEW-38 (smaller title with 2+ swimmers),
  the swimmer's device filled in as "<name>'s phone/iPad/computer", the computer sidebar showing the device's name.
- Replaced: VIEW-22 → VIEW-37, VIEW-27 → VIEW-38, TEAM-06 → TEAM-19
- Changed: SETUP-10, SYNC-07, SYNC-08, SYNC-16, VIEW-04, VIEW-05, VIEW-06, VIEW-07, VIEW-16 (wording, LOOK-17; SYNC-07 default ticks, SYNC-23)

### 2026-12-07 · Add tab reads "Add times"
- PR: https://github.com/swim-dad/shark-chase/pull/64
- CJ asked for "Add times" after a mock checked it fits at 320px.
- Added: NAV-07
- Replaced: NAV-05 → NAV-07
- Changed in place: SETUP-09, ADD-07 (wording)

### 2026-12-07 · Grown-up Home: Coming up, Last meet, This season's goals
- PR: https://github.com/swim-dad/shark-chase/pull/63
- CJ picked layout B from the mockups ("B1": a colored tag on each goal naming what it is).
- Added: VIEW-32–36. Decided while building, please confirm: the separate "<name>'s progress" list is gone (new bests are tags
  in Last meet, cuts made its green box), the birthday line sits in Coming up, goals sort closest first by %, the no-goal
  events open to a list, two equal columns on a computer.
- Replaced: VIEW-09 → VIEW-32, VIEW-30 and VIEW-31 → VIEW-33, VIEW-17 → VIEW-34, VIEW-10 → VIEW-35, VIEW-24 → VIEW-36
- Changed: VIEW-12 (cuts made box), VIEW-13 (wording), VIEW-25 (new bests no longer have ×)

### 2026-12-07 · Beast mode: soft glow and drawn wisps
- PR: https://github.com/swim-dad/shark-chase/pull/62
- Added: LOOK-16 (CJ picked option F)
- Replaced: LOOK-13

### 2026-12-07 · New tabs: Home · Goals · Add · Meets · Swimmers
- PR: https://github.com/swim-dad/shark-chase/pull/51
- CJ picked the full reorganization from the mockups ("go with your picks": Swimmers, Results inside Meets, settings behind ⚙, same tabs in both views).
- Added: NAV-05, TEAM-17, TEAM-18; NAV-06 (decided while building; CJ confirmed it, and TEAM-14 and TEAM-15, before merging)
- Replaced: NAV-01 → NAV-05, TEAM-03 → TEAM-17, TEAM-05 → TEAM-18

### 2026-12-07 · Four beasts, swimming art, powering up
- PR: https://github.com/swim-dad/shark-chase/pull/52
- Added: CHASE-12, CHASE-13, HOME-26, HOME-27 (tie rule decided while building, please confirm), ONB-07–10, LOOK-13–15
- Replaced: CHASE-07, HOME-04, ONB-01, ONB-03, ONB-04, ONB-05
- Fixed: with reduced motion, beasts vanished from still chase lanes most of the time.

### 2026-12-07 · Grown-up Home: To do and <name>'s progress
- PR: https://github.com/swim-dad/shark-chase/pull/49
- Added: VIEW-30 (CJ: split To do; call the rest "Nitro's progress"; app updates out of it), VIEW-31 (CJ: big buttons with a
  count, start closed, 22px). Decided while building, please confirm: blue dots and count for progress, progress right under
  To do and hidden when empty, new bests at the latest meet as a progress item hidden by × until the next meet, What's new cut
  to two lines at the bottom, "Nothing right now" when To do is empty, open buttons stay open until a reload.
- Replaced: VIEW-11 → VIEW-30
- Changed: VIEW-09, VIEW-12, VIEW-13, VIEW-24, VIEW-25 for the two buttons and the What's new line

### 2026-12-07 · Confirmed: setup, team comparisons, review and paste details
- PR: https://github.com/swim-dad/shark-chase/pull/50
- Confirmed by CJ (were "decided while building"): SETUP-10, TEAM-16, SYNC-19, SYNC-20, ADD-08. Still waiting: TEAM-14, TEAM-15.

### 2026-12-07 · Several swimmers, stage 3: paste team results and the sample team
- PR: https://github.com/swim-dad/shark-chase/pull/48
- Built: ADD-07, SAMPLE-06, SETUP-09, TEAM-01 (all now live; setup's note has its last sentence)
- Added: ADD-08 (decided while building, please confirm)
- Several swimmers is now fully built (TEAM, SYNC-07–20, ADD-06–08, SAMPLE-06).

### 2026-12-06 · Several swimmers, stage 2: sync format 3 and the review
- PR: https://github.com/swim-dad/shark-chase/pull/47
- Built: SYNC-07–15, SYNC-17, SYNC-18, MORE-06 (now live)
- Added: SYNC-19, SYNC-20 (decided while building, please confirm)
- Changed: SYNC-18 is built inside the review (every removal is a call; at 5 or more the review offers Delete them / Keep them)
- Format: files are format 3 (several swimmers, `got`, `pick` on items, `pdel`); this copy still reads format 2 files and backups.
  Older copies refuse format 3 and ask to update (REL-18).
- Still to build: ADD-07 and the rest of SETUP-09; SAMPLE-06

### 2026-12-06 · Code checks: ESLint, review before a PR, repo settings
- PR: https://github.com/swim-dad/shark-chase/pull/46
- Added: TECH-14 (CJ asked for it)
- Changed: SEC-13 and SEC-05 to build → live (private vulnerability reporting is on; the `main` ruleset requires `build`)
- Working rule (CLAUDE.md): sessions run `/code-review` on the branch before opening a PR.

### 2026-12-06 · Several swimmers: Team comparisons and grown-up setup
- PR: https://github.com/swim-dad/shark-chase/pull/44
- Built: TEAM-07, TEAM-08, TEAM-13 (now live); SETUP-09 (partly: the note's sentence about pasting team results waits for ADD-07)
- Added: SETUP-10, TEAM-16 (decided while building, please confirm)
- Fixed: an event page crashed when the goal sat off the top of the times chart.
- Still to build: stage 2 (SYNC-07 Send picks swimmers, SYNC-09–15, MORE-06's review); ADD-07 and the rest of SETUP-09; SAMPLE-06

### 2026-12-06 · Security
- PR: https://github.com/swim-dad/shark-chase/pull/42
- Added: SEC-01–14 (new area SEC), TECH-12, TECH-13, HOME-25, SYNC-17, SYNC-18, REL-21
- Changed: TECH-04 → TECH-11 (fonts ship inside the app; no Google Fonts)
- Parked: a PIN or lock, on-phone encryption, an own domain, a one-tap move page
- Paused after round 3 on `csjudy/shark-chase` and finished here after the repo moved (TECH-12). Renumbered
  SYNC-07/08 → SYNC-17/18 after #36 merged (it took SYNC-07–16).
- Checked during the session: a booby-trapped sync file (code in meet, note, goal, cut set, name and meet link) ran
  nothing on any screen; git history has no real swimmer data and commits use the noreply email.
- Build plan: this PR is decisions, `SECURITY.md` and the CLAUDE.md rules. Next, a security build PR (TECH-11, SEC-07,
  SEC-08, SEC-12); then the sync and Home changes (SYNC-17, SYNC-18, SEC-09, SEC-10, HOME-25).

### 2026-12-06 · Several swimmers, stage 1: storage, switcher, Team screen
- PR: https://github.com/swim-dad/shark-chase/pull/1
- Built: TEAM-02–05, TEAM-09–12, TEAM-14, ADD-06, MEETS-07, SYNC-16, TEAM-06 (live); TEAM-01, TEAM-13, SYNC-07, SYNC-08, MORE-06 (partly)
- Added: TEAM-15 (decided while building, please confirm)
- Decided while building, for CJ to confirm: until stage 2, a changes file carries the swimmer who is open (switch to
  send another) and the format stays 2; a file without an id from an older copy goes to the swimmer with the same name
  and birth month; a meet ticked for everyone stores no list, so a swimmer added later is in it; picking a swimmer on Add
  switches the whole app; the Sync screen also says "Another swimmer in the family? + Add a swimmer"
- Moved over from csjudy/shark-chase (PR 37 there) and rebased onto grown-up view (#35), so the grown-up icon of TEAM-06 is
  built here too; Team's intro line and the "Added …" note get grown-up words (no sharks).
- Still to build: TEAM-07/08; SETUP-09 and the setup note (TEAM-13);
  stage 2 (SYNC-07 Send picks swimmers, SYNC-09–15, the backup reminder and review in MORE-06); ADD-07; SAMPLE-06

### 2026-12-06 · Parent view, built
- PR: https://github.com/swim-dad/shark-chase/pull/35
- Built VIEW-01–24, SETUP-08, SAMPLE-05 (now live), with the "Grown-up view" wording from #36. SYNC-16 stays to build (its view line is
  built; the icon-only Sync waits for several swimmers).
- Added VIEW-25–29. Decided while building, for CJ to confirm: To do items keep their notices' ways out (VIEW-25); joining asks
  first, a backup restore doesn't (VIEW-26); the name leaves the app bar on narrow phones (VIEW-27); the one-time line stays
  until closed and not after setup (VIEW-28); chart label and "Set next goals" in grown-up view (VIEW-29)
- Built on a new branch because the decisions branch (#34) had merged and couldn't be restarted.

### 2026-12-06 · Several swimmers: families and teams
- PR: https://github.com/swim-dad/shark-chase/pull/36
- Added: TEAM-01–14 (new area TEAM), SETUP-09, ADD-06, ADD-07, MEETS-07, SYNC-07–14, SAMPLE-06, MORE-06, TEAM-L01 (all to build)
- Changed: LATER-01 → TEAM-01 (siblings is no longer on hold), SYNC-04 → SYNC-15 (who's behind, per phone), SYNC-06 → SYNC-16
  (icon-only Sync with 2+ swimmers)
- Wording: "Parent view" is now "Grown-up view" in VIEW-01–24, the VIEW area name and SAMPLE-05 (IDs kept: nothing built yet).
  Grown-up covers parents and coaches. Planned for #34 before it merged; done here instead.
- Ruled out: a separate Coach setup choice (grown-up covers it), sending by family name (coaches tick swimmers),
  a "plain stats" setting (grown-up view does it), ranking phones so one side's calls win
- Parked: groups inside a team (TEAM-L01)
- Decided while building, for CJ to confirm: TEAM-14 (per-swimmer memory, upgrading older phones), review switches to
  headings per swimmer past ~8 calls, "Team" as the heading without a team name
- Build in stages: (1) storage, switcher, Team screen; (2) sync format 3 and the review; (3) paste team results (ADD-07).

### 2026-12-06 · Swimmer view and parent view
- PR: https://github.com/swim-dad/shark-chase/pull/34
- Added: VIEW-01–24 (new area VIEW)
- Changed: SETUP-01 → SETUP-08 (setup asks who uses the phone), SYNC-03 → SYNC-06 (This phone shows the view),
  SAMPLE-03 → SAMPLE-05 (sample bar offers the other view)
- Decided while building, for CJ to confirm: the goals table and the events table on parent Home are one table (VIEW-10);
  Strengths says "goal" in parent view (VIEW-20)
- Out of scope: siblings (LATER-01), coaches, a PIN, any server or synced data change
- Renumbered SETUP-06 → SETUP-08 after #30 and #31 merged (they took SETUP-06 and SETUP-07).
- To build in the next PR.

### 2026-12-06 · Goals and sharks, built
- PR: https://github.com/swim-dad/shark-chase/pull/33
- Built GOAL-07–18, LOOK-08, LOOK-09, HOME-23, HOME-24, SETUP-06 (now live); GOAL-05 and GOAT-05 point at the ladder and the sheet.
- Decided while building, for CJ to confirm: a caught picked shark also gets a Home card (HOME-23); the age-group line shows
  for 30 days (GOAL-15); the ladder is read-only on view-only phones (GOAL-09); Pick your shark starts on the cut the card
  names (GOAL-10); the sheet starts on No date (GOAL-10); club or state cuts use a small paste box on the event page, editing
  stays in setup (GOAL-16); the sample swimmer has a 200 Free dream (SAMPLE-02)
- Built on a new branch because the decisions branch (#30) had merged and couldn't be restarted.

### 2026-12-05 · Disclaimer: built by a swim dad with AI help, not coaching
- PR: https://github.com/swim-dad/shark-chase/pull/31
- Added: LOOK-10–12, SETUP-07, GOAL-19, GOAL-20, MORE-04, MORE-05
- Parked: terms and privacy policy pages wait for the App Store version (TECH-L01)
- Decided while building, for CJ to confirm: the "announce once in What's new" call lives in MORE-04 rather than its own REL row
- Renumbered SETUP-06 → SETUP-07, GOAL-07/08 → GOAL-19/20, LOOK-08–10 → LOOK-10–12 after #30 merged (it took those IDs).

### 2026-12-05 · Goals and sharks
- PR: https://github.com/swim-dad/shark-chase/pull/30
- Added: GOAL-07–GOAL-18, LOOK-08, LOOK-09, HOME-23, HOME-24, SETUP-06 (all to build)
- Changed: GOAL-01 → GOAL-11 (goal date optional, dream added), GOAL-03 → GOAL-10 (the sheet starts on the closest faster
  cut), GOAL-04 → GOAL-09 (shark ladder instead of one card and a dropdown), GOAL-06 → GOAL-18 (optional date, GOAT not
  "Goal hit!"), HOME-06 → HOME-24, HOME-18 → HOME-23 (caught default sharks get a card), SETUP-03 → SETUP-06 ("Default goal")
- Kept: GOAL-02 (USA sharks follow the age group), GOAL-05 (beaten cuts ticked), CHASE-05 (default shark from setup)
- Renumbered HOME-22, HOME-23 → HOME-23, HOME-24 after #28 merged (it took HOME-22).
- Decided while building, for CJ to confirm (in the build PR): a caught picked shark also gets the HOME-23 card; the
  GOAL-15 age-group line shows for 30 days; the ladder shows on view-only phones but can't be tapped; older app copies
  handle a goal with no date
### 2026-12-05 · Meets tab: Add meet up top, meet sheet card
- PR: https://github.com/swim-dad/shark-chase/pull/29 (mockups on the "Meets tab: Add meet + meet sheet options" design canvas)
- Added: MEETS-03–05
- Decided while building: with meets but no races the sheet card waits too ("Add some races…", MEETS-04);
  only past meets shows "No upcoming meets" with the Show past meets switch, and the heading reads "All meets" when it's on
  (MEETS-06). CJ kept both as built; MEETS-06 recorded in #32.

### 2026-12-05 · Hero names the sweating events
- PR: https://github.com/swim-dad/shark-chase/pull/28
- Changed: HOME-14 → HOME-22 (CJ: say which events the shark is sweating you on)
- Decided while building, for CJ to confirm: with none sweating, the beast-mode events are named instead; 3 or more show "N events" with the list underneath

### 2026-12-05 · Home rework: hero, next catches, favorites
- PR: https://github.com/swim-dad/shark-chase/pull/22 (mockups on the "Shark Chase Home header options" design canvas)
- Added: HOME-12–21, GOAT-08, REL-20
- Changed: HOME-05 → HOME-12 (Shark chase first and default), HOME-02 → HOME-15 (2 days, in the hero's place),
  HOME-11 → HOME-21 and REL-08 → REL-20 (GOATs and the meet prompt left the notice list), GOAT-03 → GOAT-08 (banner → hero slide)
- Decided while building, for CJ to confirm: reduced motion stops the hero changing on its own (HOME-22); the regular GOAT
  and "last meet" messages skip what an alert says (HOME-16); a star on the event page too (HOME-19)

### 2026-12-05 · Versions and release notes
- PR: https://github.com/swim-dad/shark-chase/pull/26
- Added: REL-01–REL-19 (new area REL), HOME-11
- Changed: HOME-01 → HOME-11 (What's new joins the notice order after the meet prompt)
- Parked: REL-L01 (push/email, ruled out), REL-L02 (App Store notes, deferred), REL-L03 (backfill, ruled out)
- Built in https://github.com/swim-dad/shark-chase/pull/27 (rows flipped to live there).

### 2026-12-05 · Backfill from the built app
- PR: https://github.com/swim-dad/shark-chase/pull/23
- Recorded everything live as of PR #20, from CLAUDE.md, the PR history and the code. Moved CLAUDE.md's
  "Product decisions so far", "Look and voice" and "Ideas not built yet" here.
- Added: TECH-01–10, CHASE-01–09, CUTS-01–05, LAUNCH-01–04, ONB-01–06, SETUP-01–05, NAV-01–03,
  HOME-01–07, ADD-01–05, GOAL-01–06, GOAT-01–07, SYNC-01–04, SAMPLE-01–04, MEETS-01–02, MORE-01–02,
  DESK-01–03, LOOK-01–07
- Parked: LATER-01 (later built as TEAM-01), CUTS-L01, CUTS-L02, GOAL-L01, ADD-L01, TECH-L01 (renumbered from LATER-02 to LATER-06)
- Open: Q-01–08 (found in code, for CJ to confirm). CJ kept Q-01 and Q-03–08 as built → HOME-08, HOME-09,
  MORE-03, SYNC-05, HOME-10, CHASE-10, CHASE-11. Q-02 (Home card order) stays open for the Home session.
- Added NAV-04 for the iOS 26 header fix that merged meanwhile (#21).
