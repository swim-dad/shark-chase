# Security

Shark Chase has no server and no accounts: each phone keeps its own data (TECH-01). The real way in is whoever can
change the live app, because merging to `main` ships code to every phone. The decisions are the SEC rows in
[DECISIONS.md](DECISIONS.md).

## Found a problem?

Please don't open a public issue. Use **Report a vulnerability** on this repo's **Security** tab: only the maintainer
sees it (SEC-13).

## Settings only CJ can change (SEC-02)

Tick each box when it's done, so later sessions know what's in place.

### Your GitHub login (SEC-06)
- [ ] github.com → your picture → **Settings** → **Password and authentication** → **Enable two-factor
  authentication** → set up with an authenticator app.
- [ ] Save the recovery codes somewhere safe that isn't the phone (a password manager, or printed).
- [ ] **Settings** → **Applications** (Authorized OAuth Apps and GitHub Apps): remove anything you don't use.
- [ ] **Settings** → **Developer settings** → **Personal access tokens**: delete old tokens.

### The new home: `swim-dad` organization (TECH-12)
- [x] Repo **Settings** → **Pages** → Source: **GitHub Actions**. Check https://swim-dad.github.io/shark-chase/ loads.
- [x] The Claude GitHub App is installed on the organization, with access to `shark-chase`.
- [ ] Organization **Settings** → **Authentication security** → **Require two-factor authentication**.

### Protect `main` (SEC-05)
- [ ] Repo **Settings** → **Rules** → **Rulesets** → **New branch ruleset**: name `main`, Enforcement **Active**,
  target the default branch, **no bypass list** (not even admins). Turn on: **Restrict deletions**, **Block force
  pushes**, **Require a pull request before merging** (0 approvals is fine), **Require status checks to pass** →
  add the build-and-test check from `pages.yml`.
  - Done except the check: the ruleset is active with the other rules, plus **Require code scanning results**
    (CodeQL, high or higher) and **Require conversation resolution**, but its list of required checks is empty.
    Add **`build`** (from GitHub Actions; it's the job name, not `pages.yml`). Tick this box once it's there.
- In an emergency, set the ruleset to Disabled for a minute, then back to Active.

### Other repo settings
- [x] **Settings** → **General** → Pull Requests: squash merging only, **Automatically delete head branches** on.
- [x] **Settings** → **General** → Features: **Wiki** off.
- [x] **Settings** → **Code security** → **CodeQL analysis**: default setup, query suite **Extended** (runs on PRs and weekly).
- [ ] **Settings** → **Actions** → **General**: Workflow permissions **Read repository contents**; fork pull request
  workflows **Require approval for all external contributors**. (Sessions can't read these; tick when CJ confirms.)

### Code security (SEC-12, SEC-13)
- [x] Repo **Settings** → **Code security** → turn on **Secret scanning** and **Push protection**.
- [x] Same page → **Private vulnerability reporting** → **Enable**.
- [ ] Word list (after the security build PR adds the check): on your computer run
  `python3 tools/private_words.py`, cross out common words, then repo **Settings** → **Secrets and variables** →
  **Actions** → **New repository secret**, name `PRIVATE_WORDS`, one word or phrase per line. Rerun it when
  `private/` gets something new (for example a file another family sent you).

### The old address (TECH-13)
- [ ] Testers save a backup at csjudy.github.io/shark-chase and load it at swim-dad.github.io/shark-chase.
- [ ] Then `csjudy/shark-chase`: replace the site with the one-line "Shark Chase moved" note, close its open PRs,
  archive the repo. Keep the `csjudy` account (never rename or delete it).

## Built into the app and repo

| What | Rows | Status |
|---|---|---|
| Fonts inside the app, no outside connections | TECH-11 | to build |
| Page rule (Content Security Policy) and its test | SEC-08 | to build |
| Deploy actions pinned, monthly Dependabot PR | SEC-07 | to build |
| Word check on every PR | SEC-12 | to build |
| ESLint on the built app on every PR | TECH-14 | live |
| Undo after loading a file; ask before big deletes | SYNC-17, SYNC-18 | to build |
| Ask the browser to keep data; install card | SEC-09, HOME-25 | to build |
| "Only send this to your own family's phones" | SEC-10 | to build |
