# Shark Chase backlog

Ideas for later: things we decided not to build now, ideas CJ sends in, and ideas we ruled out (kept so they
aren't proposed again). Nothing here is decided. When an idea is picked up, it goes through `/think-tank` (or
straight to building if it's small and clear), becomes rows in [DECISIONS.md](DECISIONS.md), and moves to **Built**
here. Before suggesting a new idea, check this file: if it's here, start from its notes instead of redoing the work.

## Rules

- **IDs:** `<AREA>-Lnn`, using the ledger's area prefixes (see the Areas table in DECISIONS.md): `SYNC-L01` is
  Sync's first later item. IDs are permanent: never renumber or reuse one. An idea that moves to another section
  keeps its ID. A new area prefix is added to DECISIONS.md's Areas table first.
- **Status:** `idea` (raw, not thought through), `shaped` (thought through: options weighed, a recommendation, ready
  for think-tank or building), `parked` (decided not now; the row says why and what would bring it back),
  `ruled out` (decided no; the row says why).
- **Row:** one line, enough for CJ and Claude to recall the idea. **Card:** ideas that were already worked through
  also get a short card under their section's table (options considered, what was recommended, blockers, related
  IDs, what would bring it back), so the thinking isn't redone.
- **New:** ideas not yet sorted into an area (a pasted list, say) go here first and move to their area when next
  touched.
- **Built:** a built idea moves to the Built table with the decision IDs it became. Nothing is deleted.
- **Capture:** whenever something is parked or ruled out (in a think-tank session or in chat: "not now", "skip
  that"), add it here in the same PR and list it under a **Backlog** line in the PR description. A list CJ pastes
  gets its own small `Backlog: …` PR (a silent CHANGELOG entry).
- `tests/ledger.py` checks this file with the ledger: no duplicate IDs, well-formed rows, sections match the
  prefix, Built rows point at real decisions, and no citations of missing IDs.

## New

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|

## TECH · How it's built

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| TECH-L01 | App Store version | parked | Costs money and review risk; the web app does the job (TECH-02). Bring back if families ask for it in the App Store or iPhone sharing (SYNC-32) becomes a real pain. | 2026-12-05 |
| TECH-L02 | Own domain for the app's address | parked | The free GitHub organization (TECH-12) already keeps CJ's name out of the address. | 2026-12-06 |
| TECH-L03 | One-tap move page to carry data to a new address | parked | No real users yet, so backup-and-load was enough for the move (TECH-13). Bring back if the address ever moves again with real families on it. | 2026-12-06 |

#### TECH-L01 · App Store version
- Worked out: needs a wrapper app around the web app, the $99/yr Apple developer fee, and builds on Codemagic's cloud Macs (CJ has no Mac).
- Risk: Apple's guideline 4.2 rejects thin web wrappers, so it would need some native features to pass.
- Would unlock: receiving files and AirDrop on iPhone (SYNC-32), App Store release notes (REL-L02), terms and privacy pages (LOOK-12).

#### TECH-L02 · Own domain
- Security session, question 11: a. keep `csjudy.github.io` · b. free organization, keep `csjudy` · c. own domain · d. rename the account (ruled out). CJ picked b (TECH-12).
- An own domain costs a yearly fee and each phone's data lives under the address, so switching later is another move (TECH-L03).

#### TECH-L03 · One-tap move page
- Security session, question 12: a. one-tap move page · b. backup and load. CJ picked b because only CJ and a couple of testers used the app.

## CUTS · Time standards

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| CUTS-L01 | Long course meters (LCM) | parked | Short course only for now (CUTS-01); the app lists LCM as "coming later". Bring back for summer long course season. | 2026-12-05 |
| CUTS-L02 | Sectionals cuts for girls and for other sections | parked | Only the boys' Section 2 sheet was available (CUTS-04). Needs the sheets; families can paste their own cuts meanwhile (CUTS-05). | 2026-12-05 |

## ONB · Walkthrough

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| ONB-L01 | The three-page How it works walkthrough (Maya's five meets, Meet the shark, Pick your beast) | parked | E has HOW TO PLAY and Get started instead (ONB-26). Bring back pieces if new families get lost. | 2026-12-10 |

#### ONB-L01 · The walkthrough (parked)
- **What it was:** after Get started, three swipeable pages: Set and track goals (with Meet the shark), Maya's five meets turning her into Honey, Pick your beast (ONB-12, ONB-17–ONB-22, LAUNCH-04, LOOK-21).
- **Where:** tag `classic`: `app/avatars/onb.html`, `onb.js`, `onb.css`, Maya's art from `app/avatars/gen_kid.py`, the launch flow in `app/index_src.html`, tests `tests/walkthrough.py`, `tests/launch_to_walkthrough.py`, `tests/replay_intro.py`.

## SETUP · Setup

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| SETUP-L01 | A separate Coach choice in setup | ruled out | Grown-up setup covers parents and coaches (SETUP-09). | 2026-12-06 |

## HOME · Home

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| HOME-L01 | Show events in the standard event order | shaped | Decided 2026-12-10 as HOME-30 (option b); moves to Built when built. From CJ's list. Researched (card): only high school has one fixed meet order; club meets vary; the app already uses USA Swimming's stroke order. Touches Q-02. | 2026-12-08 |
| HOME-L02 | The Home hero and the "Your next catches" carousel | parked | E's Home is the goals list (HOME-29). Bring back pieces if Home feels flat. | 2026-12-10 |

#### HOME-L01 · Events in standard event order
- **High school:** one fixed order at every meet (NFHS): 200 Medley Relay, 200 Free, 200 IM, 50 Free, diving, 100 Fly, 100 Free, 500 Free, 200 Free Relay, 100 Back, 100 Breast, 400 Free Relay. It covers only 8 individual events: no 50 Back/Breast/Fly, 100 IM, 200 Back/Breast/Fly, 400 IM, 1000 or 1650.
- **Club (USA Swimming) meets:** no standard. Each host sets the order in its meet announcement, often split over sessions and days, alternating girls and boys, with distance events on their own. Summer and rec leagues have their own orders too.
- **The common reference order** is stroke then distance: 50 to 1650 Free, Back, Breast, Fly, then IM. USA Swimming's motivational standards sheets and US Masters' qualifying times list events that way, and it's what the app already uses everywhere (`ORDER` in main.js). The catches (HOME-23) and the hero (HOME-22) sort by how close each shark is instead.
- **Options when picked up:** a. keep stroke order (it's the standard); b. a setting for high school meet order (the 8 high school events in meet order, the rest after in stroke order), default on for swimmers with a high school state; c. a meet's own results in the order they were swum, using the event numbers in pasted results (`tpParse()` already reads "Event 3 Boys 100 Yard Freestyle"; the number isn't saved today). b and c can go together.
- Leaning: b for lists across the app if CJ's family thinks in meet order, plus c for one meet's results. Settle Q-02 (Home cards stroke order vs closest first) in the same session.
- Sources: high school order from NFHS-based state rules (e.g. Idaho HSAA rules, IHSA state schedule); club orders from meet announcements (e.g. LSC meet books, team event-order pages); USA Swimming 2024–2028 motivational standards (SCY sheet).

#### HOME-L02 · Hero and catches (parked)
- **What it was:** a full-width hero band with beast, shark or GOAT art and one rotating message (new GOATs, new bests, "This season"), minimizable; then a swipeable card per uncaught event, closest first; favorites filter; Cards and Shark chase views (HOME-12, HOME-16, HOME-17, HOME-19, HOME-20, HOME-22–HOME-24, HOME-26, HOME-27).
- **Where:** tag `classic`: `renderHome()` and the hero code in `app/main.js`, `app/chase.css`, test `tests/home_hero.py`.

## STR · Strengths

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| STR-L01 | The Strengths view: scouting report card and the numbers under it | parked | Not one of E's handful of features (VIEW-L02). Bring back, maybe simplified, if families miss it. | 2026-12-10 |

#### STR-L01 · Strengths (parked)
- **What it was:** a third Home view: a dark scouting report card (a profile like The Rookie or Sprint Specialist, five stat bars, Superpower, Secret weapon, the beast you swim like), then panels for closest events, strokes, most improved and USA levels; grown-up view had an "At a glance" panel instead (STR-01–STR-06).
- **Where:** tag `classic`: `app/strengths.js` (`scout()`, `scoutPar()`), its CSS in `app/main.css`, tests `tests/scout_report.py`, `tests/strengths_backup.py`.
- **Performance if it returns:** load it only when opened, and keep it out of Home's first paint.

## ADD · Adding times

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| ADD-L02 | Unofficial times that official results replace later | shaped | From CJ's list. Type a time at the meet as unofficial (from the scoreboard); pasting the official results from SwimCloud later resolves it. Card has the design so far. | 2026-12-08 |

#### ADD-L02 · Unofficial times, resolved by official results
- **CJ's intent:** at the meet you type what the scoreboard says and mark it unofficial. Later you paste the official results from SwimCloud (ADD-03, ADD-07) and they resolve the unofficial time: it becomes official, with the official time if it differs.
- **Why it's needed today:** a paste only skips a swim that's "already here" when event, day *and time* match exactly (`findDupe()` in main.js). A scoreboard 58.4 and an official 58.43 for the same event and day become two swims (the review's likely duplicates, SYNC-10, only cover two different phones).
- **Resolving on paste:** a pasted swim matches an unofficial one with the same swimmer, event and meet day (any time). The paste review shows it as "Replaces your unofficial 58.4 → 58.43" (or "Confirms your unofficial 58.43"), ticked by default; the swim keeps its id, note and anything else, so it syncs as an edit, not a new swim plus a removal. Two unofficial swims of one event on one day (prelims and finals) wait for a pick.
- **Marking it:** an "Unofficial" toggle on One race (maybe on by default when the meet is today), a small "Unofficial" tag on the swim in Results and the event page, and a way to mark it official by hand when there are no results to paste.
- **Leaning on what it counts for:** it counts straight away (the PR, beast mode and GOAT moments happen at the meet, when they matter), shows as unofficial, and the moment re-runs quietly if the official time changes things: a lost PR or GOAT just updates, no second celebration for the same swim.
- **To settle when picked up:** does an unofficial time count toward cuts made in grown-up view; how long before Home nudges "3 unofficial times from Winter Classic: paste the results?"; the field name (e.g. `unof: 1`), which syncs per field like the rest (TECH-07).

## GOAL · Goals

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| GOAL-L01 | Edit a set of your own cuts from the goal planner | parked | Adding a set works from the planner (GOAL-16); editing one stays in setup. Bring back if families fix typos in pasted cuts mid-season. | 2026-12-05 |
| GOAL-L02 | Add a time from the goal | idea | Decided 2026-12-10 as ADD-09; moves to Built when built. From CJ's list ("Add time at goal"). An Add a time button on the goal (event page's goal panel, maybe the catch cards) so a swim goes in where you're looking at the goal, with the event already filled in. | 2026-12-08 |
| GOAL-L04 | The dream mapper (Dream bigger), focus chips and "How hard?" in the goal sheet | parked | E's goal screen is the ladder only (GOAL-38). Saved dreams stay in the data and show as the ladder's dashed rung. | 2026-12-10 |
| GOAL-L05 | A big goal: one meet (Sectionals) is the shark, each event's cut for it is a goal under it, and meet times are milestones | parked | Mocked as H, J, K, I and a clickable flow on the season-plan canvas. It reworks GOAL-07 (one shark per event), so it needs CJ's call; the road (GOAL-29) was built first. | 2026-12-11 |
| GOAL-L07 | Bigger steps at rested meets, and changing one step by hand | parked | The road uses even steps worked out fresh (GOAL-29), so nothing is saved or synced. Bring back if even steps feel wrong before a taper meet. | 2026-12-11 |
| GOAL-L08 | Show the road's steps elsewhere: Home's next-meet targets (the goal card's aim times are built: MEETS-17), steps inside the ladder, a season table of every event × meet | idea | Mocked as C, F, J and B on the season-plan canvas. The road (GOAL-29) is the one place for now, plus one Next up line at the end of the ladder (GOAL-29). | 2026-12-11 |
| GOAL-L09 | A "Road to NY Sectionals" card above the goal panel: the next meet's aim, a step bar and "See the road ›" | parked | Mocked as plain B on the road-vs-ladder canvas; CJ picked the Ladder \| Road switch (GOAL-29). Bring back if families still miss the road. | 2026-12-11 |
| GOAL-L10 | Arcade's road as a world map: a dotted path zigzags across a pixel pool from YOU to the boss shark | parked | Mocked as arcade B on the road-vs-ladder canvas; CJ picked the level list (GOAL-30): times stay big and easy to scan, and a long season needs no scrolling map. | 2026-12-11 |
| GOAL-L11 | A gold pixel crown on the BOSS FIGHT shark, both sharks the same size | parked | Mocked as A2 on the road-vs-ladder canvas; CJ picked a smaller MINI BOSS shark instead (GOAL-30). | 2026-12-11 |

#### GOAL-L05 · A big goal with milestones (parked)
- **Shape mocked:** Set a big goal (pick the meet, cuts due by the last meet before it, tick the events, Start the chase) → a plan screen with the meets and each event's milestone time → after each meet, hit or short, and the rest worked out again → "You swim 3 events at Sectionals!" → set the next big goal. Home's card shows the next stop's milestones. Arcade: BOSS with one block per cut, a WORLD MAP of levels.
- **Why parked:** it makes the shark a meet instead of an event's time (GOAL-07, LOOK-08/09, the arcade lane). The road (GOAL-29) gives the meet-by-meet view without that rework.
- **Open when picked up:** one big goal at a time or more; does one cut mean "you're in" for every meet; where the meet's cuts come from (the built-in sets, or a paste at the meet pick, CUTS-05).

#### GOAL-L03 · Meet-by-meet plan to a goal
- **CJ's idea:** help the swimmer see how to get to a cut by a date: with a goal of Sectionals by a date, what's a realistic time at each meet leading up to it.
- **What's there today to build on:** the goal date can be one of the next meets (GOAL-10); "How hard?" shows the drop needed; the dream mapper maps a dream over seasons (GOAL-17); meets have dates and who's swimming (MEETS-07); the walkthrough already tells this story with Maya's five meets (ONB-19), which is close to what the plan would look like.
- **Shape to explore:** a staircase from the current best to the shark, one step per meet before the goal date ("Winter Classic 58.9 · Holiday Invite 58.4 · Champs 57.8"), shown on the event page chart or the chase lane, re-spread after each meet from the new best.
- **Rules to keep:** one shark per event (GOAL-07), so steps are markers like the dream, never second sharks; no beast mode or GOAT for a step. Grown-up view needs a plain version (VIEW).
- **To settle when picked up:** even steps vs. bigger drops at rested or championship meets; what happens when a meet beats or misses its step; whether steps are saved (and synced) or worked out each time; whether it's per event or one plan across events for a season (GOAL-18).

#### GOAL-L04 · Dream mapper and goal-sheet extras (parked)
- **What it was:** Dream bigger worked out a rough path to a dream time from past swims (GOAL-17, GOAL-20); focus chips with "Ideas to try" (GOAL-19); Comfortable / Realistic / Stretch for an own time (GOAL-16).
- **Where:** tag `classic`: the goal sheet `#gs` in `app/main.html`, dream and focus code in `app/event.js`.

## SYNC · Sync

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| SYNC-L01 | A sync server so phones stay in step without sending anything | parked | Needs a server and accounts (TECH-01). CJ chose fewer taps, Android share and QR codes instead (SYNC-29–32). | 2026-12-08 |
| SYNC-L02 | Send changes by family name | ruled out | Coaches tick the swimmers to send instead. | 2026-12-06 |
| SYNC-L03 | Rank phones so one side's calls always win in the review | ruled out | Concurrent changes stay a call for whoever loads the file (SYNC-19). | 2026-12-06 |
| SYNC-L04 | Fewer steps to sync | idea | From CJ's list. Same-room sync (SYNC-29–32) already cut steps; start from the card. | 2026-12-08 |

#### SYNC-L01 · Sync server
- CJ asked what would make sync seamless, "like actually enabling AirDrop". Options were fewer taps to get changes, Android's share sheet, QR codes in the same room, a sync server, or an App Store app (TECH-L01). CJ: do the first three, since most sharing is in the same room (#79).

#### SYNC-L04 · Fewer steps to sync
- Done in #79: one chooser for Send and Get (SYNC-31), a QR code with only what changed (SYNC-29, SYNC-30), Android share into the app (SYNC-32).
- Still to look at: count the taps today for the common case (one phone adds a meet's times, the other gets them) and cut from there. A server (SYNC-L01) is the parked alternative; iPhone can't receive files into a web app (TECH-L01).

## MEETS · Meets

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| MEETS-L01 | A season tag on each meet ("Varsity HS 2026"), so the goal card's past meets are that season's only | parked | The card's season is "since Sep 1" (ADD-05, MEETS-17). Bring back if club and high school meets overlap and the wrong meets show on the card. | 2026-12-14 |

#### MEETS-L01 · A season tag on each meet (parked)
- **Shape weighed:** an optional Season field on the meet form, filled in from the last one used; the goal card asks which season to show.
- **Costs:** every meet needs one, including swims pasted from results, which only carry a meet name (they'd be matched to a meet by name and date); the tags sync to every phone; a meet missing its tag drops off the card.
- **Today:** the card's past meets are the swims since Sep 1, grouped by meet name and date (MEETS-17).

## LOOK · Look and voice

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| LOOK-L01 | PR or PB, and add SB (season best) | idea | From CJ's list. Reopens LOOK-24 (PR everywhere) and adds season bests. | 2026-12-08 |
| LOOK-L02 | The comic art and its generators | parked | E uses no comic art (LOOK-27). Bring back for an App Store look, posters or a future design. | 2026-12-10 |
| LOOK-L03 | Large text on Android and computers | idea | LOOK-28 follows the iPhone's text size only (Safari's `-apple-system-body`, TECH-18). Android Chrome and desktop browsers have their own text settings; following them needs the base size from the browser's default instead of 16px. Bring back if an Android family asks. | 2026-12-10 |
| LOOK-L04 | Large text on an iPad's computer layout | idea | At 1024px+ with 2× text, plain's goal panel next to the event (the shark ladder) gets narrow and its names wrap. Phones are fine. Bring back if someone uses an iPad with large text. | 2026-12-10 |

#### LOOK-L01 · PR or PB, and SB
- LOOK-24 settled on "PR" for every best, new or current. Switching to PB would replace LOOK-24 (every tag, toast and sticker).
- SB is cheap: seasons start September 1 (ADD-05) and `seasonPBs()` already finds this season's bests for the Home "Powering up" badge (HOME-26). Places it could show: Results tags ("SB" when it's a season best but not a PR), the results screen, the grown-up Last meet.

#### LOOK-L02 · Comic art (parked)
- **What it was:** the cartoon style (LOOK-03–LOOK-05, LOOK-14–LOOK-16, LOOK-20, LOOK-21): the launch pool scene, the four beasts swimming and standing, the shark, results heroes (powering up, nerves 1–3), the GOAT "Sea Stack" celebration, Maya, beast pages.
- **Where:** tag `classic`: `app/avatars/` (gen.py, gen_more.py, gen_shark.py, gen_goat.py, gen_train.py, gen_kid.py, gen_wisps.py, topdown.py and the SVGs), `app/launch/` (gen_fincomic.py, fin2.css, fin2_keys.css), `app/chase_assets.js`.
- **Bring back:** copy the generator and its SVGs from the tag, and run gen_wisps.py last (CLAUDE.md, "Beast aura").

## REL · Versions and release notes

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| REL-L01 | Push notifications or email about updates | ruled out | Needs a server (TECH-01). | 2026-12-05 |
| REL-L02 | App Store release notes | parked | Comes with the App Store version (TECH-L01). | 2026-12-05 |
| REL-L03 | Backfill the changelog with PRs from before #27 | ruled out | CJ chose to start fresh (REL-05). | 2026-12-05 |
| REL-L04 | The big-update page (a full comic page over Home, once, for a big update) | parked | E keeps the bar, list and Home card (REL-22). | 2026-12-10 |

#### REL-L04 · Big-update page (parked)
- **What it was:** REL-11, REL-12: a comic page with a sunburst, the title and lines, "Try it" and "Later", once per phone.
- **Where:** tag `classic`: `app/news.js`, `app/news.css`, test `tests/release_notes.py`.

## SEC · Security

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| SEC-L01 | A PIN or lock on the app | parked | A lock adds a way to get locked out and protects little beyond the phone's own lock (SEC-04, SYNC-02). | 2026-12-06 |
| SEC-L02 | Encrypt the data on the phone | parked | Same reasoning as SEC-L01: the phone's own lock does the job (SEC-04). | 2026-12-06 |

## VIEW · Swimmer and grown-up view

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| VIEW-L01 | A "plain stats" setting | ruled out | Grown-up view does it (VIEW-20). | 2026-12-06 |

#### VIEW-L02 · A pared-down app
- **CJ's idea:** make a much more pared-down version of the whole app, and ask whether both a swimmer and a grown-up view are needed. Maybe keep it very simple with a handful of features that gamify it: keep the intro and How it works, strip much of the rest of the swimmer view.
- **What it would change:** two views per phone is a core decision (VIEW-01, VIEW-02: the game for kids, plain numbers for parents, same data); five tabs (NAV-07); the swimmer view's extras (Home hero, Strengths and scouting report, dream mapper, beast pages, What's new). A "plain stats" setting was ruled out before because grown-up view does that job (VIEW-L01).
- **Questions for the session:** which handful of game features stay (chase lane, powering up and beast mode, GOAT celebration, the walkthrough)? Is the simple app one view for everyone, or a simple swimmer view plus grown-up view for setup, meets and sync? What do families actually use (ask the testers)? What gets removed vs. hidden behind "More"?

## TEAM · Several swimmers

| ID | Idea | Status | Why / bring back when | Since |
|---|---|---|---|---|
| TEAM-L01 | Groups inside a team ("Varsity", "JV") that filter the Team view | parked | Everyone on the phone is one team (TEAM-04). A label on each swimmer; add when a coach asks. | 2026-12-06 |
| TEAM-L02 | Team comparisons (grown-up view's Compare: closest goal, fastest, per event) | parked | No coach uses the app yet; switching swimmers stays (TEAM-21). Bring back when a coach asks. | 2026-12-10 |

#### TEAM-L02 · Team comparisons (parked)
- **What it was:** the Team screen in grown-up view compared swimmers: All events or one event, ordered by % to their own goal with a Fastest toggle (TEAM-07, TEAM-08, TEAM-16).
- **Where:** tag `classic`: `teamStats()` and the Team screen in `app/team.js`, test `tests/team_compare.py`.

## Built

| ID | Idea | Became | When |
|---|---|---|---|
| GOAL-L06 | Pick which events the swimmer swims at each meet, so the road skips a meet for that event | MEETS-15, GOAL-31 (built in #93) | 2026-12-14 |
| GOAL-L03 | Plan a goal meet by meet, visually | GOAL-31, GOAL-28 (built in #91; the road moved into the goal panel in #92, and became the one road in #93) | 2026-12-11 |
| VIEW-L02 | A much simpler app: a handful of game features, one Plain / Arcade switch instead of two views | VIEW-42–VIEW-50, NAV-09, NAV-10, HOME-29–HOME-35, GOAL-22–GOAL-26, LAUNCH-05, LAUNCH-06, SETUP-11, SETUP-12, ONB-26, ONB-25, LOOK-25–LOOK-27 (built in #84–#87) | 2026-12-10 |
| ADD-L01 | Append new meet results as CJ sends them (paste from SwimCloud into Add → Paste) | ADD-03, ADD-07 | 2026-12-08 (recorded) |

## Renumbered

Old `LATER-NN` IDs from DECISIONS.md, renumbered when this file was made (2026-12-08). Old PRs and notes may still
cite them. LATER-01 (siblings) was built as TEAM-01 and stays in the ledger's Replaced table.

| Old | New | When |
|---|---|---|
| LATER-02 | CUTS-L01 | 2026-12-08 |
| LATER-03 | CUTS-L02 | 2026-12-08 |
| LATER-04 | GOAL-L01 | 2026-12-08 |
| LATER-05 | ADD-L01 | 2026-12-08 |
| LATER-06 | TECH-L01 | 2026-12-08 |
| LATER-07 | REL-L01 | 2026-12-08 |
| LATER-08 | REL-L02 | 2026-12-08 |
| LATER-09 | REL-L03 | 2026-12-08 |
| LATER-10 | TEAM-L01 | 2026-12-08 |
