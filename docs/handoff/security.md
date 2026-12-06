# Handoff: security think-tank (paused 2026-12-06)

A think-tank session about protecting Shark Chase, paused after round 3 so it can continue in a new session
on the repo's new home (a GitHub organization, TECH-12). Everything decided is already in `DECISIONS.md`
(SEC-01–09, TECH-11–13, HOME-25, SYNC-17, SYNC-18; TECH-04 replaced by TECH-11), and the open questions are
in its **In progress** section. This file holds the full numbered record and what was found, so nothing is lost.

## How to resume

In a new session on the new repo, after the patch is applied (see below):

> /think-tank pick up Security. Read docs/handoff/security.md and the In progress entry in DECISIONS.md, then
> ask round 4 (questions 20–24) and wrap up.


## The repo was copied, not transferred (2026-12-06)

CJ copied `csjudy/shark-chase` into the new organization instead of transferring it, and moved an in-flight PR
over. These decisions arrive as `security-decisions.patch` (apply with `git am`) or, if that fails, by applying
the DECISIONS.md rows in this file by hand. Things for the new session to sort out:

- **Version numbers (REL-02).** The app's version is the PR number, and CHANGELOG.md already has entries up to
  #38 from the old repo. The new repo's PR numbers start over, so new versions would go backwards and clash with
  old entries (`tools/changelog.py` might match an old entry). Ask CJ how to handle it before the next PR merges. Recommend:
  bump the new repo's counter past the old numbers (issues and PRs share the counter, so open and close
  placeholder issues up to #40), so numbering just continues. The changelog entry for this PR uses the new PR's number, not 38.
- **Old repo and old address (TECH-13).** `csjudy/shark-chase` still deploys to `csjudy.github.io/shark-chase`.
  Once testers have moved, replace its site with the one-line "Shark Chase moved" note, close its open PRs
  (#38 there is this session), and archive it. Keep the `csjudy` account.
- **Settings to redo on the new repo:** Pages (source: GitHub Actions), the Claude GitHub App on the
  organization, and later SEC-05 (protect `main`).
- Update the site URL in CLAUDE.md and README to the new address.

## What the session found

- **A booby-trapped sync file ran nothing.** A file with code hidden in the meet name, note, goal, cut-set label,
  swimmer name, sender name and a `javascript:` meet link, opened on every screen: nothing ran (`esc()` in main.js holds).
- **Git history is clean:** no real swimmer data; commits use the GitHub noreply email.
- **`main` had no branch protection**: any push could deploy without PR or tests.
- **Loading a sync file or backup has no undo** (`handleIncoming()` in sync.js), and a file's deletes pass through.
- **Nothing asks the browser to keep the data**; Safari tabs can lose data after 7 days without a visit.
- **Google Fonts was the only outside connection**, which made setup's "nothing is sent anywhere" not quite true.
- The biggest real risk: whoever can push to `main` ships code to every phone, and that code can read all its data.

## Question record

Status: all **decided** except 20–24 (**open**). Nothing superseded.

### Round 1 · Scope
1. Which risks does this cover? a. who can change the live app · b. a + data safe on the phone · **c. b + privacy of what families share** → c. (SEC-01)
2. Who are we protecting against? **a. honest mistakes + random attacks** · b. a + someone targeting the family → a, with care for meet locations. (SEC-01)
3. How to hand over settings only CJ can change? **a. checklist in `SECURITY.md`** · b. chat only → a. (SEC-02)
4. Repo public? **a. keep public** · b. private (GitHub Pro for Pages) → a. (SEC-03)
5. Off the table? **a. no server, accounts, PIN or on-phone encryption** · b. same but reopen a PIN → a. (SEC-04)

### Round 2 · Who can change the live app
6. Protect `main`? **a. PR + passing tests required, no force-push or delete, no bypass for anyone** · b. admin can bypass · c. no rule → a. (SEC-05)
7. GitHub login? a. passkey + authenticator backup · **b. authenticator app** · c. text codes → b (CJ's pick), plus recovery codes saved. (SEC-06)
8. Lock down deploy tools? **a. pin actions to commit fingerprints + monthly Dependabot PRs** · b. leave → a. (SEC-07)
9. Fonts without Google (mockup compared 4): **a. same Barlow fonts shipped in the app (112 KB)** · b. phone's own fonts (0 KB) · c. Saira + Saira Condensed (63 KB) · d. Oswald + Inter (73 KB) → a. (TECH-11 replaces TECH-04)
10. Page rule (Content Security Policy)? **a. add it + a test** · b. skip → a. (SEC-08)

### Round 2b · The app's address (CJ asked about changing the GitHub username)
11. Address? a. keep `csjudy.github.io` · **b. free GitHub organization, keep the `csjudy` account** · c. own domain (~$15/yr) · d. rename account (ruled out: breaks installs, strands data, old name can be taken and serve a page that reads it) → b. (TECH-12)
12. How families bring data over? a. one-tap move page · b. backup and load → answered "no real users yet, no big deal"; confirmed as 14.
13. When? **a. now** · b. end of season → a. (TECH-13)

### Round 3 · Keeping data safe on the phone
14. Moving (confirming 12)? **a. testers move by backup; old address shows a "moved" note from a tiny repo in `csjudy`** · b. old address just dies → a. (TECH-13)
15. Organization name? a. `sharkchase` · b. `sharkchase-app` · **c. something else** → c: CJ named it when creating it. (TECH-12)
16. Ask the browser to keep data? **a. once, silently** · b. no → a. (SEC-09)
17. Install nudge for browser-tab users? **a. Home card after 5 races, "Later" = 30 days** · b. More only → a. (HOME-25)
18. Undo after loading a file? **a. snapshot before; Undo on the message; "Undo last load" on Sync until next load** · b. none → a. (SYNC-17)
19. Ask before big deletes? **a. ask when a file deletes 5+ swims, goals or meets** · b. rely on undo → a. (SYNC-18)

### Round 4 · Privacy of what families share (open)
20. Remind who to send sync files to? a. a line under Send and Copy: "Only send this to your own family's phones. It has Sam's swims and meet schedule." · b. no line. ✅ a.
21. Swimmer's name in backup file names? a. keep · b. drop. ✅ a: the name is inside the file anyway.
22. Guard against real swimmer data in the public repo? a. private word list as a GitHub secret, PR check fails on a match, plus secret scanning · b. rely on care. ✅ a.
23. Private security reporting? a. turn on GitHub private vulnerability reporting, mention in `SECURITY.md` · b. no. ✅ a.
24. Standing security rules for Claude sessions? a. CLAUDE.md + ledger: never add an outside connection, script or library, loosen SEC-08, or widen deploy permissions without asking CJ · b. none. ✅ a.

## After round 4

Wrap up per think-tank: overview, "What this changes in the app today" (TECH-11 fonts, SEC-08 page rule,
SEC-09, HOME-25, SYNC-17, SYNC-18, SEC-07 workflow pins; CJ's settings: SEC-05, SEC-06, TECH-12/13, 22's secret,
23), then ask how to handle the changes (decisions PR now and build later, or build in the same PR). Remove the
In progress entry from DECISIONS.md when done, and delete this file.

The font comparison mockup (private to CJ): https://claude.ai/artifact/CZdKQAsYrwDfrZRZCVGkjF
