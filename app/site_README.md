# Shark Chase

A swim-time tracker for young swimmers. Add race times, see your best in every event, and watch how close you are to catching the shark: a USA Swimming motivational time or a high school state cut.

- **No account, no server.** Everything is saved in the browser on the device you use. Nothing is sent anywhere.
- **Back up often.** More → Save a backup file. The same file restores everything on a new phone.
- **Standards included:** USA Swimming 2024–2028 age group motivational times (short course yards, girls and boys, 10 & under through 17-18, B to AAAA), and New York NYSPHSAA state cuts. Families in other states can type in their own cuts.

## Put it on your phone

1. Open the site in Safari (iPhone) or Chrome (Android).
2. iPhone: tap Share → **Add to Home Screen**. Android: tap ⋮ → **Add to Home screen**.
3. Open it from the home screen icon. It runs full screen like an app.

**iPhone note:** the home-screen app keeps its own data, separate from Safari. Add it to the home screen first, then set it up there. If you already set it up in Safari, save a backup file there and load it in the home-screen app.

Data stays on that phone. Use a backup file to move it, and save one now and then (the app reminds you).

## Hosting your own copy (GitHub Pages)

1. Create a GitHub repository and upload everything in this folder: `index.html`, `manifest.webmanifest`, `sw.js`, and the `icons` folder.
2. Settings → Pages → Deploy from a branch → `main` / root → Save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

The app works offline once it's been opened. When you upload a new `index.html`, phones pick it up the next time they open the app online.

## What's inside

- **Home:** a card per event (best time, latest swim, distance to the shark, goal progress), a Shark chase view with every event racing, and Strengths (closest to the shark, strongest stroke, most improved, USA levels).
- **Event detail:** the Shark Chase lane (Beast mode near the shark, GOAT once you're ahead), a times chart, a goal planner, a big-goal mapper, and every swim.
- **Meets:** upcoming meets (add by hand or import a team .ics calendar) and a printable goal card.
- **Races:** every swim grouped by meet, with checks for likely duplicates and typos.

## A parent and a swimmer, two phones

Each phone keeps its own copy, and you sync by hand. Nothing goes online.

1. Set up Shark Chase on the first phone, then **More → Sync with another phone → Send my changes** (or **Copy my changes as text** and paste it into a message).
2. On the second phone, tap **Restore from a backup file** on the setup screen, or **More → Sync → paste the text / open the file**.
3. After that, either phone can send its changes at any time. Changes go both ways. Each field of each race, goal and meet keeps its newest value, so a parent fixing a time and a swimmer adding a note to the same race both survive. If you both change the very same thing, the newer one wins and the app says so.

**What this phone can change** (More → This phone): *Everything*, *Goals and notes* (the swimmer sets goals and adds notes, but race times come from the other phone) or *View only*.

## Adding races

- **One race:** date, event, time, meet. Typos like `1:02:40` are fixed to `1:02.40`.
- **Paste results:** copy a swimmer's times from SwimCloud, the USA Swimming Data Hub, meet results, or a spreadsheet, and paste. Check the preview, then add. Swims that are already saved are skipped.

## Data format

Backups are JSON: `{ "profile": {...}, "rows": [ { "date": "Jan 31, 2026", "event": "100 Free", "meet": "Winter Invitational", "time": "1:02.40", "note": "" } ] }`. A file with just a `rows` list can also be loaded.
