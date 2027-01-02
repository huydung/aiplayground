# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Git workflow

**Always push directly to `main`.** Do not use `beta` automatically.

Only switch to `beta` when explicitly told **"let's sync and test on beta"** — that signals a high-risk or heavily WIP change. In that case: sync `beta` from `main`, do development there, and do not merge back to `main` until told to.

## Commands

```bash
npm run dev      # start with --watch (auto-restarts on file changes)
npm start        # production start
```

No linter, test suite, or build step is configured.

## Architecture

Single-file Express server (`server.js`) that auto-loads tool routers from `tools/*.js` and serves static files from `static/`.

**Database layer (`db.js`):**  
Each tool gets its own SQLite file under `./data/<name>.sqlite` (or `DATA_DIR` env). `getDb(name)` returns a cached `better-sqlite3` connection with WAL mode and foreign keys enabled. The main app DB (`data/database.sqlite`) stores the tool registry.

**Adding a tool:**
1. Create `tools/<name>.js` — an Express router. Access the tool's DB via `req.toolDb` (injected by `server.js` middleware). Call `req.toolDb.exec(...)` inside a `router.use(...)` to init the schema on first request.
2. Add a card to `static/index.html` pointing to the tool's frontend.
3. Put the frontend in `static/<name>/index.html` or as a standalone `static/<name>.html`.

**Projects:** `projects/<name>/index.html` is served at `/projects/<name>/` and listed on the home page from `projects.json`. A project can have a backend in `tools/<name>.js`.

**Piano Practice Room** (`projects/piano-practice/`, `tools/piano.js`): songs are JSON files under `DATA_DIR/piano/songs`, synced to a GitHub repo, with its own password (not JWT). See `docs/piano-practice/README.md` for setup, secrets and the song format.

**Cube School** (`projects/rubik/`): Rubik's Cube course, static, no backend; progress is in the browser's localStorage. All text is written as `[English, Tiếng Việt]` pairs. Dated records and news live in `js/history.js` (update `AS_OF` with them). Lessons 1 to 9 use the beginner solver in `js/cube.js`, lessons 10 to 18 the faster one in `js/fast.js`; `js/hands.js` maps moves to fingers. Page state that must survive a language switch goes in `hold()` (`js/ui.js`). After changing `js/cube.js`, `js/fast.js`, `js/scan.js` or `js/algs.js`, run `node projects/rubik/test.mjs`.

**River Isles** (`projects/river-isles/`, `tools/river.js`): live poker recorder and 3D land for one player, with its own password (not JWT; the first visitor sets it). Data is plain text in `DATA_DIR/river`: `changes.jsonl` (append-only, the source of truth) and readable `*.csv` tables rebuilt from it. The client queues small changes in localStorage (`sync.js`) and posts them to `/api/river/ops`; `rules.js` turns changes into data on both sides, so change it with care: old changes are replayed on every start. The land is always rebuilt from the saved hands (`seeds.js`, `nightOf`, no 3D; `land.js` draws it); every spot carries `ids`, the hands that made it, shown when tapped, and nothing may stand on a land that no hand made (no season decorations); hands without `rule` keep the first seed rule (3 hands = 1 spirit), so a later change of the seed rule needs a new `RULE` number. Opening tips and the 3-seed fold use the ranges in `strength.js`, read from Upswing Poker's guide (rule 3); rule 2 hands keep `oldStrength`. Each of the 169 starting hands has its own spirit (names in `names.js`, listed from strong to weak). The first 31 are sculpted models with a texture atlas: written as code in `studio/` (`beasts.mjs`, `plants.mjs`, registered in `models.mjs`), baked by `node projects/river-isles/studio/bake.mjs [hands…]` into `assets/spirits.bin` and `assets/atlas.webp` (near and far copy, soft shade, bones named head…, tail, wingL, wingR), drawn by `model.js`. The others still come from `spirits.js` (models also in `wild.js`, `toys.js`, `plants.js`, shared parts in `parts.js`); names must stay unique. A spirit's size follows its hand everywhere (`sizeOf` in `strength.js`), so what a hand shows must be that big in real life: elephant and great trees at the top, birds, bugs, moss and tiny flowers at the bottom; no man-made things. The Spirits screen (`chartScreen` in `app.js`, `one` in `view.js`) shows the hand chart, coloured by `strength.js`, with one spirit in 3D. A hand is unlocked once it is recorded, folds included (`seenIn` in `seeds.js`). The server copies the files to the private repo in `RIVER_BACKUP_REPO` when a session ends and after changes outside a session (no nightly job); the app shows the state and a retry button (`backupStatus` in `tools/river.js`, `backupPill` and `backupBox` in `app.js`). After changing `rules.js`, `sync.js` or `tools/river.js`, run `node projects/river-isles/test.mjs`. The mini game (Triple Town rules, own theme) is `mini.js` (rules, no drawing; run `node projects/river-isles/mini.test.mjs` after changes) and `board.js` (pieces, touch, buttons, saved in localStorage `river_mini`). `app.js` loads the 3D (`view.js`) and then the mini game with dynamic imports, so a slow load or a fault there must never stop hand recording: keep `app.js`, `seeds.js` and `names.js` free of three.js. Speed: `view.js` lowers the resolution by itself on slow phones and redraws shadows only when something moved; the month map uses the far copies, joined per land. Bad hands turn gray; one coin or dung pile per 50 won or lost. Look: dark, square, cut corners (`--cut`), leaning main buttons (`--slant`), Be Vietnam Pro, after Dave's Product Management Simulator; no rounded corners. This repo is public: never commit players' names or notes.

**Auth pattern (see `tools/poker.js`):**  
JWT-based auth with bcrypt password hashing. `JWT_SECRET` must be set via env var in production. Tokens expire in 30 days. User state is stored as a JSON blob in a `user_data` table keyed by `user_id`.

**Deployment:**  
Fly.io (`fly.toml`), app name `hdi`, region `sin`. The `/data` volume persists all SQLite databases. `better-sqlite3` requires native compilation — the Dockerfile handles this with a multi-stage build using `python3 make g++`.
