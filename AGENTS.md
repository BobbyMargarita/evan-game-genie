# Evan's Game Genie

Static Vite + React mobile web app showing Evan's game library, driven by his Google Sheet. Claude Code and Codex both read this file; `CLAUDE.md` imports it.

## ⚠️ THIS REPO IS PUBLIC

Everything committed here is visible on GitHub. Hard rules:

- **Never commit secrets**: no API keys, tokens, passwords, or `.env` files (`.gitignore` blocks the common patterns — do not bypass it).
- **Never commit personal data**: no emails, phone numbers, addresses, or private URLs. Commits use the GitHub noreply author email — keep it that way.
- Data enters the app **only** via `npm run refresh-data`, which bakes the sheet snapshot + Steam store data (scripts/fetch-data.mjs), bg3.wiki companion intros (scripts/fetch-wiki.mjs), and Evan's public Xbox stats (scripts/fetch-xbox.mjs) into `src/data/`. All of it is public information (game titles, scores, player counts, CC BY-SA wiki text, public Xbox profile stats). The sheet is the "Media Overview" sheet; each tab exports by its own gid. Refresh only when Cody asks. Sources are keyless except OMDb (approved by Cody for movies and shows): its key lives only in the untracked `scripts/omdb.local.json`, and it never reaches the app or the repo. If any other source requires a key, stop and rework the approach with the user; do not put a key in this repo.
- **The gamertag never gets committed**: fetch-xbox.mjs reads it from the untracked `scripts/xbox.local.json` (covered by `.gitignore`'s `*.local.json`) and skips gracefully when that file is absent. Baked `xbox-stats.json` holds only per-game numbers keyed by sheet slug — no gamertag/XUID. Keep it that way.

## How it works

- `src/data/sheet-snapshot.csv` + `games-meta.json` — baked by the refresh script.
- **The lock:** `src/components/Gate.jsx` asks for the password before anything else loads; `src/lib/vault.js` does the checking. `src/data/vault.json` is a random key scrambled with the password, so it is safe to commit. The bare key is in the untracked `vault-key.local.json`; never commit it or the password. Change the password with `npm run set-password`: it makes a new key, so every phone asks again and any encrypted files must be redone.
- **What the lock does not do:** the games code and data stay readable in this public repo. Anything private must be encrypted with the vault key before it is published anywhere, and never goes in this repo. `Gate` passes the unlocked key to `App` as `vaultKey` for that.
- `src/components/Home.jsx` is the app: word wheel, shelves and details. `src/lib/smokeStage.js` draws the WebGL smoke. `src/lib/layout.js` picks the layout from the physical screen's shape (Duo closed, Duo open flat or upright, regular iPhone); force one with `?layout=closed|phone|open|tall`. Character art is in `public/art/`. Posters and covers load from their source URLs, never committed.
- `src/data/meta-overrides.json` — hand-edited details, mostly console exclusives (not on Steam): clean display `title`, description, genres, cover, Metacritic. Wins over Steam data.
- `src/data/ign-overrides.json` — hand-maintained IGN scores.
- `src/data/wiki-companions.json` — BG3 companion intros baked from bg3.wiki (CC BY-SA 4.0; attributed in-app). Run standalone with `npm run refresh-wiki`.
- `src/data/xbox-stats.json` — Evan's per-game achievements/gamerscore/last-played, scraped from his public xboxgamertag.com profile (sheet games only; achievement totals aren't public). Run standalone with `npm run refresh-xbox`.
- `src/data/media-meta.json` — movies and shows (sheet tabs + OMDb), baked by `npm run refresh-media`. `media-titles.json` maps sheet spellings to real titles and years; `media-overrides.json` pins bad matches by IMDb id (`kind|title|year`). OMDb's title search is fuzzy without a year, so read the script's "to check" list after a refresh. Credit OMDb (CC BY-NC) in the app.
- **Loading order:** the resting Games picture first, then its neighbours, then everything else (`smokeStage.js`, `loadRest` in `Home.jsx`). The signed-in copy asks for that picture and `extra/shelf.json` before its code arrives: the list is in `vite.config.js`, handed over by `src/lib/early.js`. Fonts are in `src/assets/fonts/`.
- Deploys automatically to GitHub Pages on push to `master` (.github/workflows/deploy.yml).
- **The signed-in copy:** `vite build --mode cloudflare` makes the version that sits behind Cloudflare's sign-in. It starts at `src/components/Open.jsx`, so it has no password, and `src/lib/extra.js` adds words to the wheel from an `extra/` folder that is never in this repo. Do not deploy this build by itself: the steps are in the untracked `STATUS.md`.
- Update loop: edit sheet → `npm run refresh-data` → commit → push.
