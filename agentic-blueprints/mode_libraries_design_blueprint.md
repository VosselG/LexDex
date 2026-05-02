# Design Blueprint: Mode-Specific Libraries (v0.3.0)

## 1. Overview
The user wants collected words to be tracked independently per game mode. Currently, words are only collected in "Endless Run" via Perfect Hits. This update will introduce a collection mechanic for "5-Level Mastery", separate the underlying storage for each mode, and make the LexDex Library modal context-aware.

## 2. Core Mechanics

### 2.1 Mode-Specific Collection Triggers
- **Endless Run:** Unchanged. Words are collected by hitting a "Perfect" WPM (exact target).
- **5-Level Mastery:** Words will be collected upon successfully clearing **Level 5** (100-110 WPM) of that word. The feedback will display a "Success / Collected!" message and trigger the gold perfect pulse to signify the collection.

### 2.2 Isolated Storage
- The single `lexdex_library` local storage key will be deprecated or migrated.
- We will utilize mode-specific keys: `lexdex_library_endless` and `lexdex_library_mastery`.
- When switching modes, the game state will load the library corresponding to the active mode.

### 2.3 Context-Aware LexDex UI
- Pressing `TAB` will open the LexDex modal.
- The modal will only display the words collected in the *currently active mode*.
- The modal title will update dynamically (e.g., "LexDex: Endless Run" or "LexDex: 5-Level Mastery") to make it explicitly clear which collection the player is viewing.

## 3. Technical Requirements
- Refactor `State.loadLibrary()` and `State.saveLibrary()` to accept or use `State.currentMode`.
- Hook library loading into `App.setMode()`.
- Update `App.handleCompletion()` for Mastery Mode to trigger collection and gold feedback when `State.masteryLevel === 5` is beaten.
- Update `UI.renderLibrary()` to reflect the dynamic title and current mode's data.

## 4. QA Review & Refinements (Protocol Second Pass)

This section stress-tests the design blueprint against potential edge cases.

- **Contradictions (Legacy Data):** 
  - *Risk:* Players might already have words collected in the old `lexdex_library` key from v0.1.0/v0.2.0. Do they lose them?
  - *Refinement:* During the very first `loadLibrary('endless')`, we should check if `lexdex_library` exists and `lexdex_library_endless` does not. If so, we migrate the data to `endless` and delete the old key so they don't lose their previous Endless Run collections.
- **Pathing Mistakes (Modal Title):** 
  - *Risk:* If the title dynamically changes, we need a DOM element for it. Right now it's just a hardcoded `<h2>LexDex</h2>`.
  - *Refinement:* The blueprint must mandate changing the modal's HTML to `<h2 id="library-title">LexDex</h2>` so JavaScript can update it based on the mode.
- **Vague Instructions (Mastery Collection Data):**
  - *Risk:* In Endless Run, we save `{ datePerfected, bestWPM: finalWPM }`. In Mastery, what is `bestWPM` if they just clear a range?
  - *Refinement:* For Mastery mode, `bestWPM` will be recorded as the WPM they achieved when they cleared Level 5. If they clear Level 5 again later with a *higher* WPM, it should overwrite the previous `bestWPM`.
- **UI State conflicts:**
  - *Risk:* Does the library need to instantly update if they have it open and somehow the mode switches?
  - *Refinement:* Since the `TAB` library can only be opened when input is 0, and clicking a nav button forcefully closes all modals and resets typing, it is physically impossible to have the modal open across a mode switch. No live-update logic is needed while the modal is open.

## 5. Version History & Changelog
- **v0.3.0 (Blueprint):** Defining mode-isolated storage, Mastery collection mechanics, and legacy data migration.