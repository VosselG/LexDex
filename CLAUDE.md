# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

LexDex is a speed-typing game with collectible word cards (type words at target WPM, collect cards into a persistent library). It is a **zero-dependency static site**: plain HTML/CSS/vanilla JS, no framework, no bundler, no `package.json`, no test suite, no linter. It is deployed as-is to `https://vossel.ca/lexdex/`.

Current version is tracked **only** in the top entry of [docs/CHANGELOG.md](docs/CHANGELOG.md) (there is no version constant in code).

## Run / verify

There is nothing to build or install.

- Open `index.html` directly, or serve the folder for a production-like check: `python -m http.server 8000` (then visit `http://localhost:8000`).
- Deep-link a mode with `?mode=daily|trials|survival|marathon|practice`.
- Verification is manual in the browser: play the affected mode, check the console, and test the library (`TAB`) and help modal. Gameplay needs a "Click to begin" gesture before audio unlocks.

## Repository layout

```
index.html            UI skeleton: every element ID the JS binds to, modals, HUD
style.css             All styling; CSS variables in :root, card/rarity/condition visuals, animations
404.html, _headers    Host config (404 page uses absolute /lexdex/... paths; cache + security headers)
src/
  script.js           All game logic (Config / State / Engine / UI / App singletons)
  audio.js            Procedural Web Audio engine (IIFE, exposes `window.LexDexAudio`)
  data/dictionary.js  window.LEXDEX_DATABASE = [{ "w": word, "d": definition }, ...]
  assets/             Favicons and logos actually served by the site
production/branding/  Source brand art (PNG/JPG/SVG/.ai) — not served, not referenced by code
production/videos/    Demo/promo clips — not referenced by code
docs/                 Design docs, changelog, roadmap, workflow (see below)
agentic-blueprints/   Historical design/logic blueprints, one pair per feature
```

Scripts load in this order in `index.html` and share globals — keep it: `dictionary.js` → `audio.js` → `script.js`.

## Code architecture (`src/script.js`, ~3k lines)

Five top-level `const` singletons, in this order:

| Object | Role |
| --- | --- |
| `Config` | Constants: `masteryLevels` (Trials/Daily WPM ladder), `antiExploit` tuning |
| `State` | Mutable game state + `localStorage` load/save (library per mode, trials/daily/practice state) |
| `Engine` | Pure-ish logic: dictionary loading, random/daily word, WPM math, difficulty scaling |
| `UI` | DOM rendering: typing display, HUD, result screen, library modal, card tilt/effects, help modal |
| `App` | Orchestrator: init, mode switching (`setMode`, `normalizeMode`), key handling (`handleInput`), pace loops, completion/failure, skipping, audio unlock |

Flow: `App.init` → `App.setMode` → `App.startNewRoom` → `App.handleInput` per keydown → `App.handleCompletion` / `App.triggerFailure`. See [docs/functional_skeleton.txt](docs/functional_skeleton.txt) for flow diagrams (dated 2026-05-10; the object roles still hold, the mode list is older).

Things that are easy to break:

- `index.html` has inline handlers (`onclick="App.skipCurrentWord()"`, `onclick="UI.toggleLibrary()"`), so `App` and `UI` must stay global and keep those method names.
- New UI element → add the ID in `index.html` **and** register it in `UI.elements`.
- New sound → add a cue under `config.cues` in `audio.js`, expose a `playX` method on `window.LexDexAudio`, then call it via `App.playAudioCue("playX")`.
- Modes are strings: `survival`, `trials`, `marathon`, `daily`, `practice`. Any new mode must be added to `App.normalizeMode`, the nav bar in `index.html`, the HUD branches in `UI`, `State` persistence, the share text/URL (`getModeShareUrl`), and the help modal copy.
- Share links and canonical URLs hardcode `https://vossel.ca/lexdex`; `404.html` hardcodes `/lexdex/` asset paths. Don't "fix" these to relative paths without checking how the site is hosted.
- Dictionary entries are `{ "w", "d" }`; rarity is derived from word length (no per-word rarity field). There are no 2-letter words by design.
- Daily word is a seeded, non-repeating shuffle keyed on the local date (`Engine.getDailyWord`); don't switch to `Math.random`.

## Game rules (source of truth)

[docs/GAME_DESIGN_DOCUMENT.txt](docs/GAME_DESIGN_DOCUMENT.txt) is the authoritative description of mechanics (modes, WPM formula, Perfect rules, rarity, condition, anti-exploit, skips). When behavior changes, update **all** of: the code, that GDD, the help modal text in `index.html`, [README.md](README.md) if user-facing, and the changelog.

Persistence (`localStorage`): `lexdex_library_<mode>` per mode, plus `lexdex_trials_state`, `lexdex_daily_state`, `lexdex_practice_state`, `lexdex_trials_skips`, `lexdex_trials_last_update_time`, `lexdex_library_sort`, `lexdex_library_sort_direction`, `lexdex_sound_muted`, `lexdex_has_played`. Changing key names or stored shapes silently wipes players' collections — add a migration (see the legacy `lexdex_library` handling in `State.loadLibrary`).

## Workflow conventions

- **Phase protocol.** When the user says "implement this using the phase protocol", follow [docs/phase-protocol.md](docs/phase-protocol.md) exactly: design blueprint → QA pass → approval → logic blueprint → QA pass → approval → code → polish pass → version bump + changelog. Blueprints go in `agentic-blueprints/` as `<feature>_design_blueprint.md` / `<feature>_logic_blueprint.md`; never dump blueprint content into chat. Don't skip the approval stops.
- **Changelog.** Every shipped change bumps SemVer and adds an entry at the top of [docs/CHANGELOG.md](docs/CHANGELOG.md) (`## [vX.Y.Z] - YYYY-MM-DD` with Added / Changed / Fixed / Removed), matching the existing style.
- **Roadmap.** [docs/features_to_add.md](docs/features_to_add.md) tracks Finished / To Do; move items when they ship.
- **Historical docs are records, not specs.** Leave `agentic-blueprints/` and `docs/archive/` untouched unless asked; they reference old paths and names on purpose.
- **Style.** Match the existing code: 4-space indent, double quotes, object-literal singletons with methods, CSS variables for colors (`--bg-color`, `--success-color`, …). Keep it dependency-free (the only external resource is the Material Symbols font from Google Fonts).
- **Git.** Default branch is `master`. Recent history uses conventional prefixes (`docs:`, `feat:`, `fix:`). **Never commit, stage, or push changes** — the owner handles all commits. Leave edits in the working tree.
