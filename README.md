# Shark Chase (source)

Swim-time tracker where every event has a shark to chase: your goal time. Built as a single-page web app
for GitHub Pages; each phone keeps its own data. See **CLAUDE.md** for how it's built and why.

- `python3 build.py` builds `dist/`. Pushing to `main` builds, tests and deploys to https://swim-dad.github.io/shark-chase/ automatically
- `python3 tests/run_all.py` runs the browser tests (`pip install playwright && python -m playwright install chromium` first)
- `python3 -m http.server -d dist 8000` to try it at http://localhost:8000
- `docs/screens/` shows the current look

`private/` holds the swimmer's real race data for testing. It is gitignored: don't commit it or upload it anywhere public.
