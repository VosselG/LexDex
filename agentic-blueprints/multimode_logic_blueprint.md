# Logic Implementation Blueprint: Multi-Mode Architecture (v0.2.0)

## 1. Overview
This blueprint details the code changes to refactor `script.js` to support multiple game modes without logic entanglement. We will introduce `State.currentMode`, add the Top Header UI, and separate the Endless Run logic from the restored 5-Level Mastery logic.

## 2. Configuration & State Updates (`script.js`)

### 2.1 Config Expansion
Restore the static level targets for Mastery Mode:
```javascript
const Config = {
    dictionary: [ /* existing words */ ],
    masteryLevels: {
        1: { min: 20, max: 30 },
        2: { min: 40, max: 50 },
        3: { min: 60, max: 70 },
        4: { min: 80, max: 90 },
        5: { min: 100, max: 110 }
    }
};
```

### 2.2 State Additions
```javascript
const State = {
    currentMode: "endless", // "endless" | "mastery"
    timeoutId: null, // Global timeout tracker for the Kill Switch
    masteryLevel: 1, // Tracks the 1-5 level in Mastery mode
    // ... existing state (room, hearts, targetWPM, etc.)
};
```

## 3. Core Logic Refactoring (`Engine` & `App`)

### 3.1 Mode Initialization (The Kill Switch)
Create `App.setMode(modeName)`:
- Clear `State.timeoutId` and `State.animationFrameId`.
- Set `State.currentMode = modeName`.
- If `endless`: `State.resetRun()` (Room 1, Hearts 3).
- If `mastery`: `State.masteryLevel = 1`.
- Call `App.startNewRoom(true)`.

### 3.2 Dynamic Setup (`startNewRoom`)
Modify `App.startNewRoom()` to configure the target based on the mode:
- **Endless:** `Engine.scaleDifficulty()` (existing logic). Word changes every room.
- **Mastery:** Read `Config.masteryLevels[State.masteryLevel]`. `State.targetWPM` is not a single number, but we can set `minTarget` and `maxTarget` for the UI. Word only changes if `isNewRun` is true or if `masteryLevel` wraps from 5 to 1.

### 3.3 The Speedometer Bypass
Modify `App.startPaceLoop()`:
```javascript
if (State.currentMode === "mastery") return; // Do not start loop
```

### 3.4 Branching Completion (`handleCompletion`)
Refactor the win/loss evaluation based on the mode:
- **Endless:** Existing logic (Checks exact target for Perfect, min/max for Success, deducts hearts on failure).
- **Mastery:**
  - Check WPM against `Config.masteryLevels[State.masteryLevel]`.
  - **Success:** `State.masteryLevel++` (if > 5, reset to 1 and get new word).
  - **Failure:** Word shakes, error shown, `masteryLevel` remains the same, NO hearts deducted.

## 4. UI Updates (`index.html` & `style.css`)

### 4.1 The Header
Add to `index.html`:
```html
<div id="header">
    <div id="logo">LexDex</div>
    <div id="nav-bar">
        <button class="nav-btn active" data-mode="endless">Endless Run</button>
        <button class="nav-btn" data-mode="mastery">5-Level Mastery</button>
    </div>
</div>
```

### 4.2 HUD Dynamic Rendering
Update `UI.renderHUD()` to branch:
- **Endless:** `Room X | ❤️❤️❤️ | Target: Y (+/- Z)`
- **Mastery:** `Level X/5 | Target: Y-Z WPM` (Hide hearts element via `style.display = "none"`).

### 4.3 Nav Click Listeners
In `App.init()`, attach listeners to `.nav-btn`:
- Call `App.setMode(clickedMode)`.
- Update `.active` class on buttons.
- **Crucial:** Call `e.target.blur()` to release DOM focus.

## 5. QA Review & Refinements (Protocol Second Pass)

This section stress-tests the implementation plan to ensure robust execution.

- **Risk (Timeout Management):** `setTimeout` in the current codebase does not assign its ID to a variable.
  - *Refinement:* We must modify all instances of `setTimeout` in `UI.showFeedback` and `App.handleCompletion` to explicitly assign to `State.timeoutId = setTimeout(...)`. The Kill Switch in `App.setMode` must call `clearTimeout(State.timeoutId)`.
- **Risk (Mastery Mode Word Progression):** In Mastery Mode, the word should remain the same across levels 1-5.
  - *Refinement:* In `App.startNewRoom(isNewRun)`, if `State.currentMode === "mastery"`, we only call `Engine.getRandomWord()` if `isNewRun === true` OR if `State.masteryLevel === 1` (meaning they just beat level 5). Otherwise, keep `State.word`.
- **Risk (Perfect Pulse in Mastery):** Does Mastery mode have a "Perfect" hit?
  - *Refinement:* Since Mastery targets are broad ranges (e.g., 60-70), "Perfect" is mathematically ambiguous compared to Endless mode's strict integer target. To keep it clean, Mastery mode will ONLY have "Success" (hitting the range) and "Failure". Perfect hits (and Library collection) are an Endless Run exclusive feature for now.
- **Risk (Feedback Cleanup):** If a user clicks a nav button while a "Too Fast" error is on screen, does the red text stay?
  - *Refinement:* `App.setMode()` must explicitly call `UI.elements.feedback.className = ""` and `UI.elements.wordDisplay.className = ""` to wipe any residual CSS states before starting the new mode.

## 6. Execution Steps
1. Update `index.html` with the Header and Nav buttons.
2. Update `style.css` for Header positioning, hover states, and Nav button styling.
3. Update `script.js` Config and State objects.
4. Implement `App.setMode()` with the Kill Switch and DOM cleanup.
5. Branch `App.startNewRoom()`, `App.startPaceLoop()`, and `App.handleCompletion()` logic.
6. Update `UI.renderHUD()` to dynamically format based on the mode.