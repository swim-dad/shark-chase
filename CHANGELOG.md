# Shark Chase changelog

Newest first: one entry per pull request, and the version is the PR number (REL-02). `build.py` reads this
file: the top entry is the version the app shows, and the `App:` lines are what families see in What's new.

Entry format:

```
## <PR number> · <YYYY-MM-DD merge date> · <silent|normal|big>[ · <screen to open>]
Title: <big updates only: the comic title, e.g. New moves!>
Picture: <big updates only, optional: a repo path, e.g. docs/screens/goal_planner.jpg>
- App: <one plain line for the app, second person, what you can do now>
- <plain notes for the repo>
```

- **silent**: repo only (fixes nobody needs to read about). No `App:` lines.
- **normal**: a What's new card on Home. 1–3 `App:` lines.
- **big**: a full-screen page once, then nothing on Home. `Title:` plus 2–4 `App:` lines. A screen after the
  level (`goals`, `races`, `meets`, `more`, `sync`, `add`) turns the button into "Try it".

The PR check fails without an entry for the PR's number (REL-15). Put the entry on top; when merging, keep it
on top of anything that merged meanwhile and set the date to the merge day.

## 99 · 2026-12-14 · silent
- Settings: How it works first, then a Swimmer info section; the View card is gone, the header's Arcade switch does it (MORE-09).

## 98 · 2026-12-14 · normal
- App: How it works has a second screen, Get started: add a meet, pick a goal, add a time. Tap a step to go straight there.
- How it works: HOW TO PLAY then Get started (ONB-26, replaces ONB-23). New plain devices get Get started after setup; View only devices skip it.

## 97 · 2026-12-14 · normal
- App: The sync reminder on Home has an × now. Tap it to hide the reminder until you next open the app.
- App: Settings › How it works has Play the intro: see the start screen, the title and How to play again.
- Home's sync strip: × hides it until the next open (SYNC-34). Arcade's strip text is dark again (it was white on pale orange). Settings › Play the intro (ONB-25).

## 88 · 2026-12-14 · normal
- App: On an iPhone, the text now follows your Text Size setting (Settings › Accessibility › Display & Text Size › Larger Text), up to twice as big.
- Bigger text (LOOK-28, LOOK-29, TECH-18): font sizes are relative, read from Safari's `-apple-system-body`; pixel art type at most 1.4×; large-text layout fixes; new `large_text.py`.

## 96 · 2026-12-14 · normal
- App: Each goal now shows how close you are as a percentage too, like "0.51 to go (0.8%)".

## 95 · 2026-12-14 · normal
- App: Share your goal card as a PDF from your phone: text it, email it or print it.
- App: The goal card now shows your times from the last 3 meets this season, your season best, and the date it was made.

## 94 · 2026-12-14 · silent
- The goal meet and season goals pickers are one dropdown with every upcoming meet (GOAL-38, GOAL-39); the chips stopped at 8.

## 93 · 2026-12-14 · normal
- App: Add the events you're swimming to each meet, and whether a meet needs a cut to get in.
- App: Every event now has one road to your goal. If your goal meet needs a cut, making it by the deadline is the mini boss.
- App: A goal now goes with a meet or a date.
- Meets carry `evs`, `cut`, `cutBy`; goals carry `mid`. One road per event (GOAL-31–37, MEETS-15/16); the ladder moved into the goal sheet.

## 92 · 2026-12-11 · normal
- App: Your goal's road is right on the event page now: switch between Ladder and Road, and the ladder shows your next meet's time.
- App: In arcade the road is a game: beat each level's target, take down the mini boss shark at your goal meet, then the boss fight at Sectionals.
- The road moves into the goal panel under a Ladder | Road switch, remembered per device; arcade LEVELs, MINI BOSS and BOSS FIGHT (GOAL-29, GOAL-30).

## 91 · 2026-12-11 · normal
- App: Give a goal a date on one of your meets, then tap See the road on its event page: a time to aim for at each meet on the way.
- App: Turn on Show benchmark times to see the other cuts along the road.
- The road to a goal at `#road/<event>`, linked from the ladder, with a benchmark switch that starts off (GOAL-27, GOAL-28).

## 90 · 2026-12-10 · silent
- The SHARK CHASE title in the header is bigger and the same size in arcade and plain (NAV-11).

## 89 · 2026-12-10 · silent
- The swimmer chip in the header shows only with 2 or more swimmers on the device (TEAM-22).

## 87 · 2026-12-10 · silent
- Cleanup (VIEW-L02 build 4 of 4): the parked comic art, its generators and the screens nobody could reach are out of the app and the repo (tag `classic` keeps them). The page is 869 KB instead of 1592 KB.

## 86 · 2026-12-10 · normal
- App: Arcade mode now opens with a PRESS START title screen.
- App: Settings › How it works is now one HOW TO PLAY screen, where you can also pick your beast.
- App: In Plain view, beating a goal now shows a "Goal made" screen and lets you pick the next one.
- First run (VIEW-L02 build 3 of 4): arcade launch, one setup screen with Pick a view, no walkthrough or ready screen. The comic launch and walkthrough are parked (tag `classic`).

## 85 · 2026-12-10 · normal
- App: Swimmer view is now Arcade mode: every event is a pixel pool lane where you chase the shark, turn into your beast and knock it out.
- App: Swim a PR and you get NEW RECORD!; beat your shark and it's STAGE CLEAR!
- App: Tap the gamepad at the top to switch between Arcade and Plain any time.
- Arcade mode (VIEW-L02 build 2 of 4): pixel sprites and fonts, Home lanes, HIGH SCORES, NEW RECORD / STAGE CLEAR, LEVEL SELECT, the computer cabinet. Strengths, the Home hero and carousel, Team comparisons and the beast pages are parked (tag `classic`). What's new is a Home notice with no big page (REL-22).

## 84 · 2026-12-10 · normal
- App: Grown-up view is now Plain view: one list of goals with how close each one is, and three tabs: Goals, Add time and Meets.
- App: Open an event and tap Chart to see every swim on a graph, with the beast mode zone marked.
- App: Adding a time from an event's page fills in the event, and today's meet if there is one.
- Plain view (VIEW-L02 build 1 of 4): new header with the pixel title, Sync button and gamepad; goals list with chips and meters; Settings › Event order; List | Chart on the event page. Swimmer view unchanged.

## 83 · 2026-12-10 · silent
- Decisions: a pared-down app with a Plain / Arcade switch (VIEW-L02, option E), all to build; parked pieces in BACKLOG.md.

## 82 · 2026-12-09 · silent
- Backlog: GOAL-L03 (meet-by-meet plan to a goal), VIEW-L02 (a pared-down app).

## 81 · 2026-12-09 · silent
- Backlog: CJ's first list of ideas (SYNC-L04, GOAL-L02, ADD-L02, LOOK-L01, HOME-L01).

## 80 · 2026-12-09 · silent
- BACKLOG.md: ideas for later by ledger area (`<AREA>-Lnn`), LATER-02–10 renumbered, nine parked or ruled-out ideas backfilled from the log; `tests/ledger.py` checks it.

## 79 · 2026-12-09 · normal
- App: In the same room? Tap Show a code and scan it on the other device. No files, no AirDrop.
- App: Send changes and Get changes now ask how: a code, a file or text. A file you open loads straight away.
- App: On Android, share a changes file to Shark Chase to load it.
- QR codes for sync (SYNC-30) with only what changed since the other device last confirmed (SYNC-29); the Send/Get chooser (SYNC-31); Android share target (SYNC-32). Vendors qrcode-generator 2.0.4 and jsQR 1.4.0 (CJ okayed, SEC-14).

## 78 · 2026-12-08 · normal
- App: Pick one event in Results and sort your swims by date or by time, fastest or slowest first.
- App: Your best time now says PR everywhere.
- App: On a computer, every page uses the same width, and Results shows each meet as a card.
- Computer page widths all 1100px (DESK-05); Meets list left with Add meet and the goal card right (MEETS-10); Settings in two columns (MORE-07); Results meet cards (MEETS-11) and the one-event list with Date/Time sort (MEETS-12); PR for every best (LOOK-24 replaces LOOK-19).

## 77 · 2026-12-08 · silent
- SHARK CHASE title keeps its drop shadow on phones and in setup (LOOK-23).

## 75 · 2026-12-08 · silent
- Ledger: CJ confirmed the scouting report's profile and pip thresholds and its "swims like" beast (STR-02, STR-03, STR-05).

## 76 · 2026-12-08 · normal
- App: On a computer, the menu is now one bar across the top, so every page gets the full width.
- App: Settings is the ⚙ at the top right, like on your phone.
- Computer layout: one blue top bar (DESK-04) with the fin logo (LOOK-22), the tabs, + Add times, view icons, Sync, the swimmer chip and ⚙; the sidebar and its next-meet card are gone.

## 74 · 2026-12-08 · normal
- App: How it works has a new page: follow Maya's season, one meet at a time, and watch her turn into Honey. Meet the shark from the first page.
- App: New bests are PRs now. You PR'd!
- How it works: Meet the shark, Set it up / The shark chase, Meet Maya with her meet row, Meet the beasts locked the first time (ONB-18–22); PR wording everywhere (LOOK-19); fact lightbulb, no hand-off links (LOOK-20); Maya's skin (LOOK-21).

## 72 · 2026-12-08 · normal
- App: Strengths has a scouting report now: what kind of swimmer you are, five stat bars, your superpower and the next shark to hunt.
- App: All your numbers are still there: tap All the numbers.
- Scouting report on top of Strengths (STR-01–06); grown-up view gets a plain At a glance panel.

## 71 · 2026-12-08 · silent
- Dev tools: ESLint 10 with @eslint/js 10 (replaces Dependabot #59/#61), three no-useless-assignment fixes; Dependabot PRs grouped per kind (SEC-07).

## 70 · 2026-12-07 · normal
- App: How it works is new: three quick pages on goals, chasing the shark (watch a swimmer turn into Honey), and picking your beast.
- App: Want to see it again? Settings → How it works.
- Walkthrough down from five pages to three (ONB-12–17); kid art from gen_kid.py (LOOK-18); renderPool takes a lane's beast.

## 69 · 2026-12-07 · normal
- App: Your name is now a button at the top, next to Shark Chase, even with one swimmer. Tap it to see your age group, your details, or to add a swimmer.
- App: The meet sheet is now called the goal card. Print it from Meets.
- Swimmer chip on every device (TEAM-20), menu with age group, Swimmer details / All swimmers and Add a swimmer; 23px title on narrow phones for everyone (VIEW-40); sidebar Sync icon only, level with the chip (SYNC-27); meet sheet → goal card (MEETS-08, MEETS-09).

## 68 · 2026-12-07 · normal
- App: Sync moved out of the top bar to make room. Find it first in Settings, or in the menu under the swimmer or heat-sheet button.
- App: Home now tells you when another device is missing your swims (tap Send), or when nothing has come in from one for a week (tap Get).
- Sync leaves the phone app bar (SYNC-24): Home strip, dot on ⚙, Settings Sync card (SYNC-25), view menu item (SYNC-26); unsent swims left the notices (HOME-28) and grown-up To do (VIEW-39). The sidebar's Settings link gets the gear too.

## 67 · 2026-12-07 · normal
- App: Pick your beast once: tap one in the intro, or in Swimmers → Your beast, and it's your beast in every event.
- App: Want a different beast for one event? Pick it right in the goal sheet, under the goal date.
- App: Grizzly is now The Powerhouse and Honey The Fighter, and each beast shows the kind of race it's best for.
- profile.beast and goal.bown (CHASE-14), names and best-for lines (CHASE-15), walkthrough pick (ONB-11), beast row in the sheet (GOAL-21).

## 66 · 2026-12-07 · silent
- Settings button and the goal gear on Home's catch cards are now a toothed gear; the old circle-with-rays read as a sun.

## 65 · 2026-12-07 · normal
- App: Switch between swimmer and grown-up view from the button at the top (the swimmer or the heat sheet).
- App: Give this device a name, like "Mom's phone" or "Family computer", so the others know who sent changes. Sync sends each device only the swimmers it has.
- Header view button and menu (VIEW-37), device names in setup, Sync and the sidebar (SYNC-21–23), "device" instead of "phone" (LOOK-17).

## 64 · 2026-12-07 · silent
- The Add tab and its screen read "Add times" (NAV-07); the sidebar's Settings gear shows its spokes again.

## 63 · 2026-12-07 · normal
- App: Grown-up view has a new Home: Coming up, Last meet and This season's goals, each with a big heading.
- App: Every goal shows what it is with a colored tag: a USA standard like BB, Sectionals, your own cuts or a time you picked.
- Grown-up Home rebuilt (VIEW-32–36): to-dos open under the next meet, cuts made in Last meet, goals closest first with kind tags.

## 62 · 2026-12-07 · silent
- Beast mode is a soft glow plus drawn wisps instead of a slow filter, so beast pages and results open straight away (LOOK-16).

## 45 · 2026-12-07 · silent
- Security build: fonts inside the app, no Google Fonts (TECH-11); page rule (CSP) with its test (SEC-08); actions and Playwright pinned, monthly Dependabot (SEC-07); word check for real names (SEC-12).

## 51 · 2026-12-07 · normal
- App: New tabs: Home, Goals, Add, Meets and Swimmers. They're the same whether you have one swimmer or five.
- App: Results are in Meets now, under Coming up | Results. Settings is behind the ⚙ at the top.
- App: Got more than one swimmer? Tap the name at the top to switch, or open Swimmers to see everyone.
- NAV-05, NAV-06, TEAM-17, TEAM-18: Swimmers tab holds details and Shark times; the chip opens a switch menu.

## 52 · 2026-12-07 · big · goals
Title: New beasts!
- App: Meet Honey the honey badger and Turtle the sea turtle. Pick one as the beast for any event when you set its goal.
- App: Your beasts swim now, and they light up when you hit beast mode.
- App: New best but not in beast mode yet? Your beast is powering up, and the meter shows how close you are.
- Grizzly and Honey fur fixed (no shorts line); Honey's lane cap is now a crown; reduced motion keeps beasts visible in still lanes.

## 49 · 2026-12-07 · normal
- App: Grown-up view: Home now has two big buttons, To do and your swimmer's progress (cuts made, new bests, moving up an age group), each with a count. Tap one to see the list.
- Grown-up Home: To do and <name>'s progress as big collapsed buttons with counts (VIEW-30, VIEW-31, replaces VIEW-11); What's new is a small line at the bottom (VIEW-13).

## 50 · 2026-12-07 · silent
- Ledger: CJ confirmed SETUP-10, TEAM-16, SYNC-19, SYNC-20 and ADD-08.

## 48 · 2026-12-07 · normal
- App: Got a whole meet's results? Paste them in Add: names are matched to the swimmers on this phone, you check them, and every swim lands in the right swimmer.
- App: New names from the results can be added as swimmers. Fill in their birth month afterwards for USA cuts.
- App: The sample swimmer Nitro now has two teammates, Jet and Blaze, so you can try the Team screen.
- Several swimmers, stage 3: paste team results (ADD-07, ADD-08), sample team (SAMPLE-06), setup's note finished (SETUP-09).

## 47 · 2026-12-07 · normal
- App: When the same swim or goal changed on two phones, you now choose which to keep. Got files from several phones? Check them all at once.
- App: Several swimmers on this phone? Pick who goes in the file you send. Loaded the wrong file? Undo last load is on the Sync screen.
- App: Open Shark Chase online on every phone so they all have this version. Older copies can't read the new files.
- Several swimmers, stage 2: sync format 3 (several swimmers per file, what each phone has received, pick records), several files checked at once, the review on a phone (list) and a computer (grid), majority picks, calls that travel, Send picks swimmers and phones, who's behind per phone, Undo last load, 5+ removals ask (SYNC-07–20, MORE-06).

## 46 · 2026-12-06 · silent
- ESLint on the built app in every PR check (TECH-14); sessions run /code-review before a PR; SECURITY.md ticks (SEC-05, SEC-13 live). No app changes.

## 44 · 2026-12-06 · normal
- App: Grown-up view: Team now compares your swimmers, across all events or one event at a time.
- App: Setting up as a grown-up? Add all your swimmers at once.
- Team comparisons (TEAM-07, TEAM-08, TEAM-16): All events and one-event tables, closest to own goal first, Fastest toggle; rows open that swimmer. Grown-up setup asks "Who's swimming?" with a card per swimmer and "For everyone" (SETUP-09, SETUP-10, TEAM-13). Fix: an event page crashed when the goal sat off the top of the times chart.

## 42 · 2026-12-06 · silent
- Decisions: security (SEC-01–14, TECH-11–13, HOME-25, SYNC-17, SYNC-18, REL-21), SECURITY.md checklist, security rules in CLAUDE.md. No app changes.
- First version on the new repo: numbering continues from the old repo (REL-21).

## 3 · 2026-12-06 · silent
- First PR through swim-dad/shark-chase, to check that a PR runs the check and a merge publishes to Pages on its own. (The new address in CLAUDE.md and README.md came in with #1.)

## 1 · 2026-12-06 · normal
- App: More than one swimmer? Add a brother, sister or teammate in More, then switch with a tap on their name at the top.
- App: Meets can say who's swimming, so each swimmer sees just their own.
- Several swimmers, stage 1: storage, header chip, Team screen, add (new or from a file) and remove, Add's swimmer picker, meets Who's swimming, changes files land in the right swimmer, whole-phone backup (TEAM-01–06, 09–15, grown-up pill goes icon-only with 2+ swimmers, ADD-06, MEETS-07, SYNC-07/08/16, MORE-06). Home with no races no longer shows an empty chase box.

## 35 · 2026-12-06 · normal
- App: Parents and coaches, there's a new grown-up view: goals, meets and results without the game. Switch to it in More.
- App: Swimmers, nothing changes on your phone. The chase is right where you left it.
- Grown-up view (VIEW-01–29, "Parent view" renamed after #36): per-phone view, setup asks who uses the phone, plain Home (To do, next meet, recent swims, events table), plain results, event page and goal sheet, heat-sheet pill, switch in More / Sync / sample bar.

## 36 · 2026-12-06 · silent
- Decisions only (no app change): several swimmers per phone for families and coaches. Team screen with plain stats, team meets, swimmer picker and team results paste, multi-file sync review, "Grown-up view" rename (TEAM-01–14, SETUP-09, ADD-06/07, MEETS-07, SYNC-07–16, SAMPLE-06, MORE-06). Built in stages later.

## 34 · 2026-12-06 · silent
- Decisions: swimmer view and parent view (VIEW-01–24; SETUP-08, SYNC-06, SAMPLE-05 replace SETUP-01, SYNC-03, SAMPLE-03). To build next.

## 33 · 2026-12-06 · big · goals
Title: Your goal is the shark!
- App: Every event shows your shark ladder: the cuts above you, your best, and the shark you're chasing.
- App: Tap any cut to make it your goal. A goal date is optional now.
- App: Save a dream time at the top of the ladder, or add your own time or your club's cuts.
- Builds #30 (GOAL-07–18, LOOK-08–09, HOME-23–24, SETUP-06): "Your <event> goal" panel with the shark ladder, the "Make … your goal?" sheet (optional date, How hard?, focus and beast), back to the default, date passed, age-group line, + Add a shark, saved dreams (Dream bigger replaces Big goal). Home catch cards add caught events and "Pick your shark"; Goals view and season goals take No date; setup says Default goal; sharks carry their event's name. The beast page now opens over the sheet.

## 31 · 2026-12-05 · normal
- App: New in More: About Shark Chase. Who made it, and what it is (and isn't).
- App: Goal tips and Big goal timelines now remind you that your coach knows your swimming best.
- Disclaimer: setup card with Read more, About panel in More, coach line under focus chips, Big goal note, cut-sheet line (LOOK-10–12, SETUP-07, GOAL-19/20, MORE-04/05).

## 30 · 2026-12-05 · silent
- Decisions only (no app change): the shark is the goal. Shark ladder on the event page, optional goal date, saved dreams, "goal" for planning and "shark" for the chase, sharks named by event (GOAL-07–18, LOOK-08–09, HOME-23–24, SETUP-06). Built in a follow-up PR.

## 32 · 2026-12-05 · silent
- Ledger only: CJ kept the two Meets tab calls from #29 as built; adds MEETS-06 (past-only meets hint, "All meets" heading).

## 29 · 2026-12-05 · normal
- App: Add a meet or your team calendar from the big yellow button at the top of Meets.
- App: Print your meet sheet from its new card, right under it.
- Meets tab rework (MEETS-03–05): short intro (one line once there are meets), "+ Add meet" opens the form in place with One meet / Team calendar tabs, meet sheet card (dashed placeholder until there's a meet and a race), then "Upcoming meets" heading the list.

## 28 · 2026-12-05 · normal
- App: The big message on Home now tells you which events the shark is sweating in.
- Hero names the sweating events, else the beast-mode events (HOME-22, replaces HOME-14).

## 22 · 2026-12-05 · big
Title: A whole new Home!
- App: Home opens on the shark chase, with a big message to cheer you on.
- App: New GOATs and new bests show up first, right at the top.
- App: Swipe your next catches to see how close each shark is, and plan the next one.
- App: Star your favorite events to see just those.
- Home rework (HOME-12–21, GOAT-08, REL-20): Shark chase is the first and default view; a hero band with art and rotating messages (minimize to a bar, per phone); new GOATs and new bests are its first slides (the New GOAT! banner is gone); the meet prompt takes the hero's place for 2 days after a meet; "Your next catches" swipe cards with Plan my <event> or the goal and a gear; favorites (synced) with an All / Favorites switch filtering catches, lanes and Cards. Greeting line and stat pills removed.

## 27 · 2026-12-05 · normal
- App: After an update, see what's new here.
- App: Your version is at the bottom of More.
- Adds versions and release notes (REL-01–19): this changelog, the build reads it into the app; What's new card on Home, big-update page, What's new list in More, version on the Sync screen; "New version ready · Update" bar when an old copy comes back to the screen; sync files carry the sender's version and refuse a newer data format; the PR check needs an entry here.
