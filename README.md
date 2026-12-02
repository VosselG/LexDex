# LexDex

A speed-typing game with collectible word cards. Hit exact WPM targets — rhythm over raw speed — to clear words and build a persistent library of cards, where **word length sets rarity** and **typing precision sets condition**.

Play it at **[vossel.ca/lexdex](https://vossel.ca/lexdex/)**. Built with plain HTML, CSS, and JavaScript — no framework, no build step.

## Contents

- [How to play](#how-to-play)
- [Game modes](#game-modes)
- [Results and fairness](#results-and-fairness)
- [Cards: rarity and condition](#cards-rarity-and-condition)
- [Controls](#controls)
- [Run locally](#run-locally)
- [Project structure](#project-structure)
- [Save data](#save-data)
- [Documentation](#documentation)
- [License](#license)

## How to play

1. Wait for `Loading Lexicon...`, then click **Click to begin** (this unlocks audio).
2. Type the word shown. Only correct letters count — a wrong letter is an immediate miss.
3. Finish inside the target WPM window. The word glows from white toward gold as your pace nears the target.
4. Land the **exact** target pace with steady cadence for a **Perfect** and collect the card.
5. Press `TAB` any time to browse your LexDex library.

## Game modes

Switch modes from the top nav or with the `←` / `→` arrow keys while idle. Deep-link a mode with `?mode=daily|trials|survival|marathon|practice`.

| Mode | What it is | How cards are collected |
| --- | --- | --- |
| **Daily** | One globally shared word per day (seeded, no repeats until the whole dictionary has been used). Clear 5 levels. No skips. | Clear level 5. Only your first attempt of the day affects condition; afterwards it's free practice. |
| **Trials** | Master one word across 5 rising WPM levels (20–40 up to 100–120). Up to 5 skips, regenerating 1 per 5 minutes; a skip resets the word to level 1. | Clear level 5. Condition comes from how many levels you cleared first try. |
| **Survival** | Endless rooms, 3 hearts, permadeath. Target WPM climbs each room. Missing the target or skipping costs a heart; a Perfect earns one back. | Perfect hits. Condition comes from the WPM you captured the word at. |
| **Marathon** | Beat the clock. Clearing a word adds time based on its length (more for first-try clears, less when you're already banking lots of time). Target rises 1 WPM per word; skipping costs 5 seconds per letter. | Perfect hits, condition from captured WPM. |
| **Practice** | Set your own target (10–200 WPM) and window (±1–50) by dragging the HUD values up or down; double-click to reset. Progress and settings persist. | Perfect hits, condition from captured WPM. |

## Results and fairness

- **`PERFECT!` (Collected)** — exact target WPM *and* consistent cadence. The card is collected or upgraded.
- **`Success! (Uneven Pace)`** — exact target WPM but uneven keystrokes. You pass, but earn no Perfect.
- **`Success!`** — inside the window, but not exact.
- **`Failed`** — `Too Slow`, `Too Fast`, `Stalled`, or a mistyped letter.

To stop "type fast, wait, then finish" exploits, Survival can fail a word as `Stalled` when you idle near its end, and Perfects require a cadence-consistency check rather than just a final WPM. The stall threshold adapts to your recent cadence and the target pace. Tuning lives in `Config.antiExploit` in [`src/script.js`](src/script.js).

WPM is `(characters / 5) / minutes`, measured from the first to the last correct keystroke. Words of 3 letters or fewer use average keystroke cadence instead.

## Cards: rarity and condition

**Rarity** is set by word length:

| Stars | Rarity | Letters |
| --- | --- | --- |
| ★ | Common | 1–3 |
| ★★ | Uncommon | 4–5 |
| ★★★ | Rare | 6–7 |
| ★★★★ | Epic | 8–9 |
| ★★★★★ | Legendary | 10+ |

**Condition** runs Poor → Worn → Good → Excellent → Near Mint → Mint. In Trials and Daily it reflects first-try clears across the 5 levels. In Survival, Marathon, and Practice it reflects the highest WPM you captured the word at (under 20 WPM is Poor, 100+ is Mint).

**The LexDex library** shows every word alphabetically (or sorted by recent, rarity, or condition). Undiscovered cards are cryptic placeholders that scramble on hover; discovered cards can be enlarged and tilted in 3D.

## Controls

| Input | Action |
| --- | --- |
| Letters | Type the word |
| `Space` | Skip the current word (where the mode allows it) |
| `TAB` | Open / close the LexDex library |
| `ESC` | Close overlays |
| `Enter` / `Space` | Continue from the result screen |
| `←` / `→` | Switch mode (while idle) |
| Speaker icon | Mute / unmute |
| `?` icon | How-to modal |

## Run locally

No tooling required.

1. Open `index.html` in a browser, **or** serve the folder for a production-like setup:

   ```powershell
   python -m http.server 8000
   ```

   then visit `http://localhost:8000`.
2. Click **Click to begin**.

## Project structure

```text
LexDex/
├─ index.html              UI skeleton, modals, HUD
├─ style.css               All styling, card visuals, animations
├─ 404.html                Not-found page
├─ _headers                Host cache/security headers
├─ src/
│  ├─ script.js            Game logic (Config / State / Engine / UI / App)
│  ├─ audio.js             Procedural Web Audio engine
│  ├─ data/dictionary.js   Word + definition database
│  └─ assets/              Favicons and logos used by the site
├─ production/
│  ├─ branding/            Source brand art (PNG / JPG / SVG / .ai)
│  └─ videos/              Demo and promo clips
├─ docs/
│  ├─ CHANGELOG.md         Release history
│  ├─ GAME_DESIGN_DOCUMENT.txt   Authoritative rules and mechanics
│  ├─ features_to_add.md   Roadmap (finished / to do)
│  ├─ functional_skeleton.txt    Code architecture and flow reference
│  ├─ CaseStudy_LexDex.txt Portfolio case-study copy
│  ├─ phase-protocol.md    Staged blueprint → build → polish workflow
│  └─ archive/             Superseded docs and snapshots
├─ agentic-blueprints/     Design + logic blueprints, one pair per feature
├─ CLAUDE.md               Guidance for Claude Code
└─ README.md
```

## Save data

Progress is stored in the browser's `localStorage`, one library per mode: `lexdex_library_survival`, `lexdex_library_trials`, `lexdex_library_daily`, `lexdex_library_marathon`, `lexdex_library_practice`. Mode state, skips, sort preference, and sound mute are saved under other `lexdex_*` keys. Clearing site data resets your collection.

## Documentation

- **Rules and mechanics:** [docs/GAME_DESIGN_DOCUMENT.txt](docs/GAME_DESIGN_DOCUMENT.txt)
- **Release history:** [docs/CHANGELOG.md](docs/CHANGELOG.md)
- **Roadmap:** [docs/features_to_add.md](docs/features_to_add.md)
- **Code architecture:** [docs/functional_skeleton.txt](docs/functional_skeleton.txt)
- **Contributing workflow:** [docs/phase-protocol.md](docs/phase-protocol.md)

## License

© 2026 Vossel. All rights reserved. The source is viewable for reference only; it may not be copied, modified, or redistributed without written permission.
