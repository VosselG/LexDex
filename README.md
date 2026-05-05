# LexDex

LexDex is a speed-typing game with collectible word cards.

You type words against WPM targets, clear runs, and build a persistent card library across two modes:

- `Survival`: endless progression with hearts/permadeath
- `Trials`: 5-level challenge ladder per word with condition upgrades

## Highlights

- Two-mode gameplay (`Survival` and `Trials`)
- Dynamic target WPM system
- Perfect-hit collection gate
- Persistent LexDex library via `localStorage`
- Rarity system (1-5 stars) tied to word length
- Procedural native audio cues (type, miss, fail, success, perfect)
- Utility UI (help modal, sound toggle, click-to-begin gate)
- Full alphabetical library grid with discovered/undiscovered states

## How To Play

1. Wait for `Loading Lexicon...`
2. Click `Click to begin`
3. Type the shown word
4. Hit target pace and clear the room/level
5. Open LexDex (`TAB`) to view collection progress

## Modes

## Survival

- Endless room progression
- Starts with 3 hearts
- Target WPM scales as rooms increase
- Perfect-only card collection

## Trials

- 5 levels per word with fixed WPM ranges
- No heart/permadeath pressure
- Level 5 clear can collect/upgrade a card
- Tracks card condition quality based on first-try consistency

## Result Types

LexDex now distinguishes these outcomes:

- `PERFECT! ... (Collected)`
  - Exact target WPM hit
  - Cadence consistency check passed
  - Card is collected/upgraded

- `Success! ... (Uneven Pace)`
  - Exact target WPM hit
  - Cadence consistency check failed
  - You still pass, but do not get Perfect collect credit

- `Success! ...`
  - Within success range, but not exact target

- `Failed` (`Too Slow` / `Too Fast` / `Stalled`)
  - Out-of-range finish or anti-stall failure condition

## Anti-Exploit / Fairness Rules

To prevent "type fast, wait, then finish" abuse:

- Near-end idle stalling in `Survival` can trigger `Stalled`
- Perfects require cadence consistency, not only final WPM
- Stall threshold is adaptive based on recent cadence and target pace

Primary tuning lives in `Config.antiExploit` in:

- `src/script.js`

## Rarity System

Rarity is derived from word length:

- 1 star (2-3 letters): Common 
- 2 stars (4-5 letters): Uncommon
- 3 stars (6-7 letters): Rare
- 4 stars (8-9 letters): Epic
- 5 stars (10+ letters): Legendary

Rarity affects:

- HUD rarity label/color
- Card visual gradients

## Card Conditions (Trials)

Trials card condition labels:

- Poor
- Worn
- Good
- Excellent
- Near Mint
- Mint Condition

Condition quality is tied to first-try clears through the 5-level ladder.

## LexDex Library

- Open with `TAB`
- Counter shows `Collected: X/Total`
- Full alphabetical card list is always shown
- Undiscovered cards appear as cryptic placeholders
- Hovering undiscovered cards scrambles letters
- Click outside / `ESC` / `TAB` closes modal

## Controls

- Type letters: gameplay input
- `TAB`: open/close LexDex (when allowed)
- `ESC`: close overlays/modals
- `Enter` / `Space`: continue result screen
- Top-right speaker icon: mute/unmute audio
- Top-right help icon: open how-to modal

## Audio

Audio is native/procedural via Web Audio (`src/audio.js`).

- Per-cue configurable envelopes and timing
- Cues: `type`, `miss`, `failure`, `success`, `perfect`
- Supports noise bursts (used for typing click texture)
- First interaction uses click-to-begin gate for reliable audio unlock

## Project Structure

```text
LexDex/
├─ index.html
├─ style.css
├─ src/
│  ├─ script.js
│  ├─ audio.js
│  └─ data/
│     └─ dictionary.js
├─ docs/
│  ├─ CHANGELOG.md
│  └─ features_to_add.md
└─ agentic-blueprints/
```

## Run Locally

No build tooling required.

1. Open `index.html` in a browser
2. Click `Click to begin`

If preferred, serve the folder through a static server for a more production-like environment.

## Save Data

LexDex stores progress in `localStorage`, mode-scoped:

- `lexdex_library_endless`
- `lexdex_library_mastery`

## Roadmap

Current roadmap status is tracked in:

- `docs/features_to_add.md`

Release history is tracked in:

- `docs/CHANGELOG.md`
