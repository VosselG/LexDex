# Design Blueprint: Multi-Mode Architecture & 5-Level Mastery (v0.2.0)

## 1. Overview
The project is evolving into a sandbox for testing different typing-game mechanics. We will introduce a top navigation bar to seamlessly switch between different game modes. Mode 1 will remain the current "Endless Run" (scaling difficulty, permadeath), while Mode 2 will be a restoration of the original prototype: "5-Level Mastery" (fixed 5 levels per word, static difficulty windows).

## 2. Global UI Updates

### 2.1 The Header & Navigation
- A persistent header anchored to the top-left of the screen.
- **Logo:** "LexDex" displayed prominently.
- **Nav Bar:** A horizontal list of available modes next to the logo.
  - Active mode will be highlighted.
  - Clicking a mode instantly resets the game state and initializes the selected mode.
- *Styling:* Minimalist, non-distracting, fitting the dark theme.

## 3. Game Modes

### 3.1 Mode 1: "Endless Run"
- The current implementation (v0.1.2).
- Dynamic difficulty scaling (+2 to 5 WPM per room).
- Permadeath (3 hearts).
- Perfect Hits save to the LexDex Library.

### 3.2 Mode 2: "5-Level Mastery"
- A faithful restoration of the original prototype mechanics.
- **Structure:** Each word has 5 static difficulty levels.
  - Level 1: 20-30 WPM
  - Level 2: 40-50 WPM
  - Level 3: 60-70 WPM
  - Level 4: 80-90 WPM
  - Level 5: 100-110 WPM
- **Progression:**
  - Hitting the target WPM window advances to the next level for the *same* word.
  - Clearing Level 5 loads a *new* word at Level 1.
  - Failing a target (Too fast / Too slow) shakes the word, shows the error, and resets the input for the *same* level.
- **Hearts/Permadeath:** Disabled for this mode. It is purely practice/mastery.
- **Collection:** Perfect Hits can still save to the Library, but it is not the primary focus of this mode.

## 4. Technical Architecture Shift
To support multiple modes without spaghetti code, we must refactor `script.js` to use a Strategy Pattern for the active mode.
- `State.currentMode` will track the active mode string (e.g., "endless", "mastery").
- Mode-specific logic (what happens on success, failure, and room/level start) will be abstracted so the core engine simply calls `ModeHandler.handleSuccess()`, `ModeHandler.startLevel()`, etc.
- The HUD will dynamically render based on the active mode (e.g., hiding hearts in Mastery mode).

## 5. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the multi-mode design blueprint against the phase protocol's mandatory checks to prevent flow state bugs and architectural messiness during implementation.

- **Risky Assumptions (The Time-Out Loop Conflict):**
  - *Risk:* Mode 1 (Endless) uses a real-time `requestAnimationFrame` loop to instantly fail a player if their mathematical pace drops too low. Mode 2 (Mastery) originally only calculated WPM *after* the word was completely typed. If the loop runs in Mode 2, it will break the original mechanics.
  - *Refinement:* The `startPaceLoop` function must check `State.currentMode`. If the mode is "mastery", the loop must NOT start. Mode 2 will rely entirely on the `handleCompletion` check.
- **Pathing Mistakes (Mode Switching State Leak):**
  - *Risk:* If the user is mid-word in Endless Run, loses a heart, and clicks "5-Level Mastery" while the 1-second delay `setTimeout` is running, the timeout will fire *after* the mode switches and corrupt the new mode's state.
  - *Refinement:* We must introduce a global `State.timeoutId`. Every time `setTimeout` is used, it assigns to this ID. Clicking a nav link must trigger a hard "Kill Switch": `clearTimeout(State.timeoutId)`, `cancelAnimationFrame(State.animationFrameId)`, and a full `State.resetTyping()`.
- **Hidden Implementation Risks (DOM Focus):**
  - *Risk:* If the user uses their mouse to click the "5-Level Mastery" button, the browser might keep the DOM focus on that button. If they press `Space` or `Enter` later, it might trigger the button again instead of interacting with the game.
  - *Refinement:* The click handler for the nav buttons must explicitly call `.blur()` on the clicked element to immediately return focus to the document body, preserving the global `keydown` listener integrity.
- **Vague Instructions (HUD Adaptation):**
  - *Risk:* "HUD will dynamically render". What exactly changes between modes?
  - *Refinement:* 
    - **Endless:** `Room X | ❤️❤️❤️ | Target: Y (+/- Z)`
    - **Mastery:** `Level X/5 | Target: Y-Z WPM` (Hearts element is explicitly set to `display: none`).
- **Density & Spacing (The Header):**
  - *Risk:* Adding a logo and nav bar could clutter the minimalist, distraction-free center screen.
  - *Refinement:* The header must be `position: absolute; top: 2rem; left: 2rem;` with a low opacity (e.g., 0.3) that transitions to 1.0 on hover, exactly like the bottom HUD. This keeps the center typing area pure.
- **Missing Assets/Dependencies:**
  - *Risk:* The 5-Level Mastery mode needs the static level configuration restored.
  - *Refinement:* Reintroduce `Config.masteryLevels` `{ 1: {min: 20, max: 30}, ... 5: {min: 100, max: 110} }` alongside the existing dictionary.

## 6. Version History & Changelog
- **v0.2.0 (Blueprint):** Defining multi-mode navigation, state isolation, and the restoration of the 5-Level Mastery mode.
- **v0.2.0 (QA Pass):** Added deep QA addressing the `requestAnimationFrame` conflict, DOM focus hijacking, robust timeout clearing, and UI density management.