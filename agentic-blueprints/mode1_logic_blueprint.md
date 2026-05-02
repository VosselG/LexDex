# Logic Implementation Blueprint: Mode 1 - The Roguelike Run (LexDex v0.1.0)

## 1. Overview
This blueprint details the technical plan to refactor the existing 5-level per word architecture into the "Mode 1: The Roguelike Run" engine, focusing on Room progression, Lives (Hearts), the new Time-based Failure conditions, and `localStorage` persistence.

## 2. Architecture & State Management (`script.js`)

We will maintain the current object-based architecture (`Config`, `State`, `Engine`, `UI`, `App`) but refactor their responsibilities.

### 2.1 State Structure Update
The `State` object needs to track run-specific variables:
```javascript
const State = {
    // Run State
    room: 1, // Replaces 'level'
    hearts: 3,
    targetWPM: 20, // Replaces static 'levels' range
    successWindow: 5, // Starts at +/- 5
    
    // Typing State
    word: "", // Current word string
    userInput: "",
    startTime: null,
    isComplete: false,
    
    // Application State
    isResultScreen: false,
    library: {} // Will load from localStorage
};
```

### 2.2 Config & Dictionary Update
- Remove the static `levels` configuration.
- Add a hardcoded JSON array `Config.dictionary` with 200+ words.
- Add a helper to select a random word: `Engine.getRandomWord()`.

## 3. Core Logic Implementation (`Engine`)

### 3.1 Difficulty Scaling (Per Room)
When a room starts:
- `State.targetWPM` increases by `Math.floor(Math.random() * 4) + 2` (2 to 5 WPM) from the previous room.
- `State.successWindow` is calculated as `Math.max(1, 5 - Math.floor((State.room - 1) / 5))`.

### 3.2 Real-time WPM Calculation (The Speedometer)
We need a `requestAnimationFrame` loop (or `setInterval`) when typing starts to track time-based failure and update the "Perfect" pulse.
- **Mid-word Pace:** `Engine.calculateMidWordPace()`
  - Pace = `(userInput.length / 5) / (elapsed_minutes)`.
  - Only evaluated if `userInput.length >= 3`.

### 3.3 Failure Conditions
- **Time-out Failure:** In the animation loop, calculate the "minimum required pace" (`State.targetWPM - State.successWindow`). If `elapsed_minutes` grows so large that even if they finished the word *instantly* they would fail, trigger failure.
- **Completion Check:** Upon finishing the word, if `finalWPM < (target - window)` or `finalWPM > (target + window)`, lose 1 Heart.

### 3.4 Collection Logic
- **Perfect Hit:** If `finalWPM === State.targetWPM` (rounded to nearest integer).
- Save to library: `State.library[word] = { datePerfected: Date.now(), bestWPM: finalWPM }`.
- Persist: `localStorage.setItem('lexdex_library', JSON.stringify(State.library))`.

## 4. UI Refactoring (`UI`)

### 4.1 HUD Update
- Replace "Level 1/5" with "Room X" and display Hearts (`❤️❤️❤️`).
- Replace "Target: X-Y WPM" with "Target: Z WPM (+/- W)".

### 4.2 Perfect Pulse Indicator
- Add a CSS class `.perfect-pulse` that toggles on if `midWordPace` is exactly `TargetWPM` (+/- 1).

### 4.3 Result Screen Flow
- Hide typing area.
- Show "Result: SUCCESS | PERFECT | FAILED".
- Listen for `Enter` or `Space` in `App.handleResultInput(e)` to proceed to the next room (or game over screen).

### 4.4 Library UI (Minimal)
- Add a simple overlay `div` toggled by a "LexDex" button on the start screen.
- Iterate `State.library` to render a list of perfected words with gold styling.

## 5. Execution Steps
1. **Refactor HTML/CSS:** Add Hearts container, update HUD IDs, add Result Screen container, and add Library Modal HTML.
2. **Refactor State/Config:** Implement `localStorage` loading and update State properties.
3. **Refactor Engine:** Implement room scaling, real-time pace tracking loop, and win/loss/perfect conditions.
4. **Refactor App/UI:** Hook up the animation loop, handle `Enter`/`Space` flow, and render the Result screen.

## 6. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the implementation plan to ensure no state leaks, math errors, or UX dead-ends occur during coding.

- **Memory Leaks & Loop State (The Speedometer):**
    - *Risk:* Using `requestAnimationFrame` for the real-time time-out check can lead to multiple concurrent loops running if not strictly managed between words.
    - *Refinement:* Store the animation frame ID (`State.animationFrameId`). Crucially, call `cancelAnimationFrame(State.animationFrameId)` the exact moment `isComplete` becomes true, or when a time-out failure triggers, before showing the Result Screen.
- **The "Game Over" Pathing:**
    - *Risk:* The blueprint mentions 0 hearts ends the run, but what happens *after* the Game Over screen?
    - *Refinement:* When `hearts === 0`, the Result Screen displays "GAME OVER". Pressing `Enter`/`Space` from this state must reset the entire run: `State.room = 1`, `State.hearts = 3`, `State.targetWPM = 20`, and `State.successWindow = 5`, then spawn a new word.
- **Contradiction & Logic Gap (Library Pause State):**
    - *Risk:* If the user presses `Tab` to open the Library *while* typing a word, does the timer pause? Managing a paused state for `elapsed_minutes` adds severe complexity to the MVP.
    - *Refinement:* Prevent opening the Library mid-word. `Tab` will ONLY open the Library if `State.userInput.length === 0` (before the timer starts). This completely eliminates the need for pause/resume logic.
- **Browser Default Hijacking:**
    - *Risk:* Pressing `Tab` to open the Library or `Space` to advance screens will trigger default browser behaviors (focusing elements or scrolling).
    - *Refinement:* In the main `keydown` listener, explicitly call `e.preventDefault()` for `Tab`, `Space`, and `Enter` to ensure the game captures the inputs cleanly.
- **Floating-Point Math Traps:**
    - *Risk:* `finalWPM === State.targetWPM` for "Perfect" hits is dangerous because Javascript float math (e.g., 65.0000001) will fail strict equality against integer targets.
    - *Refinement:* Both calculation and comparison must be explicitly rounded: `Math.round(finalWPM) === State.targetWPM`.
- **Time-Out Math Edge Case:**
    - *Risk:* The time-out formula `(State.word.length / 5) / elapsed_minutes` will divide by zero in the very first millisecond.
    - *Refinement:* Add a guard clause: `if (elapsed_minutes > 0.01)` before evaluating the time-out failure condition in the animation loop.
- **Vague Instructions (Word Bank):**
    - *Risk:* "Add a hardcoded JSON array with 200+ words." Generating 200 words during the coding phase is token-heavy and distracting.
    - *Refinement:* Start with a focused array of 30-50 curated words for v0.1.0 to ensure fast implementation. The architecture will support dropping in a larger JSON file later.

---
*End of Logic Implementation Blueprint*